// Result 3. Top: why a changed passage is not found. A passage and its SHA-256 hash are copied; one letter is rewritten
// (P becomes p) and the hash scrambles into a completely different one, so the index has nothing under it and the
// answer is "no attribution" (schematic text and hashes). Below: the 500 poisoned suspects of Exp. 1 as 500 dots. At
// p = 0 all but five are traced to their recorded source (green dots), the five that share their bytes with a benign
// source stay unattributed (hollow dots). At p = 0.3 and p = 0.5 more suspects have been rewritten and turn hollow,
// and the recall counter and the chart follow: 0.99, 0.69 (95% CI 0.65 to 0.73) and 0.50 (0.46 to 0.55). The three
// stops are buttons that scrub the animation both ways. Precision stays 1.00, because an unmatched lookup returns no
// attribution. Numbers are the paper's (Exp. 1, drift sensitivity). The dot positions and the order in which dots
// turn hollow are arbitrary, and the number of dots follows the recall (495, 345 and 250 traced).
import { ligar, semente, esc } from './cap-base.js';

const DIC = {
  en: {
    esquema: 'Schematic',
    avTit: 'A SHA-256 hash matches exact bytes only',
    rot1: 'At ingestion', rot2: 'Rewritten later', achada: 'source found', nenhuma: 'no attribution',
    ctlTit: 'Chance that a suspect passage was rewritten after ingestion',
    leg1: 'traced to its recorded source', leg2: 'no attribution',
    recall: 'recall', ci: '95% CI', xTit: 'drift fraction p',
    prec: 'precision', precTxt: 'A lookup that does not match returns no attribution, never a guess.',
    replay: 'Play again',
    legenda: 'Each dot is one of the 500 poisoned suspects. The text, the hashes and the dot positions are a schematic. The recall, its intervals and the precision are the paper\u2019s.',
    dicaOk: '<b>Traced.</b> <i>One hash lookup found its recorded source.</i>',
    dicaComum: '<b>Shared text.</b> <i>These bytes are also recorded under a benign source, so the lookup returns no attribution rather than picking one.</i>',
    dicaDeriva: '<b>Rewritten suspect.</b> <i>Its bytes no longer match the admitted ones, so there is no attribution.</i>',
    alt: (n) => `A hash matches exact bytes only. When one letter of a passage is rewritten, its hash changes completely and the lookup returns no attribution. Of the 500 poisoned suspects, with no rewriting (p = 0) the lookup traces ${n.r0} of them to their recorded source, because five share their bytes with a benign source. Rewriting each suspect with probability 0.3 lowers recall to ${n.r3} (95% confidence interval ${n.l3} to ${n.h3}), and with probability 0.5 to ${n.r5} (${n.l5} to ${n.h5}). Precision stays at ${n.pr}.`,
  },
  pt: {
    esquema: 'Esquema',
    avTit: 'Um hash SHA-256 só casa com os bytes exatos',
    rot1: 'Na ingestão', rot2: 'Reescrito depois', achada: 'fonte achada', nenhuma: 'sem atribuição',
    ctlTit: 'Chance de um trecho suspeito ter sido reescrito depois da ingestão',
    leg1: 'rastreado até a fonte registrada', leg2: 'sem atribuição',
    recall: 'recall', ci: 'IC de 95%', xTit: 'fração de deriva p',
    prec: 'precisão', precTxt: 'Uma consulta que não casa devolve sem atribuição, nunca um palpite.',
    replay: 'Ver de novo',
    legenda: 'Cada ponto é um dos 500 suspeitos envenenados. O texto, os hashes e as posições dos pontos são um esquema. O recall, seus intervalos e a precisão são os do artigo.',
    dicaOk: '<b>Rastreado.</b> <i>Uma consulta de hash achou a fonte registrada.</i>',
    dicaComum: '<b>Texto compartilhado.</b> <i>Esses bytes também estão registrados em uma fonte benigna, então a consulta devolve sem atribuição em vez de escolher uma.</i>',
    dicaDeriva: '<b>Suspeito reescrito.</b> <i>Os bytes dele não casam mais com os admitidos, então não há atribuição.</i>',
    alt: (n) => `Um hash só casa com os bytes exatos. Quando uma letra de um trecho é reescrita, o hash muda por completo e a consulta devolve sem atribuição. Dos 500 suspeitos envenenados, sem reescrita (p = 0) a consulta rastreia ${n.r0} até a fonte registrada, porque cinco compartilham os bytes com uma fonte benigna. Reescrever cada suspeito com probabilidade 0,3 reduz o recall para ${n.r3} (intervalo de confiança de 95% de ${n.l3} a ${n.h3}), e com probabilidade 0,5 para ${n.r5} (${n.l5} a ${n.h5}). A precisão continua em ${n.pr}.`,
  },
  es: {
    esquema: 'Esquema',
    avTit: 'Un hash SHA-256 solo coincide con los bytes exactos',
    rot1: 'En la ingesta', rot2: 'Reescrito después', achada: 'fuente hallada', nenhuma: 'sin atribución',
    ctlTit: 'Probabilidad de que un pasaje sospechoso se reescriba después de la ingesta',
    leg1: 'rastreado hasta su fuente registrada', leg2: 'sin atribución',
    recall: 'recall', ci: 'IC de 95%', xTit: 'fracción de deriva p',
    prec: 'precisión', precTxt: 'Una consulta que no coincide devuelve sin atribución, nunca una conjetura.',
    replay: 'Ver otra vez',
    legenda: 'Cada punto es uno de los 500 sospechosos envenenados. El texto, los hashes y las posiciones de los puntos son un esquema. El recall, sus intervalos y la precisión son los del artículo.',
    dicaOk: '<b>Rastreado.</b> <i>Una consulta de hash halló su fuente registrada.</i>',
    dicaComum: '<b>Texto compartido.</b> <i>Esos bytes también están registrados en una fuente benigna, así que la consulta devuelve sin atribución en lugar de elegir una.</i>',
    dicaDeriva: '<b>Sospechoso reescrito.</b> <i>Sus bytes ya no coinciden con los admitidos, así que no hay atribución.</i>',
    alt: (n) => `Un hash solo coincide con los bytes exactos. Cuando se reescribe una letra de un pasaje, su hash cambia por completo y la consulta devuelve sin atribución. De los 500 sospechosos envenenados, sin reescritura (p = 0) la consulta rastrea ${n.r0} hasta su fuente registrada, porque cinco comparten sus bytes con una fuente benigna. Reescribir cada sospechoso con probabilidad 0,3 baja el recall a ${n.r3} (intervalo de confianza de 95% de ${n.l3} a ${n.h3}), y con probabilidad 0,5 a ${n.r5} (${n.l5} a ${n.h5}). La precisión se mantiene en ${n.pr}.`,
  },
};

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, pai) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pai) pai.appendChild(e); return e; };
const HEX = '0123456789abcdef';
const SETA = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
// first 16 hex digits of the real SHA-256 of the two strings shown ("France's capital is Paris." and "France's capital is paris.")
const H1 = '7a605c724104d177', H2 = 'eaa32530d8ebb1d2';
const f01 = (x) => Math.max(0, Math.min(1, x));

export function iniciar(figura, site) {
  const D = site.fatos.drift, N = site.fatos.trace.poisoned;
  const STOPS = [0, 0.3, 0.5];
  const NST = STOPS.map((p) => N - Math.round(N * D.recall[p]));      // hollow dots at each stop: 5, 155, 250
  const COLS = 25, LINS = N / COLS, CELULA = 14;
  const S = { n: NST[0], rev: 1, a1: 1, a2: 1 };
  let refs = null, ordem = null, rank = null, ult = null;

  // recall as the chart draws it: x from p, y from the number of hollow dots
  const pDeN = (n) => (n <= NST[1] ? STOPS[1] * (n - NST[0]) / (NST[1] - NST[0]) : STOPS[1] + (STOPS[2] - STOPS[1]) * (n - NST[1]) / (NST[2] - NST[1]));
  const GX = (p) => 52 + p * 480, GY = (r) => 198 - r * 176;

  function embaralhar(alvo, p, passo) {
    // the 16 digits settle from left to right while the rest still spin
    const n = Math.floor(f01(p) * 16.999);
    const rnd = semente(passo * 131 + 7);
    let s = '';
    for (let i = 0; i < 16; i++) { s += i < n ? alvo[i] : HEX[Math.floor(rnd() * 16)]; if (i === 7) s += ' '; }
    return s + '\u2026';
  }

  function desenhar() {
    if (!refs) return;
    const t = refs.t;
    // dots: hollow when their rank is below n; hidden until revealed
    const n = Math.round(S.n);
    for (let k = 0; k < N; k++) {
      const oco = rank[k] < n, vis = k < S.rev * N;
      const est = (vis ? 1 : 0) + (oco ? 2 : 0);
      if (ult[k] === est) continue;
      ult[k] = est;
      const c = refs.dots[k];
      c.classList.toggle('vis', vis); c.classList.toggle('oco', oco);
    }
    const rec = (N - S.n) / N;
    refs.recall.textContent = site.fmt(rec, 2);
    // the active stop and its interval
    let ativo = 0, melhor = 1e9;
    NST.forEach((v, i) => { const d = Math.abs(S.n - v); if (d < melhor) { melhor = d; ativo = i; } });
    const assentado = melhor < 1.5;
    const ci = STOPS[ativo] > 0 ? D.ci[STOPS[ativo]] : null;
    refs.ci.textContent = ci && assentado ? `${t.ci} [${site.fmt(ci[0], 2)}, ${site.fmt(ci[1], 2)}]` : '';
    refs.botoes.forEach((b, i) => b.setAttribute('aria-pressed', String(assentado ? i === ativo : false)));
    // chart: the curve up to the current n and the points already reached
    const pts = NST.map((v, i) => ({ x: GX(STOPS[i]), y: GY(N > 0 ? (N - v) / N : 0), ok: S.n >= v - 0.01 && S.rev > 0.98 }));
    let d = `M${pts[0].x} ${pts[0].y}`;
    const pn = pDeN(S.n);
    if (S.n > NST[0]) {
      if (S.n >= NST[1]) d += ` L${pts[1].x} ${pts[1].y}`;
      d += ` L${GX(pn)} ${GY(rec)}`;
    }
    refs.curva.setAttribute('d', d);
    refs.pontos.forEach((c, i) => { c.classList.toggle('ok', pts[i].ok); });
    refs.cis[0].classList.toggle('ok', S.n >= NST[1] - 0.01);
    refs.cis[1].classList.toggle('ok', S.n >= NST[2] - 0.01);
    refs.rotulosPt.forEach((tx, i) => tx.classList.toggle('ok', pts[i].ok));
    refs.cursor.setAttribute('cx', GX(pn)); refs.cursor.setAttribute('cy', GY(rec));
    refs.cursor.style.opacity = S.rev > 0.98 ? 1 : 0;
    // the rewritten passage and its hash
    refs.h1.textContent = embaralhar(H1, S.a1, 0);
    const a2 = S.a2;
    const mudou = a2 >= 0.2;
    refs.txt2.classList.toggle('mudou', mudou);
    refs.h2.textContent = a2 < 0.25 ? embaralhar(H1, 1, 0) : a2 >= 0.88 ? embaralhar(H2, 1, 0) : embaralhar(H2, (a2 - 0.25) / 0.6, Math.floor(a2 * 60));
    refs.res1.classList.toggle('on', S.a1 >= 1);
    refs.lin2.classList.toggle('on', S.a1 >= 1);
    refs.res2.classList.toggle('ok', a2 < 0.88);
    refs.res2.classList.toggle('no', a2 >= 0.88);
    refs.res2.querySelector('span').textContent = a2 >= 0.88 ? t.nenhuma : t.achada;
  }

  const cfg = {
    nome: 'r3', css: ['cap-r3'], dic: DIC, classe: 'cc-placa',
    bucket: (W) => (W >= 700 ? 'largo' : W >= 520 ? 'medio' : 'estreito'),
    texto: ({ t }) => ({
      alt: t.alt({ r0: site.fmt(N - NST[0]), r3: site.fmt(D.recall[0.3], 2), l3: site.fmt(D.ci[0.3][0], 2), h3: site.fmt(D.ci[0.3][1], 2),
        r5: site.fmt(D.recall[0.5], 2), l5: site.fmt(D.ci[0.5][0], 2), h5: site.fmt(D.ci[0.5][1], 2), pr: site.fmt(D.precision, 2) }),
      legenda: t.legenda,
    }),

    montar({ vista, t }) {
      const NAO = '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6 18.4 18.4"/></svg>';
      const sel = (cls, txt, ic) => `<span class="${cls}"><i class="ic-ok">${ic}</i><i class="ic-no">${NAO}</i><span>${txt}</span></span>`;
      vista.innerHTML = `
        <div class="r3-aval">
          <h4 class="r3-tit">${esc(t.avTit)}</h4>
          <div class="r3-lin r3-lin1">
            <span class="r3-rot">${esc(t.rot1)}</span>
            <code class="r3-txt">France's capital is Paris.</code>
            <span class="r3-sha">${SETA}</span>
            <code class="r3-hash"></code>
            ${sel('r3-res r3-res1 ok', esc(t.achada), site.icone('check', 15))}
          </div>
          <div class="r3-lin r3-lin2">
            <span class="r3-rot">${esc(t.rot2)}</span>
            <code class="r3-txt r3-txt2">France's capital is <b class="r3-p">P</b>aris.</code>
            <span class="r3-sha">${SETA}</span>
            <code class="r3-hash r3-hash2"></code>
            ${sel('r3-res r3-res2 ok', esc(t.achada), site.icone('check', 15))}
          </div>
        </div>
        <div class="r3-ctl">
          <span class="r3-ctl-tit">${esc(t.ctlTit)}</span>
          <span class="r3-botoes">${STOPS.map((p, i) => `<button type="button" class="r3-botao" data-i="${i}" aria-pressed="false">p = ${site.fmt(p, p === 0 ? 0 : 1)}</button>`).join('')}</span>
        </div>
        <div class="r3-corpo">
          <div class="r3-campo-caixa">
            <svg class="r3-campo" viewBox="0 0 ${COLS * CELULA} ${LINS * CELULA}" role="presentation" focusable="false"></svg>
            <ul class="r3-leg"><li><i class="r3-leg-ok"></i>${esc(t.leg1)}</li><li><i class="r3-leg-oco"></i>${esc(t.leg2)}</li></ul>
          </div>
          <div class="r3-graf-caixa">
            <div class="r3-cab"><span class="r3-rec-rot">${esc(t.recall)}</span><b class="r3-recall cc-num"></b><span class="r3-ci cc-num"></span></div>
            <svg class="r3-graf" viewBox="0 0 360 252" role="presentation" focusable="false"></svg>
          </div>
        </div>
        <p class="r3-prec"><span class="r3-prec-rot">${esc(t.prec)}</span><b class="cc-num">${site.fmt(D.precision, 2)}</b><span>${esc(t.precTxt)}</span></p>
        <span class="cc-esquema r3-esquema">${esc(t.esquema)}</span>
        <div class="cc-dica" role="tooltip" hidden></div>`;

      // the dots: a fixed random order decides which turn hollow first, the five shared-text ones come first
      const rnd = semente(2026);
      ordem = Array.from({ length: N }, (_, i) => i);
      for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
      rank = new Int16Array(N);
      ordem.forEach((k, r) => { rank[k] = r; });
      ult = new Int8Array(N).fill(-1);
      const campo = vista.querySelector('.r3-campo');
      const dots = [];
      for (let k = 0; k < N; k++) {
        const c = el('circle', { cx: (k % COLS) * CELULA + CELULA / 2, cy: Math.floor(k / COLS) * CELULA + CELULA / 2, r: 4.6, class: 'r3-dot' + (rank[k] < D.shared ? ' comum' : '') }, campo);
        c.dataset.k = k;
        dots.push(c);
      }
      // the chart
      const g = vista.querySelector('.r3-graf');
      for (const v of [0, 0.5, 1]) {
        el('line', { x1: 52, x2: 340, y1: GY(v), y2: GY(v), class: 'r3-grade' }, g);
        const tx = el('text', { x: 44, y: GY(v) + 4, 'text-anchor': 'end', class: 'r3-eixo' }, g); tx.textContent = site.fmt(v, v === 0 ? 0 : 1);
      }
      for (const p of STOPS) {
        el('line', { x1: GX(p), x2: GX(p), y1: 198, y2: 203, class: 'r3-tique' }, g);
        const tx = el('text', { x: GX(p), y: 220, 'text-anchor': 'middle', class: 'r3-eixo' }, g); tx.textContent = site.fmt(p, p === 0 ? 0 : 1);
      }
      const xt = el('text', { x: 196, y: 244, 'text-anchor': 'middle', class: 'r3-eixo r3-eixo-tit' }, g); xt.textContent = t.xTit;
      const curva = el('path', { d: '', class: 'r3-curva', fill: 'none' }, g);
      const cis = [0.3, 0.5].map((p) => {
        const [lo, hi] = D.ci[p];
        const gg = el('g', { class: 'r3-ci-g' }, g);
        el('line', { x1: GX(p), x2: GX(p), y1: GY(lo), y2: GY(hi), class: 'r3-ci-l' }, gg);
        el('line', { x1: GX(p) - 8, x2: GX(p) + 8, y1: GY(lo), y2: GY(lo), class: 'r3-ci-l' }, gg);
        el('line', { x1: GX(p) - 8, x2: GX(p) + 8, y1: GY(hi), y2: GY(hi), class: 'r3-ci-l' }, gg);
        return gg;
      });
      const pontos = STOPS.map((p) => el('circle', { cx: GX(p), cy: GY(D.recall[p]), r: 4.8, class: 'r3-pt' }, g));
      const rotulosPt = STOPS.map((p) => {
        const tx = el('text', { x: GX(p) + 12, y: GY(D.recall[p]) - 11, class: 'r3-pt-v' }, g);
        tx.textContent = site.fmt(D.recall[p], 2);
        return tx;
      });
      const cursor = el('circle', { cx: GX(0), cy: GY(D.recall[0]), r: 3.2, class: 'r3-cursor' }, g);

      refs = {
        t, dots, curva, cis, pontos, rotulosPt, cursor,
        recall: vista.querySelector('.r3-recall'), ci: vista.querySelector('.r3-ci'),
        h1: vista.querySelector('.r3-lin1 .r3-hash'), h2: vista.querySelector('.r3-hash2'), txt2: vista.querySelector('.r3-txt2'),
        res1: vista.querySelector('.r3-res1'), res2: vista.querySelector('.r3-res2'), lin2: vista.querySelector('.r3-lin2'),
        botoes: [...vista.querySelectorAll('.r3-botao')], blocos: [vista.querySelector('.r3-aval'), vista.querySelector('.r3-ctl'), vista.querySelector('.r3-corpo'), vista.querySelector('.r3-prec')],
        esquema: vista.querySelector('.r3-esquema'), cab: vista.querySelector('.r3-cab'),
      };
      S.n = NST[0]; S.rev = 1; S.a1 = 1; S.a2 = 1;
      desenhar();

      // the stops scrub the animation both ways (or jump, with reduced motion)
      refs.botoes.forEach((b, i) => b.addEventListener('click', () => {
        const tl = figura._tl;
        if (tl) tl.tweenTo('p' + i, { duration: Math.max(0.5, Math.abs(tl.time() - tl.labels['p' + i]) * 0.35), ease: 'power1.inOut' });
        else { S.n = NST[i]; desenhar(); }
      }));
      // tips on the dots
      const dica = vista.querySelector('.cc-dica');
      campo.addEventListener('pointermove', (ev) => {
        const alvo = ev.target.closest && ev.target.closest('.r3-dot');
        if (!alvo || !alvo.classList.contains('vis')) { dica.hidden = true; return; }
        const k = +alvo.dataset.k, comum = rank[k] < D.shared, oco = alvo.classList.contains('oco');
        dica.innerHTML = !oco ? t.dicaOk : comum ? t.dicaComum : t.dicaDeriva;
        dica.hidden = false;
        const q = vista.getBoundingClientRect(), a = alvo.getBoundingClientRect();
        dica.style.left = Math.min(Math.max(a.left - q.left + a.width / 2, 150), q.width - 150).toFixed(0) + 'px';
        dica.style.top = (a.top - q.top).toFixed(0) + 'px';
        dica.style.transform = 'translate(-50%, calc(-100% - 10px))';
      });
      campo.addEventListener('pointerleave', () => { dica.hidden = true; });
      return refs;
    },

    final() { S.n = NST[2]; S.rev = 1; S.a1 = 1; S.a2 = 1; desenhar(); },

    animar({ gsap }) {
      S.n = NST[0]; S.rev = 0; S.a1 = 0; S.a2 = 0; desenhar();
      const { blocos, esquema } = refs;
      const tl = gsap.timeline({ paused: true, onUpdate: desenhar });
      gsap.set(blocos, { opacity: 0, y: 10 });
      gsap.set(esquema, { opacity: 0 });
      tl.to(blocos[0], { opacity: 1, y: 0, duration: 0.5 }, 0);
      tl.to(esquema, { opacity: 1, duration: 0.4 }, 0.4);
      // the avalanche: a hash settles, a copy is rewritten by one letter, its hash scrambles into another
      tl.to(S, { a1: 1, duration: 0.9, ease: 'none' }, 0.5);
      tl.to(S, { a2: 0.2, duration: 0.4, ease: 'none' }, 1.5);
      tl.to(S, { a2: 1, duration: 1.4, ease: 'none' }, 2.0);
      // the suspects, traced
      tl.to([blocos[1], blocos[2], blocos[3]], { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 }, 0.5);
      tl.to(S, { rev: 1, duration: 1.3, ease: 'power1.inOut' }, 1.3);
      tl.addLabel('p0', 3.6);
      // drift 0.3 and 0.5: more suspects are rewritten, the dots turn hollow and the recall falls
      tl.to(S, { n: NST[1], duration: 1.5, ease: 'power1.inOut' }, 4.2);
      tl.addLabel('p1', 5.7);
      tl.to(S, { n: NST[2], duration: 1.3, ease: 'power1.inOut' }, 6.5);
      tl.addLabel('p2', 7.8);
      return tl;
    },
  };
  ligar(figura, site, cfg);
}
