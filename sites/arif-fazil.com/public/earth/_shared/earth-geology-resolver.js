/**
 * Earth Geology Source Resolver — Lane A (Macrostrat v2 Upgrade) + Lane B (JMG 1:500k Local POC Plug-in)
 * Same-origin, zero-dependency UMD module (CSP-safe, testable in Node.js and browser).
 *
 * Governance & Transparent Flag Rules:
 * - Pinned Macrostrat API: https://macrostrat.org/api/v2 (CC-BY 4.0, verified live 2026-11-27)
 * - Never serves stale cache when upstream is unreachable (returns UNKNOWN).
 * - Separates coarse global scale (COARSE_GLOBAL_SCALE, e.g. source_id 154 Chorlton GSC Open File 5529)
 *   from mismatched basin comments (COMMENT_REGION_MISMATCH, e.g. "Barito Basin" in comments
 *   when clicked in Sabah/Sarawak). Displays the coarse unit honestly with scale caveat and
 *   withholds mismatched comment text from being presented as local basin geology.
 * - Zero count != absence of bedrock.
 * - JMG 1:500k local POC asset is optional and gitignored while JMG redistribution rights remain HOLD.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.EarthGeologyResolver = factory();
  }
})(typeof self !== "undefined" ? self : globalThis, function () {
  "use strict";

  const MACROSTRAT_API_BASE = "https://macrostrat.org/api/v2";
  const MACROSTRAT_API_VERSION = "api-v2";
  const MACROSTRAT_LICENSE = "CC-BY 4.0";
  const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
  const DEFAULT_JMG_POC_URL = "/earth/data/jmg-local-poc/malaysia_jmg_poc.json";

  // Known coarse global compilation source IDs in Macrostrat (e.g., 154 = Chorlton, GSC Open File 5529)
  const COARSE_GLOBAL_SOURCE_IDS = new Set([154]);

  // Simplified boundary polygons [lng, lat] for Peninsular Malaysia, Sarawak, and Sabah.
  // Explicitly excludes Thailand (Hat Yai), Singapore, Brunei, and Kalimantan (Pontianak, Tarakan).
  const MALAYSIA_REGION_POLYGONS = [
    {
      name: "Peninsular Malaysia",
      rings: [[
        [99.62, 6.45], [100.12, 6.72], [100.45, 6.50], [101.05, 5.75], [101.85, 5.80],
        [102.15, 6.22], [102.95, 5.65], [103.45, 4.90], [103.45, 3.85], [103.55, 2.80],
        [104.30, 2.00], [104.30, 1.33], [104.05, 1.38], [103.92, 1.44], [103.75, 1.46],
        [103.62, 1.43], [103.52, 1.26], [103.30, 1.55], [102.50, 2.05], [101.80, 2.55],
        [101.20, 3.10], [100.60, 4.00], [100.15, 5.35], [99.62, 6.45]
      ]],
    },
    {
      name: "Sarawak",
      rings: [[
        [109.54, 1.95], [110.45, 1.75], [111.35, 1.85], [111.55, 2.75], [113.05, 3.25],
        [114.05, 4.45], [114.20, 4.55], [114.32, 4.08], [114.82, 4.18], [114.90, 4.78],
        [115.05, 4.86], [115.10, 4.35], [115.22, 4.35], [115.22, 4.92], [115.48, 4.96],
        [115.68, 4.60], [115.55, 3.60], [114.80, 2.40], [113.95, 1.50], [112.40, 1.25],
        [111.30, 1.00], [110.20, 0.88], [109.54, 1.95]
      ]],
    },
    {
      name: "Sabah",
      rings: [[
        [115.48, 5.05], [115.82, 5.85], [116.02, 6.08], [116.25, 6.25], [116.75, 7.05], [117.30, 7.38],
        [117.70, 6.60], [118.25, 5.95], [119.30, 5.25], [118.95, 4.55], [118.20, 4.15],
        [117.65, 4.12], [116.50, 4.35], [115.65, 4.35], [115.48, 5.05]
      ]],
    },
  ];

  // Basin/region labels known to appear in coarse polygon `comments` that do not match Sabah/Sarawak/Peninsular
  const NON_LOCAL_COMMENT_TOKENS = [
    "barito basin",
    "barito",
    "kutai basin",
    "kutei basin",
    "kutei",
    "tarakan basin",
    "tarakan",
    "natuna",
    "melawi",
    "ketungau",
    "kapuas",
    "sumatra",
    "java",
    "sulawesi",
    "palawan",
    "mindanao",
  ];

  // ICS 2023 age palette (period/epoch). Used for the unit-panel swatch so a
  // JMG card and a Macrostrat card read with the same visual grammar without
  // an extra network call. Two ages render as a split swatch (oldest -> youngest).
  const ICS_AGE_COLORS = {
    QUATERNARY: "#F9F97F", RECENT: "#F9F97F", HOLOCENE: "#FEF2E0", PLEISTOCENE: "#F9F97F",
    NEOGENE: "#FFFF00", PLIOCENE: "#FFFF99", MIOCENE: "#FFFF00",
    PALEOGENE: "#FD9A52", OLIGOCENE: "#FDC07A", EOCENE: "#FDB46C", PALEOCENE: "#FDA47C",
    TERTIARY: "#FD9A52",
    CRETACEOUS: "#7FC64E", JURASSIC: "#34B2C9", TRIASSIC: "#812B92",
    PERMIAN: "#F04028", CARBONIFEROUS: "#67A599", DEVONIAN: "#CB8C37",
    SILURIAN: "#B3E1B6", ORDOVICIAN: "#009270", CAMBRIAN: "#7FA056",
    PRECAMBRIAN: "#F74370", ARCHEAN: "#F0047F", PROTEROZOIC: "#F73563",
  };

  // ICS 2023 numeric bands (Ma): [older, younger, period]. Used when JMG's
  // /query emits numbers (GAM/GAX = 100) while /identify emits period names
  // ("Pliocene"). Same service, two shapes — measured 2026-11-27.
  const ICS_NUMERIC_BANDS = [
    [2.58, 0, "QUATERNARY"],
    [5.333, 2.58, "PLIOCENE"],
    [23.03, 5.333, "MIOCENE"],
    [33.9, 23.03, "OLIGOCENE"],
    [56.0, 33.9, "EOCENE"],
    [66.0, 56.0, "PALEOCENE"],
    [145.0, 66.0, "CRETACEOUS"],
    [201.4, 145.0, "JURASSIC"],
    [251.9, 201.4, "TRIASSIC"],
    [298.9, 251.9, "PERMIAN"],
    [358.9, 298.9, "CARBONIFEROUS"],
    [419.2, 358.9, "DEVONIAN"],
    [443.8, 419.2, "SILURIAN"],
    [485.4, 443.8, "ORDOVICIAN"],
    [538.8, 485.4, "CAMBRIAN"],
    [Infinity, 538.8, "PRECAMBRIAN"],
  ];

  function isNumericMa(v) {
    if (typeof v === "number") return Number.isFinite(v);
    const t = String(v == null ? "" : v).trim();
    return t !== "" && /^-?\d+(\.\d+)?$/.test(t);
  }

  // Sort key for a period name, from the ICS band table above.
  //
  // Returns null when the name is not an ICS period in that table. It used to
  // return 9999 for unknown names and to carry an alias table of midpoints
  // (RECENT 0.01, HOLOCENE 0.005, QUATERNARY 0.5, NEOGENE 14.0, PALEOGENE 45.0,
  // TERTIARY 30.0) that no source in this repo supports. Both are removed: a
  // fabricated midpoint sorts a real unit against a number nobody measured, and
  // 9999 sorted every unknown to the far end of the timescale.
  //
  // Callers must handle null. Supra-period JMG labels (Neogene, Palaeogene,
  // Tertiary, Recent, Holocene) are not ICS bands and now return null rather
  // than an invented age; they still display their served label.
  function maForPeriodName(name) {
    const key = String(name || "").toUpperCase().replace(/[^A-Z]/g, "");
    if (!key) return null;
    // Sub-epochs ("Early Triassic", "Late Cretaceous") sort with their period.
    const sub = key.match(/^(EARLY|MIDDLE|LATE)([A-Z]+)$/);
    if (sub) return maForPeriodName(sub[2]);
    for (let i = 0; i < ICS_NUMERIC_BANDS.length; i++) {
      const b = ICS_NUMERIC_BANDS[i];
      if (b[2] === key) return (b[0] + b[1]) / 2;
    }
    return null;
  }

  function periodForMa(ma) {
    const n = Number(ma);
    if (!Number.isFinite(n)) return null;
    for (let i = 0; i < ICS_NUMERIC_BANDS.length; i++) {
      const o = ICS_NUMERIC_BANDS[i];
      if (n >= o[1] && n < o[0]) return o[2];
    }
    return n >= 538.8 ? "PRECAMBRIAN" : null;
  }

  function stripNull(v) {
    const s = String(v == null ? "" : v).trim();
    return !s || /^null$/i.test(s) ? "" : s;
  }

  // Normalises one JMG record (identify attributes OR query feature attributes)
  // into a single shape. Never invents: unknown stays "unmapped".
  //
  // The two live shapes are NOT the same and must not be normalised the same way
  // (measured 2026-12-10):
  //   GET  .../MapServer/{id}/query  -> GAM/GAX arrive as NUMERIC LEGEND CODES
  //   POST .../MapServer/identify    -> GAM/GAX arrive as DECODED LABELS
  // A legend code is never a number of millions of years. Reading one as Ma
  // rendered a Quaternary unit as "~100 Ma (Cretaceous)" (measured 2026-11-27)
  // and a Miocene-Pliocene intrusive as "223-222 Ma (Triassic)". There is no
  // arithmetic fallback: without a domain the record fails closed.
  function normalizeJmgFeature(raw, layerId, domains) {
    const a = raw || {};
    const dom = domains || {};
    const gamName = dom.GAM ? dom.GAM[String(a.GAM)] : undefined;
    const gaxName = dom.GAX ? dom.GAX[String(a.GAX)] : undefined;
    const glrName = dom.GLR ? dom.GLR[String(a.GLR)] : undefined;
    const glsName = dom.GLS ? dom.GLS[String(a.GLS)] : undefined;
    const gamNumeric = isNumericMa(a.GAM);
    const gaxNumeric = isNumericMa(a.GAX);
    const unitLabel = stripNull(a.FNM) || stripNull(a.GLN) || stripNull(a.GFD) || "Unnamed JMG unit";
    const base = {
      layer_id: layerId != null ? layerId : null,
      unit_code: stripNull(a.GLL) || null,
      unit_label: unitLabel,
      formation: stripNull(a.GLN) || null,
      description: stripNull(a.GFD) || null,
      // GLR (stratigraphic rank) and GLS (lithology) are coded values too. The
      // /identify shape already carries their labels; the /query shape carries
      // codes, which must be mapped, never printed.
      rank_display: glrName || (typeof a.GLR === "string" ? stripNull(a.GLR) : null) || null,
      lithology_display: glsName || (typeof a.GLS === "string" ? stripNull(a.GLS) : null) || null,
    };

    // Coded-value path: /query emits codes, and the served domain decodes them.
    if ((gamNumeric || gaxNumeric) && (gamName || gaxName)) {
      const names = [gaxName, gamName].filter(Boolean);
      const ordered = names.slice().sort((x, y) => {
        const mx = maForPeriodName(x), my = maForPeriodName(y);
        if (mx == null && my == null) return 0;
        if (mx == null) return 1;   // unknown sorts last
        if (my == null) return -1;
        return my - mx;             // older first
      });
      const older = ordered[0] || names[0];
      const younger = ordered[ordered.length - 1] || older;
      const maOlder = maForPeriodName(older);
      const maYounger = maForPeriodName(younger);
      const sortMa = (maOlder == null || maYounger == null) ? null : Math.min(maOlder, maYounger);
      return {
        ...base,
        age_basis: "coded_period",
        age_display: String(older).toLowerCase() === String(younger).toLowerCase()
          ? older
          : `${older} – ${younger}`,
        period: ICS_AGE_COLORS[String(older).toUpperCase()] ? String(older).toUpperCase() : null,
        age_code_older: gaxName || gamName,
        age_code_younger: gamName || gaxName,
        sort_ma: sortMa,
      };
    }

    // Numeric code with no domain to decode it. Fail closed — the code is a
    // legend key, not a measurement, and no arithmetic may be applied to it.
    if (gamNumeric || gaxNumeric) {
      return {
        ...base,
        age_basis: "unmapped",
        age_display: "AGE DECODING UNVERIFIED",
        period: null,
      };
    }

    // Decoded-label path: /identify returns "Pliocene", not 222.
    const ageText = [stripNull(a.GAX), stripNull(a.GAM)].filter(Boolean).join(" – ");
    const colour = ageColorFor(ageText);
    return {
      ...base,
      age_basis: colour.matched ? "string_period" : "unmapped",
      age_display: ageText || "UNKNOWN",
      period: null,
    };
  }

  function ageColorFor(ageText) {
    const txt = String(ageText || "").toUpperCase();
    const tokens = txt.split(/[\u2013\u2014\-,\/]+/).map((t) => t.trim()).filter(Boolean);
    const found = tokens.map((t) => ICS_AGE_COLORS[t]).filter(Boolean);
    if (!found.length) return { colors: [], css: "#5A6472", matched: false };
    const oldest = found[0];
    const youngest = found[found.length - 1];
    const css = found.length > 1 && oldest !== youngest
      ? `linear-gradient(90deg, ${oldest} 0 50%, ${youngest} 50% 100%)`
      : oldest;
    return { colors: found, css, matched: true };
  }

  function detectMalaysiaJurisdiction(lat, lng) {
    for (const r of MALAYSIA_REGION_POLYGONS) {
      if (pointInPolygonCoords(lng, lat, r.rings)) {
        return r.name;
      }
    }
    return null;
  }

  /**
   * Transparent flag calculation:
   * 1) COARSE_GLOBAL_SCALE: triggered when source_id is in COARSE_GLOBAL_SOURCE_IDS (e.g. 154 = Chorlton, GSC Open File 5529).
   * 2) COMMENT_REGION_MISMATCH: triggered ONLY when clicked inside Malaysia AND unit.comments contains
   *    a non-local basin/region token. Does NOT fabricate external place names not present in the API.
   */
  function evaluateMacrostratFlags(lat, lng, unit) {
    const flags = [];
    const details = {};
    if (!unit) return { flags, details };

    if (COARSE_GLOBAL_SOURCE_IDS.has(Number(unit.source_id))) {
      flags.push("COARSE_GLOBAL_SCALE");
      details.scale = {
        rule: "source_id in COARSE_GLOBAL_SOURCE_IDS",
        source_id: Number(unit.source_id),
        note: "Generalized global compilation (Chorlton, GSC Open File 5529; nominal scale not verified in API metadata); low spatial resolution, not a location error.",
      };
    }

    const malaysiaRegion = detectMalaysiaJurisdiction(lat, lng);
    const commentsRaw = String(unit.comments || "").trim();
    if (malaysiaRegion && commentsRaw) {
      const lower = commentsRaw.toLowerCase();
      for (const token of NON_LOCAL_COMMENT_TOKENS) {
        if (lower.includes(token)) {
          flags.push("COMMENT_REGION_MISMATCH");
          details.comment_mismatch = {
            rule: "clicked_in_malaysia && unit.comments matches NON_LOCAL_COMMENT_TOKENS",
            clicked_jurisdiction: malaysiaRegion,
            matched_field: "comments",
            matched_token: token,
            raw_comments: commentsRaw,
            note: `Polygon comments ("${commentsRaw}") do not match clicked jurisdiction (${malaysiaRegion}); withheld as local basin label.`,
          };
          break;
        }
      }
    }

    return { flags, details };
  }

  // Pure-JS point-in-ring (ray casting) + hole support for Polygon / MultiPolygon
  function pointInRing(lng, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1];
      const xj = ring[j][0], yj = ring[j][1];
      const intersect = (yi > lat) !== (yj > lat) && lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-15) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInPolygonCoords(lng, lat, polyCoords) {
    if (!polyCoords || !polyCoords.length) return false;
    if (!pointInRing(lng, lat, polyCoords[0])) return false;
    for (let h = 1; h < polyCoords.length; h++) {
      if (pointInRing(lng, lat, polyCoords[h])) return false;
    }
    return true;
  }

  function pointInGeometry(lng, lat, geom) {
    if (!geom || !geom.coordinates) return false;
    if (geom.type === "Polygon") return pointInPolygonCoords(lng, lat, geom.coordinates);
    if (geom.type === "MultiPolygon") {
      for (const poly of geom.coordinates) {
        if (pointInPolygonCoords(lng, lat, poly)) return true;
      }
    }
    return false;
  }

  function classifyContrast(jmgRes, msRes) {
    const jOk = jmgRes && jmgRes.status === "RESOLVED";
    const mOk = msRes && msRes.status === "RESOLVED";
    if (!jOk && !mOk) return "UNKNOWN";
    if (!jOk || !mOk) return "ONE_SOURCE_UNRESOLVED";
    if (msRes.flags && msRes.flags.includes("COARSE_GLOBAL_SCALE")) {
      return "DIFFERS_IN_SCALE";
    }
    const jUnit = String(jmgRes.unit_name_display || jmgRes.formation_original || "").toLowerCase();
    const mUnit = String(msRes.unit_name || "").toLowerCase();
    if (mUnit.startsWith("cenozoic") || mUnit.startsWith("mesozoic") || mUnit.startsWith("paleozoic")) {
      return "DIFFERS_IN_SCALE";
    }
    if (jUnit && mUnit && jUnit === mUnit) return "AGREES_BROADLY";
    return "DIFFERS_IN_UNIT";
  }

  function createResolver(options) {
    const opts = options || {};
    const fetchFn = opts.fetchFn || (typeof fetch === "function" ? fetch.bind(globalThis) : null);
    const cacheTtlMs = typeof opts.cacheTtlMs === "number" ? opts.cacheTtlMs : DEFAULT_CACHE_TTL_MS;
    const nowFn = opts.nowFn || (() => Date.now());
    const jmgPocUrl = opts.jmgPocUrl !== undefined ? opts.jmgPocUrl : DEFAULT_JMG_POC_URL;

    const msCache = new Map();
    let jmgDataset = opts.jmgDataset || null;
    let jmgLoadAttempted = Boolean(opts.jmgDataset);

    function cacheKey(lat, lng) {
      return `${lat.toFixed(4)},${lng.toFixed(4)}`;
    }

    async function loadJmgLocalPoc() {
      if (jmgLoadAttempted) return jmgDataset;
      jmgLoadAttempted = true;
      if (!fetchFn || !jmgPocUrl) return null;
      try {
        const res = await fetchFn(jmgPocUrl);
        if (!res || !res.ok) return null;
        const data = await res.json();
        if (data && Array.isArray(data.features)) {
          jmgDataset = data;
          return jmgDataset;
        }
      } catch (_) {}
      return null;
    }

    const MYGEMS_IDENTIFY_URL = "https://mygems.jmg.gov.my/server/rest/services/Demarcation/Litology_by_Negeri/MapServer/identify";
    const MYGEMS_LIVE_TIMEOUT_MS = 4500;

    function mygemsIdentifyUrl(lat, lng) {
      const pad = 0.25;
      const extent = [
        (lng - pad).toFixed(4), (lat - pad).toFixed(4),
        (lng + pad).toFixed(4), (lat + pad).toFixed(4),
      ].join(",");
      const params = new URLSearchParams({
        geometry: `${lng},${lat}`,
        geometryType: "esriGeometryPoint",
        sr: "4326",
        layers: "all",
        tolerance: "2",
        mapExtent: extent,
        imageDisplay: "800,600,96",
        returnGeometry: "false",
        f: "json",
      });
      return `${MYGEMS_IDENTIFY_URL}?${params.toString()}`;
    }

    // Lane B live: JMG MyGEMS ArcGIS REST identify. Measured 2026-11-27:
    // 200 in ~0.38 s from this host, with Access-Control-Allow-Origin echoing
    // https://arif-fazil.com — so no proxy is required for CORS. Returns null
    // on timeout/error so the caller can fall back to the local POC then to
    // Macrostrat, without inventing a unit.
    const JMG_LEGEND_URL = "/earth/_shared/jmg-legend-map.json";
    let jmgLegendPromise = null;

    function loadJmgLegend() {
      if (!fetchFn) return Promise.resolve(null);
      if (!jmgLegendPromise) {
        jmgLegendPromise = fetchFn(JMG_LEGEND_URL)
          .then((r) => (r && r.ok ? r.json() : null))
          .catch(() => null);
      }
      return jmgLegendPromise;
    }

    function normLegendLabel(s) {
      return String(s || "").toLowerCase().replace(/\s+/g, " ").trim().replace(/[.,;:]+$/, "");
    }

    // EXACT label match only. No fuzzy scoring, no substring search: a wrong
    // swatch is worse than an honest ICS fallback.
    async function jmgSymbolFor(layerId, candidates) {
      const legend = await loadJmgLegend();
      if (!legend || !legend.layers) return null;
      const layer = legend.layers[String(layerId)];
      if (!layer || !Array.isArray(layer.entries)) return null;
      const wanted = (candidates || []).map(normLegendLabel).filter(Boolean);
      if (!wanted.length) return null;
      for (const entry of layer.entries) {
        if (wanted.includes(entry.label_norm)) {
          return { hex: entry.hex, label: entry.label, patterned: !!entry.patterned };
        }
      }
      return null;
    }

    async function queryJmgLive(lat, lng) {
      if (!fetchFn) return null;
      const retrievedUtc = new Date(nowFn()).toISOString();
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), MYGEMS_LIVE_TIMEOUT_MS) : null;
      try {
        const res = await fetchFn(mygemsIdentifyUrl(lat, lng), controller ? { signal: controller.signal } : undefined);
        if (!res || !res.ok) return null;
        const data = await res.json();
        const hits = Array.isArray(data && data.results) ? data.results : [];
        const hit = hits.find((h) => h && h.attributes && Object.keys(h.attributes).length);
        if (!hit) return null;
        const a = hit.attributes || {};
        const layerName = String(hit.layerName || "");
        const jurisdiction = layerName.replace(/^Lithology of\s+/i, "") || null;
        // /identify returns DECODED LABELS today (measured 2026-12-10), so this
        // path normally lands on string_period. The domain is passed anyway: if
        // a layer ever returns codes here, they must decode, never be read as Ma.
        const vpTable = await loadJmgViewportLayers();
        const shared = (vpTable && vpTable.domains) || {};
        const norm = normalizeJmgFeature(a, hit.layerId, {
          GAM: shared.GAM, GAX: shared.GAX, GLR: shared.GLR, GLS: shared.GLS,
        });
        const ageDisplay = norm.age_display;
        const symbol = await jmgSymbolFor(hit.layerId, [a.GFD, a.FNM, a.GLN]);
        return {
          source: "JMG MyGEMS 1:500,000 (LIVE REST)",
          endpoint: MYGEMS_IDENTIFY_URL,
          data_version: `ArcGIS REST ${data.currentVersion || "11.x"}`,
          retrieved_utc: retrievedUtc,
          license: "(c) JMG Malaysia - attribution required; no redistribution",
          nominal_scale: "1:500,000",
          status: "RESOLVED",
          coverage_class: "jmg_polygon",
          flags: [],
          feature_id: a.OBJECTID != null ? a.OBJECTID : null,
          jurisdiction,
          source_layer_id: hit.layerId != null ? hit.layerId : null,
          source_layer_name: layerName || null,
          source_object_id: a.OBJECTID != null ? a.OBJECTID : null,
          source_url: MYGEMS_IDENTIFY_URL,
          unit_code_original: a.GLL || null,
          unit_name_original: a.FNM || a.GLN || null,
          formation_original: a.GLN || a.FNM || null,
          age_original: ageDisplay,
          lithology_original: a.GFD || null,
          description_original: a.GFD || null,
          unit_name_display: norm.unit_label,
          age_basis: norm.age_basis,
          age_period: norm.period,
          age_display: ageDisplay,
          lithology_display: norm.lithology_display || "UNKNOWN",
          rank_display: norm.rank_display || null,
          normalization_status: "LIVE_RAW_MYGEMS",
          geological_review_status: "LIVE_MYGEMS_UNREVIEWED",
          symbol_hex: symbol ? symbol.hex : (norm.period ? ICS_AGE_COLORS[norm.period] : null),
          symbol_basis: symbol ? "JMG_LEGEND_EXACT" : "ICS_AGE_FALLBACK",
          symbol_label: symbol ? symbol.label : null,
        };
      } catch (_) {
        return null;
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    const JMG_VIEWPORT_LAYERS_URL = "/earth/_shared/jmg-viewport-layers.json";
    let jmgViewportPromise = null;
    let jmgVpInflight = null;

    function loadJmgViewportLayers() {
      if (!fetchFn) return Promise.resolve(null);
      if (!jmgViewportPromise) {
        jmgViewportPromise = fetchFn(JMG_VIEWPORT_LAYERS_URL)
          .then((r) => (r && r.ok ? r.json() : null))
          .catch(() => null);
      }
      return jmgViewportPromise;
    }

    function layerForPoint(lat, lng, table) {
      if (!table || !Array.isArray(table.layers)) return null;
      // Domains are service-wide and stored once at table.domains (v2). The
      // per-layer copies are kept for compatibility; fall back to the shared
      // block so a layer added without per-layer domains still decodes.
      const shared = table.domains || {};
      let best = null;
      for (let i = 0; i < table.layers.length; i++) {
        const l = table.layers[i];
        const b = l.bbox;
        if (!b) continue;
        if (lng < b[0] || lng > b[2] || lat < b[1] || lat > b[3]) continue;
        const area = (b[2] - b[0]) * (b[3] - b[1]);
        if (!best || area < best.area) {
          best = { id: l.id, name: l.name, bbox: b, area,
                   gam_domain: l.gam_domain || shared.GAM || {},
                   gax_domain: l.gax_domain || shared.GAX || {},
                   glr_domain: l.glr_domain || shared.GLR || {},
                   gls_domain: l.gls_domain || shared.GLS || {} };
        }
      }
      return best;
    }

    // One layer-scoped envelope query per camera settle. Map-level
    // /query?layers=all answers with service metadata (measured 2026-11-27),
    // so the compiled extent table picks the layer offline — no identify call.
    async function queryJmgViewport(lat, lng, spanDeg) {
      const table = await loadJmgViewportLayers();
      if (!table) return { status: "UNAVAILABLE", units: [] };
      const mb = table.malaysia_bbox || [99.6, 0.8, 119.3, 7.4];
      if (lng < mb[0] || lng > mb[2] || lat < mb[1] || lat > mb[3]) {
        return { status: "OUTSIDE", units: [] };
      }
      const layer = layerForPoint(lat, lng, table);
      if (!layer) return { status: "OUTSIDE", units: [] };

      const half = Math.min(Math.max(Number(spanDeg) || 0.8, 0.1), 3) / 2;
      const b = layer.bbox;
      const xmin = Math.max(lat != null ? lng - half : lng - half, b[0]);
      const ymin = Math.max(lat - half, b[1]);
      const xmax = Math.min(lng + half, b[2]);
      const ymax = Math.min(lat + half, b[3]);
      const env = [xmin, ymin, xmax, ymax].map((v) => v.toFixed(4)).join(",");
      const url = `${MYGEMS_IDENTIFY_URL.replace(/\/identify$/, "")}/${layer.id}/query`
        + `?geometry=${env}&geometryType=esriGeometryEnvelope&inSR=4326`
        + `&spatialRel=esriSpatialRelIntersects&outFields=FNM,GLN,GLL,GAM,GAX`
        + `&returnGeometry=false&f=json`;

      const controller = typeof AbortController === "function" ? new AbortController() : null;
      if (jmgVpInflight) { try { jmgVpInflight.abort(); } catch (_) {} }
      jmgVpInflight = controller;
      const timer = controller ? setTimeout(() => { try { controller.abort(); } catch (_) {} }, 4500) : null;
      try {
        const res = await fetchFn(url, controller ? { signal: controller.signal } : undefined);
        if (!res || !res.ok) return { status: "UNAVAILABLE", units: [], layer_id: layer.id };
        const data = await res.json();
        const feats = Array.isArray(data && data.features) ? data.features : [];
        const byKey = new Map();
        for (const f of feats) {
          const norm = normalizeJmgFeature(f && f.attributes, layer.id,
            { GAM: layer.gam_domain, GAX: layer.gax_domain,
              GLR: layer.glr_domain, GLS: layer.gls_domain });
          const key = norm.unit_code || norm.formation || norm.unit_label;
          if (!byKey.has(key)) {
            const hex = norm.period ? ICS_AGE_COLORS[norm.period]
              : (ageColorFor(norm.age_display).matched ? ageColorFor(norm.age_display).css : "#5A6472");
            const generic = /^geological /i.test(norm.unit_label);
            byKey.set(key, {
              label: generic && norm.unit_code ? `${norm.unit_label} · ${norm.unit_code}` : norm.unit_label,
              label_raw: norm.unit_label,
              code: norm.unit_code, age: norm.age_display,
              basis: norm.age_basis, hex, count: 0,
              // Unknown ages sort last and are labelled, never silently ranked.
              sortMa: typeof norm.sort_ma === "number" ? norm.sort_ma
                : (typeof norm.age_young_ma === "number" ? norm.age_young_ma
                : (norm.period ? maForPeriodName(norm.period)
                : maForPeriodName(String(norm.age_display || "").split(" ")[0]))),
              sort_known: typeof norm.sort_ma === "number"
                || typeof norm.age_young_ma === "number"
                || maForPeriodName(norm.period || String(norm.age_display || "").split(" ")[0]) != null,
            });
          }
          byKey.get(key).count += 1;
        }
        const units = Array.from(byKey.values()).sort((a, b2) => {
          const ak = a.sort_known ? 0 : 1, bk = b2.sort_known ? 0 : 1;
          if (ak !== bk) return ak - bk;                 // unknowns last
          const av = typeof a.sortMa === "number" ? a.sortMa : Infinity;
          const bv = typeof b2.sortMa === "number" ? b2.sortMa : Infinity;
          return av - bv;
        });
        return {
          status: "OK", layer_id: layer.id, layer_name: layer.name,
          feature_count: feats.length, units,
        };
      } catch (err) {
        if (err && (err.name === "AbortError" || String(err).indexOf("abort") >= 0)) {
          return { status: "ABORTED", units: [], layer_id: layer.id };
        }
        return { status: "UNAVAILABLE", units: [], layer_id: layer.id };
      } finally {
        if (timer) clearTimeout(timer);
        if (jmgVpInflight === controller) jmgVpInflight = null;
      }
    }

    async function queryJmg(lat, lng) {
      const retrievedUtc = new Date(nowFn()).toISOString();
      const malaysiaRegion = detectMalaysiaJurisdiction(lat, lng);
      const baseMeta = {
        source: "JMG MyGEMS 1:500,000 (LIVE REST)",
        endpoint: MYGEMS_IDENTIFY_URL,
        data_version: "ArcGIS REST 11.2",
        retrieved_utc: retrievedUtc,
        license: "(c) JMG Malaysia - attribution required; no redistribution",
        nominal_scale: "1:500,000 (MyGEMS official)",
      };

      if (!malaysiaRegion) {
        return {
          ...baseMeta,
          status: "NO_FEATURE",
          coverage_class: "none",
          flags: [],
          message: "No verified JMG feature returned (outside Malaysia coverage).",
        };
      }

      const live = await queryJmgLive(lat, lng);
      if (live) return live;

      const ds = await loadJmgLocalPoc();
      if (!ds) {
        return {
          ...baseMeta,
          status: "UNAVAILABLE",
          coverage_class: "none",
          flags: ["JMG_RIGHTS_HOLD_LOCAL_POC_ABSENT"],
          message: "No verified JMG feature returned (local POC dataset not loaded; redistribution rights HOLD).",
        };
      }

      for (const feat of ds.features) {
        const b = feat.bbox;
        if (b && (lng < b[0] || lat < b[1] || lng > b[2] || lat > b[3])) continue;
        if (pointInGeometry(lng, lat, feat.geometry)) {
          const p = feat.properties || {};
          return {
            ...baseMeta,
            status: "RESOLVED",
            coverage_class: "jmg_polygon",
            flags: [],
            feature_id: p.feature_id || null,
            jurisdiction: p.jurisdiction || malaysiaRegion,
            source_layer_id: p.source_layer_id ?? null,
            source_layer_name: p.source_layer_name || null,
            source_object_id: p.source_object_id ?? null,
            source_url: p.source_url || "https://mygems.jmg.gov.my/server/rest/services/Demarcation/Litology_by_Negeri/MapServer",
            unit_code_original: p.unit_code_original || null,
            unit_name_original: p.unit_name_original || null,
            formation_original: p.formation_original || null,
            age_original: p.age_original || null,
            lithology_original: p.lithology_original || null,
            description_original: p.description_original || null,
            unit_name_display: p.unit_name_display || p.formation_original || p.unit_name_original || "Unnamed JMG unit",
            age_display: p.age_display || p.age_original || "UNKNOWN",
            lithology_display: p.lithology_display || p.lithology_original || "UNKNOWN",
            normalization_status: p.normalization_status || "CANDIDATE_HOLD_PENDING_ARIF",
            geological_review_status: p.geological_review_status || "HOLD_PENDING_ARIF",
          };
        }
      }

      return {
        ...baseMeta,
        status: "NO_FEATURE",
        coverage_class: "none",
        flags: [],
        message: "No verified JMG feature returned at this coordinate.",
      };
    }

    async function queryMacrostrat(lat, lng, msBuildVersion) {
      const key = cacheKey(lat, lng);
      const now = nowFn();
      const cached = msCache.get(key);
      if (cached && now - cached.storedAt < cacheTtlMs) {
        return { ...cached.result, cache_hit: true };
      }

      const mapUrl = `${MACROSTRAT_API_BASE}/geologic_units/map?lat=${lat.toFixed(4)}&lng=${lng.toFixed(4)}`;
      const unitsUrl = `${MACROSTRAT_API_BASE}/units?lat=${lat.toFixed(4)}&lng=${lng.toFixed(4)}`;
      const retrievedUtc = new Date(now).toISOString();
      const dataVersion = msBuildVersion ? `${MACROSTRAT_API_VERSION} (${msBuildVersion})` : MACROSTRAT_API_VERSION;

      if (!fetchFn) {
        return {
          status: "UNKNOWN",
          source: "UNKNOWN",
          endpoint: mapUrl,
          data_version: dataVersion,
          retrieved_utc: retrievedUtc,
          license: MACROSTRAT_LICENSE,
          coverage_class: "none",
          flags: ["MACROSTRAT_UNREACHABLE"],
          message: "UNKNOWN — Macrostrat fetch unavailable.",
          cache_hit: false,
        };
      }

      try {
        const [mapResp, unitsResp] = await Promise.all([
          fetchFn(mapUrl),
          fetchFn(unitsUrl).catch(() => null),
        ]);

        if (!mapResp || !mapResp.ok) {
          throw new Error(`Macrostrat HTTP ${mapResp ? mapResp.status : "NETWORK_ERROR"}`);
        }

        const mapJson = await mapResp.json();
        const mapSuccess = (mapJson && mapJson.success) || {};
        const mapData = Array.isArray(mapSuccess.data) ? mapSuccess.data : [];
        const refs = mapSuccess.refs || {};
        const license = mapSuccess.license || MACROSTRAT_LICENSE;

        let unitsData = null;
        let unitsStatus = "UNKNOWN";
        if (unitsResp && unitsResp.ok) {
          try {
            const unitsJson = await unitsResp.json();
            if (unitsJson && unitsJson.success && Array.isArray(unitsJson.success.data)) {
              unitsData = unitsJson.success.data;
              unitsStatus = "OK";
            }
          } catch (_) {
            unitsData = null;
            unitsStatus = "UNKNOWN";
          }
        }

        const unitCount = unitsStatus === "OK" ? unitsData.length : "UNKNOWN";
        const coverageClass =
          unitsStatus === "OK" && unitsData.length > 0
            ? "unit_polygon"
            : mapData.length > 0
              ? "map_polygon"
              : "none";

        if (mapData.length === 0) {
          const emptyResult = {
            status: "NO_FEATURE",
            source: "Macrostrat",
            endpoint: mapUrl,
            units_endpoint: unitsUrl,
            data_version: dataVersion,
            retrieved_utc: retrievedUtc,
            license,
            coverage_class: coverageClass,
            unit_count: unitCount,
            units_status: unitsStatus,
            map_count: 0,
            flags: [],
            flag_details: {},
            message: "No mapped bedrock unit returned (0 records does not prove absence of bedrock).",
            cache_hit: false,
          };
          msCache.set(key, { storedAt: now, result: emptyResult });
          return emptyResult;
        }

        const u = mapData[0];
        const tAge = u.t_int_age != null ? u.t_int_age : u.t_age;
        const bAge = u.b_int_age != null ? u.b_int_age : u.b_age;
        const refStr = refs[u.source_id] ? String(refs[u.source_id]) : "";
        const { flags, details } = evaluateMacrostratFlags(lat, lng, u);
        const commentWithheld = flags.includes("COMMENT_REGION_MISMATCH");

        const result = {
          status: "RESOLVED",
          source: "Macrostrat",
          endpoint: mapUrl,
          units_endpoint: unitsUrl,
          data_version: dataVersion,
          retrieved_utc: retrievedUtc,
          license,
          coverage_class: coverageClass,
          unit_count: unitCount,
          units_status: unitsStatus,
          map_count: mapData.length,
          source_id: u.source_id ?? null,
          color: u.color || "#666666",
          flags,
          flag_details: details,
          unit_name: u.name || "Unnamed unit",
          age_text: `${tAge} – ${bAge} Ma${u.best_int_name || u.t_int_name ? " · " + (u.best_int_name || u.t_int_name) : ""}`,
          lith: u.lith || "lithology not recorded",
          descrip: u.descrip || "",
          // Never surface mismatched comment text as a local basin label
          comments_display: commentWithheld ? null : (u.comments || ""),
          comments_raw_flagged: commentWithheld ? (u.comments || "") : null,
          ref_citation: refStr,
          cache_hit: false,
        };
        msCache.set(key, { storedAt: now, result });
        return result;
      } catch (err) {
        // NEVER serve a stale cache as live when Macrostrat is down
        return {
          status: "UNKNOWN",
          source: "UNKNOWN",
          endpoint: mapUrl,
          data_version: dataVersion,
          retrieved_utc: retrievedUtc,
          license: MACROSTRAT_LICENSE,
          coverage_class: "none",
          flags: ["MACROSTRAT_UNREACHABLE"],
          flag_details: {},
          message: "UNKNOWN — Macrostrat unreachable; stale cache withheld.",
          error: String(err && err.message ? err.message : err),
          cache_hit: false,
        };
      }
    }

    async function resolvePoint(lat, lng, reqOpts) {
      const ro = reqOpts || {};
      const mode = String(ro.mode || "AUTO").toUpperCase();
      const msBuildVersion = ro.msBuildVersion || "";

      if (mode === "MACROSTRAT") {
        const ms = await queryMacrostrat(lat, lng, msBuildVersion);
        return { mode, primary_source: ms.source, primary: ms, fallback_notice: null };
      }

      if (mode === "JMG") {
        const jmg = await queryJmg(lat, lng);
        return { mode, primary_source: jmg.source, primary: jmg, fallback_notice: null };
      }

      if (mode === "CONTRAST") {
        const [jmg, ms] = await Promise.all([
          queryJmg(lat, lng),
          queryMacrostrat(lat, lng, msBuildVersion),
        ]);
        return {
          mode,
          primary_source: "CONTRAST (JMG + Macrostrat)",
          jmg,
          macrostrat: ms,
          contrast_relation: classifyContrast(jmg, ms),
          fallback_notice: null,
        };
      }

      const malaysiaRegion = detectMalaysiaJurisdiction(lat, lng);
      if (malaysiaRegion) {
        const jmg = await queryJmg(lat, lng);
        if (jmg.status === "RESOLVED") {
          return { mode: "AUTO", primary_source: jmg.source, primary: jmg, fallback_notice: null };
        }
        const ms = await queryMacrostrat(lat, lng, msBuildVersion);
        return {
          mode: "AUTO",
          primary_source: ms.source,
          primary: ms,
          jmg_status: jmg.status,
          fallback_notice:
            jmg.status === "UNAVAILABLE"
              ? "JMG local POC unavailable (redistribution rights HOLD); showing Macrostrat."
              : "JMG did not resolve at this location; showing Macrostrat.",
        };
      }

      const ms = await queryMacrostrat(lat, lng, msBuildVersion);
      return { mode: "AUTO", primary_source: ms.source, primary: ms, fallback_notice: null };
    }

    return {
      resolvePoint,
      queryMacrostrat,
      queryJmg,
      queryJmgLive,
      queryJmgViewport,
      layerForPoint,
      jmgSymbolFor,
      ageColorFor,
      normalizeJmgFeature,
      maForPeriodName,
      periodForMa,
      detectMalaysiaJurisdiction,
      evaluateMacrostratFlags,
      classifyContrast,
      clearCache: () => msCache.clear(),
    };
  }

  return {
    MACROSTRAT_API_BASE,
    MACROSTRAT_API_VERSION,
    MACROSTRAT_LICENSE,
    DEFAULT_CACHE_TTL_MS,
    COARSE_GLOBAL_SOURCE_IDS,
    ICS_AGE_COLORS,
    ICS_NUMERIC_BANDS,
    ageColorFor,
    normalizeJmgFeature,
    maForPeriodName,
    periodForMa,
    createResolver,
    detectMalaysiaJurisdiction,
    evaluateMacrostratFlags,
    classifyContrast,
    pointInGeometry,
  };
});
