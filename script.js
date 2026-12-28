document.documentElement.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Faixa sem buracos em telas largas */
document.querySelectorAll('.track span').forEach(s => s.textContent = s.textContent.repeat(3));
document.querySelector('.track').style.animationDuration = '90s';

/* Tema claro/escuro */
const root = document.documentElement;
const themeBtn = document.getElementById('theme');
function setTheme(t) {
  root.dataset.theme = t;
  themeBtn.textContent = t === 'light' ? '☾' : '☀';
  themeBtn.setAttribute('aria-label', t === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro');
}
setTheme(root.dataset.theme || 'dark');
themeBtn.addEventListener('click', () => {
  const t = root.dataset.theme === 'light' ? 'dark' : 'light';
  setTheme(t);
  try { localStorage.setItem('tema', t); } catch {}
});

/* Entrada no scroll */
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  reveals.forEach(el => io.observe(el));
} else reveals.forEach(el => el.classList.add('in'));

/* Borda luminosa que segue o cursor */
document.querySelectorAll('.card').forEach(card => card.addEventListener('pointermove', e => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--x', `${e.clientX - r.left}px`);
  card.style.setProperty('--y', `${e.clientY - r.top}px`);
}));

/* Painel da stack */
const stack = {
  html: ['<main>\n <h1>Sua oferta, clara</h1>\n <a href="#contato">Vamos conversar?</a>\n</main>', 'Estrutura que o Google entende', 'É a base de tudo. O HTML organiza onde cada coisa vai ficar: títulos, textos, imagens e botões. Um HTML bem feito garante que o Google encontre o seu site com facilidade e que qualquer pessoa consiga navegar nele sem se perder.'],
  css: ['.pagina {\n  display: grid;\n  font-size: clamp(1rem, 2vw, 1.2rem);\n}', 'Visual autoral em qualquer tela', 'É o que transforma o esqueleto em uma marca de impacto. Com o CSS, eu controlo as cores, as fontes, o espaço entre os elementos e as animações suaves garantindo que o site fique impecável tanto na tela gigante de um computador quanto no celular.'],
  Js: ['const btn = document.querySelector(".botao");\nbtn.addEventListener("click", () => {\n  btn.textContent = "Abrindo WhatsApp...";\n});', 'Interatividade que responde ao clique', 'É o que dá vida à página. Enquanto o HTML estrutura e o CSS deixa bonito, o JavaScript faz o site reagir de verdade: abas que trocam na hora, animações que acompanham o scroll e botões inteligentes que tornam a navegação mais fluida e intuitiva.'],
  py: ['def otimizar(imagens):\n    for img in imagens:\n        converter(img, "webp")', 'Automação nos bastidores', 'Enquanto o HTML e o CSS cuidam do que o visitante vê, o Python trabalha nos bastidores. Uso ele para automatizar tarefas, otimizar imagens e vídeos (deixando o site muito mais rápido) e conectar o seu site a bancos de dados ou planilhas.'],
  ia: ['ideia = briefing(cliente)\nrascunhos = ia.explorar(ideia)\nfinal = revisar(rascunhos)', 'Mais agilidade, com curadoria', 'A Inteligência Artificial acelera o processo criativo e técnico. Ela me ajuda a estruturar textos persuasivos, testar ideias de layout e resolver problemas complexos mais rápido — o que significa que a sua página fica pronta em menos tempo e com um nível de detalhe muito maior']
};
const tabs = [...document.querySelectorAll('[role=tab]')];
const panel = document.getElementById('panel');
function select(tab) {
  tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
  const [code, title, text] = stack[tab.dataset.k];
  document.getElementById('code').textContent = code;
  document.getElementById('ptitle').textContent = title;
  document.getElementById('ptext').textContent = text;
  panel.setAttribute('aria-labelledby', tab.id);
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => select(tab));
  tab.addEventListener('pointerenter', e => e.pointerType === 'mouse' && select(tab));
  tab.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    next.focus(); select(next);
  });
});

/* Exploded UI: inclinação com o mouse e modo Raio-X */
const stage = document.getElementById('stage');
const scene = stage.querySelector('.scene');
const desktop = matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');
let raf = 0;

function tilt(x, y) {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    scene.style.setProperty('--ry', `${x}deg`);
    scene.style.setProperty('--rx', `${y}deg`);
  });
}
const rest = () => tilt(-10, 6);
rest();

stage.addEventListener('pointermove', e => {
  if (!desktop.matches || reduced) return;
  const r = stage.getBoundingClientRect();
  tilt(((e.clientX - r.left) / r.width - .5) * 24, -((e.clientY - r.top) / r.height - .5) * 18);
});
stage.addEventListener('pointerleave', rest);

const modes = stage.querySelectorAll('[data-mode]');
modes.forEach(btn => btn.addEventListener('click', () => {
  stage.classList.toggle('xray', btn.dataset.mode === 'xray');
  modes.forEach(b => b.setAttribute('aria-pressed', b === btn));
}));

/* Links externos abrem em nova aba */
document.querySelectorAll('a[href^="http"]').forEach(link => {
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
});
