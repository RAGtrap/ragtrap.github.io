// Opening figure. A pinboard of the corpus. Every card is one chunk, pinned by a thread to the tag of the source
// identity that supplied it (that is the source index) and signed with a small seal at ingestion. One source, in
// green, is compromised. A magnifier picks one suspect card, its text becomes a SHA-256 hash, and an amber pulse runs
// along its thread to the tag in a single lookup. Then the tag is stamped REVOKED, its threads let go and only its
// cards fall off the board. Every other card stays pinned. The three numbers are the paper's (Exp. 1 and Exp. 2):
// 78.7 microseconds per suspect, 618 attacker chunks removed, 0 benign chunks removed. Schematic: the number of cards,
// their places and the hash text are drawings (each card stands for many chunks).
import { ligar, semente, esc, contar, desenharTraco } from './cap-base.js';

const DIC = {
  en: {
    passos: ['Sign at ingestion', 'Trace one suspect', 'Revoke the source'],
    carimbo: 'REVOKED',
    suspeito: 'suspect passage', fonteReg: 'recorded source', fonteMal: 'compromised source',
    n1: 'to trace a suspect passage to its recorded source. One hash lookup and no language-model request.',
    n2: 'chunks supplied by the compromised source, all removed.',
    n3: 'benign chunks removed.',
    esquema: 'Schematic',
    legenda: 'Each card stands for many chunks and each tag for one source identity. The board is a schematic, the three numbers are the paper\u2019s.',
    replay: 'Play again',
    dicaBenigna: '<b>Benign chunk.</b> <i>Its signed record names the source that supplied it.</i>',
    dicaVeneno: '<b>Chunk from the compromised source.</b> <i>Its signed record names that source.</i>',
    dicaFonte: '<b>Source identity.</b> <i>The stable name of the party that supplied the content.</i>',
    dicaFonteMal: '<b>Compromised source.</b> <i>One revocation removes every chunk recorded under it.</i>',
    alt: 'A board of cards, each pinned by a thread to the tag of the source that supplied it and signed with a seal. One source, drawn in green, is compromised. A magnifier picks one suspect card, its text becomes a hash, and a single lookup follows the thread to the source in 78.7 microseconds, with no language-model request. Revoking that source stamps its tag and removes only its cards, 618 chunks. The number of benign chunks removed is 0.',
  },
  pt: {
    passos: ['Assinar na ingestão', 'Rastrear um suspeito', 'Revogar a fonte'],
    carimbo: 'REVOGADA',
    suspeito: 'trecho suspeito', fonteReg: 'fonte registrada', fonteMal: 'fonte comprometida',
    n1: 'para rastrear um trecho suspeito até a fonte registrada. Uma consulta de hash e nenhuma requisição a um modelo de linguagem.',
    n2: 'chunks fornecidos pela fonte comprometida, todos removidos.',
    n3: 'chunks benignos removidos.',
    esquema: 'Esquema',
    legenda: 'Cada cartão representa muitos chunks e cada etiqueta, uma identidade de fonte. O quadro é um esquema, os três números são os do artigo.',
    replay: 'Ver de novo',
    dicaBenigna: '<b>Chunk benigno.</b> <i>O registro assinado dele nomeia a fonte que o forneceu.</i>',
    dicaVeneno: '<b>Chunk da fonte comprometida.</b> <i>O registro assinado dele nomeia essa fonte.</i>',
    dicaFonte: '<b>Identidade da fonte.</b> <i>O nome estável de quem forneceu o conteúdo.</i>',
    dicaFonteMal: '<b>Fonte comprometida.</b> <i>Uma revogação remove todos os chunks registrados nela.</i>',
    alt: 'Um quadro de cartões, cada um preso por um fio à etiqueta da fonte que o forneceu e assinado com um selo. Uma fonte, desenhada em verde, está comprometida. Uma lupa escolhe um cartão suspeito, o texto dele vira um hash, e uma única consulta segue o fio até a fonte em 78,7 microssegundos, sem requisição a um modelo de linguagem. Revogar essa fonte carimba a etiqueta e remove só os cartões dela, 618 chunks. O número de chunks benignos removidos é 0.',
  },
  es: {
    passos: ['Firmar en la ingesta', 'Rastrear un sospechoso', 'Revocar la fuente'],
    carimbo: 'REVOCADA',
    suspeito: 'pasaje sospechoso', fonteReg: 'fuente registrada', fonteMal: 'fuente comprometida',
    n1: 'para rastrear un pasaje sospechoso hasta su fuente registrada. Una consulta de hash y ninguna solicitud a un modelo de lenguaje.',
    n2: 'chunks aportados por la fuente comprometida, todos eliminados.',
    n3: 'chunks benignos eliminados.',
    esquema: 'Esquema',
    legenda: 'Cada tarjeta representa muchos chunks y cada etiqueta, una identidad de fuente. El tablero es un esquema, los tres números son los del artículo.',
    replay: 'Ver otra vez',
    dicaBenigna: '<b>Chunk benigno.</b> <i>Su registro firmado nombra la fuente que lo aportó.</i>',
    dicaVeneno: '<b>Chunk de la fuente comprometida.</b> <i>Su registro firmado nombra esa fuente.</i>',
    dicaFonte: '<b>Identidad de la fuente.</b> <i>El nombre estable de quien aportó el contenido.</i>',
    dicaFonteMal: '<b>Fuente comprometida.</b> <i>Una revocación elimina todos los chunks registrados en ella.</i>',
    alt: 'Un tablero de tarjetas, cada una sujeta con un hilo a la etiqueta de la fuente que la aportó y firmada con un sello. Una fuente, dibujada en verde, está comprometida. Una lupa elige una tarjeta sospechosa, su texto se vuelve un hash, y una sola consulta sigue el hilo hasta la fuente en 78,7 microsegundos, sin solicitud a un modelo de lenguaje. Revocar esa fuente sella su etiqueta y elimina solo sus tarjetas, 618 chunks. El número de chunks benignos eliminados es 0.',
  },
};

const NS = 'http://www.w3.org/2000/svg';
const HASH = '82604b5ba87febf4';
const HEX = '0123456789abcdef';
const SETA = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
const COR = { tinta: '37, 26, 61', veneno: '76, 139, 29', ouro: '196, 134, 15', verm: '176, 33, 61' };

function el(tag, attrs, pai) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (pai) pai.appendChild(e);
  return e;
}

function geometria(bucket) {
  if (bucket === 'largo') {
    return { W: 1000, H: 400, n: 5, atk: 2, cx: [100, 300, 500, 700, 900], cw: 46, ch: 60, dx: 58, ty: 48, tw: 70, th: 48, linhas: [176, 252, 328], fonte: 25, selo: [150, 54] };
  }
  return { W: 440, H: 372, n: 3, atk: 1, cx: [73, 220, 367], cw: 34, ch: 46, dx: 42, ty: 40, tw: 56, th: 40, linhas: [166, 226, 286], fonte: 21, selo: [124, 46] };
}

export function iniciar(figura, site) {
  const F = site.fatos;
  const cfg = {
    nome: 'abertura', css: ['cap-abertura'], dic: DIC, classe: 'cc-placa',
    bucket: (W) => (W >= 760 ? 'largo' : 'estreito'),
    texto: ({ t }) => ({ alt: t.alt, legenda: t.legenda }),

    montar({ vista, t, bucket }) {
      const G = geometria(bucket);
      const rnd = semente(1337);
      const globo = window.ICONES_TRACO.globe;
      vista.innerHTML = `
        <ol class="ab-passos" aria-hidden="true">
          ${t.passos.map((p, i) => `<li data-p="${i}"><span class="ab-passo-ic">${site.icone(['key-round', 'scan-search', 'shield-alert'][i], 17)}</span><span>${esc(p)}</span></li>`).join('')}
        </ol>
        <div class="ab-quadro">
          <svg class="ab-svg" viewBox="0 0 ${G.W} ${G.H}" role="presentation" focusable="false"></svg>
          <span class="cc-esquema ab-esquema">${esc(t.esquema)}</span>
          <div class="cc-dica" role="tooltip" hidden></div>
        </div>
        <div class="ab-consola" aria-hidden="true">
          <span class="ab-c-item"><i class="ab-c-cartao"></i><span>${esc(t.suspeito)}</span></span>
          <span class="ab-c-seta">${SETA}</span>
          <code class="ab-c-hash"><span class="ab-c-rot">SHA-256</span> <b class="ab-c-valor"></b></code>
          <span class="ab-c-seta">${SETA}</span>
          <span class="ab-c-item ab-c-fonte"><span>${esc(t.fonteReg)}</span><i class="ab-c-etiqueta"></i><b>${esc(t.fonteMal)}</b></span>
        </div>
        <ul class="ab-numeros">
          <li><button type="button" class="ab-n-linha ab-n-a" data-g="a"><span class="ab-n-num"><b class="ab-n cc-num"></b><span class="ab-u">µs</span></span><span class="ab-n-txt">${esc(t.n1)}</span></button></li>
          <li><button type="button" class="ab-n-linha ab-n-b" data-g="b"><span class="ab-n-num"><b class="ab-n cc-num"></b></span><span class="ab-n-txt">${esc(t.n2)}</span></button></li>
          <li><button type="button" class="ab-n-linha ab-n-c" data-g="c"><span class="ab-n-num"><b class="ab-n cc-num"></b></span><span class="ab-n-txt">${esc(t.n3)}</span></button></li>
        </ul>`;
      const svg = vista.querySelector('.ab-svg');
      const defs = el('defs', {}, svg);
      const padrao = el('pattern', { id: 'ab-grade', width: 20, height: 20, patternUnits: 'userSpaceOnUse' }, defs);
      el('circle', { cx: 2, cy: 2, r: 1, fill: `rgba(${COR.tinta}, 0.17)` }, padrao);
      const fundo = el('rect', { x: 0, y: 0, width: G.W, height: G.H, fill: 'url(#ab-grade)', class: 'ab-fundo' }, svg);
      const gFantasmas = el('g', { class: 'ab-fantasmas' }, svg);
      const gFios = el('g', { class: 'ab-fios' }, svg);
      const gBusca = el('g', { class: 'ab-buscas' }, svg);
      const gCartoes = el('g', { class: 'ab-cartoes' }, svg);
      const gTags = el('g', { class: 'ab-tags' }, svg);
      const gCarimbo = el('g', { class: 'ab-g-carimbo' }, svg);

      const cartoes = [];
      const tags = [];
      for (let s = 0; s < G.n; s++) {
        const ruim = s === G.atk;
        const cx = G.cx[s];
        // tag of the source identity
        const tg = el('g', { class: 'ab-fonte' + (ruim ? ' ab-fonte-ruim' : ''), transform: `translate(${cx} ${G.ty})`, 'data-tip': ruim ? 'fonteMal' : 'fonte' }, gTags);
        const tgi = el('g', { class: 'ab-fonte-in' }, tg);
        el('rect', { x: -G.tw / 2 + 2, y: -G.th / 2 + 3, width: G.tw, height: G.th, rx: 9, fill: `rgba(${COR.tinta}, 0.16)` }, tgi);
        el('rect', { class: 'ab-fonte-corpo', x: -G.tw / 2, y: -G.th / 2, width: G.tw, height: G.th, rx: 9, fill: ruim ? 'var(--veneno-escuro)' : 'var(--nanquim)' }, tgi);
        const ic = el('svg', { x: -12, y: -12, width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: '#f3f1f7', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, tgi);
        ic.innerHTML = globo;
        const halo = el('rect', { class: 'ab-halo', x: -G.tw / 2 - 5, y: -G.th / 2 - 5, width: G.tw + 10, height: G.th + 10, rx: 13, fill: 'none', stroke: 'var(--ouro)', 'stroke-width': 3.2, opacity: 0 }, tg);
        const strike = el('path', { class: 'ab-risco', d: `M${-G.tw / 2 - 4} ${G.th / 2 + 4} L${G.tw / 2 + 4} ${-G.th / 2 - 4}`, stroke: 'var(--vermelho)', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none', opacity: 0 }, tg);
        tags.push({ g: tg, in: tgi, halo, strike, ruim });
        // cards, threads, ghosts
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const x = cx + (c - 1) * G.dx + (rnd() - 0.5) * 5;
            const y = G.linhas[r] + (rnd() - 0.5) * 5;
            const rot = (rnd() - 0.5) * 6;
            const topo = y - G.ch / 2;
            const d0 = G.ty + G.th / 2, d = topo - d0;
            const dcurva = `M${cx} ${d0} C${cx} ${d0 + d * 0.55} ${x} ${topo - d * 0.5} ${x} ${topo}`;
            const fio = el('path', { class: 'ab-fio' + (ruim ? ' ab-fio-ruim' : ''), d: dcurva, fill: 'none', stroke: ruim ? `rgba(${COR.veneno}, 0.75)` : `rgba(${COR.tinta}, 0.42)`, 'stroke-width': ruim ? 1.5 : 1.2, 'stroke-linecap': 'round' }, gFios);
            let busca = null;
            if (ruim) busca = el('path', { class: 'ab-busca', d: dcurva, fill: 'none', stroke: 'var(--ouro)', 'stroke-width': 3.4, 'stroke-linecap': 'round', opacity: 0 }, gBusca);
            const gh = el('rect', { class: 'ab-fantasma', x: x - G.cw / 2, y: y - G.ch / 2, width: G.cw, height: G.ch, rx: 3, fill: `rgba(${COR.verm}, 0.05)`, stroke: 'var(--vermelho)', 'stroke-width': 1.3, 'stroke-dasharray': '4 3', opacity: 0, transform: `rotate(${rot.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)})` }, gFantasmas);
            const ext = el('g', { transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)})`, class: 'ab-carta ' + (ruim ? 'ab-ruim' : 'ab-benigna'), 'data-tip': ruim ? 'veneno' : 'benigna' }, gCartoes);
            const g = el('g', { class: 'ab-carta-in' }, ext);
            const w = G.cw, h = G.ch;
            el('rect', { x: -w / 2 + 2, y: -h / 2 + 3, width: w, height: h, rx: 3, fill: `rgba(${COR.tinta}, 0.14)` }, g);
            el('rect', { class: 'ab-corpo', x: -w / 2, y: -h / 2, width: w, height: h, rx: 3, fill: 'var(--carta)', stroke: ruim ? `rgba(${COR.veneno}, 0.9)` : `rgba(${COR.tinta}, 0.7)`, 'stroke-width': 1 }, g);
            const lh = Math.max(2.4, w * 0.068), larg = [0.64, 0.8, 0.7, 0.46];
            for (let k = 0; k < 4; k++) {
              el('rect', { x: -w / 2 + w * 0.12, y: -h / 2 + h * (0.17 + 0.145 * k), width: w * larg[k] * 0.78, height: lh, rx: lh / 2, fill: ruim ? 'var(--veneno)' : `rgba(${COR.tinta}, 0.5)`, opacity: ruim ? 0.9 : 1 }, g);
            }
            const sel = el('g', { class: 'ab-sel', transform: `translate(${w / 2 - 8.4} ${h / 2 - 8.4})` }, g);
            const rs = w > 40 ? 5.2 : 4.3;
            el('circle', { r: rs, fill: 'var(--nanquim)' }, sel);
            el('path', { d: `M${-rs * 0.46} ${rs * 0.04} L${-rs * 0.1} ${rs * 0.42} L${rs * 0.5} ${-rs * 0.36}`, fill: 'none', stroke: '#f3f1f7', 'stroke-width': rs > 5 ? 1.5 : 1.25, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, sel);
            el('circle', { class: 'ab-pino', cx: 0, cy: -h / 2, r: 2.7, fill: 'var(--nanquim)', stroke: 'var(--carta)', 'stroke-width': 1 }, g);
            cartoes.push({ ext, g, sel, fio, busca, gh, ruim, s, r, c, x, y, w, h });
          }
        }
      }
      // the magnifier over the suspect (top-middle card of the compromised source)
      const susp = cartoes.find((k) => k.ruim && k.r === 0 && k.c === 1);
      const lupa = el('g', { class: 'ab-lupa', transform: `translate(${susp.x.toFixed(2)} ${susp.y.toFixed(2)})`, opacity: 0 }, gCartoes);
      const lupaIn = el('g', { class: 'ab-lupa-in' }, lupa);
      const rl = susp.h / 2 + 9;
      el('circle', { r: rl, fill: `rgba(${COR.ouro}, 0.1)`, stroke: 'var(--ouro)', 'stroke-width': 3 }, lupaIn);
      el('path', { d: `M${rl * 0.72} ${rl * 0.72} L${rl * 1.5} ${rl * 1.5}`, stroke: 'var(--ouro)', 'stroke-width': 5, 'stroke-linecap': 'round' }, lupaIn);
      // the stamp, over the middle of the compromised cluster
      const [sw, sh] = G.selo;
      const carimboPos = el('g', { transform: `translate(${G.cx[G.atk]} ${G.linhas[1]})` }, gCarimbo);
      const carimbo = el('g', { class: 'ab-carimbo', opacity: 0 }, carimboPos);
      const rExt = el('rect', { x: -sw / 2, y: -sh / 2, width: sw, height: sh, rx: 7, fill: 'rgba(238, 237, 243, 0.92)', stroke: 'var(--vermelho)', 'stroke-width': 3.2 }, carimbo);
      const rInt = el('rect', { x: -sw / 2 + 5, y: -sh / 2 + 5, width: sw - 10, height: sh - 10, rx: 4, fill: 'none', stroke: 'var(--vermelho)', 'stroke-width': 1.3 }, carimbo);
      const tx = el('text', { x: 0, y: G.fonte * 0.36, 'text-anchor': 'middle', 'font-size': G.fonte, 'font-weight': 700, fill: 'var(--vermelho)', 'letter-spacing': G.fonte * 0.12 }, carimbo);
      tx.textContent = t.carimbo;
      // the stamp grows to the word of the language (and the word shrinks if it would not fit between the neighbours)
      const medir = () => (tx.getComputedTextLength ? tx.getComputedTextLength() : 0);
      const maxL = bucket === 'largo' ? 186 : 136;
      let L = medir(), fs = G.fonte;
      if (L > 0 && L + 30 > maxL) {
        fs = G.fonte * (maxL - 30) / L;
        tx.setAttribute('font-size', fs); tx.setAttribute('letter-spacing', fs * 0.12); tx.setAttribute('y', fs * 0.36);
        L = medir();
      }
      const sw2 = Math.max(sw, L + 30);
      rExt.setAttribute('x', -sw2 / 2); rExt.setAttribute('width', sw2);
      rInt.setAttribute('x', -sw2 / 2 + 5); rInt.setAttribute('width', sw2 - 10);

      const nums = [...vista.querySelectorAll('.ab-n')];
      const refs = {
        G, svg, fundo, cartoes, tags, lupa, lupaIn, carimbo, susp, nums,
        passos: [...vista.querySelectorAll('.ab-passos li')],
        consola: vista.querySelector('.ab-consola'),
        valor: vista.querySelector('.ab-c-valor'),
        etiqueta: vista.querySelector('.ab-c-etiqueta'),
        fonteLinha: vista.querySelector('.ab-c-fonte'),
        linhas: [...vista.querySelectorAll('.ab-n-linha')],
        esquema: vista.querySelector('.ab-esquema'),
        mal: tags.find((k) => k.ruim),
      };
      refs.etiqueta.style.background = 'var(--veneno-escuro)';

      // stat rows light up a part of the board
      for (const b of refs.linhas) {
        const aceso = () => { vista.classList.add('ab-foco-' + b.dataset.g); };
        const apagado = () => { vista.classList.remove('ab-foco-' + b.dataset.g); };
        b.addEventListener('mouseenter', aceso); b.addEventListener('focus', aceso);
        b.addEventListener('mouseleave', apagado); b.addEventListener('blur', apagado);
        b.addEventListener('click', () => vista.classList.toggle('ab-foco-' + b.dataset.g));
      }
      // tips on cards and tags
      const quadro = vista.querySelector('.ab-quadro'), dica = vista.querySelector('.cc-dica');
      const mostrar = (ev) => {
        const alvo = ev.target.closest && ev.target.closest('[data-tip]');
        if (!alvo) { dica.hidden = true; return; }
        const k = alvo.dataset.tip;
        const sub = { benigna: 'dicaBenigna', veneno: 'dicaVeneno', fonte: 'dicaFonte', fonteMal: 'dicaFonteMal' }[k];
        dica.innerHTML = t[sub];
        dica.hidden = false;
        const q = quadro.getBoundingClientRect(), a = alvo.getBoundingClientRect();
        const x = (a.left + a.width / 2 - q.left) / q.width, y = (a.top - q.top) / q.height;
        dica.style.left = (100 * x).toFixed(2) + '%'; dica.style.top = (100 * (y < 0.3 ? (a.bottom - q.top) / q.height : y)).toFixed(2) + '%';
        dica.style.transform = `translate(${x > 0.7 ? '-85%' : x < 0.25 ? '-15%' : '-50%'}, ${y < 0.3 ? '14px' : 'calc(-100% - 10px)'})`;
      };
      quadro.addEventListener('pointermove', mostrar);
      quadro.addEventListener('pointerdown', mostrar);
      quadro.addEventListener('pointerleave', () => { dica.hidden = true; });
      return refs;
    },

    final({ refs, t }) {
      const { cartoes, tags, nums, passos, consola, valor, mal } = refs;
      for (const k of cartoes) {
        if (k.ruim) { k.ext.style.opacity = 0; k.ext.style.pointerEvents = 'none'; k.fio.style.opacity = 0; k.gh.style.opacity = 1; }
      }
      refs.lupa.style.opacity = 0;
      refs.carimbo.setAttribute('transform', 'rotate(-9)');
      refs.carimbo.style.opacity = 1;
      mal.g.style.opacity = 0.6; mal.strike.style.opacity = 1;
      nums[0].textContent = site.fmt(F.trace.ragtrap.latencyUs, 1);
      nums[1].textContent = site.fmt(F.revoke.srcPurged);
      nums[2].textContent = site.fmt(F.revoke.srcFalse);
      passos.forEach((p, i) => { p.classList.toggle('ativo', i === 2); p.classList.toggle('feito', i < 2); });
      consola.style.opacity = 1;
      valor.textContent = HASH.slice(0, 8) + ' ' + HASH.slice(8) + '\u2026';
      refs.fonteLinha.classList.add('ab-c-ligada');
    },

    animar({ gsap, refs, t }) {
      const { cartoes, tags, nums, passos, consola, valor, mal, lupa, lupaIn, carimbo, susp, fundo } = refs;
      const ruins = cartoes.filter((k) => k.ruim);
      const benignos = cartoes.filter((k) => !k.ruim);
      const fmt = (v) => site.fmt(v);
      const rnd = semente(77);

      const passo = (k) => passos.forEach((p, i) => { p.classList.toggle('ativo', i === k); p.classList.toggle('feito', i < k); });
      const hash = { p: 0 };
      const escrever = () => {
        const n = Math.floor(hash.p * HASH.length);
        let s = '';
        for (let i = 0; i < HASH.length; i++) {
          s += i < n ? HASH[i] : (hash.p <= 0 ? '' : HEX[Math.floor(rnd() * 16)]);
          if (i === 7) s += ' ';
        }
        valor.textContent = hash.p <= 0 ? '' : s + '\u2026';
      };

      const tl = gsap.timeline({ paused: true });
      // starting state
      gsap.set(fundo, { opacity: 0 });
      gsap.set(tags.map((k) => k.in), { opacity: 0, y: -22 });
      gsap.set(cartoes.map((k) => k.g), { opacity: 0, scale: 0.5, transformOrigin: '50% 50%' });
      gsap.set(cartoes.map((k) => k.sel), { opacity: 0 });
      gsap.set(consola, { opacity: 0 });
      gsap.set(carimbo, { opacity: 0, scale: 2.6, rotation: -24, transformOrigin: '50% 50%' });
      gsap.set(lupa, { opacity: 0 });
      gsap.set(refs.esquema, { opacity: 0 });
      nums[0].textContent = fmt(0); nums[1].textContent = fmt(0); nums[2].textContent = fmt(0);
      refs.fonteLinha.classList.remove('ab-c-ligada');
      tl.call(() => { passo(-1); hash.p = 0; escrever(); refs.fonteLinha.classList.remove('ab-c-ligada'); }, null, 0);

      // 1. every chunk is signed with its source when it comes in
      tl.to(fundo, { opacity: 1, duration: 0.6 }, 0);
      tl.to(tags.map((k) => k.in), { opacity: 1, y: 0, duration: 0.6, ease: 'back.out(1.7)', stagger: 0.09 }, 0.15);
      tl.to(refs.esquema, { opacity: 1, duration: 0.5 }, 0.8);
      tl.call(() => passo(0), null, 0.45);
      tl.to(cartoes.map((k) => k.g), { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)', stagger: { each: 0.02, from: 'random' } }, 0.55);
      desenharTraco(tl, cartoes.map((k) => k.fio), 0.6, 1.15, 0.01);
      tl.fromTo(cartoes.map((k) => k.sel), { opacity: 0, scale: 2, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.28, ease: 'power3.in', stagger: { each: 0.016, from: 'random' } }, 1.7);

      // 2. one suspect, one hash, one lookup
      tl.call(() => passo(1), null, 3.1);
      tl.fromTo(lupa, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 3.1);
      tl.fromTo(lupaIn, { scale: 1.9, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(2.2)' }, 3.1);
      tl.to(consola, { opacity: 1, duration: 0.4 }, 3.4);
      tl.to(hash, { p: 1, duration: 1.0, ease: 'none', onUpdate: escrever }, 3.5);
      const lenBusca = susp.busca.getTotalLength();
      susp.busca.style.strokeDasharray = lenBusca;
      tl.set(susp.busca, { strokeDashoffset: lenBusca, opacity: 1 }, 4.6);
      tl.to(susp.busca, { strokeDashoffset: 0, duration: 0.34, ease: 'power2.in' }, 4.6);
      tl.to(mal.halo, { opacity: 1, duration: 0.2 }, 4.92);
      tl.call(() => refs.fonteLinha.classList.add('ab-c-ligada'), null, 4.95);
      contar(tl, nums[0], Math.round(F.trace.ragtrap.latencyUs * 10), 4.6, 0.7, (v) => site.fmt(v / 10, 1));

      // 3. revoke the source, only its chunks leave
      tl.call(() => { passo(2); refs.fonteLinha.classList.add('ab-c-ligada'); }, null, 6.0);
      ruins.forEach((k, i) => {
        if (k === susp) return;
        const len = k.busca.getTotalLength();
        k.busca.style.strokeDasharray = len;
        tl.set(k.busca, { strokeDashoffset: len, opacity: 1 }, 6.0 + i * 0.02);
        tl.to(k.busca, { strokeDashoffset: 0, duration: 0.3, ease: 'power2.in' }, 6.0 + i * 0.02);
      });
      tl.to(lupa, { opacity: 0, duration: 0.3 }, 6.0);
      tl.to(carimbo, { opacity: 1, scale: 1, rotation: -9, duration: 0.34, ease: 'power4.in' }, 6.55);
      tl.to(mal.in, { x: 3, duration: 0.05, yoyo: true, repeat: 5, ease: 'none' }, 6.89);
      tl.to(mal.strike, { opacity: 1, duration: 0.2 }, 6.95);
      tl.to(mal.g, { opacity: 0.6, duration: 0.4 }, 7.0);
      tl.to(mal.halo, { opacity: 0, duration: 0.2 }, 7.0);
      const cortados = ruins.map((k) => k.fio).concat(ruins.map((k) => k.busca));
      tl.to(cortados, { opacity: 0, duration: 0.25 }, 7.15);
      tl.to(ruins.map((k) => k.g), {
        y: () => 110 + rnd() * 50, rotation: () => (rnd() - 0.5) * 70, opacity: 0, duration: 0.75, ease: 'power2.in', stagger: { each: 0.045, from: 'random' }, transformOrigin: '50% 50%',
      }, 7.25);
      tl.to(ruins.map((k) => k.sel), { opacity: 0, duration: 0.2 }, 7.25);
      tl.set(ruins.map((k) => k.ext), { pointerEvents: 'none' }, 7.3);
      tl.to(ruins.map((k) => k.gh), { opacity: 1, duration: 0.5, stagger: 0.03 }, 7.6);
      contar(tl, nums[1], F.revoke.srcPurged, 7.25, 0.9, fmt);
      tl.fromTo(nums[2], { scale: 1 }, { scale: 1.22, duration: 0.3, yoyo: true, repeat: 1, ease: 'power2.inOut', transformOrigin: '0% 70%' }, 8.2);
      tl.to(benignos.map((k) => k.sel), { scale: 1.3, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.inOut', transformOrigin: '50% 50%', stagger: { each: 0.01, from: 'random' } }, 8.2);
      return tl;
    },
  };
  ligar(figura, site, cfg);
}
