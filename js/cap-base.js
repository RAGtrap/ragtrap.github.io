// Shared plumbing for the four figures: loads GSAP from vendor/, builds the frame (stage, replay button, text
// alternative, caption), starts the timeline when the figure is on screen, pauses it when it leaves, rebuilds on
// resize and on language change, and shows the finished picture without motion when the visitor asks for it.
// Each figure module only says how to draw itself (montar) and how to animate (animar).

export function carregarGsap() {
  if (window.gsap) return Promise.resolve(window.gsap);
  if (window.__gsapPromessa) return window.__gsapPromessa;
  window.__gsapPromessa = new Promise((ok, falha) => {
    const fim = () => (window.gsap ? ok(window.gsap) : falha(new Error('gsap')));
    const ja = document.querySelector('script[src*="gsap.min.js"]');
    if (ja) { ja.addEventListener('load', fim); ja.addEventListener('error', falha); return; }
    const s = document.createElement('script');
    s.src = 'vendor/gsap.min.js'; s.onload = fim; s.onerror = falha;
    document.head.appendChild(s);
  });
  return window.__gsapPromessa;
}

// small seeded random generator, so every visit draws the same picture
export function semente(n) {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// counts a number up inside a timeline; the text is set to the first value at once, so nothing stale is shown
export function contar(tl, el, alvo, pos, dur, formatar, ease) {
  if (!el) return;
  const o = { v: 0 };
  el.textContent = formatar(0);
  tl.to(o, {
    v: alvo, duration: dur, ease: ease || 'power2.out',
    onUpdate() { el.textContent = formatar(Math.round(o.v)); },
    onComplete() { el.textContent = formatar(alvo); },
  }, pos);
}

export function desenharTraco(tl, els, dur, pos, passo) {
  for (const el of els) {
    const len = el.getTotalLength ? el.getTotalLength() : 100;
    el.style.strokeDasharray = len; el.style.strokeDashoffset = len;
  }
  if (els.length) tl.to(els, { strokeDashoffset: 0, duration: dur, ease: 'power1.inOut', stagger: passo || 0 }, pos);
}

/* cfg = {
     nome, css: ['cap-x'], dic: { en, pt, es },
     bucket(W) -> string            layout name; the figure is rebuilt when it changes
     montar({ vista, W, t, site, bucket }) -> refs     draws the figure, returns what animar needs
     animar({ gsap, vista, refs, t, site, bucket }) -> timeline (paused)
     final({ refs, vista, t })      the finished picture, used with reduced motion and when no GSAP
     texto: ({ t, site }) -> { alt, legenda }
   } */
export async function ligar(figura, site, cfg) {
  await Promise.all(['cap-base', ...cfg.css].map((n) => site.css(n)));
  figura.classList.add('cc-fig', 'cc-' + cfg.nome);
  figura.innerHTML = `<div class="cc-palco"><div class="cc-vista cc-preparando"></div></div>` +
    `<p class="cc-sr"></p><button class="cc-replay" type="button"></button><figcaption class="cc-legenda"></figcaption>`;
  const palco = figura.querySelector('.cc-palco');
  const vista = figura.querySelector('.cc-vista');
  const botao = figura.querySelector('.cc-replay');
  const sr = figura.querySelector('.cc-sr');
  const legenda = figura.querySelector('.cc-legenda');
  const T = () => cfg.dic[site.lingua] || cfg.dic.en;

  let gsap = null, tl = null, refs = null, comecou = false, bucket = null, largura = 0;
  botao.addEventListener('click', () => { if (tl) { tl.timeScale(1); tl.restart(); } });

  function montar() {
    const t = T();
    largura = Math.max(240, palco.clientWidth || figura.clientWidth || 800);
    bucket = cfg.bucket(largura);
    vista.className = 'cc-vista cc-preparando cc-b-' + bucket + (cfg.classe ? ' ' + cfg.classe : '') + (site.reduzido ? ' cc-estatico' : '');
    vista.innerHTML = '';
    refs = cfg.montar({ vista, W: largura, t, site, bucket });
    const x = cfg.texto({ t, site });
    sr.textContent = x.alt; legenda.textContent = x.legenda;
    botao.textContent = t.replay;
    botao.insertAdjacentHTML('afterbegin', site.icone('rotate-ccw', 15));
  }

  function animar() {
    if (tl) { tl.kill(); tl = null; }
    figura._tl = null;
    if (!gsap || site.reduzido) {
      cfg.final({ refs, vista, t: T(), site });
      vista.classList.remove('cc-preparando');
      if (site.reduzido) vista.classList.add('cc-estatico');
      return;
    }
    tl = cfg.animar({ gsap, vista, refs, t: T(), site, bucket });
    tl.paused(true);
    figura._tl = tl;
    vista.classList.remove('cc-preparando');
    if (comecou) tl.play(0);
  }

  let visivel = false;
  const observador = new IntersectionObserver((es) => {
    for (const e of es) {
      visivel = e.isIntersecting;
      if (!tl) continue;
      if (visivel && !comecou) { comecou = true; tl.play(0); }
      else if (comecou && tl.progress() < 1) tl.paused(!visivel);
    }
  }, { threshold: 0.15 });

  montar();
  try { gsap = await carregarGsap(); } catch (err) { console.warn(cfg.nome + ': no animation', err); }
  animar();
  observador.observe(figura);

  let espera = 0;
  const refazer = () => {
    const fim = !comecou || (tl && tl.progress() === 1) || site.reduzido;
    montar(); animar();
    if (fim && tl) tl.progress(1);
  };
  new ResizeObserver(() => {
    const W = palco.clientWidth;
    if (!W) return;
    if (Math.abs(W - largura) < 8 && cfg.bucket(W) === bucket) return;
    clearTimeout(espera);
    espera = setTimeout(refazer, 160);
  }).observe(palco);
  site.aoTrocarLingua(refazer);
}
