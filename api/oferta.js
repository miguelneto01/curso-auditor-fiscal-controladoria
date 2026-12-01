// Função da Vercel: prazo da oferta por IP.
// Para o servidor lembrar de cada IP é preciso um banco Redis (Upstash, pelo painel da Vercel).
// Sem as variáveis abaixo ela devolve prazo vazio e a página guarda o prazo no próprio navegador.
const crypto = require('crypto');

// 23:59:59 do dia seguinte, no horário de Brasília (UTC-3)
function fimDeAmanha(agora) {
  const fuso = 3 * 60 * 60 * 1000;
  const br = new Date(agora - fuso);
  return Date.UTC(br.getUTCFullYear(), br.getUTCMonth(), br.getUTCDate() + 1, 23, 59, 59) + fuso;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return res.status(200).json({ prazo: null, motivo: 'sem banco configurado' });

  // Na Vercel este cabeçalho é preenchido pela própria plataforma.
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  if (!ip) return res.status(501).json({ erro: 'IP indisponível' });
  // o IP nunca é gravado puro, só o hash (LGPD)
  const chave = 'prazo:' + crypto.createHmac('sha256', token).update(ip).digest('hex');

  const redis = async comando => {
    const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: JSON.stringify(comando) });
    if (!r.ok) throw new Error('Redis ' + r.status);
    return (await r.json()).result;
  };

  try {
    const agora = Date.now();
    await redis(['SET', chave, String(fimDeAmanha(agora)), 'NX']); // só grava na primeira visita
    const prazo = Number(await redis(['GET', chave]));
    return res.status(200).json({ agora, prazo, regra: 'ip' });
  } catch (erro) {
    console.error(erro.message);
    return res.status(502).json({ erro: 'banco indisponível' });
  }
};
