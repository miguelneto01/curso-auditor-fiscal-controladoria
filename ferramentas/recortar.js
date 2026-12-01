// Recorta o fundo liso de estúdio. Uso: node ferramentas/recortar.js <pasta com 1.png..4.png>
const path = require('path');
const { ler, gravar } = require('./png.js');
const origem = process.argv[2];
const saida = path.join(__dirname, '..', 'public', 'assets');

function resolver(A, b) { // eliminação de Gauss
  const n = b.length;
  for (let i = 0; i < n; i++) {
    for (let r = i + 1; r < n; r++) {
      const f = A[r][i] / A[i][i];
      for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
      b[r] -= f * b[i];
    }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i];
    for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c];
    x[i] = s / A[i][i];
  }
  return x;
}
const base = (u, v) => [1, u, v, u * u, u * v, v * v, u * u * u, u * u * v, u * v * v, v * v * v, u ** 4, v ** 4, u * u * v * v];

function recortar({ w, h, d }, { local, global, buraco, areaBuraco }) {
  const N = w * h;
  const dif = (i, j) => Math.max(Math.abs(d[i * 4] - d[j * 4]), Math.abs(d[i * 4 + 1] - d[j * 4 + 1]), Math.abs(d[i * 4 + 2] - d[j * 4 + 2]));
  const vizinhos = i => [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i >= w ? i - w : -1, i < N - w ? i + w : -1];
  // sementes: topo inteiro e laterais
  const sementes = [];
  for (let x = 0; x < w; x++) sementes.push(x);
  for (let y = 0; y < h * .8; y++) sementes.push(y * w, y * w + w - 1);

  let modelo = null;
  const distancia = i => {
    const t = base((i % w) / w - .5, Math.floor(i / w) / h - .5);
    let m = 0;
    for (let c = 0; c < 3; c++) m = Math.max(m, Math.abs(d[i * 4 + c] - modelo[c].reduce((s, k, n) => s + k * t[n], 0)));
    return m;
  };
  let fundo;
  for (let volta = 0; volta < 4; volta++) {
    fundo = new Uint8Array(N);
    const fila = [];
    for (const s of sementes) if (!modelo || distancia(s) <= global) { fundo[s] = 1; fila.push(s); }
    while (fila.length) {
      const i = fila.pop();
      for (const j of vizinhos(i)) {
        if (j < 0 || fundo[j] || dif(i, j) > local) continue;
        if (modelo && distancia(j) > global) continue;
        fundo[j] = 1; fila.push(j);
      }
    }
    // ajusta uma superfície suave à cor do fundo encontrado
    const A = Array.from({ length: 13 }, (_, i) => Array(13).fill(0).map((_, j) => (i === j ? 1e-6 : 0)));
    const B = [0, 1, 2].map(() => Array(13).fill(0));
    for (let i = 0; i < N; i += 3) {
      if (!fundo[i]) continue;
      const t = base((i % w) / w - .5, Math.floor(i / w) / h - .5);
      for (let r = 0; r < 13; r++) {
        for (let c = 0; c < 13; c++) A[r][c] += t[r] * t[c];
        for (let c = 0; c < 3; c++) B[c][r] += t[r] * d[i * 4 + c];
      }
    }
    modelo = B.map(b => resolver(A.map(l => l.slice()), b.slice()));
  }

  // regiões internas com a mesma cor do fundo (ex.: vão entre braço e corpo)
  const visto = new Uint8Array(N);
  for (let s = 0; s < N; s++) {
    if (fundo[s] || visto[s] || distancia(s) > buraco) continue;
    const reg = [s]; visto[s] = 1;
    for (let k = 0; k < reg.length; k++)
      for (const j of vizinhos(reg[k])) if (j >= 0 && !fundo[j] && !visto[j] && distancia(j) <= buraco) { visto[j] = 1; reg.push(j); }
    if (reg.length >= areaBuraco) reg.forEach(i => (fundo[i] = 1));
  }

  // mantém só a maior figura (remove sujeiras soltas)
  const rotulo = new Int32Array(N);
  let maior = 0, tamanho = 0, n = 0;
  for (let s = 0; s < N; s++) {
    if (fundo[s] || rotulo[s]) continue;
    const reg = [s]; rotulo[s] = ++n;
    for (let k = 0; k < reg.length; k++)
      for (const j of vizinhos(reg[k])) if (j >= 0 && !fundo[j] && !rotulo[j]) { rotulo[j] = n; reg.push(j); }
    if (reg.length > tamanho) { tamanho = reg.length; maior = n; }
  }
  let masc = Uint8Array.from(rotulo, r => (r === maior ? 1 : 0));

  // encolhe 1px para tirar o halo
  const e = masc.slice();
  for (let i = 0; i < N; i++) if (masc[i] && vizinhos(i).some(j => j >= 0 && !masc[j])) e[i] = 0;
  masc = e;

  // suaviza a borda e troca a cor contaminada pela cor de dentro da figura
  const out = Buffer.from(d);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    let soma = 0, tot = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = x + dx, Y = y + dy;
      if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const p = dx && dy ? 1 : dx || dy ? 2 : 4;
      soma += p * masc[Y * w + X]; tot += p;
    }
    const alfa = soma / tot;
    out[i * 4 + 3] = Math.round(alfa * 255);
    if (alfa > 0 && alfa < 1) {
      const c = [0, 0, 0]; let q = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const X = x + dx, Y = y + dy, j = Y * w + X;
        if (X < 0 || Y < 0 || X >= w || Y >= h || !masc[j]) continue;
        if (vizinhos(j).some(k => k >= 0 && !masc[k])) continue;
        for (let k = 0; k < 3; k++) c[k] += d[j * 4 + k];
        q++;
      }
      if (q) for (let k = 0; k < 3; k++) out[i * 4 + k] = c[k] / q;
    }
  }
  return { w, h, d: out };
}

function cortarAltura(img, h) { return { w: img.w, h, d: img.d.subarray(0, img.w * h * 4) }; }

const fotos = [
  // [arquivo, nome, ajustes, altura final]
  [2, 'prof-camisa', { local: 7, global: 11, buraco: 4, areaBuraco: 700 }, 690],
  [3, 'prof-sentado', { local: 6, global: 24, buraco: 9, areaBuraco: 900 }, 745],
  [4, 'prof-notebook', { local: 6, global: 24, buraco: 9, areaBuraco: 900 }, 772]
];
for (const [n, nome, ajustes, altura] of fotos) {
  const img = cortarAltura(recortar(ler(path.join(origem, n + '.png')), ajustes), altura);
  if (nome === 'prof-sentado') // sobra clara no canto inferior esquerdo
    for (let y = 660; y < img.h; y++) for (let x = 0; x < 40; x++) {
      const i = (y * img.w + x) * 4;
      if (img.d[i] > 60) img.d[i + 3] = 0;
    }
  gravar(path.join(saida, nome + '.png'), img);
  console.log('ok', nome);
}

// Logo: remove o cinza claro e gera uma versão com letras brancas para fundo escuro.
const logo = ler(path.join(origem, '1.png'));
const clara = { ...logo, d: Buffer.from(logo.d) }, escura = { ...logo, d: Buffer.from(logo.d) };
const bg = [233, 237, 240];
for (let i = 0; i < logo.w * logo.h; i++) {
  const p = [...logo.d.subarray(i * 4, i * 4 + 3)];
  const dist = Math.max(...p.map((v, k) => Math.abs(v - bg[k])));
  const laranja = p[0] - p[2] > 25;
  // alfa calculado em relação à tinta sólida mais próxima (laranja ou marinho)
  const cheio = laranja ? 197 : 205;
  const a = dist < 12 ? 0 : Math.min(1, (dist - 8) / (cheio - 40));
  const cor = laranja ? [244, 98, 36] : [10, 36, 68];
  clara.d.set([...cor, Math.round(a * 255)], i * 4);
  escura.d.set([...(laranja ? cor : [255, 255, 255]), Math.round(a * 255)], i * 4);
}
gravar(path.join(saida, 'logo.png'), clara);
gravar(path.join(saida, 'logo-branca.png'), escura);

// Folha de conferência: recortes sobre magenta para enxergar falhas.
const nomes = fotos.map(f => f[1]);
const imgs = nomes.map(n => ler(path.join(saida, n + '.png')));
const W = imgs.reduce((s, i) => s + i.w, 0), H = Math.max(...imgs.map(i => i.h));
const folha = { w: W, h: H, d: Buffer.alloc(W * H * 4) };
for (let i = 0; i < W * H; i++) folha.d.set([230, 0, 200, 255], i * 4);
let dx = 0;
for (const im of imgs) {
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    const s = (y * im.w + x) * 4, t = (y * W + x + dx) * 4, a = im.d[s + 3] / 255;
    for (let k = 0; k < 3; k++) folha.d[t + k] = im.d[s + k] * a + folha.d[t + k] * (1 - a);
  }
  dx += im.w;
}
if (process.argv[3]) gravar(process.argv[3], folha);
