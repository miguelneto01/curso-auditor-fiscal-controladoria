// Servidor sem dependências: entrega a pasta public/ e controla o prazo da oferta por IP.
// Uso: node server.js  ->  http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORTA = Number(process.env.PORT) || 3000;
const PUBLICO = path.join(__dirname, 'public');
const DADOS = path.join(__dirname, 'data');
const ARQUIVO = path.join(DADOS, 'visitantes.json');
// Ligue (TRUST_PROXY=1) SOMENTE atrás de Nginx/Cloudflare. Sem proxy, o visitante poderia falsificar o IP.
const CONFIAR_PROXY = process.env.TRUST_PROXY === '1';

fs.mkdirSync(DADOS, { recursive: true });

// O IP nunca é gravado puro (LGPD): guardamos só um hash com um segredo local.
const arquivoSegredo = path.join(DADOS, 'segredo.txt');
if (!fs.existsSync(arquivoSegredo)) fs.writeFileSync(arquivoSegredo, crypto.randomBytes(32).toString('hex'));
const SEGREDO = fs.readFileSync(arquivoSegredo, 'utf8').trim();

let visitantes = {};
try {
  visitantes = JSON.parse(fs.readFileSync(ARQUIVO, 'utf8'));
} catch (erro) {
  if (erro.code !== 'ENOENT') throw erro; // arquivo corrompido: melhor parar do que zerar os prazos
}

function ipDoVisitante(req) {
  if (CONFIAR_PROXY) {
    // O último item da lista é o que o SEU proxy acrescentou.
    const lista = String(req.headers['x-forwarded-for'] || '').split(',');
    const real = req.headers['x-real-ip'] || lista[lista.length - 1].trim();
    if (real) return real;
  }
  return req.socket.remoteAddress || 'desconhecido';
}

// Prazo: 23:59:59 do dia seguinte à primeira visita, no horário de Brasília (UTC-3).
function fimDeAmanha(agora) {
  const fuso = 3 * 60 * 60 * 1000;
  const br = new Date(agora - fuso);
  return Date.UTC(br.getUTCFullYear(), br.getUTCMonth(), br.getUTCDate() + 1, 23, 59, 59) + fuso;
}

function oferta(req) {
  const chave = crypto.createHmac('sha256', SEGREDO).update(ipDoVisitante(req)).digest('hex');
  const agora = Date.now();
  if (!visitantes[chave]) {
    visitantes[chave] = { primeiraVisita: agora, prazo: fimDeAmanha(agora) };
    fs.writeFileSync(ARQUIVO + '.tmp', JSON.stringify(visitantes));
    fs.renameSync(ARQUIVO + '.tmp', ARQUIVO);
  }
  return { agora, prazo: visitantes[chave].prazo, regra: 'ip' };
}

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8'
};

function naoEncontrado(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Página não encontrada');
}

http.createServer((req, res) => {
  let rota;
  try {
    rota = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    return naoEncontrado(res);
  }

  if (rota === '/api/oferta') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(oferta(req)));
  }

  const arquivo = path.join(PUBLICO, rota === '/' ? 'index.html' : rota);
  if (!arquivo.startsWith(PUBLICO + path.sep) || rota.includes('\0')) return naoEncontrado(res);

  fs.stat(arquivo, (erro, info) => {
    if (erro || !info.isFile()) return naoEncontrado(res);
    const cabecalhos = {
      'Content-Type': TIPOS[path.extname(arquivo).toLowerCase()] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Accept-Ranges': 'bytes'
    };
    // Suporte a Range: necessário para avançar o vídeo (e para o Safari tocar MP4).
    const faixa = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    let inicio = 0, fim = info.size - 1, status = 200;
    if (faixa && (faixa[1] || faixa[2])) {
      if (faixa[1]) {
        inicio = Number(faixa[1]);
        if (faixa[2]) fim = Math.min(Number(faixa[2]), fim);
      } else {
        inicio = Math.max(info.size - Number(faixa[2]), 0);
      }
      if (inicio > fim) {
        res.writeHead(416, { 'Content-Range': `bytes */${info.size}` });
        return res.end();
      }
      status = 206;
      cabecalhos['Content-Range'] = `bytes ${inicio}-${fim}/${info.size}`;
    }
    cabecalhos['Content-Length'] = info.size ? fim - inicio + 1 : 0;
    res.writeHead(status, cabecalhos);
    if (!info.size || req.method === 'HEAD') return res.end();
    fs.createReadStream(arquivo, { start: inicio, end: fim }).on('error', () => res.destroy()).pipe(res);
  });
}).listen(PORTA, () => console.log(`Landing page em http://localhost:${PORTA}`));
