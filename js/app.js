// Wires a paper page: language switch, icons, counters, the figure modules, the video, the citation.
// Text in English lives in index.html; Portuguese and Spanish in js/textos.js (data-t keys).
// Each figure[data-cap] has its own module, js/cap-<name>.js, loaded when it comes near the screen.
const F = window.FATOS;
const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOCALE = { en: 'en-US', pt: 'pt-BR', es: 'es-AR' };
const LINGUAS = ['en', 'pt', 'es'];
const CHAVE = 'lingua-' + (F.paper.slug || 'paper');

let lingua = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (LINGUAS.includes(q)) return q;
  try { const s = localStorage.getItem(CHAVE); if (LINGUAS.includes(s)) return s; } catch (e) {}
  return 'en';
})();

const fmt = (n, casas = 0) => new Intl.NumberFormat(LOCALE[lingua], { minimumFractionDigits: casas, maximumFractionDigits: casas, useGrouping: 'always' }).format(n);
const t = (k) => (lingua !== 'en' && window.TEXTOS[lingua] && window.TEXTOS[lingua][k]) || (window.TEXTOS.en && window.TEXTOS.en[k]) || '';

for (const el of document.querySelectorAll('[data-icone]')) {
  el.insertAdjacentHTML('afterbegin', window.ICONE(el.dataset.icone, el.classList.contains('orcid') ? 19 : 17));
}

const topo = document.getElementById('topo');
const aoRolar = () => topo.classList.toggle('rolou', window.scrollY > 8);
window.addEventListener('scroll', aoRolar, { passive: true });
aoRolar();
const linksNav = [...document.querySelectorAll('.topo nav a')];
const navObs = new IntersectionObserver((es) => {
  for (const e of es) if (e.isIntersecting) linksNav.forEach(a => a.classList.toggle('atual', a.getAttribute('href') === '#' + e.target.id));
}, { rootMargin: '-45% 0px -50% 0px' });
linksNav.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean).forEach(s => navObs.observe(s));

// counters run from zero when they come into view
function contar(el, duracao = 1400) {
  const alvo = parseFloat(el.dataset.ate), casas = parseInt(el.dataset.casas || '0', 10), suf = el.dataset.sufixo || '';
  if (reduzido) { el.textContent = fmt(alvo, casas) + suf; return; }
  const t0 = performance.now();
  const passo = (agora) => {
    const p = Math.min(1, (agora - t0) / duracao);
    el.textContent = fmt(alvo * (1 - Math.pow(1 - p, 3)), casas) + suf;
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}
const aoVer = new IntersectionObserver((es) => {
  for (const e of es) {
    if (!e.isIntersecting) continue;
    e.target.classList.add('anima');
    for (const c of e.target.querySelectorAll('.contador')) contar(c);
    aoVer.unobserve(e.target);
  }
}, { threshold: 0.3 });
document.querySelectorAll('[data-anima]').forEach(el => aoVer.observe(el));

// figure modules
const ouvintesLingua = [];
const site = {
  get lingua() { return lingua; },
  locale: () => LOCALE[lingua],
  fmt: (n, casas = 0) => fmt(n, casas),
  reduzido,
  fatos: F,
  icone: (id, tam) => window.ICONE(id, tam),
  aoTrocarLingua: (fn) => { ouvintesLingua.push(fn); },
  css: (nome) => {
    if (document.querySelector(`link[data-cap-css="${nome}"]`)) return Promise.resolve();
    return new Promise((ok) => {
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = `css/${nome}.css`; l.dataset.capCss = nome;
      l.onload = ok; l.onerror = ok;
      document.head.appendChild(l);
    });
  },
};
window.SITE = site;
const capObs = new IntersectionObserver((es) => {
  for (const e of es) {
    if (!e.isIntersecting) continue;
    capObs.unobserve(e.target);
    const nome = e.target.dataset.cap;
    import(`./cap-${nome}.js`).then(m => m.iniciar && m.iniciar(e.target, site))
      .catch(err => console.error(`figure ${nome}:`, err));
  }
}, { rootMargin: '700px 0px' });
document.querySelectorAll('[data-cap]').forEach(el => capObs.observe(el));

// the video follows the page language (files: assets/video/<slug>-<lang>.mp4, .vtt, .jpg)
const filme = document.getElementById('filme');
const NOME_LINGUA = { en: 'English', pt: 'Português', es: 'Español' };
function videoNaLingua() {
  if (!filme) return;
  const base = `assets/video/${F.paper.slug}-${lingua}`;
  const fonte = filme.querySelector('source');
  if (fonte.getAttribute('src') === base + '.mp4') return;
  const tocando = !filme.paused;
  filme.pause();
  filme.poster = base + '.jpg';
  fonte.src = base + '.mp4';
  const trilha = filme.querySelector('track');
  trilha.src = base + '.vtt'; trilha.srclang = lingua; trilha.label = NOME_LINGUA[lingua];
  filme.load();
  if (tocando) filme.play().catch(() => {});
}
// the video section, its nav link and its button show only once the file of the page language exists
async function conferirVideo() {
  const secao = document.getElementById('video');
  if (!secao || !filme) return;
  let existe = false;
  try { existe = (await fetch(`assets/video/${F.paper.slug}-${lingua}.mp4`, { method: 'HEAD' })).ok; } catch (e) {}
  secao.hidden = !existe;
  document.querySelectorAll('a[href="#video"]').forEach(a => { a.style.display = existe ? '' : 'none'; });
  if (existe) videoNaLingua();
}

function relacionados() {
  const lista = document.getElementById('lista-relacionados');
  if (!lista) return;
  lista.innerHTML = F.related.map(r =>
    `<li><em>${r.title}</em>, ${r.venue}. <a href="${r.paper}">${t('link-artigo')}</a>${r.page ? ` &middot; <a href="${r.page}">${t('link-site')}</a>` : ''}${r.code ? ` &middot; <a href="${r.code}">${t('link-codigo')}</a>` : ''}</li>`).join('');
}

// language switch in the top bar
const originais = new Map(), originaisAria = new Map();
function aplicarLingua(l, inicial) {
  lingua = l;
  for (const el of document.querySelectorAll('[data-t]')) {
    if (!originais.has(el)) originais.set(el, el.innerHTML);
    const k = el.dataset.t;
    const novo = l === 'en' ? originais.get(el) : ((window.TEXTOS[l] && window.TEXTOS[l][k]) || originais.get(el));
    if (el.innerHTML !== novo) {
      el.innerHTML = novo;
      if (el.closest('.anima') || reduzido) el.querySelectorAll('.contador').forEach(c => {
        c.textContent = fmt(parseFloat(c.dataset.ate), parseInt(c.dataset.casas || '0', 10)) + (c.dataset.sufixo || '');
      });
    }
  }
  for (const el of document.querySelectorAll('[data-ta]')) {
    if (!originaisAria.has(el)) originaisAria.set(el, el.getAttribute('aria-label'));
    const k = el.dataset.ta;
    el.setAttribute('aria-label', l === 'en' ? originaisAria.get(el) : ((window.TEXTOS[l] && window.TEXTOS[l][k]) || originaisAria.get(el)));
  }
  document.documentElement.lang = l === 'pt' ? 'pt-BR' : l;
  document.querySelectorAll('.linguas button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lingua === l)));
  relacionados();
  conferirVideo();
  for (const fn of ouvintesLingua) { try { fn(l); } catch (e) { console.error(e); } }
  if (!inicial) {
    try { localStorage.setItem(CHAVE, l); } catch (e) {}
    const u = new URL(location.href);
    if (l === 'en') u.searchParams.delete('lang'); else u.searchParams.set('lang', l);
    history.replaceState(null, '', u);
  }
}
document.querySelectorAll('.linguas button').forEach(b => b.addEventListener('click', () => aplicarLingua(b.dataset.lingua)));
aplicarLingua(lingua, true);

// citation
document.getElementById('bibtex-texto').textContent = F.paper.bibtex;
const copiar = document.getElementById('copiar');
copiar.addEventListener('click', async () => {
  const rotulo = copiar.querySelector('[data-t]');
  try {
    await navigator.clipboard.writeText(F.paper.bibtex);
    const antes = rotulo.innerHTML;
    rotulo.textContent = t('copiado');
    setTimeout(() => { rotulo.innerHTML = antes; }, 1800);
  } catch (e) {
    const sel = window.getSelection(); const r = document.createRange();
    r.selectNodeContents(document.getElementById('bibtex-texto')); sel.removeAllRanges(); sel.addRange(r);
  }
});
