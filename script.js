const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* mobile menu */
const btn = document.getElementById('menu-btn');
const menu = document.getElementById('menu');
btn.addEventListener('click', () => menu.classList.toggle('open'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

document.getElementById('year').textContent = new Date().getFullYear();

/* stagger indices */
document.querySelectorAll('.hero > div:first-child > *').forEach((el, i) => el.style.setProperty('--i', i));
document.querySelectorAll('.chips, .certs, .grid, .coverage').forEach(list =>
  [...list.children].forEach((el, i) => el.style.setProperty('--i', i)));

/* decrypt text effect */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*<>/';
function decrypt(el, duration = 700) {
  if (reduce || el.dataset.dec) return;
  el.dataset.dec = '1';
  const text = el.textContent;
  el.setAttribute('aria-label', text);
  const start = performance.now();
  (function frame(now) {
    const p = Math.min(1, (now - start) / duration);
    const done = Math.floor(p * text.length);
    el.textContent = [...text].map((ch, i) =>
      ch === ' ' || i < done ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join('');
    if (p < 1) requestAnimationFrame(frame); else el.textContent = text;
  })(start);
}
const heroTitle = document.querySelector('.hero h1');
if (heroTitle) setTimeout(() => decrypt(heroTitle, 900), 300);

/* reveal on scroll */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('show');
    const h = e.target.querySelector('h3');
    if (h) decrypt(h);
    io.unobserve(e.target);
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* card spotlight */
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

/* phase rail + scroll progress + section spy */
const PHASES = {
  home: 'Scope', about: 'Recon', education: 'Background', skills: 'Enumeration',
  experience: 'Field work', projects: 'Findings', labs: 'Evidence', writeups: 'Analysis', certs: 'Validation', contact: 'Report'
};

  
const secs = [...document.querySelectorAll('main > section[id]')].filter(s => PHASES[s.id]);

const rail = document.createElement('nav');
rail.className = 'rail';
rail.setAttribute('aria-label', 'Report phases');
rail.innerHTML = secs.map((s, i) =>
  `<a href="#${s.id}" data-id="${s.id}"><i></i><span class="lbl">${String(i).padStart(2, '0')} ${PHASES[s.id]}</span></a>`
).join('') + '<b class="pct">0%</b>';
document.body.appendChild(rail);

const bar = document.createElement('div');
bar.className = 'progress';
document.body.prepend(bar);
const pct = rail.querySelector('.pct');

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    bar.style.setProperty('--p', p);
    pct.textContent = Math.round(p * 100) + '%';
    ticking = false;
  });
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const railLinks = [...rail.querySelectorAll('a')];
const navLinks = [...menu.querySelectorAll('a')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const id = e.target.id;
    railLinks.forEach(a => a.classList.toggle('active', a.dataset.id === id));
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
secs.forEach(s => spy.observe(s));

/* drifting network background */
(function () {
  const c = document.createElement('canvas');
  c.id = 'net';
  c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  const ctx = c.getContext('2d');
  const mouse = { x: -1e4, y: -1e4 };
  let w, h, dpr, nodes = [], lastW = 0, raf;

  function init() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = c.width = Math.round(innerWidth * dpr);
    h = c.height = Math.round(innerHeight * dpr);
    const n = Math.min(70, Math.round(innerWidth * innerHeight / 20000));
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3 * dpr, vy: (Math.random() - 0.5) * 0.3 * dpr
    }));
    lastW = innerWidth;
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const link = 150 * dpr, rep = 120 * dpr;
    for (const n of nodes) {
      if (reduce) continue;
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
      const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < rep && d > 0) { n.x += dx / d * 1.2 * dpr; n.y += dy / d * 1.2 * dpr; }
    }
    ctx.lineWidth = dpr;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < link) {
          ctx.strokeStyle = `rgba(34,211,166,${(1 - d / link) * 0.35})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(34,211,166,.7)';
      ctx.beginPath(); ctx.arc(a.x, a.y, 1.6 * dpr, 0, Math.PI * 2); ctx.fill();
    }
  }

  function loop() { draw(); raf = requestAnimationFrame(loop); }
  init();
  if (reduce) draw(); else loop();

  addEventListener('pointermove', e => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; }, { passive: true });
  addEventListener('resize', () => { if (innerWidth !== lastW) { init(); if (reduce) draw(); } });
  document.addEventListener('visibilitychange', () => {
    if (reduce) return;
    cancelAnimationFrame(raf);
    if (!document.hidden) loop();
  });
})();

/* skills accordion: one category open at a time */
(function () {
  const cats = [...document.querySelectorAll('.skill-cat')];
  if (!cats.length) return;
  const panelOf = b => document.getElementById(b.getAttribute('aria-controls'));
  cats.forEach(b => {
    b.querySelector('.sk-count').textContent = panelOf(b).querySelectorAll('li').length + ' skills';
    b.addEventListener('click', () => {
      const wasOpen = b.getAttribute('aria-expanded') === 'true';
      cats.forEach(o => { o.setAttribute('aria-expanded', 'false'); panelOf(o).hidden = true; });
      if (!wasOpen) { b.setAttribute('aria-expanded', 'true'); panelOf(b).hidden = false; }
    });
  });
})();