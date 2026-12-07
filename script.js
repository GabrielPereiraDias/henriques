/* ============================================================
   FOTOS DO PORTFÓLIO
   Salve na pasta img/ com estes nomes. Para ter mais ou menos
   fotos num estilo, mude o número "total".
   ============================================================ */
const PORTFOLIO = [
  { id: 'realismo',   nome: 'Realismo',   total: 7 },
  { id: 'old-school', nome: 'Old School', total: 7 },
  { id: 'fine-line',  nome: 'Fine Line',  total: 7 },
  { id: 'anime',      nome: 'Anime',      total: 7 },
];
const WHATSAPP = '5511977726610';
const MENSAGEM = 'Olá, Henriques! Conheci seu trabalho pelo site e gostaria de solicitar um orçamento para uma tatuagem.';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Foto que não existe: remove a imagem e deixa o espaço reservado */
function watchImage(img) {
  const drop = () => img.remove();
  if (img.complete && img.naturalWidth === 0 && img.loading !== 'lazy') drop();
  else img.addEventListener('error', drop, { once: true });
}
$$('.slot img, .hero__media img').forEach(watchImage);

/* Título ocupa a largura certa com qualquer fonte */
function fitText() {
  $$('[data-fit]').forEach((el, i) => {
    const box = el.parentElement;
    const cs = getComputedStyle(box);
    const width = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    el.style.fontSize = '100px';
    let ratio = 1;
    if (el.closest('.title')) ratio = i === 0 ? (innerWidth >= 1024 ? .86 : 1) : (innerWidth >= 1024 ? .68 : .82);
    let size = 100 * width * ratio / el.offsetWidth;
    if (el.closest('.title')) size = Math.min(size, innerHeight * (innerWidth >= 1024 ? .22 : .17));
    el.style.fontSize = size + 'px';
  });
}
fitText();
document.fonts.ready.then(fitText);
let lastWidth = innerWidth;
addEventListener('resize', () => { if (innerWidth !== lastWidth) { lastWidth = innerWidth; fitText(); } });

/* Rosácea desenhada à agulha (aparece enquanto não há img/hero.jpg) */
(function rosette() {
  const svg = $('.rosette');
  const add = (tag, attrs, delay) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries({ ...attrs, pathLength: 1 }).forEach(([k, v]) => el.setAttribute(k, v));
    el.style.animationDelay = delay + 's';
    svg.append(el);
  };
  [30, 62, 66, 128, 168, 172].forEach((r, i) => add('circle', { r }, i * .18));
  for (let a = 0; a < 360; a += 15) {
    const t = `rotate(${a})`;
    add('path', { d: 'M0-66C26-88 24-112 0-128C-24-112-26-88 0-66', transform: t }, .5 + a / 400);
    add('path', { d: 'M0-128Q8-150 0-168', transform: t }, 1 + a / 400);
    if (a % 30 === 0) add('path', { d: 'M0-30C20-40 18-54 0-62C-18-54-20-40 0-30M0-172L6-184L0-198L-6-184Z', transform: t }, 1.2);
  }
})();

/* Menu e cabeçalho */
const top_ = $('.top'), menu = $('#menu'), burger = $('.burger');
function setMenu(open) {
  menu.classList.toggle('is-open', open);
  top_.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.textContent = open ? 'Fechar' : 'Menu';
}
burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
const onScroll = () => {
  top_.classList.toggle('is-stuck', scrollY > 20);
  /* o botão flutuante some na primeira tela e no contato, onde já há botões */
  const contato = $('#contato').getBoundingClientRect();
  $('.float').classList.toggle('is-hidden', scrollY < innerHeight * .6 || contato.top < innerHeight * .8);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Galeria */
const tabs = $('.tabs'), gallery = $('.gallery');
let current = PORTFOLIO[0], index = 0;
function photo(cat, n, lazy = true) {
  const fig = document.createElement('figure');
  fig.className = 'slot';
  fig.innerHTML = `<span class="slot__hint">${cat.nome} ${n}<small>img/${cat.id}-${n}.jpg</small></span>
    <img src="img/${cat.id}-${n}.jpg" alt="Tatuagem ${cat.nome} por Henriques Brasil" ${lazy ? 'loading="lazy"' : ''} decoding="async">`;
  watchImage($('img', fig));
  return fig;
}
function show(id) {
  current = PORTFOLIO.find(c => c.id === id);
  $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  gallery.replaceChildren(...Array.from({ length: current.total }, (_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Ampliar ${current.nome}, foto ${i + 1}`);
    b.style.animationDelay = i * .06 + 's';
    b.append(photo(current, i + 1));
    b.addEventListener('click', () => open(i));
    return b;
  }));
}
PORTFOLIO.forEach(c => {
  const b = document.createElement('button');
  b.textContent = c.nome;
  b.dataset.id = c.id;
  b.addEventListener('click', () => show(c.id));
  tabs.append(b);
});
show(current.id);
$$('[data-go]').forEach(a => a.addEventListener('click', () => show(a.dataset.go)));

/* Lightbox com setas, teclado e deslizar o dedo */
const box = $('.lightbox'), stage = $('.lightbox__stage');
function open(i) {
  index = (i + current.total) % current.total;
  stage.replaceChildren(photo(current, index + 1, false));
  const img = $('img', stage);
  if (img) img.addEventListener('load', () => stage.replaceChildren(img), { once: true });
  $('.lightbox__bar p').textContent = `${current.nome}, ${index + 1} de ${current.total}`;
  if (!box.open) box.showModal();
}
$('.lightbox__close').addEventListener('click', () => box.close());
$$('[data-step]').forEach(b => b.addEventListener('click', () => open(index + Number(b.dataset.step))));
box.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') open(index + 1);
  if (e.key === 'ArrowLeft') open(index - 1);
});
let startX = 0;
box.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
box.addEventListener('touchend', e => {
  const d = e.changedTouches[0].clientX - startX;
  if (Math.abs(d) > 50) open(index + (d < 0 ? 1 : -1));
});

/* Monta a mensagem do orçamento */
const form = $('.brief'), send = $('#send');
function compose() {
  const data = new FormData(form);
  const extra = [['Estilo', 'estilo'], ['Tamanho', 'tamanho'], ['Parte do corpo', 'local'], ['Ideia', 'ideia']]
    .map(([label, key]) => [label, String(data.get(key) || '').trim()])
    .filter(([, v]) => v)
    .map(([label, v]) => `${label}: ${v}`);
  const text = extra.length ? `${MENSAGEM}\n\n${extra.join('\n')}` : MENSAGEM;
  send.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
}
form.addEventListener('input', compose);
form.addEventListener('submit', e => { e.preventDefault(); send.click(); });

/* Entrada ao rolar e contadores */
const seen = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('is-in');
  seen.unobserve(e.target);
  if (!calm) $$('[data-count]', e.target).forEach(el => {
    const end = Number(el.dataset.count), t0 = performance.now();
    const tick = t => {
      const p = Math.max(0, Math.min((t - t0) / 1400, 1));
      el.textContent = Math.round(end * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}), { threshold: .1 });
$$('.reveal').forEach(el => seen.observe(el));
$('#year').textContent = new Date().getFullYear();
