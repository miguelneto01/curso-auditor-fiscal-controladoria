(() => {
'use strict';
const C = window.CONFIG;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const brl = (v, casas = 2) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas });
const curto = v => brl(v, Number.isInteger(v) ? 0 : 2);
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };

/* ---------- Ícones SVG (desenhados quando entram na tela) ---------- */
const ICONES = {
  play: '<circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4z"/>',
  escudo: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.500-2-8-6-8-11V5z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
  balanca: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z"/>',
  relogio: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  alvo: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  grafico: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-7M15 7h5v5"/>',
  queda: '<path d="M3 3v18h18"/><path d="M7 7l4 5 3-2 6 7M15 17h5v-5"/>',
  calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15l2.500 2.500L16 13"/>',
  check: '<path d="M4 12.500l5 5L20 6.500"/>',
  presente: '<path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C9 8 7 6.500 7.500 4.500S11 3 12 8c1-5 4-5.500 4.500-3.500S15 8 12 8z"/>',
  carrinho: '<circle cx="9" cy="20" r="1.500"/><circle cx="17" cy="20" r="1.500"/><path d="M2 3h3l3 13h10l3-9H6"/>',
  cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>',
  coracao: '<path d="M12 20S3 14.500 3 8.500A4.500 4.500 0 0112 6a4.500 4.500 0 019 2.500C21 14.500 12 20 12 20z"/>',
  esquerda: '<path d="M15 5l-7 7 7 7"/>',
  direita: '<path d="M9 5l7 7-7 7"/>',
  diploma: '<path d="M2 9l10-5 10 5-10 5zM6 11.500V17c3.500 3 8.500 3 12 0v-5.500M22 9v6"/>',
  pasta: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>',
  livro: '<path d="M12 6C9 4 5 4 3 5v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1zM12 6v14"/>',
  basquete: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2v20M5 5c4 4 4 10 0 14M19 5c-4 4-4 10 0 14"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.500 6.500h.01"/>',
  youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>'
};
const svg = nome => `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${ICONES[nome].replace(/<(path|rect|circle)/g, '<$1 pathLength="1"')}</svg>`;

const observar = 'IntersectionObserver' in window;
function pintarIcones(raiz = document) {
  $$('[data-icon]', raiz).forEach(el => {
    if (!el.firstChild) el.innerHTML = svg(el.dataset.icon);
    if (observadorIcones && !el.closest('dialog')) observadorIcones.observe(el);
    else el.classList.add('desenhado');
  });
}
const observadorIcones = observar && new IntersectionObserver(itens => itens.forEach(i => {
  if (i.isIntersecting) { i.target.classList.add('desenhado'); observadorIcones.unobserve(i.target); }
}));
if (observar && !semMovimento) document.documentElement.classList.add('js-anima');

/* ---------- Números animados ---------- */
const quadros = new WeakMap();
function animarNumero(el, para, formatar, duracao = 600) {
  cancelAnimationFrame(quadros.get(el));
  const de = Number(el.dataset.valor || 0);
  el.dataset.valor = para;
  if (semMovimento || document.hidden) { el.textContent = formatar(para); return; }
  const t0 = performance.now();
  const passo = t => {
    const p = Math.min((t - t0) / duracao, 1);
    el.textContent = formatar(de + (para - de) * (1 - Math.pow(1 - p, 3)));
    if (p < 1) quadros.set(el, requestAnimationFrame(passo));
  };
  quadros.set(el, requestAnimationFrame(passo));
}
if (observar) {
  // O HTML já traz o número final (bom para o Google); só animamos quando aparece.
  const obs = new IntersectionObserver(itens => itens.forEach(i => {
    if (!i.isIntersecting) return;
    const el = i.target;
    animarNumero(el, +el.dataset.contar, v => (el.dataset.prefixo || '') + Math.round(v).toLocaleString('pt-BR') + (el.dataset.sufixo || ''), 1600);
    obs.unobserve(el);
  }), { threshold: .5 });
  $$('[data-contar]').forEach(el => obs.observe(el));
}

/* ---------- Prazo da oferta por IP ---------- */
let prazo = null, desvio = 0, expirada = false, promoFinal = false;

function fimDeAmanha() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(23, 59, 59, 0);
  return d.getTime();
}
async function buscarJson(url) {
  const r = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}
async function obterPrazo() {
  // 1) Com server.js: o servidor decide, usando o IP e o relógio dele.
  try {
    const d = await buscarJson('api/oferta');
    if (Number.isFinite(d.prazo)) { desvio = d.agora - Date.now(); return d.prazo; }
  } catch {}
  // 2) Hospedagem estática: descobre o IP e guarda o prazo neste navegador.
  let ip = '';
  try { ip = (await buscarJson(C.servicoDeIp)).ip || ''; } catch {}
  const salvos = ler('prazos') || {};
  let chave = ip ? 'ip-' + embaralhar(ip) : (salvos.ultima || 'sem-ip');
  if (!salvos[chave]) salvos[chave] = fimDeAmanha();
  salvos.ultima = chave;
  guardar('prazos', salvos);
  return salvos[chave];
}
function embaralhar(txt) {
  let h = 5381;
  for (const c of txt) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

const relogios = $$('[data-relogio]');
relogios.forEach(r => r.innerHTML = ['horas', 'min', 'seg'].map(n => `<span><b>--</b><small>${n}</small></span>`).join(''));

function tique() {
  const resta = Math.max(0, prazo - (Date.now() + desvio));
  const s = Math.floor(resta / 1000);
  const partes = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0'));
  relogios.forEach(r => $$('b', r).forEach((b, i) => {
    if (b.textContent === partes[i]) return;
    b.textContent = partes[i];
    b.classList.remove('virou'); void b.offsetWidth; b.classList.add('virou');
  }));
  if ((resta === 0) !== expirada) { expirada = resta === 0; atualizarPrecos(); }
}

// promoFinal guarda o curso que levou o desconto da última chamada ('mei', 'simples' ou null)
const precoCurso = id => { const c = C.cursos[id]; return expirada ? c.cheio : promoFinal === id ? c.final : c.oferta; };

function atualizarPrecos() {
  const textos = {};
  Object.entries(C.cursos).forEach(([id, c]) => Object.assign(textos, {
    [id + '-cheio']: curto(c.cheio), [id + '-oferta']: curto(c.oferta), [id + '-atual']: curto(precoCurso(id)), [id + '-final']: curto(c.final)
  }));
  $$('[data-preco]').forEach(el => el.textContent = textos[el.dataset.preco]);
  $$('[data-estado]').forEach(el => el.hidden = (el.dataset.estado === 'expirada') !== expirada);
  $$('[data-relogio]').forEach(el => el.hidden = expirada);
}

atualizarPrecos();
const prazoPronto = obterPrazo().then(p => { prazo = p; tique(); setInterval(tique, 1000); });

/* ---------- Pop-up de vídeo ---------- */
const modalVideo = $('#modalVideo'), modalFunil = $('#modalFunil'), tela = $('#telaVideo');

function montarVideo(comSom) {
  tela.textContent = '';
  const { youtubeId, arquivo } = C.video;
  if (youtubeId) {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&mute=${comSom ? 0 : 1}&rel=0`;
    f.title = 'Vídeo de apresentação do curso';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    tela.append(f);
  } else if (arquivo) {
    const v = document.createElement('video');
    Object.assign(v, { src: arquivo, controls: true, muted: !comSom, playsInline: true, poster: C.fotos.capaVideo });
    const som = document.createElement('button');
    som.className = 'botao pequeno som';
    som.textContent = 'Ativar som';
    som.hidden = !v.muted;
    som.addEventListener('click', () => { v.muted = false; v.currentTime = 0; v.play().catch(() => {}); });
    v.addEventListener('volumechange', () => som.hidden = !v.muted);
    tela.append(v, som);
    queueMicrotask(() => v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }));
  } else {
    tela.innerHTML = `<div class="espera"><span data-icon="play"></span><b>O vídeo do professor entra aqui</b><small>Informe o vídeo no arquivo config.js</small></div>`;
    if (C.fotos.capaVideo) tela.style.backgroundImage = `url("${C.fotos.capaVideo}")`;
    pintarIcones(tela);
  }
}
modalVideo.addEventListener('close', () => tela.textContent = ''); // para o som ao fechar
// O vídeo só aparece neste pop-up, uma vez a cada abertura da página.
function abrirVideo() {
  // se a pessoa está comprando, digitando ou em outra aba, tenta de novo em seguida
  const digitando = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if (document.querySelector('dialog[open]') || digitando || document.hidden) return setTimeout(abrirVideo, 2000);
  modalVideo.showModal();
  montarVideo(false); // sem som: navegadores bloqueiam som sem clique
}
setTimeout(abrirVideo, C.video.abrirAposSegundos * 1000);
$$('dialog').forEach(d => d.addEventListener('click', e => {
  if (e.target.closest('[data-fechar]')) d.close();
  else if (e.target === d) { // clique no fundo escuro
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  }
}));

/* ---------- Funil: upsell (o outro curso) -> downsell (planilhas) -> resumo ---------- */
const funil = $('#funil');
let cursoEscolhido = 'mei';
const outroCurso = () => (cursoEscolhido === 'mei' ? 'simples' : 'mei');
const EXTRAS = {
  upsell: { nome: () => C.cursos[outroCurso()].nome, preco: () => C.cursos[outroCurso()].combo },
  downsell: { nome: () => C.extra.nome, preco: () => C.extra.preco }
};
function tela_(html) {
  funil.innerHTML = html;
  pintarIcones(funil);
  modalFunil.scrollTop = 0;
  $('h2', funil).tabIndex = -1;
  $('h2', funil).focus();
}
const telaOferta = (titulo, texto, itens, preco, aceitar, recusar) => `
  <h2 id="tituloFunil">${titulo}</h2><p>${texto}</p>
  <ul class="marcados">${itens.map(i => `<li><span data-icon="check"></span> ${i}</li>`).join('')}</ul>
  <p class="preco-modal">+ ${curto(preco)}</p>
  <button class="botao grande" data-passo="${aceitar.passo}">${aceitar.texto}</button>
  <button class="link-recusar" data-passo="${recusar.passo}">${recusar.texto}</button>`;

const PASSOS = {
  upsell: () => {
    const o = C.cursos[outroCurso()];
    const itens = outroCurso() === 'mei'
      ? ['30 horas de aulas gravadas', 'IA para a assessoria mensal do MEI', 'Planilha de controle de faturamento do MEI']
      : ['40 horas de aulas gravadas', 'IA para tirar dúvidas do Simples Nacional', 'Planilha de controle do Fator R'];
    tela_(telaOferta('Leve também o outro curso', `Você escolheu ${C.cursos[cursoEscolhido].nome}. Por um preço especial, dá para somar:`,
      [`<b>${o.nome}</b>`, ...itens, `Acesso liberado em ${o.lancamento}`],
      o.combo, { passo: 'com-upsell', texto: 'Adicionar o outro curso' }, { passo: 'downsell', texto: 'Não quero o outro curso' }));
  },
  downsell: () => tela_(telaOferta('Que tal só os materiais de apoio?', 'Uma opção menor, para praticar com modelos prontos:',
    ['Planilhas editáveis', 'Checklists de rotina', 'Exercícios para reforçar o aprendizado'],
    C.extra.preco, { passo: 'com-downsell', texto: 'Adicionar os materiais' }, { passo: 'sem-extra', texto: 'Continuar só com o curso' })),
  'com-upsell': () => resumo('upsell'),
  'com-downsell': () => resumo('downsell'),
  'sem-extra': () => resumo(null),
  finalizar: () => {
    tela_(`<h2 id="tituloFunil">Demonstração concluída</h2>
      <p>Aqui o visitante iria para a página de pagamento. Nenhum dado foi pedido e nada foi cobrado.</p>
      <button class="botao" data-fechar>Voltar para a página</button>`);
    confete();
  }
};
let extraEscolhido = null;
function resumo(extra) {
  extraEscolhido = extra;
  const base = precoCurso(cursoEscolhido), adicional = extra ? EXTRAS[extra].preco() : 0, total = base + adicional;
  const parcelas = C.cursos[cursoEscolhido].parcelas;
  tela_(`<h2 id="tituloFunil">Resumo do pedido</h2>
    <table class="resumo">
      <tr><td>${C.cursos[cursoEscolhido].nome}</td><td>${brl(base)}</td></tr>
      ${extra ? `<tr><td>${EXTRAS[extra].nome()}</td><td>${brl(adicional)}</td></tr>` : ''}
      ${promoFinal === cursoEscolhido && !expirada ? '<tr><td>Bônus: vídeos da comunidade no YouTube</td><td>Incluído</td></tr>' : ''}
      <tr><th>Total</th><th>${brl(total)}</th></tr>
    </table>
    <p>Pagamento à vista ou parcelado em até ${parcelas}x.</p>
    <button class="botao grande" data-passo="pagar">Ir para o pagamento</button>`);
}
PASSOS.pagar = () => {
  const tipo = expirada ? 'cheio' : promoFinal === cursoEscolhido ? 'final' : 'oferta';
  const link = ((C.checkout || {})[cursoEscolhido] || {})[extraEscolhido ? `${tipo}_${extraEscolhido}` : tipo];
  if (link) location.assign(link); else PASSOS.finalizar();
};
funil.addEventListener('click', e => {
  const b = e.target.closest('[data-passo]');
  if (b) PASSOS[b.dataset.passo]();
});
async function comprar(curso) {
  // botão sem curso definido: só leva a pessoa para a escolha dos cursos
  if (!C.cursos[curso]) {
    $$('dialog[open]').forEach(d => d.close());
    $('#oferta').scrollIntoView({ behavior: semMovimento ? 'auto' : 'smooth' });
    return;
  }
  await prazoPronto;
  cursoEscolhido = curso;
  [modalVideo, modalFim].forEach(m => m.open && m.close());
  if (!modalFunil.open) modalFunil.showModal();
  PASSOS.upsell();
}
$$('[data-comprar]').forEach(b => b.addEventListener('click', () => comprar(b.dataset.comprar)));

$$('[data-promo-final]').forEach(b => b.addEventListener('click', async () => {
  await prazoPronto;
  const curso = b.dataset.promoFinal;
  if (!expirada) { promoFinal = curso; atualizarPrecos(); }
  await comprar(curso);
  if (!expirada) confete();
}));

/* ---------- Pop-up de quem chega ao fim (uma vez por abertura) ---------- */
const modalFim = $('#modalFim'), secaoFim = $('#fim');
let fimMostrado = false, esperaFim = 0;
function verificarFim() {
  if (fimMostrado || esperaFim) return;
  if (secaoFim.getBoundingClientRect().top > innerHeight * .6) return;
  esperaFim = setTimeout(() => {
    esperaFim = 0;
    // sem prazo não há desconto para oferecer; quem já pegou o bônus não vê de novo
    if (promoFinal || expirada) return;
    if (secaoFim.getBoundingClientRect().top > innerHeight * .6) return;
    if (prazo === null || document.querySelector('dialog[open]')) return verificarFim();
    fimMostrado = true;
    modalFim.showModal();
    confete();
  }, 700);
}
addEventListener('scroll', verificarFim, { passive: true });
// se outro pop-up estava aberto quando a pessoa chegou ao fim, confere de novo ao fechar
$$('dialog').forEach(d => d.addEventListener('close', verificarFim));

function confete() {
  if (semMovimento) return;
  const cores = ['#f46224', '#0a2444', '#ff9a66', '#6f8bb3'];
  const destino = $('dialog[open]') || document.body;
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('i');
    p.className = 'confete';
    p.style.cssText = `left:${Math.random() * 100}%;background:${cores[i % 4]};animation-delay:${Math.random() * .6}s`;
    destino.append(p);
    setTimeout(() => p.remove(), 3000);
  }
}

/* ---------- Abas e calculadoras ---------- */
const abas = $$('[role="tab"]');
function ativarAba(aba) {
  abas.forEach(a => {
    const ativa = a === aba;
    a.setAttribute('aria-selected', ativa);
    a.tabIndex = ativa ? 0 : -1;
    $('#' + a.getAttribute('aria-controls')).hidden = !ativa;
  });
}
abas.forEach((a, i) => {
  a.tabIndex = i ? -1 : 0;
  a.addEventListener('click', () => ativarAba(a));
  a.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    const prox = abas[(i + d + abas.length) % abas.length];
    ativarAba(prox); prox.focus();
  });
});
const val = id => Math.max(0, Number($('#' + id).value) || 0);
const mostra = (id, v, f = brl) => animarNumero($('#' + id), v, f);
const rotulo = (id, t) => $(`output[data-para="${id}"]`).textContent = t;
const pct = (v, casas = 2) => (v * 100).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: casas }) + '%';

/* Simples Nacional, Anexos III e V (LC 123/2006): [teto da faixa, alíquota nominal, valor a deduzir] */
const ANEXOS = {
  III: [[180000, .06, 0], [360000, .112, 9360], [720000, .135, 17640], [1800000, .16, 35640], [3600000, .21, 125640], [4800000, .33, 648000]],
  V: [[180000, .155, 0], [360000, .18, 4500], [720000, .195, 9900], [1800000, .205, 17100], [3600000, .23, 62100], [4800000, .305, 540000]]
};
const aliquotaEfetiva = (anexo, rbt12) => {
  const faixa = ANEXOS[anexo].find(f => rbt12 <= f[0]) || ANEXOS[anexo][5];
  return rbt12 > 0 ? Math.max(0, (rbt12 * faixa[1] - faixa[2]) / rbt12) : faixa[1];
};
function calcFator() {
  const rbt = val('fr'), folha = val('ff'), mes = val('fm');
  const fator = rbt ? folha / rbt : 0, anexo = fator >= .28 ? 'III' : 'V', outro = anexo === 'III' ? 'V' : 'III';
  const ef = aliquotaEfetiva(anexo, rbt), efOutro = aliquotaEfetiva(outro, rbt);
  mostra('fdas', mes * ef);
  $('#ffat').textContent = pct(fator, 1);
  $('#fanx').textContent = 'Anexo ' + anexo;
  $('#fef').textContent = pct(ef);
  $('#fmed').style.width = Math.min(fator / .4, 1) * 100 + '%';
  $('#fmed').parentElement.style.setProperty('--marca', '70%'); // 28% fica em 70% da barra (28/40)
  const dif = mes * (efOutro - ef);
  $('#fcomp').textContent = rbt > 4800000
    ? 'Receita acima de R$ 4,8 milhões: acima do limite do Simples Nacional, esta conta não se aplica.'
    : dif > 0 ? `Pelo Anexo ${outro} a guia seria ${brl(mes * efOutro)}: ${brl(dif)} a mais.`
    : dif < 0 ? `Pelo Anexo ${outro} a guia seria ${brl(mes * efOutro)}: ${brl(-dif)} a menos, mas o Fator R define o anexo.` : '';
  $('#ffor').textContent = `Fator R = folha ÷ receita (12 meses). Com 28% ou mais, Anexo III. Alíquota efetiva = (RBT12 × alíquota − parcela a deduzir) ÷ RBT12`;
}
const LIMITE_MEI_MES = 6750; // R$ 81.000 por ano
function calcMei() {
  const fat = val('mf'), meses = val('mn'), limite = LIMITE_MEI_MES * meses, tolerancia = limite * 1.2;
  rotulo('mn', meses);
  const sit = fat <= limite ? 'Dentro do limite' : fat <= tolerancia ? 'Acima do limite (até 20%)' : 'Acima de 20% do limite';
  $('#msit').textContent = sit;
  $('#mdet').textContent = fat <= limite
    ? `Ainda cabem ${brl(limite - fat)} de faturamento no ano. Média mensal permitida: ${brl(LIMITE_MEI_MES)}.`
    : fat <= tolerancia
      ? `Excesso de ${brl(fat - limite)}. Em regra, o MEI segue neste ano com recolhimento sobre o excedente e muda de regime no ano seguinte.`
      : `Excesso de ${brl(fat - limite)}, mais de 20% acima. Em regra, o desenquadramento vale desde o início do ano, com impacto nos tributos.`;
  $('#mmed').style.width = Math.min(fat / (limite * 1.2 || 1), 1) * 100 + '%';
  $('#mmed').parentElement.style.setProperty('--marca', '83.3%'); // o limite fica em 1/1,2 da barra
  $('#mfor').textContent = `Limite do ano = ${brl(LIMITE_MEI_MES)} × ${meses} ${meses === 1 ? 'mês' : 'meses'} = ${brl(limite)}`;
}
function calcPlano() {
  const horas = val('ec'), min = val('em'), dias = val('ed');
  const minutosTotais = horas * 60, diasDeEstudo = Math.ceil(minutosTotais / min), semanas = Math.ceil(diasDeEstudo / dias);
  rotulo('em', min + ' min'); rotulo('ed', dias);
  mostra('es', semanas, v => `${Math.round(v)} ${Math.round(v) === 1 ? 'semana' : 'semanas'}`);
  const fim = new Date(); fim.setDate(fim.getDate() + semanas * 7);
  $('#edt').textContent = fim.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#ehs').textContent = (min * dias / 60).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' h';
  $('#epf').textContent = `semanas = ${horas} h × 60 ÷ (${min} min × ${dias} dias)`;
}
[['p-fator', calcFator], ['p-mei', calcMei], ['p-plano', calcPlano]].forEach(([id, fn]) => {
  const painel = $('#' + id);
  painel.addEventListener('input', fn);
  painel.addEventListener('change', fn);
  $('form', painel).addEventListener('submit', e => e.preventDefault());
  fn();
});

/* ---------- Jogo verdadeiro ou falso ---------- */
const QUESTOES = [
  ['O MEI pode faturar até R$ 81.000 por ano.', 'D', 'Verdadeiro. Esse é o limite anual de faturamento do Microempreendedor Individual.'],
  ['Toda empresa do Simples Nacional paga o imposto pela mesma tabela.', 'C', 'Falso. A atividade define o anexo, e a receita define a faixa.'],
  ['O Fator R compara a folha de pagamento com a receita bruta, ambas dos últimos 12 meses.', 'D', 'Verdadeiro. O resultado ajuda a definir o anexo de algumas atividades.'],
  ['Com Fator R de 28% ou mais, a empresa da regra do Fator R tende ao Anexo III, de alíquota menor.', 'D', 'Verdadeiro. Abaixo de 28%, ela cai no Anexo V.'],
  ['O MEI pode ter quantos funcionários quiser.', 'C', 'Falso. A regra geral permite no máximo um empregado.']
];
let passo = 0, pontos = 0;
const botoesResp = $$('[data-resp]'), proximo = $('#jogoProximo'), retorno = $('#jogoRetorno');
function mostrarQuestao() {
  $('#jogoPasso').textContent = `Afirmação ${passo + 1} de ${QUESTOES.length}`;
  $('#jogoPergunta').textContent = QUESTOES[passo][0];
  $('#jogoPontos').textContent = pontos;
  retorno.textContent = ''; retorno.className = 'jogo-retorno';
  botoesResp.forEach(b => b.disabled = false);
  proximo.hidden = true;
}
botoesResp.forEach(b => b.addEventListener('click', () => {
  const [, certa, porque] = QUESTOES[passo], acertou = b.dataset.resp === certa;
  if (acertou) pontos++;
  $('#jogoPontos').textContent = pontos;
  retorno.textContent = `${acertou ? 'Acertou.' : 'Não foi dessa vez.'} ${porque}`;
  retorno.className = 'jogo-retorno ' + (acertou ? 'certo' : 'errado');
  botoesResp.forEach(x => x.disabled = true);
  proximo.textContent = passo === QUESTOES.length - 1 ? 'Ver resultado' : 'Próxima afirmação';
  proximo.hidden = false;
}));
let fimDoJogo = false;
proximo.addEventListener('click', () => {
  if (fimDoJogo) { fimDoJogo = false; passo = 0; pontos = 0; return mostrarQuestao(); }
  if (++passo < QUESTOES.length) return mostrarQuestao();
  fimDoJogo = true;
  $('#jogoPasso').textContent = 'Resultado';
  $('#jogoPergunta').textContent = `Você acertou ${pontos} de ${QUESTOES.length}.`;
  retorno.className = 'jogo-retorno';
  retorno.textContent = pontos >= 4 ? 'Você já tem boa base. Os cursos levam isso para a rotina do escritório.' : 'Os cursos explicam cada ponto com exemplos práticos.';
  proximo.textContent = 'Jogar de novo';
  if (pontos === QUESTOES.length) confete();
});
mostrarQuestao();

/* ---------- Razonete do topo ---------- */
const LANC = [['D', 5000], ['C', 1200], ['D', 2300], ['C', 800], ['D', 950], ['C', 2100]];
let k = 0, saldo = 0;
function lancar() {
  if (document.hidden) return;
  if (k === LANC.length) { k = 0; saldo = 0; $('#lancD').textContent = ''; $('#lancC').textContent = ''; }
  const [lado, v] = LANC[k++];
  const li = document.createElement('li');
  li.textContent = curto(v);
  $('#lanc' + lado).append(li);
  saldo += lado === 'D' ? v : -v;
  animarNumero($('#saldo'), saldo, x => curto(Math.round(x)));
}
if (semMovimento) LANC.forEach(lancar); else { lancar(); setInterval(lancar, 1700); }

/* ---------- Depoimentos (prints de mensagens de alunos) ---------- */
// [nome, arquivo, largura do print, altura do print]
const DEPOIMENTOS = [
  ['Leticia Kelly', 1, 299, 298], ['Ana Paula', 2, 296, 335], ['Roberio Santiago', 3, 307, 276], ['Sarah Bernardo', 4, 308, 243],
  ['Jaqueline Oliveira', 5, 301, 259], ['Anara Lima', 6, 287, 219], ['Pedro Olavo', 7, 302, 175]
];
const carrossel = $('#carrossel');
DEPOIMENTOS.forEach(([nome, n, w, h]) => {
  const f = document.createElement('figure');
  f.className = 'depoimento';
  f.innerHTML = `<figcaption><img class="avatar" src="assets/depoimentos/${n}.webp" width="48" height="48" loading="lazy" alt="">
    <span><span class="nome"></span><small>Depoimento de aluno(a)</small></span></figcaption>
    <img class="print" src="assets/depoimentos/${n}.png" width="${w}" height="${h}" loading="lazy">`;
  // textContent: nomes nunca são interpretados como HTML
  $('.nome', f).textContent = nome;
  $('.print', f).alt = `Mensagem de WhatsApp enviada por ${nome} sobre os cursos do professor`;
  carrossel.append(f);
});
const rolar = d => carrossel.scrollBy({ left: d * ($('.depoimento', carrossel).offsetWidth + 20) });
carrossel.style.scrollBehavior = semMovimento ? 'auto' : 'smooth';
$$('[data-rolar]').forEach(b => b.addEventListener('click', () => rolar(+b.dataset.rolar)));

/* ---------- Barra de leitura e barra do celular ---------- */
function aoRolar() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#barraLeitura').style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
  const oferta = $('#oferta').getBoundingClientRect(), fim = $('#fim').getBoundingClientRect();
  const visivel = r => r.top < innerHeight && r.bottom > 0;
  const b = $('#balanco').getBoundingClientRect();
  const noBalanco = b.top < innerHeight * .4 && b.bottom > innerHeight * .8;
  $('#barraMovel').classList.toggle('oculta', scrollY < 500 || noBalanco || visivel(oferta) || visivel(fim));
}
addEventListener('scroll', aoRolar, { passive: true });
aoRolar();
pintarIcones();
window.LP = { animarNumero, curto, semMovimento };
})();
