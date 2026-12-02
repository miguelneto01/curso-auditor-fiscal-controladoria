/* Efeitos de rolagem, botões, menu, balanço e explorador de aulas. Carrega depois de app.js. */
(() => {
'use strict';
const { animarNumero, curto, semMovimento } = window.LP;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const raiz = document.documentElement;
const limitar = v => Math.max(0, Math.min(1, v));
const temMouse = matchMedia('(hover: hover) and (pointer: fine)');

/* altura da faixa do relógio, usada pelas áreas que ficam presas na tela */
const faixa = $('.faixa');
const medirFaixa = () => raiz.style.setProperty('--faixa', faixa.offsetHeight + 'px');
new ResizeObserver(medirFaixa).observe(faixa);
medirFaixa();

/* ---------- Menu do celular ---------- */
const botaoMenu = $('#abrirMenu'), menu = $('#menu');
function alternarMenu(abrir) {
  menu.classList.toggle('aberto', abrir);
  botaoMenu.setAttribute('aria-expanded', abrir);
}
botaoMenu.addEventListener('click', () => alternarMenu(!menu.classList.contains('aberto')));
menu.addEventListener('click', e => { if (e.target.closest('a')) alternarMenu(false); });
document.addEventListener('click', e => { if (!e.target.closest('.topo')) alternarMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('aberto')) { alternarMenu(false); botaoMenu.focus(); }
});

/* ---------- Título entra palavra por palavra ---------- */
if (!semMovimento) {
  const h1 = $('h1');
  const palavras = h1.textContent.trim().split(/\s+/);
  h1.setAttribute('aria-label', palavras.join(' '));
  h1.innerHTML = '';
  palavras.forEach((p, i) => {
    const fora = document.createElement('span'), dentro = document.createElement('span');
    fora.className = 'palavra';
    fora.setAttribute('aria-hidden', 'true');
    dentro.style.setProperty('--i', i);
    dentro.textContent = p;
    fora.append(dentro);
    h1.append(fora, ' ');
  });
}

/* ---------- Entradas ao rolar ---------- */
const EFEITOS = [
  ['.bloco h2, .comunidade h2, .oferta h2, .fim h2', 'sobe'],
  ['.dores li', 'direita'],
  ['.etapas li', 'sobe'],
  ['.faixas-area', 'sobe'],
  ['.retrato', 'cortina'],
  ['.fatos', 'direita'],
  ['.cartao-jogo', 'zoom'],
  ['.abas', 'esquerda'],
  ['.painel', 'sobe'],
  ['.explorar-corpo', 'sobe'],
  ['.telas-yt > span', 'direita'],
  ['.carrossel', 'direita'],
  ['.recibo', 'zoom'],
  ['.oferta-texto li', 'esquerda'],
  ['.faq details', 'sobe'],
  ['.calculadora', 'zoom']
];
let pendentes = [];
if (!semMovimento) {
  EFEITOS.forEach(([seletor, efeito]) => $$(seletor).forEach(el => {
    el.dataset.efeito = efeito;
    el.style.setProperty('--i', Math.min([...el.parentElement.children].filter(f => f.matches(el.tagName)).indexOf(el), 5));
    pendentes.push(el);
  }));
}
function revelar() {
  // quem já passou da tela também aparece (ex.: salto pelo menu)
  pendentes = pendentes.filter(el => {
    if (el.closest('[hidden]') || el.getBoundingClientRect().top > innerHeight * .92) return true;
    el.classList.add('visivel');
    // depois da entrada, devolve ao elemento as transições normais (passar o mouse)
    setTimeout(() => { el.removeAttribute('data-efeito'); el.classList.remove('visivel'); }, 1700);
    return false;
  });
}

/* ---------- Movimento ligado à rolagem ---------- */
const foto = $('.heroi-foto'), disco = $('.disco'), fitas = $('.fitas'), linhas = $$('.fitas p'), etapas = $('#etapas');
function moverComRolagem() {
  if (semMovimento) return;
  if (scrollY < innerHeight * 1.4) {
    foto.style.setProperty('--sobe', (scrollY * .07).toFixed(1) + 'px');
    disco.style.setProperty('--disco', (1 + scrollY / 2600).toFixed(3));
  }
  const rf = fitas.getBoundingClientRect();
  if (rf.top < innerHeight && rf.bottom > 0) {
    linhas.forEach((p, i) => {
      const volta = p.scrollWidth / 3, anda = ((innerHeight - rf.top) * .45) % volta;
      p.style.transform = `translateX(${i ? anda - volta : -anda}px)`;
    });
  }
  const re = etapas.getBoundingClientRect();
  etapas.style.setProperty('--prog', limitar((innerHeight * .85 - re.top) / (re.height + innerHeight * .2)).toFixed(3));
}

/* ---------- Balanço que se monta ---------- */
const CONTAS = ['caixa', 'estoques', 'imobilizado', 'fornecedores', 'capital', 'resultado'];
const ESTADOS = [
  [0, 0, 0, 0, 0, 0],
  [50000, 0, 0, 0, 50000, 0],
  [50000, 20000, 0, 20000, 50000, 0],
  [35000, 20000, 15000, 20000, 50000, 0],
  [53000, 10000, 15000, 20000, 50000, 8000],
  [41000, 10000, 15000, 8000, 50000, 8000]
];
const secao = $('#balanco'), palco = $('.historia-palco'), passos = $$('.passos-balanco li'), pontos = $$('.pontos button');
const reais = v => curto(Math.round(v));
let passoAtual = null;
function mostrarPasso(n) {
  if (n === passoAtual) return;
  const antes = ESTADOS[passoAtual ?? n];
  passoAtual = n;
  passos.forEach((li, i) => li.classList.toggle('atual', i === n));
  pontos.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
  CONTAS.forEach((conta, i) => {
    const saida = $('#b-' + conta), linha = saida.parentElement;
    animarNumero(saida, ESTADOS[n][i], reais, 700);
    linha.classList.toggle('zerada', !ESTADOS[n][i]);
    linha.classList.toggle('mudou', antes[i] !== ESTADOS[n][i]);
  });
  const ativo = ESTADOS[n][0] + ESTADOS[n][1] + ESTADOS[n][2];
  const origem = ESTADOS[n][3] + ESTADOS[n][4] + ESTADOS[n][5];
  animarNumero($('#b-ativo'), ativo, reais, 700);
  animarNumero($('#b-passivo'), origem, reais, 700);
  const selo = $('#selo');
  selo.classList.remove('pulou'); void selo.offsetWidth; selo.classList.add('pulou');
}
const preso = () => getComputedStyle(palco).position === 'sticky';
const percurso = () => secao.offsetHeight - palco.offsetHeight;
function rolarBalanco() {
  if (!preso()) return;
  const p = limitar((faixa.offsetHeight - secao.getBoundingClientRect().top) / percurso());
  mostrarPasso(Math.min(ESTADOS.length - 1, Math.floor(p * ESTADOS.length)));
}
if (!semMovimento) raiz.classList.add('js-historia');
CONTAS.forEach((c, i) => $('#b-' + c).dataset.valor = ESTADOS[5][i]);
pontos.forEach((b, i) => b.addEventListener('click', () => {
  if (!preso()) return mostrarPasso(i);
  const topo = secao.getBoundingClientRect().top + scrollY;
  scrollTo({ top: topo - faixa.offsetHeight + percurso() * (i + .5) / ESTADOS.length });
}));
mostrarPasso(semMovimento ? 5 : 0);

/* ---------- Calculadora da promoção: digita a conta do desconto ---------- */
const calc = $('.calculadora'), visorCalc = $('.calc-visor'), conta = $('#calcConta'), total = $('#calcTotal');
const { oferta, final: finalDaPagina } = window.CONFIG.cursos.simples;
const desconto = Math.round((oferta - finalDaPagina) * 100) / 100;
const numTexto = n => String(n).replace('.', ',');
const sequencia = [...numTexto(oferta), '−', ...numTexto(desconto), '='];
let posicao = 0, relogioCalc = null;
function apertar() {
  if (posicao === 0) { conta.textContent = ''; total.textContent = '0'; visorCalc.classList.remove('pronto'); }
  const t = sequencia[posicao++];
  const tecla = $(`[data-tecla="${t}"]`, calc);
  tecla.classList.add('apertada');
  setTimeout(() => tecla.classList.remove('apertada'), 220);
  if (t === '=') {
    conta.textContent = `${numTexto(oferta)} − ${numTexto(desconto)} =`;
    total.textContent = curto(finalDaPagina);
    visorCalc.classList.add('pronto');
    posicao = 0;
    relogioCalc = setTimeout(apertar, 3600); // deixa o preço parado antes de repetir
    return;
  }
  conta.textContent += t === '−' ? ' − ' : t;
  total.textContent = conta.textContent.split(' − ').pop() || total.textContent;
  relogioCalc = setTimeout(apertar, 380);
}
conta.textContent = `${numTexto(oferta)} − ${numTexto(desconto)} =`;
total.textContent = curto(finalDaPagina);
if (!semMovimento) {
  // só anima enquanto está na tela
  new IntersectionObserver(([item]) => {
    clearTimeout(relogioCalc);
    posicao = 0;
    if (item.isIntersecting) relogioCalc = setTimeout(apertar, 500);
  }, { threshold: .4 }).observe(calc);
}

/* ---------- Explorador de aulas ---------- */
const modulos = $$('.modulo'), abasModulo = $$('[data-modulo]'), busca = $('#buscaAula');
const semAcento = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
let moduloAtivo = 'm1';
function filtrarAulas() {
  const termo = semAcento(busca.value.trim());
  let achadas = 0;
  modulos.forEach(m => {
    let noModulo = 0;
    $$('.aula', m).forEach(a => {
      const mostra = !termo || semAcento(a.textContent).includes(termo);
      a.hidden = !mostra;
      if (mostra) noModulo++;
    });
    m.hidden = termo ? !noModulo : m.id !== moduloAtivo;
    if (termo) achadas += noModulo;
  });
  abasModulo.forEach(b => b.setAttribute('aria-pressed', !termo && b.dataset.modulo === moduloAtivo));
  $('#semAula').hidden = !termo || achadas > 0;
  $('#contagemAulas').textContent = termo && achadas ? `${achadas} ${achadas === 1 ? 'aula encontrada' : 'aulas encontradas'}` : '';
}
abasModulo.forEach(b => b.addEventListener('click', () => {
  moduloAtivo = b.dataset.modulo;
  busca.value = '';
  filtrarAulas();
  const m = $('#' + moduloAtivo);
  m.classList.remove('entrando'); void m.offsetWidth; m.classList.add('entrando');
}));
busca.addEventListener('input', filtrarAulas);
filtrarAulas();

/* ---------- Botões: cor a partir do ponteiro, ímã e onda no toque ---------- */
document.addEventListener('pointermove', e => {
  const b = e.target.closest?.('.botao');
  if (!b || !temMouse.matches) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty('--x', e.clientX - r.left + 'px');
  b.style.setProperty('--y', e.clientY - r.top + 'px');
  if (!semMovimento && b.classList.contains('grande'))
    b.style.translate = `${(e.clientX - r.left - r.width / 2) * .08}px ${(e.clientY - r.top - r.height / 2) * .14}px`;
}, { passive: true });
document.addEventListener('pointerout', e => {
  const b = e.target.closest?.('.botao');
  if (b && !b.contains(e.relatedTarget)) b.style.translate = '';
});
document.addEventListener('pointerdown', e => {
  const b = e.target.closest?.('.botao');
  if (!b || b.disabled || semMovimento) return;
  const r = b.getBoundingClientRect(), onda = document.createElement('span');
  onda.className = 'onda';
  onda.style.left = e.clientX - r.left + 'px';
  onda.style.top = e.clientY - r.top + 'px';
  b.append(onda);
  setTimeout(() => onda.remove(), 700);
});

/* ---------- Um único laço para tudo que depende da rolagem ---------- */
let agendado = false;
function atualizar() { agendado = false; revelar(); moverComRolagem(); rolarBalanco(); }
function agendar() {
  if (agendado) return;
  agendado = true;
  requestAnimationFrame(atualizar);
}
addEventListener('scroll', agendar, { passive: true });
addEventListener('resize', agendar);
addEventListener('load', agendar);
atualizar();
})();
