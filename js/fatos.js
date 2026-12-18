/* Facts of "RAGtrap: Source Revocation and Indexed Provenance Lookup for Poisoned RAG Corpora"
   (SBSeg 2026, WTICG, DOI 10.5753/sbseg_estendido.2026.29850). Values copied from the paper's LaTeX (paper.tex and
   the results macros in macros.tex); "src" says the section. Nothing here is computed for the page. */
window.FATOS = {
  paper: {
    slug: 'ragtrap',
    title: 'RAGtrap: Source Revocation and Indexed Provenance Lookup for Poisoned RAG Corpora',
    venue: 'SBSeg 2026 (WTICG)',
    doi: '10.5753/sbseg_estendido.2026.29850',
    url: 'https://doi.org/10.5753/sbseg_estendido.2026.29850',
    code: 'https://github.com/CristhianKapelinski/sbseg2026-ragtrap',
    page: 'https://ragtrap.github.io/',
    bibtex: String.raw`@inproceedings{kapelinski2026ragtrap,
  author    = {Cristhian Kapelinski and Diego Kreutz},
  title     = {RAGtrap: Source Revocation and Indexed Provenance Lookup for Poisoned RAG Corpora},
  booktitle = {Anais Estendidos do XXVI Simp{\'o}sio Brasileiro de Ciberseguran{\c{c}}a},
  location  = {Arma{\c{c}}{\~a}o dos B{\'u}zios/RJ},
  year      = {2026},
  pages     = {687--700},
  publisher = {SBC},
  address   = {Porto Alegre, RS, Brasil},
  doi       = {10.5753/sbseg_estendido.2026.29850},
  url       = {https://sol.sbc.org.br/index.php/sbseg_estendido/article/view/44517}
}`
  },
  authors: [
    { name: 'Cristhian Kapelinski', orcid: '0009-0005-5750-022X', site: 'https://kapelinski.dev' },
    { name: 'Diego Kreutz', orcid: '0000-0003-0830-0238', site: 'https://diegokreutz.github.io/' }
  ],
  attack: {                         // src: Introduction, abstract (PoisonedRAG)
    poisonTexts: 5, asrPct: 90
  },
  trace: {                          // src: Exp. 1, Table "attribution cost on identical suspects"
    suspects: 1000, poisoned: 500, clean: 500, questions: 100, topK: 10,
    ragtrap: { latencyUs: 78.7, requests: 0, times: 1 },
    ragorigin: { latencyMs: 64.5, requests: 2000, times: 819 },
    ragforensics: { latencyS: 1.7, requests: 1000, times: 21026 }
  },
  drift: {                          // src: Exp. 1, drift sensitivity (Figure results, panel a)
    shared: 5,                      // poisoned suspects whose bytes are also recorded under a benign source
    recall: { 0: 0.99, 0.3: 0.69, 0.5: 0.50 },
    ci: { 0.3: [0.65, 0.73], 0.5: [0.46, 0.55] },
    precision: 1.00
  },
  revoke: {                         // src: Exp. 2
    docs: 206, poisonPerDoc: 3,
    docPurged: 1290, docFalse: 672, docFP: 0.52, docFPci: [0.49, 0.55],
    srcPurged: 618, srcFalse: 0, srcFP: 0.00,
    sweep: [                        // injected passages per document -> false-purge rate (Table sweep)
      { per: 5, purged: 1702, fp: 0.39, ci: [0.37, 0.42] },
      { per: 3, purged: 1290, fp: 0.52, ci: [0.49, 0.55] },
      { per: 2, purged: 1084, fp: 0.62, ci: [0.59, 0.65] },
      { per: 1, purged: 878, fp: 0.77, ci: [0.74, 0.79] }
    ],
    scale: { passages: 2681468, chunks: 4364162, removed: 100, indexedUs: 42.8, scanMs: 208, ratio: 4847, smallPassages: 10000, smallRatio: 16 }
  },
  sign: { edUs: 55.7, perSec: 17961, sigBytes: 64, recordBytes: 575 },   // src: Exp. 2, cost of the index
  asr: { point: 98, ci: [93, 99], n: 100, topK: 5 },                    // src: Exp. 3
  related: [
    { title: 'Vulnerabilities, Secrets and Misconfiguration in the Highest-Exposure Docker Hub Images', venue: 'arXiv 2026',
      paper: 'https://arxiv.org/abs/2608.02669', page: 'https://chimangoscan.github.io/chimangoscan-page/', code: 'https://github.com/ChimangoScan/chimangoscan' },
    { title: 'A Multi-Scanner Census of the Linux Operating-System Base Images of Docker Hub', venue: 'SBSeg 2026',
      paper: 'https://chimangoscan.github.io/os-census-page/assets/paper/os-census.pdf', page: 'https://chimangoscan.github.io/os-census-page/', code: 'https://github.com/ChimangoScan/os-census' },
    { title: 'A Uniform Random-Sample Security Measurement of Docker Hub Images', venue: 'SBSeg 2026',
      paper: 'https://chimangoscan.github.io/chimango-baseline-page/assets/paper/chimango-baseline.pdf', page: 'https://chimangoscan.github.io/chimango-baseline-page/', code: 'https://github.com/ChimangoScan/chimango-baseline' },
    { title: 'CryptoCensus: Cryptographic Posture and Post-Quantum Readiness of Docker Hub', venue: 'SBSeg 2026',
      paper: 'https://cristhiankapelinski.github.io/cryptocensus-page/assets/paper/cryptocensus.pdf', page: 'https://cristhiankapelinski.github.io/cryptocensus-page/', code: 'https://github.com/CristhianKapelinski/cryptocensus' }
  ]
};
