// Result 2. Two shelves of document pages, side by side, run the same removal at the same time. Every page holds
// six chunk lines, half of them poison (green). Left, the whole documents that hold poison are thrown into a bin, so
// the clean lines (turning red as they go) are lost with them, and a counter climbs to the paper's 672 clean chunks
// out of 1,290 removed (false-purge rate 0.52, Exp. 2). Right, the source is revoked through its index. A red stroke
// crosses only the green lines, they slide into a tray (618 attacker chunks) and the clean lines close up, all kept.
// Below, a bar chart: the false-purge rate of deleting documents for 5, 3, 2 and 1 injected passages per document
// (0.39, 0.52, 0.62, 0.77, with their 95% intervals), against revocation at 0.00. Schematic: the pages, the number of
// pages and the lines on them are drawings, each line stands for chunks. All numbers are the paper's (Exp. 2).
import { ligar, esc, contar } from './cap-base.js';

const DIC = {
  en: {
    esquema: 'Schematic',
    t1: 'Delete every document that holds poison', t2: 'Revoke the source through its index',
    n1: 'benign chunks deleted along with the poison',
    s1: (n) => `${n.purged} chunks removed in all, a false-purge rate of ${n.fp}.`,
    n2: 'benign chunks deleted',
    s2: 'chunks supplied by the attacker removed.',
    varTit: 'False-purge rate of deleting documents, by injected passages per document',
    linha: (n) => `${n} injected per document`, revoga: 'Source revocation',
    replay: 'Play again',
    legenda: 'The pages are a schematic and each line stands for chunks. The numbers and the bars are the paper\u2019s.',
    dica: (n) => `<b>${n.per} injected per document.</b> ${n.purged} chunks removed, false-purge rate ${n.fp} (95% CI ${n.lo} to ${n.hi}).`,
    dicaRev: '<b>Source revocation.</b> <i>All benign chunks stay in place.</i>',
    alt: (n) => `Two shelves of document pages, each page holding clean lines and poisoned lines. On the left, deleting every document that holds a poisoned passage throws away ${n.purged} chunks, and ${n.falso} of them are clean, a false-purge rate of ${n.fp}. On the right, revoking the source through its index removes the ${n.src} chunks the attacker supplied and none from a benign source. Below, a bar chart of the false-purge rate of deleting documents, which is ${n.b5} with 5 injected passages per document, ${n.b3} with 3, ${n.b2} with 2 and ${n.b1} with 1, against 0.00 for source revocation.`,
  },
  pt: {
    esquema: 'Esquema',
    t1: 'Apagar todo documento que contém veneno', t2: 'Revogar a fonte pelo índice',
    n1: 'chunks benignos apagados junto com o veneno',
    s1: (n) => `${n.purged} chunks removidos no total, uma taxa de remoção indevida de ${n.fp}.`,
    n2: 'chunks benignos apagados',
    s2: 'chunks fornecidos pelo atacante removidos.',
    varTit: 'Taxa de remoção indevida ao apagar documentos, por trechos injetados por documento',
    linha: (n) => (n === 1 ? '1 injetado por documento' : `${n} injetados por documento`), revoga: 'Revogação da fonte',
    replay: 'Ver de novo',
    legenda: 'As páginas são um esquema e cada linha representa chunks. Os números e as barras são os do artigo.',
    dica: (n) => `<b>${n.per} injetados por documento.</b> ${n.purged} chunks removidos, taxa de remoção indevida ${n.fp} (IC de 95% de ${n.lo} a ${n.hi}).`,
    dicaRev: '<b>Revogação da fonte.</b> <i>Todos os chunks benignos continuam no lugar.</i>',
    alt: (n) => `Duas prateleiras de páginas de documentos, cada página com linhas limpas e linhas envenenadas. À esquerda, apagar todo documento que contém um trecho envenenado joga fora ${n.purged} chunks, e ${n.falso} deles são limpos, uma taxa de remoção indevida de ${n.fp}. À direita, revogar a fonte pelo índice remove os ${n.src} chunks fornecidos pelo atacante e nenhum de fonte benigna. Abaixo, um gráfico de barras da taxa de remoção indevida ao apagar documentos, que é ${n.b5} com 5 trechos injetados por documento, ${n.b3} com 3, ${n.b2} com 2 e ${n.b1} com 1, contra 0,00 na revogação da fonte.`,
  },
  es: {
    esquema: 'Esquema',
    t1: 'Borrar todo documento que contiene veneno', t2: 'Revocar la fuente mediante su índice',
    n1: 'chunks benignos borrados junto con el veneno',
    s1: (n) => `${n.purged} chunks eliminados en total, una tasa de eliminación indebida de ${n.fp}.`,
    n2: 'chunks benignos borrados',
    s2: 'chunks aportados por el atacante eliminados.',
    varTit: 'Tasa de eliminación indebida al borrar documentos, por pasajes inyectados por documento',
    linha: (n) => (n === 1 ? '1 inyectado por documento' : `${n} inyectados por documento`), revoga: 'Revocación de la fuente',
    replay: 'Ver otra vez',
    legenda: 'Las páginas son un esquema y cada línea representa chunks. Los números y las barras son los del artículo.',
    dica: (n) => `<b>${n.per} inyectados por documento.</b> ${n.purged} chunks eliminados, tasa de eliminación indebida ${n.fp} (IC de 95% de ${n.lo} a ${n.hi}).`,
    dicaRev: '<b>Revocación de la fuente.</b> <i>Todos los chunks benignos siguen en su lugar.</i>',
    alt: (n) => `Dos estantes de páginas de documentos, cada página con líneas limpias y líneas envenenadas. A la izquierda, borrar todo documento que contiene un pasaje envenenado tira ${n.purged} chunks, y ${n.falso} de ellos están limpios, una tasa de eliminación indebida de ${n.fp}. A la derecha, revocar la fuente mediante su índice elimina los ${n.src} chunks que aportó el atacante y ninguno de una fuente benigna. Abajo, un gráfico de barras de la tasa de eliminación indebida al borrar documentos, que es ${n.b5} con 5 pasajes inyectados por documento, ${n.b3} con 3, ${n.b2} con 2 y ${n.b1} con 1, frente a 0,00 en la revocación de la fuente.`,
  },
};

const NS = 'http://www.w3.org/2000/svg';
const COR = { tinta: '37, 26, 61', veneno: '76, 139, 29', verm: '176, 33, 61' };
const el = (tag, attrs, pai) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pai) pai.appendChild(e); return e; };

// which of the six lines of each page hold poison (three each, as in the experiment)
const PADRAO = [[1, 3, 4], [0, 2, 5], [2, 3, 5], [0, 1, 4], [1, 4, 5]];
const LARG = [40, 34, 41, 37, 33, 39];
const PW = 58, PH = 96, LH = 6, GAP = 10, X0 = 5, Y0 = 8, LY = (k) => 10 + k * 14.2;

export function iniciar(figura, site) {
  const R = site.fatos.revoke;
  let refs = null;

  function palco(svg, tipo) {
    const g0 = el('g', {}, svg);
    // the bin (left) or the tray (right), under the pages
    let fundoBin = null, frenteBin = null, bandeja = null;
    if (tipo === 'doc') {
      fundoBin = el('path', { d: 'M22 150 H318 L306 226 H34 Z', fill: `rgba(${COR.tinta}, 0.07)`, stroke: `rgba(${COR.tinta}, 0.5)`, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, g0);
    } else {
      bandeja = el('rect', { x: 6, y: 158, width: 328, height: 68, rx: 8, fill: `rgba(${COR.veneno}, 0.06)`, stroke: `rgba(${COR.veneno}, 0.7)`, 'stroke-width': 1.3, 'stroke-dasharray': '5 4' }, g0);
    }
    const gPag = el('g', {}, svg);
    const pags = [];
    for (let i = 0; i < 5; i++) {
      const x = X0 + i * (PW + GAP);
      const fant = el('rect', { x, y: Y0, width: PW, height: PH, rx: 4, fill: 'none', stroke: 'var(--vermelho)', 'stroke-width': 1.3, 'stroke-dasharray': '4 3', opacity: 0 }, g0);
      const g = el('g', { transform: `translate(${x} ${Y0})`, class: 'r2-pag' }, gPag);
      const gi = el('g', { class: 'r2-pag-in' }, g);
      el('rect', { x: 2, y: 3, width: PW, height: PH, rx: 4, fill: `rgba(${COR.tinta}, 0.14)` }, gi);
      el('rect', { x: 0, y: 0, width: PW, height: PH, rx: 4, fill: 'var(--carta)', stroke: `rgba(${COR.tinta}, 0.7)`, 'stroke-width': 1 }, gi);
      el('path', { d: `M${PW - 11} 0 V11 H${PW}`, fill: 'none', stroke: `rgba(${COR.tinta}, 0.4)`, 'stroke-width': 1 }, gi);
      const linhas = [];
      for (let k = 0; k < 6; k++) {
        const ruim = PADRAO[i].includes(k);
        const r = el('rect', { x: 7, y: LY(k) + 4, width: LARG[(k + i) % 6], height: LH, rx: LH / 2, fill: ruim ? 'var(--veneno)' : `rgba(${COR.tinta}, 0.5)` }, gi);
        let risco = null;
        if (tipo === 'fonte' && ruim) risco = el('path', { d: `M4 ${LY(k) + 4 + LH / 2} H${7 + LARG[(k + i) % 6] + 4}`, stroke: 'var(--vermelho)', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: 0 }, gi);
        linhas.push({ r, ruim, k, risco, larg: LARG[(k + i) % 6] });
      }
      pags.push({ g, gi, fant, linhas, x });
    }
    let blocos = null;
    if (tipo === 'fonte') {
      // 15 slots in the tray, one column of three for each page
      blocos = pags.map((p, i) => p.linhas.filter((l) => l.ruim).map((l, n) => ({ x: p.x + (PW - 32) / 2, y: 172 + n * 15, w: 32 })));
    }
    if (tipo === 'doc') {
      frenteBin = el('path', { d: 'M25 176 H315 L306 226 H34 Z', fill: 'rgba(238, 237, 243, 0.97)', stroke: `rgba(${COR.tinta}, 0.5)`, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, svg);
      el('path', { d: 'M22 150 H318', stroke: 'var(--vermelho)', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
    }
    return { pags, blocos, fundoBin, frenteBin, bandeja };
  }

  const cfg = {
    nome: 'r2', css: ['cap-r2'], dic: DIC, classe: 'cc-placa',
    bucket: (W) => (W >= 520 ? 'largo' : 'estreito'),
    texto: ({ t }) => ({
      alt: t.alt({ purged: site.fmt(R.docPurged), falso: site.fmt(R.docFalse), fp: site.fmt(R.docFP, 2), src: site.fmt(R.srcPurged),
        b5: site.fmt(R.sweep[0].fp, 2), b3: site.fmt(R.sweep[1].fp, 2), b2: site.fmt(R.sweep[2].fp, 2), b1: site.fmt(R.sweep[3].fp, 2) }),
      legenda: t.legenda,
    }),

    montar({ vista, t }) {
      const linhasVar = R.sweep.map((s) => ({ ...s, rot: t.linha(s.per) }));
      vista.innerHTML = `
        <div class="r2-palcos">
          <section class="r2-palco r2-p-doc">
            <h4 class="r2-rot">${site.icone('file-text', 17)}<span>${esc(t.t1)}</span></h4>
            <svg class="r2-svg" viewBox="0 0 340 232" role="presentation" focusable="false"></svg>
            <div class="r2-conta"><b class="r2-n r2-n-doc cc-num"></b><span class="r2-nt">${esc(t.n1)}</span></div>
            <p class="r2-sub r2-sub-doc">${esc(t.s1({ purged: site.fmt(R.docPurged), fp: site.fmt(R.docFP, 2) }))}</p>
          </section>
          <section class="r2-palco r2-p-fonte">
            <h4 class="r2-rot">${site.icone('git-branch', 17)}<span>${esc(t.t2)}</span></h4>
            <svg class="r2-svg" viewBox="0 0 340 232" role="presentation" focusable="false"></svg>
            <div class="r2-conta"><b class="r2-n r2-n-fonte cc-num"></b><span class="r2-nt">${esc(t.n2)}</span></div>
            <p class="r2-sub r2-sub-fonte"><b class="r2-cnt cc-num">${site.fmt(R.srcPurged)}</b> ${esc(t.s2)}</p>
          </section>
        </div>
        <div class="r2-var">
          <h4 class="r2-var-tit">${esc(t.varTit)}</h4>
          <div class="r2-var-grade">
            ${linhasVar.map((s, i) => `
            <div class="r2-vl${s.per === R.poisonPerDoc ? ' r2-vl-main' : ''}" data-i="${i}">
              <span class="r2-vl-rot">${esc(s.rot)}</span>
              <span class="r2-vl-pista"><i class="r2-vl-barra"></i></span>
              <b class="r2-vl-v cc-num">${site.fmt(s.fp, 2)}</b>
            </div>`).join('')}
            <div class="r2-vl r2-vl-rev" data-i="rev">
              <span class="r2-vl-rot">${esc(t.revoga)}</span>
              <span class="r2-vl-pista"><i class="r2-vl-zero">${site.icone('check', 16)}</i></span>
              <b class="r2-vl-v cc-num">${site.fmt(R.srcFP, 2)}</b>
            </div>
            <div class="r2-vl-eixo"><span style="left:0%">${site.fmt(0, 1)}</span><span style="left:50%">${site.fmt(0.5, 1)}</span><span style="left:100%">${site.fmt(1, 1)}</span></div>
          </div>
        </div>
        <span class="cc-esquema r2-esquema">${esc(t.esquema)}</span>
        <div class="cc-dica" role="tooltip" hidden></div>`;
      const svgs = [...vista.querySelectorAll('.r2-svg')];
      const doc = palco(svgs[0], 'doc'), fonte = palco(svgs[1], 'fonte');
      // whiskers (95% intervals) on the bars
      const linhas = [...vista.querySelectorAll('.r2-vl')].slice(0, 4).map((l, i) => {
        const s = R.sweep[i];
        const pista = l.querySelector('.r2-vl-pista');
        const w = document.createElement('i');
        w.className = 'r2-vl-ic';
        w.style.left = (s.ci[0] * 100) + '%'; w.style.width = ((s.ci[1] - s.ci[0]) * 100) + '%';
        pista.appendChild(w);
        const barra = l.querySelector('.r2-vl-barra');
        return { el: l, barra, ic: w, v: l.querySelector('.r2-vl-v'), fp: s.fp };
      });
      const rev = vista.querySelector('.r2-vl-rev');
      refs = {
        doc, fonte, linhas, rev: { el: rev, zero: rev.querySelector('.r2-vl-zero'), v: rev.querySelector('.r2-vl-v') },
        nDoc: vista.querySelector('.r2-n-doc'), nFonte: vista.querySelector('.r2-n-fonte'),
        subDoc: vista.querySelector('.r2-sub-doc'), subFonte: vista.querySelector('.r2-sub-fonte'), cnt: vista.querySelector('.r2-cnt'),
        palcos: [...vista.querySelectorAll('.r2-palco')], varEl: vista.querySelector('.r2-var'), esquema: vista.querySelector('.r2-esquema'),
      };
      refs.nDoc.textContent = site.fmt(R.docFalse); refs.nFonte.textContent = site.fmt(R.srcFalse);
      // end state of the chart (the animation resets it)
      for (const l of linhas) l.barra.style.width = (l.fp * 100) + '%';
      // tips
      const dica = vista.querySelector('.cc-dica');
      const pos = (alvo) => {
        const q = vista.getBoundingClientRect(), a = alvo.getBoundingClientRect();
        dica.hidden = false;
        dica.style.left = Math.min(Math.max(a.left - q.left + a.width * 0.5, 130), q.width - 130).toFixed(0) + 'px';
        dica.style.top = (a.top - q.top).toFixed(0) + 'px';
        dica.style.transform = 'translate(-50%, calc(-100% - 8px))';
      };
      linhas.forEach((l, i) => {
        const s = R.sweep[i];
        l.el.addEventListener('pointerenter', () => { dica.innerHTML = t.dica({ per: s.per, purged: site.fmt(s.purged), fp: site.fmt(s.fp, 2), lo: site.fmt(s.ci[0], 2), hi: site.fmt(s.ci[1], 2) }); pos(l.el); });
        l.el.addEventListener('pointerleave', () => { dica.hidden = true; });
      });
      rev.addEventListener('pointerenter', () => { dica.innerHTML = t.dicaRev; pos(rev); });
      rev.addEventListener('pointerleave', () => { dica.hidden = true; });
      return refs;
    },

    final() {
      const { doc, fonte, linhas, nDoc, nFonte } = refs;
      doc.pags.forEach((p) => { p.g.style.opacity = 0; p.fant.style.opacity = 1; });
      nDoc.textContent = site.fmt(R.docFalse); nFonte.textContent = site.fmt(R.srcFalse);
      fonte.pags.forEach((p, i) => {
        const ruins = p.linhas.filter((l) => l.ruim), bons = p.linhas.filter((l) => !l.ruim);
        ruins.forEach((l, n) => { l.r.style.opacity = 0; if (l.risco) l.risco.style.opacity = 0; void n; });
        bons.forEach((l, n) => { l.r.setAttribute('y', LY(n) + 4); });
      });
      // the green blocks that landed in the tray
      fonte.blocos.forEach((col, i) => col.forEach((b) => {
        el('rect', { x: b.x, y: b.y, width: b.w, height: LH, rx: LH / 2, fill: 'var(--veneno)' }, fonte.bandeja.parentNode);
      }));
    },

    animar({ gsap }) {
      const { doc, fonte, linhas, nDoc, nFonte, subDoc, subFonte, cnt, rev, palcos, varEl, esquema } = refs;
      const fmt = (v) => site.fmt(v);
      const tl = gsap.timeline({ paused: true });
      gsap.set(palcos, { opacity: 0, y: 12 });
      gsap.set([subDoc, subFonte], { opacity: 0 });
      gsap.set(esquema, { opacity: 0 });
      gsap.set(linhas.map((l) => l.barra), { width: '0%' });
      gsap.set(linhas.map((l) => l.ic), { opacity: 0 });
      gsap.set(linhas.map((l) => l.v), { opacity: 0 });
      gsap.set([rev.zero, rev.v], { opacity: 0 });
      nDoc.textContent = fmt(0); nFonte.textContent = fmt(0); cnt.textContent = fmt(0);
      tl.to(palcos, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.12 }, 0);
      tl.to(esquema, { opacity: 1, duration: 0.4 }, 0.5);

      const T0 = 1.0, PASSO = 0.5;
      // left: whole documents go into the bin, the clean lines turn red on the way
      doc.pags.forEach((p, i) => {
        const d = T0 + i * PASSO;
        tl.to(p.linhas.filter((l) => !l.ruim).map((l) => l.r), { fill: '#b0213d', duration: 0.25 }, d);
        tl.to(p.g, { y: Y0 + 144, rotation: (i % 2 ? 1 : -1) * (3 + i), duration: 0.6, ease: 'power2.in', transformOrigin: '50% 50%' }, d + 0.25);
        tl.to(p.g, { opacity: 0, duration: 0.25 }, d + 0.7);
        tl.to(p.fant, { opacity: 1, duration: 0.4 }, d + 0.5);
      });
      contar(tl, nDoc, R.docFalse, T0, 5 * PASSO + 0.5, fmt, 'none');
      tl.to(subDoc, { opacity: 1, duration: 0.5 }, T0 + 5 * PASSO + 0.7);

      // right: a red stroke over the green lines only, they slide to the tray, the clean lines close up
      const trayLen = 15;
      fonte.pags.forEach((p, i) => {
        const d = T0 + i * PASSO;
        const ruins = p.linhas.filter((l) => l.ruim), bons = p.linhas.filter((l) => !l.ruim);
        ruins.forEach((l) => {
          const len = 30;
          l.risco.style.strokeDasharray = len + 30; l.risco.style.strokeDashoffset = len + 30;
        });
        tl.set(ruins.map((l) => l.risco), { opacity: 1 }, d);
        tl.to(ruins.map((l) => l.risco), { strokeDashoffset: 0, duration: 0.22, ease: 'power1.out', stagger: 0.07 }, d);
        ruins.forEach((l, n) => {
          const slot = fonte.blocos[i][n];
          const gx = slot.x - (p.x + 7), gy = slot.y - (Y0 + LY(l.k) + 4);
          tl.to(l.r, { x: gx, y: gy, scaleX: slot.w / l.larg, duration: 0.55, ease: 'power2.inOut', transformOrigin: '0% 50%' }, d + 0.3 + n * 0.06);
          tl.to(l.risco, { opacity: 0, duration: 0.2 }, d + 0.3 + n * 0.06);
        });
        bons.forEach((l, n) => {
          tl.to(l.r, { y: LY(n) - LY(l.k), duration: 0.5, ease: 'power2.inOut' }, d + 0.5);
        });
      });
      // the revocation counter stays at 0 (it only pulses at the end), the attacker count climbs
      contar(tl, cnt, R.srcPurged, T0, 5 * PASSO + 0.5, fmt, 'none');
      tl.to(subFonte, { opacity: 1, duration: 0.4 }, T0);
      tl.fromTo(nFonte, { scale: 1 }, { scale: 1.3, duration: 0.3, yoyo: true, repeat: 1, ease: 'power2.inOut', transformOrigin: '0% 70%' }, T0 + 5 * PASSO + 0.9);

      // the chart
      const tg = T0 + 5 * PASSO + 1.4;
      linhas.forEach((l, i) => {
        tl.to(l.barra, { width: (l.fp * 100) + '%', duration: 0.9, ease: 'power2.out' }, tg + 0.3 + i * 0.16);
        tl.to(l.v, { opacity: 1, duration: 0.3 }, tg + 0.5 + i * 0.16);
        tl.to(l.ic, { opacity: 1, duration: 0.4 }, tg + 1.1 + i * 0.16);
      });
      tl.to([rev.zero, rev.v], { opacity: 1, duration: 0.5 }, tg + 1.3);
      return tl;
    },
  };
  ligar(figura, site, cfg);
}
