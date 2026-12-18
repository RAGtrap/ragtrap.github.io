// Result 1. A race with a zooming camera. Three runners trace one suspect passage and all run at the same speed on
// the same clock: RAGtrap (one hash lookup), RAGOrigin (two scoring requests to a proxy model) and RAGForensics (one
// language-model classification). RAGtrap finishes at 78.7 microseconds while the other two run off the end of the
// ruler. The ruler then zooms out, first to milliseconds, where RAGOrigin finishes at 64.5 ms and RAGtrap shrinks to
// a tick, then to seconds, where RAGForensics finishes at 1.7 s. The bars are drawn to scale at every moment. The
// model requests for the 1,000 suspects (0, 2,000 and 1,000) and the multipliers over the lookup latency (819 and
// 21,026, which the paper states) appear at the end. Numbers are the paper's (Exp. 1, the attribution cost table).
// The numbers that tick while the race runs are only the stopwatch.
import { ligar, esc } from './cap-base.js';

const DIC = {
  en: {
    titulo: 'Time to trace one suspect passage', zoom: 'Zoom out',
    tipos: ['content-hash lookup', 'proxy-model scores', 'LLM classification'],
    reqLab: 'model requests',
    replay: 'Play again',
    legenda: 'Bars are drawn to scale and the ruler zooms out twice. At the end the RAGtrap bar is too short to see, so a tick marks it. The multiplier is each latency over the lookup latency. Requests are counted over the same 1,000 suspects.',
    dica: (n) => `<b>${n.nome}</b> ${n.lat} per suspect, ${n.req} model requests for the 1,000 suspects${n.vezes > 1 ? `, ${n.vezes}\u00d7 the lookup latency` : ''}.`,
    alt: 'Three runners trace one suspect passage on the same clock. RAGtrap, one hash lookup, finishes in 78.7 microseconds. The ruler zooms out and RAGOrigin finishes in 64.5 milliseconds, then it zooms out again and RAGForensics finishes in 1.7 seconds. RAGtrap needs 0 model requests, RAGOrigin 2,000 and RAGForensics 1,000, for the same 1,000 suspects. The latencies are 819 and 21,026 times the lookup latency.',
  },
  pt: {
    titulo: 'Tempo para rastrear um trecho suspeito', zoom: 'Afastar',
    tipos: ['consulta por hash do conteúdo', 'pontuações de um modelo proxy', 'classificação por LLM'],
    reqLab: 'requisições ao modelo',
    replay: 'Ver de novo',
    legenda: 'As barras estão em escala e a régua se afasta duas vezes. No fim, a barra do RAGtrap é curta demais para ser vista, e um traço a marca. O multiplicador é cada latência dividida pela latência da consulta. As requisições são contadas nos mesmos 1.000 suspeitos.',
    dica: (n) => `<b>${n.nome}</b> ${n.lat} por suspeito, ${n.req} requisições ao modelo para os 1.000 suspeitos${n.vezes > 1 ? `, ${n.vezes}\u00d7 a latência da consulta` : ''}.`,
    alt: 'Três corredores rastreiam um trecho suspeito no mesmo relógio. O RAGtrap, uma consulta de hash, termina em 78,7 microssegundos. A régua se afasta e o RAGOrigin termina em 64,5 milissegundos, depois se afasta de novo e o RAGForensics termina em 1,7 segundo. O RAGtrap precisa de 0 requisições ao modelo, o RAGOrigin de 2.000 e o RAGForensics de 1.000, para os mesmos 1.000 suspeitos. As latências são 819 e 21.026 vezes a da consulta.',
  },
  es: {
    titulo: 'Tiempo para rastrear un pasaje sospechoso', zoom: 'Alejar',
    tipos: ['consulta por hash del contenido', 'puntuaciones de un modelo proxy', 'clasificación por LLM'],
    reqLab: 'solicitudes al modelo',
    replay: 'Ver otra vez',
    legenda: 'Las barras están a escala y la regla se aleja dos veces. Al final, la barra de RAGtrap es demasiado corta para verse, y una marca la señala. El multiplicador es cada latencia sobre la latencia de la consulta. Las solicitudes se cuentan sobre los mismos 1.000 sospechosos.',
    dica: (n) => `<b>${n.nome}</b> ${n.lat} por sospechoso, ${n.req} solicitudes al modelo para los 1.000 sospechosos${n.vezes > 1 ? `, ${n.vezes}\u00d7 la latencia de la consulta` : ''}.`,
    alt: 'Tres corredores rastrean un pasaje sospechoso con el mismo reloj. RAGtrap, una consulta de hash, termina en 78,7 microsegundos. La regla se aleja y RAGOrigin termina en 64,5 milisegundos, luego se aleja otra vez y RAGForensics termina en 1,7 segundos. RAGtrap necesita 0 solicitudes al modelo, RAGOrigin 2.000 y RAGForensics 1.000, para los mismos 1.000 sospechosos. Las latencias son 819 y 21.026 veces la de la consulta.',
  },
};

const lerpLog = (a, b, u) => a * Math.pow(b / a, u);

export function iniciar(figura, site) {
  const T = site.fatos.trace;
  // latencies in microseconds
  const LANES = [
    { k: 'rt', nome: 'RAGtrap', lat: T.ragtrap.latencyUs, req: T.ragtrap.requests, vezes: T.ragtrap.times },
    { k: 'ro', nome: 'RAGOrigin', lat: T.ragorigin.latencyMs * 1000, req: T.ragorigin.requests, vezes: T.ragorigin.times },
    { k: 'bl', nome: 'RAGForensics', lat: T.ragforensics.latencyS * 1e6, req: T.ragforensics.requests, vezes: T.ragforensics.times },
  ];
  const REQMAX = Math.max(...LANES.map((l) => l.req));
  const D1 = 100, D2 = 100000, D3 = 2000000;
  let P = null, refs = null;

  const tempo = (us) => {
    if (us < 1000) return { v: us, un: 'µs', c: us < 100 ? 1 : 0 };
    if (us < 1e6) { const ms = us / 1000; return { v: ms, un: 'ms', c: ms < 100 ? 1 : 0 }; }
    return { v: us / 1e6, un: 's', c: 1 };
  };
  const texto = (us) => { const q = tempo(us); return site.fmt(q.v, q.c) + '\u2009' + q.un; };

  function estado() {
    // the clock tau and the width D of the ruler, from the three phase parameters
    if (P.u3 > 0) return { tau: lerpLog(LANES[1].lat, LANES[2].lat, P.u3), D: lerpLog(D2, D3, P.u3) };
    if (P.u2 > 0) return { tau: lerpLog(D1, LANES[1].lat, P.u2), D: lerpLog(D1, D2, P.u2) };
    return { tau: D1 * P.u1, D: D1 };
  }

  function aplicar() {
    if (!refs) return;
    const { tau, D } = estado();
    LANES.forEach((L, i) => {
      const r = refs.lanes[i];
      const v = Math.min(L.lat, tau);
      const frac = v / D;
      r.barra.style.width = (Math.min(1, frac) * 100).toFixed(3) + '%';
      r.barra.style.opacity = v > 0 ? 1 : 0;
      r.lat.textContent = v > 0 ? texto(v) : site.fmt(0, 1) + '\u2009µs';
      r.reqBarra.style.width = (P.req * (L.req / REQMAX) * 100).toFixed(2) + '%';
      r.reqN.textContent = site.fmt(Math.round(L.req * P.req));
      r.vezes.style.opacity = P.chips;
      r.vezes.style.transform = `translateY(${((1 - P.chips) * 6).toFixed(1)}px)`;
    });
    // ruler: the unit set that matches the zoom fades in after the old one is gone, so labels never overlap
    const f = (x) => Math.max(0, Math.min(1, x));
    const w = [
      P.u2 <= 0 ? 1 : f(1 - 2 * P.u2),
      P.u3 > 0 ? f(1 - 2 * P.u3) : f(2 * P.u2 - 1),
      f(2 * P.u3 - 1),
    ];
    refs.reguas.forEach((g, i) => { g.style.opacity = w[i]; });
    refs.zoom.style.opacity = (P.u2 > 0 && P.u2 < 1) || (P.u3 > 0 && P.u3 < 1) ? 1 : 0;
  }

  const cfg = {
    nome: 'r1', css: ['cap-r1'], dic: DIC, classe: 'cc-placa',
    bucket: (W) => (W >= 600 ? 'largo' : 'estreito'),
    texto: ({ t }) => ({ alt: t.alt, legenda: t.legenda }),

    montar({ vista, t }) {
      const conj = [
        { un: 'µs', marcas: ['0', '20', '40', '60', '80', '100'] },
        { un: 'ms', marcas: ['0', '20', '40', '60', '80', '100'] },
        { un: 's', marcas: ['0', '0.5', '1', '1.5', '2'] },
      ];
      const fmtMarca = (m) => site.fmt(parseFloat(m), m.includes('.') ? 1 : 0);
      vista.innerHTML = `
        <div class="r1-cab"><span class="r1-titulo">${esc(t.titulo)}</span><span class="r1-zoom">${site.icone('scan-search', 16)}<span>${esc(t.zoom)}</span></span></div>
        <div class="r1-grade">
          ${LANES.map((L, i) => `
          <div class="r1-lane r1-l-${L.k}" data-i="${i}" style="--r:${1 + 2 * i}">
            <div class="r1-nome"><b>${L.nome}</b><span>${esc(t.tipos[i])}</span></div>
            <div class="r1-pista"><div class="r1-barra"></div></div>
            <div class="r1-dado"><b class="r1-lat cc-num"></b><em class="r1-vezes cc-num">${site.fmt(L.vezes)}\u00d7</em></div>
            <div class="r1-req"><div class="r1-req-trilho"><div class="r1-req-barra"></div></div><div class="r1-req-dado"><b class="r1-req-n cc-num"></b><span class="r1-req-lab">${esc(t.reqLab)}</span></div></div>
          </div>`).join('')}
          <div class="r1-regua" style="grid-row:7">
            ${conj.map((c, i) => `<div class="r1-regua-g">${c.marcas.map((m, j) => `<span style="left:${(100 * j / (c.marcas.length - 1)).toFixed(2)}%" class="${j === c.marcas.length - 1 ? 'fim' : ''}">${fmtMarca(m)}${j === c.marcas.length - 1 ? '\u2009' + c.un : ''}</span>`).join('')}</div>`).join('')}
          </div>
        </div>
        <div class="cc-dica" role="tooltip" hidden></div>`;
      refs = {
        lanes: [...vista.querySelectorAll('.r1-lane')].map((l) => ({
          el: l, barra: l.querySelector('.r1-barra'), lat: l.querySelector('.r1-lat'), vezes: l.querySelector('.r1-vezes'),
          reqBarra: l.querySelector('.r1-req-barra'), reqN: l.querySelector('.r1-req-n'),
        })),
        reguas: [...vista.querySelectorAll('.r1-regua-g')],
        zoom: vista.querySelector('.r1-zoom'),
        cab: vista.querySelector('.r1-cab'),
      };
      P = { u1: 1, u2: 1, u3: 1, req: 1, chips: 1 };
      aplicar();
      // tips
      const dica = vista.querySelector('.cc-dica');
      refs.lanes.forEach((r, i) => {
        const L = LANES[i];
        const mostrar = () => {
          dica.innerHTML = t.dica({ nome: L.nome, lat: texto(L.lat), req: site.fmt(L.req), vezes: site.fmt(L.vezes) });
          dica.hidden = false;
          const q = vista.getBoundingClientRect(), a = r.barra.parentElement.getBoundingClientRect();
          dica.style.left = '50%'; dica.style.top = (a.top - q.top + a.height / 2).toFixed(0) + 'px';
          dica.style.transform = 'translate(-50%, -115%)';
        };
        r.el.addEventListener('pointerenter', mostrar);
        r.el.addEventListener('pointerleave', () => { dica.hidden = true; });
      });
      return refs;
    },

    final() {
      P = { u1: 1, u2: 1, u3: 1, req: 1, chips: 1 };
      aplicar();
    },

    animar({ gsap }) {
      P = { u1: 0, u2: 0, u3: 0, req: 0, chips: 0 };
      aplicar();
      const tl = gsap.timeline({ paused: true, onUpdate: aplicar });
      const lanes = refs.lanes.map((r) => r.el);
      gsap.set(lanes, { opacity: 0, y: 10 });
      gsap.set(refs.cab, { opacity: 0 });
      tl.to(refs.cab, { opacity: 1, duration: 0.5 }, 0);
      tl.to(lanes, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.1 }, 0.1);
      // the race, all three on the same clock
      tl.to(P, { u1: 1, duration: 1.1, ease: 'none' }, 0.9);
      // first zoom, to milliseconds: RAGOrigin finishes
      tl.to(P, { u2: 1, duration: 2.0, ease: 'power1.inOut' }, 2.4);
      // second zoom, to seconds: RAGForensics finishes
      tl.to(P, { u3: 1, duration: 2.0, ease: 'power1.inOut' }, 4.9);
      // the cost in model requests, then the multipliers
      tl.to(P, { req: 1, duration: 1.2, ease: 'power2.out' }, 7.2);
      tl.to(P, { chips: 1, duration: 0.6, ease: 'power2.out' }, 8.1);
      return tl;
    },
  };
  ligar(figura, site, cfg);
}
