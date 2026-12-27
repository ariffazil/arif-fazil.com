export interface Discovery {
  id: string;
  title: string;
  category: 'wells' | 'regional' | 'systems';
  categoryLabel: string;
  role: string;
  year: string;
  location: string;
  summary: string;
  evidence: string[];
  limits?: string;
  link?: string;
  linkLabel?: string;
}

export const discoveries: Discovery[] = [
  // ── 1. DISCOVERIES & EXPLORATION WELLS ──────────────────────────────
  {
    id: 'bekantan-1',
    title: 'BEKANTAN‑1',
    category: 'wells',
    categoryLabel: 'Discoveries & Exploration Wells',
    role: 'Lead Subsurface Interpreter & Prospect Maturation',
    year: '2024',
    location: 'Central Malay Basin',
    summary: 'Appraisal and exploration well targeting Group E and H15 clastic sandstone reservoirs in the central Malay Basin. Proved the shallowest flowing oil discovery recorded in the Malay Basin, demonstrating that bypassed shallow clastic reservoirs in a mature basin hold material producible hydrocarbons.',
    evidence: [
      'Wireline logs and production testing confirmed flowing oil in Group E and H15 clastic reservoirs',
      'Established the shallowest productive oil reservoir interval in the Malay Basin',
      'Calibrated structural and stratigraphic trapping models across the central basin trend'
    ],
    limits: 'Technical pack withheld.',
    link: 'https://geox.arif-fazil.com',
    linkLabel: 'Explore GEOX →'
  },
  {
    id: 'puteri-basement',
    title: 'PUTERI BASEMENT‑1',
    category: 'wells',
    categoryLabel: 'Discoveries & Exploration Wells',
    role: 'Structural Lead & Basement Prospect Maturation',
    year: '2017',
    location: 'Malay Basin, Offshore Peninsular Malaysia',
    summary: 'Basement-involved structural test designed to evaluate pre-Tertiary fractured granite reservoirs beneath basin fill. While the crystalline basement itself tested water-bearing (due to lack of charge timing or top seal breach), the well successfully discovered commercial hydrocarbons in the overlying K-5 sandstone reservoirs, yielding crucial calibration on basement charge risk and near-field asset valuation.',
    evidence: [
      'Hydrocarbon discovery confirmed in overlying K-5 sandstone reservoirs',
      'Basement interval confirmed granite/granodiorite and tested water-bearing, establishing critical charge/seal risk bounds',
      'De-risked adjacent structural trends and contributed to nearby asset evaluation'
    ],
    limits: 'Subsurface sections withheld.',
    link: 'https://geox.arif-fazil.com/viewer/',
    linkLabel: 'Open Viewer →'
  },
  {
    id: 'lebah-emas-1',
    title: 'LEBAH EMAS‑1',
    category: 'wells',
    categoryLabel: 'Discoveries & Exploration Wells',
    role: 'Prospect-to-well lead · personal record',
    year: '2025',
    location: 'Block PM6/12 · offshore Peninsular Malaysia',
    summary: 'PUBLIC RECORD. Wildcat discovery, Block PM6/12, offshore Peninsular Malaysia, drilled May-June 2025. PETRONAS Activity Outlook 2026-2028, page 35, records a new geological play near the mature Duyong field and a comparison with structures in Vietnam. It publishes no reservoir count. PERSONAL RECORD. Working count of eleven hydrocarbon-bearing intervals, not upgraded here to verified reservoirs. Commerciality and any farm-out completion are unknown.',
    evidence: [
      'PETRONAS Activity Outlook 2026-2028, printed page 35: wildcat, Block PM6/12, May-June 2025, new play near Duyong, Vietnam analogue',
      'Personal record: eleven hydrocarbon-bearing intervals. Not in the PETRONAS page. Not upgraded to verified reservoirs',
      'Proposed 2026 participation in the PM6/12 PSC: completion unknown. Not claimed as a completed farm-out'
    ],
    limits: 'No seismic, coordinates, volumes, or internal ranking. Role is a personal record.',
    link: 'https://geox.arif-fazil.com',
    linkLabel: 'Explore GEOX →'
  },
  {
    id: 'bunga-tasbih-1',
    title: 'BUNGA TASBIH‑1',
    category: 'wells',
    categoryLabel: 'Discoveries & Exploration Wells',
    role: 'Opportunity Evaluation & Post-Drill Risk Recalibration',
    year: '2020',
    location: 'Central Malay Basin (Block PM328) · MBR+ Award 2024',
    summary: 'Exploration well (2020) evaluating syn-rift and post-rift plays in the central Malay Basin (Block PM328). While the primary syn-rift objective proved water-bearing, the well discovered commercial oil in post-rift Group I and J sands. The outcome demonstrated that the post-rift petroleum system was fully effective while providing crucial lessons that recalibrated syn-rift risk across the basin (later supporting an MBR+ Round I Small Field Asset PSC award in 2024).',
    evidence: [
      'Oil discovery confirmed in post-rift Group I and J reservoir sands',
      'Primary syn-rift objective tested water-bearing, providing crucial calibration to downgrade regional syn-rift risk',
      'Post-drill resource evaluation (2020) supported subsequent inclusion and award in MBR+ Round I Small Field Asset PSC (2024)'
    ],
    limits: 'Award-phase details withheld.',
    link: 'https://geox.arif-fazil.com',
    linkLabel: 'Explore GEOX →'
  },

  // ── 2. REGIONAL BASIN WORK & SYNTHESES ─────────────────────────────
  {
    id: 'malay-basin',
    title: 'Malay Basin Regional Synthesis',
    category: 'regional',
    categoryLabel: 'Regional Basin Work',
    role: 'Lead Regional Basin Synthesist',
    year: '2014–Present',
    location: 'Malay Basin, Peninsular Malaysia & Adjacent Waters',
    summary: 'A decade-long regional synthesis of the Malay Basin pull-apart rift system. Mapped key play fairways, decline-rate distributions, and structural controls on reservoir quality across deltaic sandstone targets.',
    evidence: [
      'Mapped regional depletion dynamics and mature field rejuvenation potential',
      'Integrated structural inversion, fault seal (SGR), and Group A→M stratigraphy synthesis',
      'Applied epistemic uncertainty and cognitive bias auditing to subsurface prospect mapping'
    ],
    limits: 'Internal technical detail withheld.',
    link: 'https://geox.arif-fazil.com/map/',
    linkLabel: 'Open Map →'
  },
  {
    id: 'sabah-basin-regional',
    title: 'Sabah Basin & Fold-Thrust Belt',
    category: 'regional',
    categoryLabel: 'Regional Basin Work',
    role: 'Regional Evaluator & Deepwater Structural Specialist',
    year: '2016–Present',
    location: 'Offshore NW Sabah, Deepwater Fold-Thrust Belt',
    summary: 'Regional tectono-stratigraphic synthesis of the Sabah deepwater margin. Evaluated post-MMU turbidite reservoirs, structural fold-thrust closures, and fluid pressure profiles.',
    evidence: [
      'Mapped distal turbidite fairway geometry and overpressure transition zones',
      'Evaluated collision-related wedge deformation and mass transport deposits',
      'Calibrated deepwater prospect risk matrices against regional well results'
    ],
    limits: 'Internal technical detail withheld.',
    link: 'https://geox.arif-fazil.com',
    linkLabel: 'Explore GEOX →'
  },
  {
    id: 'block-h-evaluation',
    title: 'Block H & Deepwater Margin',
    category: 'regional',
    categoryLabel: 'Regional Basin Work',
    role: 'Subsurface Evaluator & Margin Specialist',
    year: '2018–2022',
    location: 'Deepwater Sabah · Block H',
    summary: 'Subsurface evaluation and reservoir characterization of deepwater gas accumulations and turbidite channel systems in Block H.',
    evidence: [
      'Seismic amplitude interpretation and DHI conformance evaluation',
      'Turbidite channel architecture and reservoir connectivity modeling',
      'Supported commercial and volumetric maturation for deepwater development'
    ],
    limits: 'Internal technical detail withheld.',
    link: 'https://geox.arif-fazil.com',
    linkLabel: 'Explore GEOX →'
  },

  // ── 3. COMPUTATIONAL & AUTONOMOUS SYSTEMS ──────────────────────────
  {
    id: 'geox-engine',
    title: 'GEOX',
    category: 'systems',
    categoryLabel: 'Computational Systems',
    role: 'System Architect & Subsurface Domain Lead',
    year: '2024–Present',
    location: 'Sovereign Subsurface Intelligence Plane',
    summary: 'Earth-reasoning computational stack for subsurface exploration. Enforces evidence-first reasoning: raw seismic, well-log payloads, and lithology classifications are verified against public basin records before model confidence is minted.',
    evidence: [
      'Contrast-theory heatmaps processing raw seismic and well-log payloads',
      'Physics-9 witness architecture enforcing falsifiable prospect hypotheses',
      'Deterministic verification gates across well ingest, petrophysics, and geomechanics'
    ],
    limits: 'Internal technical detail withheld.',
    link: 'https://geox.arif-fazil.com',
    linkLabel: 'Launch GEOX Surface ↗'
  },
  {
    id: 'arifos-kernel',
    title: 'arifOS',
    category: 'systems',
    categoryLabel: 'Computational Systems',
    role: 'Creator & Sovereign Architect',
    year: '2024–Present',
    location: 'Constitutional Governance Layer',
    summary: 'Constitutional operating system for autonomous agents. Translates lessons from exploration geology under irreducible uncertainty into 13 formal constitutional floors (F1–F13) with absolute human veto (F13 SOVEREIGN).',
    evidence: [
      '13 constitutional floors (F1 Amanah to F13 Sovereign) with mathematical verification',
      '8 canonical kernel MCP verbs with Ed25519 cryptographic session leases',
      'Full open-source kernel published on PyPI and GitHub'
    ],
    limits: 'Internal technical detail withheld.',
    link: 'https://arifos.arif-fazil.com',
    linkLabel: 'Visit Observatory ↗'
  },
  {
    id: 'wealth-engine',
    title: 'WEALTH',
    category: 'systems',
    categoryLabel: 'Computational Systems',
    role: 'System Architect',
    year: '2025–Present',
    location: 'Capital Intelligence Plane',
    summary: 'Thermodynamic valuation engine built on 13 cash flow primitives, evaluating NPV, EMV, and capital entropy without narrative inflation.',
    evidence: [
      'NPV/EMV valuation engine grounded in audited financial statements',
      'Thermodynamic capital decay modeling and risk-weighted decision trees',
      'Federated MCP integration with governance guardrails'
    ],
    limits: 'Internal technical detail withheld.',
    link: 'https://wealth.arif-fazil.com',
    linkLabel: 'Explore WEALTH ↗'
  },
  {
    id: 'well-engine',
    title: 'WELL',
    category: 'systems',
    categoryLabel: 'Computational Systems',
    role: 'System Architect',
    year: '2025–Present',
    location: 'Vitality & Dignity Monitor',
    summary: 'Operator vitality mirror and substrate health monitor designed to protect human maruah (dignity) and metabolic homeostasis.',
    evidence: [
      'Passive telemetry tracking cognitive and metabolic pressure trends',
      'Strict read-only safety guarantees preventing automated feedback intrusion',
      'Dignity floor enforcement (F6) with sovereign privacy boundaries'
    ],
    limits: 'Internal technical detail withheld.',
    link: 'https://well.arif-fazil.com',
    linkLabel: 'Explore WELL ↗'
  },
  {
    id: 'aaa-cockpit',
    title: 'AAA',
    category: 'systems',
    categoryLabel: 'Computational Systems',
    role: 'Federation Architect',
    year: '2024–Present',
    location: 'Federation Coordination Surface',
    summary: 'Coordination and attention surface for the agent federation — agent identity, skills mesh, and A2A handoff. AAA attends and coordinates; it never judges. Candidate selection belongs to 888-APEX, the constitutional verdict to arifOS, sovereign authorization to F13, and bounded execution to A-FORGE.',
    evidence: [
      'Agent cards and skills mesh with live port-bound state checks (aaa-a2a.service :3001)',
      'A2A handoff envelopes (RequestTask JSON-RPC) queued across federation organs',
      'Audit-trail witness; constitutional verdicts remain with arifOS F1–F13'
    ],
    limits: 'Internal technical detail withheld.',
    link: 'https://aaa.arif-fazil.com',
    linkLabel: 'Open AAA Cockpit ↗'
  }
];
