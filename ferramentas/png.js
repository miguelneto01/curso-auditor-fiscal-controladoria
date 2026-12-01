// Leitura e gravação de PNG de 8 bits sem dependências (sempre devolve RGBA).
const fs = require('fs');
const zlib = require('zlib');

function ler(arquivo) {
  const buf = fs.readFileSync(arquivo);
  let pos = 8, w, h, tipo, paleta, trans;
  const idat = [];
  while (pos < buf.length) {
    const n = buf.readUInt32BE(pos), nome = buf.toString('ascii', pos + 4, pos + 8), d = buf.subarray(pos + 8, pos + 8 + n);
    if (nome === 'IHDR') {
      w = d.readUInt32BE(0); h = d.readUInt32BE(4); tipo = d[9];
      if (d[8] !== 8 || d[12] !== 0) throw new Error('PNG não suportado: ' + arquivo);
    } else if (nome === 'PLTE') paleta = d;
    else if (nome === 'tRNS') trans = d;
    else if (nome === 'IDAT') idat.push(d);
    pos += n + 12;
  }
  const canais = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[tipo];
  const bruto = zlib.inflateSync(Buffer.concat(idat));
  const linha = w * canais, px = Buffer.alloc(linha * h);
  for (let y = 0; y < h; y++) {
    const filtro = bruto[y * (linha + 1)];
    for (let x = 0; x < linha; x++) {
      const v = bruto[y * (linha + 1) + 1 + x];
      const a = x >= canais ? px[y * linha + x - canais] : 0;
      const b = y ? px[(y - 1) * linha + x] : 0;
      const c = y && x >= canais ? px[(y - 1) * linha + x - canais] : 0;
      let p = 0;
      if (filtro === 1) p = a;
      else if (filtro === 2) p = b;
      else if (filtro === 3) p = (a + b) >> 1;
      else if (filtro === 4) {
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      px[y * linha + x] = (v + p) & 255;
    }
  }
  const rgba = Buffer.alloc(w * h * 4, 255);
  for (let i = 0; i < w * h; i++) {
    const o = i * canais;
    if (tipo === 2 || tipo === 6) px.copy(rgba, i * 4, o, o + canais);
    else if (tipo === 3) {
      paleta.copy(rgba, i * 4, px[o] * 3, px[o] * 3 + 3);
      if (trans && px[o] < trans.length) rgba[i * 4 + 3] = trans[px[o]];
    } else {
      rgba.fill(px[o], i * 4, i * 4 + 3);
      if (tipo === 4) rgba[i * 4 + 3] = px[o + 1];
    }
  }
  return { w, h, d: rgba };
}

const tabela = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function bloco(nome, dados) {
  const corpo = Buffer.concat([Buffer.from(nome), dados]);
  let c = 0xffffffff;
  for (const b of corpo) c = tabela[(c ^ b) & 255] ^ (c >>> 8);
  const out = Buffer.alloc(corpo.length + 8);
  out.writeUInt32BE(dados.length, 0);
  corpo.copy(out, 4);
  out.writeUInt32BE((c ^ 0xffffffff) >>> 0, corpo.length + 4);
  return out;
}
function gravar(arquivo, { w, h, d }) {
  const cab = Buffer.alloc(13);
  cab.writeUInt32BE(w, 0); cab.writeUInt32BE(h, 4); cab[8] = 8; cab[9] = 6;
  const linha = w * 4, bruto = Buffer.alloc((linha + 1) * h);
  for (let y = 0; y < h; y++) {
    bruto[y * (linha + 1)] = 1; // filtro "sub": comprime bem fotos
    for (let x = 0; x < linha; x++)
      bruto[y * (linha + 1) + 1 + x] = (d[y * linha + x] - (x >= 4 ? d[y * linha + x - 4] : 0)) & 255;
  }
  fs.writeFileSync(arquivo, Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloco('IHDR', cab), bloco('IDAT', zlib.deflateSync(bruto, { level: 9 })), bloco('IEND', Buffer.alloc(0))
  ]));
}
module.exports = { ler, gravar };
