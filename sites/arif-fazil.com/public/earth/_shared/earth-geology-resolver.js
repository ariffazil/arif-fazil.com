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
 * - Click contract earth-evidence-card.v1. Map ages stay on the source that stated them.
 *   Coded JMG periods are not copied as Ma. Conflicting ages are not averaged.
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

  function maForPeriodName(name) {
    const key = String(name || "").toUpperCase().replace(/[^A-Z]/g, "");
    // Names that are not ICS periods but appear as JMG coded ages.
    const alias = { RECENT: 0.01, HOLOCENE: 0.005, QUATERNARY: 0.5, NEOGENE: 14.0, PALEOGENE: 45.0, TERTIARY: 30.0 };
    if (Object.prototype.hasOwnProperty.call(alias, key)) return alias[key];
    // Sub-epochs ("Early Triassic", "Late Cretaceous") sort with their period.
    const sub = key.match(/^(EARLY|MIDDLE|LATE)([A-Z]+)$/);
    if (sub) return maForPeriodName(sub[2]);
    for (let i = 0; i < ICS_NUMERIC_BANDS.length; i++) {
      const b = ICS_NUMERIC_BANDS[i];
      if (b[2] === key) return (b[0] + b[1]) / 2;
    }
    return 9999;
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
  function normalizeJmgFeature(raw, layerId, domains) {
    const a = raw || {};
    const dom = domains || {};
    const gamName = dom.GAM ? dom.GAM[String(a.GAM)] : undefined;
    const gaxName = dom.GAX ? dom.GAX[String(a.GAX)] : undefined;
    const gamNumeric = isNumericMa(a.GAM);
    const gaxNumeric = isNumericMa(a.GAX);
    const unitLabel = stripNull(a.FNM) || stripNull(a.GLN) || stripNull(a.GFD) || "Unnamed JMG unit";
    const base = {
      layer_id: layerId != null ? layerId : null,
      unit_code: stripNull(a.GLL) || null,
      unit_label: unitLabel,
      formation: stripNull(a.GLN) || null,
      description: stripNull(a.GFD) || null,
    };

    // Coded-value path: JMG's /query emits codes (100 = RECENT, 212 = Pleistocene),
    // NOT millions of years. Measured 2026-11-27: reading them as Ma rendered a
    // Quaternary unit as "~100 Ma (Cretaceous)". Domains win over arithmetic.
    if ((gamNumeric || gaxNumeric) && (gamName || gaxName)) {
      const names = [gaxName, gamName].filter(Boolean);
      const ordered = names.slice().sort((x, y) => maForPeriodName(y) - maForPeriodName(x)); // older first
      const older = ordered[0] || names[0];
      const younger = ordered[ordered.length - 1] || older;
      const maOlder = maForPeriodName(older);
      const maYounger = maForPeriodName(younger);
      return {
        ...base,
        age_basis: "coded_period",
        age_display: String(older).toLowerCase() === String(younger).toLowerCase()
          ? older
          : `${older} – ${younger}`,
        period: ICS_AGE_COLORS[String(older).toUpperCase()] ? String(older).toUpperCase() : null,
        age_code_older: gaxName || gamName,
        age_code_younger: gamName || gaxName,
        sort_ma: Math.min(maOlder, maYounger),
      };
    }

    if (gamNumeric && gaxNumeric) {
      // No domain supplied (e.g., a future layer): fall back to the Ma reading.
      const oldMa = Number(a.GAX);
      const youngMa = Number(a.GAM);
      const pOld = periodForMa(oldMa);
      const pYoung = periodForMa(youngMa);
      if (!pOld && !pYoung) {
        return { ...base, age_basis: "unmapped", age_display: "UNKNOWN", period: null };
      }
      const pretty = (x) => (x ? x.charAt(0) + x.slice(1).toLowerCase() : "UNKNOWN");
      const period = pOld === pYoung ? pOld : `${pOld || "?"}–${pYoung || "?"}`;
      const fmt = (n) => (Math.round(n * 100) / 100).toString();
      const display = oldMa === youngMa
        ? `~${fmt(oldMa)} Ma (${pretty(pOld)})`
        : `${fmt(oldMa)}–${fmt(youngMa)} Ma (${(pOld === pYoung ? pretty(pOld) : `${pretty(pOld)}–${pretty(pYoung)}`)})`;
      return { ...base, age_basis: "numeric_ma", age_display: display, period: pOld || pYoung, age_old_ma: oldMa, age_young_ma: youngMa };
    }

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

  const EVIDENCE_CARD_VERSION = "earth-evidence-card.v1";
  const PUBLIC_SCALAR_KEYS = {
    status: 1, source: 1, source_id: 1, unit_name: 1, unit_name_display: 1, formation_original: 1,
    age_display: 1, age_text: 1, age_original: 1, age_basis: 1, age_young_ma: 1, age_old_ma: 1,
    lith: 1, lithology_display: 1, lithology_original: 1, description_original: 1, descrip: 1,
    nominal_scale: 1, license: 1, retrieved_utc: 1, coverage_class: 1, feature_id: 1,
    source_url: 1, jurisdiction: 1, ref_citation: 1, color: 1, map_count: 1, unit_count: 1,
    message: 1, normalization_status: 1, geological_review_status: 1, endpoint: 1, data_version: 1,
  };
  const SECRET_KEY = /^(well_name|well_id|uwi|api_number)$/i;
  const SECRET_TEXT = /\b(NN10|petronas)\b/i;

  function finiteMa(v) {
    if (typeof v === "boolean" || v == null) return null;
    const n = typeof v === "number" ? v : (typeof v === "string" ? Number(v.trim()) : NaN);
    return Number.isFinite(n) ? n : null;
  }

  function macrostratAgeFields(unit) {
    const rec = unit || {};
    const young = finiteMa(rec.t_int_age != null ? rec.t_int_age : rec.t_age);
    const old = finiteMa(rec.b_int_age != null ? rec.b_int_age : rec.b_age);
    const closed = young != null && old != null;
    return {
      age_young_ma: closed ? young : null,
      age_old_ma: closed ? old : null,
      age_basis: closed ? "numeric_ma" : "unmapped",
    };
  }

  function jmgAgeFields(norm) {
    if (!norm || norm.age_basis !== "numeric_ma") {
      return { age_young_ma: null, age_old_ma: null };
    }
    const young = finiteMa(norm.age_young_ma);
    const old = finiteMa(norm.age_old_ma);
    if (young == null || old == null) return { age_young_ma: null, age_old_ma: null };
    return { age_young_ma: young, age_old_ma: old };
  }

  function ageOverlap(aYoung, aOld, bYoung, bOld) {
    const ay = finiteMa(aYoung);
    const ao = finiteMa(aOld);
    const by = finiteMa(bYoung);
    const bo = finiteMa(bOld);
    if (ay == null || ao == null || by == null || bo == null) {
      return { overlaps: null, reason: "MISSING_BOUND", averaged: false };
    }
    const loA = Math.min(ay, ao);
    const hiA = Math.max(ay, ao);
    const loB = Math.min(by, bo);
    const hiB = Math.max(by, bo);
    return { overlaps: loA <= hiB && loB <= hiA, averaged: false };
  }

  function keepCompetingAges(entries) {
    const ages = (entries || []).map((e) => ({
      label: e && e.label ? e.label : null,
      source: e && e.source ? e.source : null,
      basis: e && e.basis ? e.basis : "UNKNOWN",
      epistemic: e && e.epistemic ? e.epistemic : "UNKNOWN",
      age_young_ma: finiteMa(e && e.age_young_ma),
      age_old_ma: finiteMa(e && e.age_old_ma),
    }));
    return { ages, averaged: false, preferred: null };
  }

  function scientificGuards() {
    return {
      map_resolution_is_not_certainty: true,
      map_unit_is_not_reservoir: true,
      seismic_is_not_lithology: true,
      amplitude_is_not_hydrocarbon: true,
      age_range_is_not_event_date: true,
      correlation_is_not_continuity: true,
      reconstruction_is_not_observation: true,
      no_data_is_not_absence: true,
    };
  }

  function safeFlags(result) {
    if (!result || !Array.isArray(result.flags)) return [];
    return result.flags.filter((f) => typeof f === "string" && /^[A-Z0-9_]+$/.test(f));
  }

  function projectSource(result) {
    const preserved = {};
    let confidentialExcluded = false;
    if (!result || typeof result !== "object") return { preserved, confidentialExcluded };
    const keys = Object.keys(result);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (SECRET_KEY.test(k)) { confidentialExcluded = true; continue; }
      if (!PUBLIC_SCALAR_KEYS[k]) continue;
      const v = result[k];
      if (typeof v === "number") {
        if (!Number.isFinite(v)) continue;
        preserved[k] = v;
      } else if (typeof v === "boolean" || v == null) {
        preserved[k] = v;
      } else if (typeof v === "string") {
        if (SECRET_TEXT.test(v)) { confidentialExcluded = true; continue; }
        preserved[k] = v;
      }
    }
    return { preserved, confidentialExcluded };
  }

  function epistemicForSource(preserved) {
    const status = preserved && preserved.status;
    if (!preserved || status === "UNKNOWN" || status === "UNAVAILABLE" || status === "NO_FEATURE") return "UNKNOWN";
    if (status === "RESOLVED") return "INTERPRETED";
    return "UNKNOWN";
  }

  function institutionOf(preserved) {
    const s = String(preserved && preserved.source || "");
    if (/JMG/i.test(s) || preserved.coverage_class === "jmg_polygon") return "JMG";
    if (/Macrostrat/i.test(s)) return "Macrostrat";
    if (!s || preserved.status === "UNKNOWN") return "UNKNOWN";
    return s;
  }

  function sourceCard(result) {
    const projected = projectSource(result);
    const p = projected.preserved;
    const flags = safeFlags(result);
    const basis = p.age_basis || null;
    const ages = basis === "numeric_ma" ? jmgAgeFields({ age_basis: basis, age_young_ma: p.age_young_ma, age_old_ma: p.age_old_ma }) : { age_young_ma: null, age_old_ma: null };
    let scale = p.nominal_scale || null;
    if (!scale && flags.indexOf("COARSE_GLOBAL_SCALE") >= 0) {
      scale = "coarse global compilation; source_id " + (p.source_id != null ? p.source_id : "UNKNOWN") + "; not a local mapping scale";
    }
    const missing = [];
    if (!p.license) missing.push("licence");
    if (!p.source_url && !p.endpoint) missing.push("source_url");
    if (!p.retrieved_utc) missing.push("retrieved_at");
    if (!scale) missing.push("scale");
    return {
      institution: institutionOf(p),
      dataset: p.source || null,
      status: p.status || "UNKNOWN",
      unit_name: p.unit_name_display || p.unit_name || p.formation_original || null,
      lithology: p.lithology_display || p.lith || p.lithology_original || p.description_original || p.descrip || null,
      stratigraphic_designation: p.formation_original || null,
      age_display: p.age_display || p.age_text || p.age_original || null,
      age_basis: basis,
      age_young_ma: ages.age_young_ma,
      age_old_ma: ages.age_old_ma,
      scale,
      licence: p.license || null,
      source_url: p.source_url || p.endpoint || null,
      original_identifier: p.feature_id != null ? p.feature_id : (p.source_id != null ? p.source_id : null),
      retrieved_at: p.retrieved_utc || null,
      jurisdiction: p.jurisdiction || null,
      citation: p.ref_citation || null,
      epistemic: epistemicForSource(p),
      coverage_class: p.coverage_class || null,
      message: p.message || null,
      flags,
      missing_provenance: missing,
      upstream_fields_preserved: p,
      confidential_excluded: projected.confidentialExcluded,
    };
  }

  function caseForPoint(lat, lng) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
    if (Math.abs(lat - 6.0814) < 0.35 && Math.abs(lng - 116.7241) < 0.45) return "mount-kinabalu";
    if (Math.abs(lat - 5.5) < 1.2 && Math.abs(lng - 105.5) < 1.5) return "malay-basin";
    if (lat >= 5.2 && lat <= 8.2 && lng >= 112.5 && lng <= 118.2) return "layang-kinabalu-sabah-trough";
    return null;
  }

  function hypothesesForCase(caseId) {
    if (caseId === "mount-kinabalu") {
      return [{
        id: "kinabalu-map-age-vs-upb",
        statement: "The clicked map unit is an interpreted polygon. Published U-Pb zircon ages of 7.85 to 7.22 Ma (Cottam et al. 2010 and 2013) date the onshore Mount Kinabalu pluton. That measurement is not the map-unit age, and it does not date any hypothesized offshore intrusion.",
        epistemic: "INTERPRETED",
        preferred: false,
        confidence_score: null,
        supporting_observations: ["Cottam et al. 2010 and 2013 report U-Pb zircon ages from 7.85±0.08 Ma to 7.22±0.07 Ma for the onshore pluton."],
        contradictory_observations: ["Older K-Ar ages near 14 Ma are contested in that literature and are not averaged with the U-Pb interval."],
        mechanism: "Emplacement and cooling are not computed from the map click.",
        assumptions: ["The clicked polygon is the onshore Kinabalu intrusive discussed by those papers."],
        falsification_test: "A U-Pb date from the same onshore pluton outside 7.22–7.85 Ma, or a map revision showing the clicked polygon is not that pluton.",
        missing_evidence: ["No seismic or potential-field test of an offshore trough-axis intrusion is attached to this click."],
      }];
    }
    if (caseId === "malay-basin") {
      return [{
        id: "malay-basin-rift-inversion",
        statement: "Public literature describes the Malay Basin as a Cenozoic rift later inverted. This click does not identify a source, reservoir, or seal.",
        epistemic: "INTERPRETED",
        preferred: false,
        confidence_score: null,
        supporting_observations: ["The public basin note is at /earth/malay-basin/."],
        contradictory_observations: [],
        mechanism: "Rift then inversion is a published regional interpretation, not a measurement at this coordinate.",
        assumptions: ["The coordinate is inside the public Malay Basin demonstration box."],
        falsification_test: "A published section that places this coordinate outside the basin, or a succession that lacks rift-then-inversion.",
        missing_evidence: ["No well coordinate, proprietary seismic, or reservoir call is used."],
      }];
    }
    if (caseId === "layang-kinabalu-sabah-trough") {
      return [{
        id: "transect-continuity-unproven",
        statement: "Continuity of a sequence boundary from Layang-Layang across Kinabalu to the Sabah Trough is a hypothesis. Correlation is not proven continuity.",
        epistemic: "SPECULATIVE",
        preferred: false,
        confidence_score: null,
        supporting_observations: [],
        contradictory_observations: [],
        mechanism: "UNKNOWN",
        assumptions: ["A correlation would need seismic horizons, well constraints, or chronostratigraphy that this click does not carry."],
        falsification_test: "Tied seismic horizons and age control that fail to correlate across the three domains, or that correlate only inside one domain.",
        missing_evidence: ["No seismic, well, or chronostratigraphic tie is attached. State remains HYPOTHESIS / UNKNOWN."],
      }];
    }
    return [];
  }

  function relationshipsFor(sources, hypotheses, caseId) {
    const edges = [];
    (sources || []).forEach((s) => {
      const unit = s.unit_name || "UNKNOWN";
      edges.push({ type: "UNIT_TO_SOURCE_MAP", from: unit, to: s.dataset || "UNKNOWN", evidence: s.source_url || "UNKNOWN", epistemic: s.epistemic });
      edges.push({
        type: "UNIT_TO_GEOLOGICAL_AGE", from: unit, to: s.age_display || "UNKNOWN",
        evidence: s.age_basis === "numeric_ma" ? "closed numeric interval on this source" : "no numeric age copied",
        epistemic: s.age_basis === "numeric_ma" ? "INTERPRETED" : "UNKNOWN",
      });
      edges.push({
        type: "UNIT_TO_LITHOLOGY", from: unit, to: s.lithology || "UNKNOWN",
        evidence: s.lithology ? "lithology text on this source" : "UNKNOWN",
        epistemic: s.lithology ? "INTERPRETED" : "UNKNOWN",
      });
      edges.push({
        type: "UNIT_TO_GEOLOGICAL_PROVINCE", from: unit, to: s.jurisdiction || "UNKNOWN",
        evidence: s.jurisdiction ? "jurisdiction field on this source" : "UNKNOWN",
        epistemic: s.jurisdiction ? "INTERPRETED" : "UNKNOWN",
      });
    });
    if (caseId === "mount-kinabalu") {
      edges.push({
        type: "EVENT_TO_TIME_INTERVAL",
        from: "Mount Kinabalu pluton U-Pb (Cottam et al. 2010 and 2013)",
        to: "7.22–7.85 Ma",
        evidence: "Published U-Pb interval. Not the map-unit age and not an offshore date.",
        epistemic: "OBSERVED",
      });
    }
    (hypotheses || []).forEach((h) => {
      const support = h.supporting_observations && h.supporting_observations[0];
      const contra = h.contradictory_observations && h.contradictory_observations[0];
      edges.push({ type: "HYPOTHESIS_TO_SUPPORTING_EVIDENCE", from: h.id, to: support || "UNKNOWN", evidence: support ? "listed observation" : "UNKNOWN", epistemic: h.epistemic });
      edges.push({ type: "HYPOTHESIS_TO_CONTRADICTORY_EVIDENCE", from: h.id, to: contra || "UNKNOWN", evidence: contra ? "listed observation" : "UNKNOWN", epistemic: h.epistemic });
      edges.push({ type: "HYPOTHESIS_TO_FALSIFICATION_TEST", from: h.id, to: h.falsification_test || "UNKNOWN", evidence: h.falsification_test ? "stated test" : "UNKNOWN", epistemic: "SPECULATIVE" });
    });
    return edges;
  }

  function locationOf(lat, lng, crs) {
    const requested = crs == null || crs === "" ? "EPSG:4326" : String(crs);
    const latitude = finiteMa(lat);
    const longitude = finiteMa(lng);
    if (requested !== "EPSG:4326") {
      return { latitude, longitude, crs: null, coordinate_error: "UNSUPPORTED_CRS" };
    }
    if (latitude == null || longitude == null || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
      return { latitude, longitude, crs: null, coordinate_error: "INVALID_COORDINATE" };
    }
    return { latitude, longitude, crs: "EPSG:4326", coordinate_error: null };
  }

  function buildEvidenceCard(input) {
    const src = input || {};
    const location = locationOf(src.lat, src.lng, src.crs);
    const mode = String(src.mode || (src.resolution && src.resolution.mode) || "AUTO").toUpperCase();
    const raw = [];
    const resolution = src.resolution || {};
    if (resolution.mode === "CONTRAST" || resolution.jmg || resolution.macrostrat) {
      if (resolution.jmg) raw.push(resolution.jmg);
      if (resolution.macrostrat) raw.push(resolution.macrostrat);
    } else if (resolution.primary) {
      raw.push(resolution.primary);
    }
    if (Array.isArray(src.sources)) raw.push.apply(raw, src.sources);
    let confidentialExcluded = false;
    const sources = raw.filter(Boolean).map((row) => {
      const card = sourceCard(row);
      if (card.confidential_excluded) confidentialExcluded = true;
      return card;
    });
    const coordOk = location.coordinate_error == null;
    const caseId = coordOk ? caseForPoint(location.latitude, location.longitude) : null;
    const hypotheses = hypothesesForCase(caseId);
    const ageRows = [];
    sources.forEach((s) => {
      ageRows.push({
        label: s.unit_name || s.institution,
        source: s.institution,
        basis: s.age_basis || "UNKNOWN",
        epistemic: s.epistemic,
        age_young_ma: s.age_young_ma,
        age_old_ma: s.age_old_ma,
      });
    });
    if (caseId === "mount-kinabalu") {
      ageRows.push({
        label: "Mount Kinabalu pluton U-Pb",
        source: "Cottam et al. 2010 and 2013",
        basis: "published_upb",
        epistemic: "OBSERVED",
        age_young_ma: 7.22,
        age_old_ma: 7.85,
      });
    }
    const competing = keepCompetingAges(ageRows);
    const numeric = sources.filter((s) => s.age_young_ma != null && s.age_old_ma != null);
    let parkMa = null;
    let parkLabel = "Age interval UNKNOWN — time bar not moved.";
    if (numeric.length === 1) {
      parkMa = Math.min(numeric[0].age_young_ma, numeric[0].age_old_ma);
      parkLabel = "Younger bound of the " + numeric[0].institution + " map-unit interval. Not the geography of this bedrock polygon. Model ZAHIROVIC2022, mantle frame, DER.";
    } else if (numeric.length > 1) {
      parkLabel = "Competing numeric map ages were not averaged. Time bar not moved.";
    }
    const missing = [];
    sources.forEach((s) => {
      (s.missing_provenance || []).forEach((m) => {
        if (missing.indexOf(m) < 0) missing.push(m);
      });
    });
    const contrast = resolution.contrast_relation || null;
    return {
      contract: EVIDENCE_CARD_VERSION,
      location,
      mode,
      sources,
      contrast_relation: contrast,
      crowned_source: null,
      uncertainty: {
        spatial_resolution: sources.map((s) => s.scale).filter(Boolean),
        age_uncertainty: numeric.length > 1 ? "competing intervals kept; not averaged" : (numeric.length === 0 ? "no numeric age on the map unit" : "single map-unit interval; not an event date"),
        classification_uncertainty: contrast,
        source_disagreement: contrast,
        missing_provenance: missing,
      },
      competing_ages: competing,
      case_id: caseId,
      hypotheses,
      relationships: relationshipsFor(sources, hypotheses, caseId),
      time_link: {
        model: "ZAHIROVIC2022",
        reference_frame: "mantle (anchor plate 0)",
        reconstruction_age_ma: parkMa,
        park_ma: parkMa,
        published_event_park_ma: caseId === "mount-kinabalu" ? 7.22 : null,
        paleogeography_of_polygon: false,
        epistemic: "DERIVED",
        label: parkLabel,
      },
      geox: {
        runtime: "NOT_CALLED",
        access: "NOT_INVOKED_FROM_BROWSER",
        tools_named_not_invoked: ["geox_map", "geox_spatial", "geox_deep_time", "geox_basin", "geox_model", "geox_claim"],
        computes: false,
        adjudicates: false,
      },
      scientific_guards: scientificGuards(),
      confidential_excluded: confidentialExcluded,
    };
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
        const norm = normalizeJmgFeature(a, hit.layerId);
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
          ...jmgAgeFields(norm),
          lithology_display: a.GLS || "UNKNOWN",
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
      let best = null;
      for (let i = 0; i < table.layers.length; i++) {
        const l = table.layers[i];
        const b = l.bbox;
        if (!b) continue;
        if (lng < b[0] || lng > b[2] || lat < b[1] || lat > b[3]) continue;
        const area = (b[2] - b[0]) * (b[3] - b[1]);
        if (!best || area < best.area) {
          best = { id: l.id, name: l.name, bbox: b, area,
                   gam_domain: l.gam_domain || {}, gax_domain: l.gax_domain || {} };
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
            { GAM: layer.gam_domain, GAX: layer.gax_domain });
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
              sortMa: typeof norm.sort_ma === "number" ? norm.sort_ma
                : (typeof norm.age_young_ma === "number" ? norm.age_young_ma
                : (norm.period ? maForPeriodName(norm.period) : maForPeriodName(String(norm.age_display || "").split(" ")[0]))),
            });
          }
          byKey.get(key).count += 1;
        }
        const units = Array.from(byKey.values()).sort((a, b2) => a.sortMa - b2.sortMa);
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
            age_basis: p.age_basis || null,
            age_display: p.age_display || p.age_original || "UNKNOWN",
            ...(p.age_basis === "numeric_ma" ? jmgAgeFields(p) : { age_young_ma: null, age_old_ma: null }),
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
        const ages = macrostratAgeFields(u);
        const intervalName = u.best_int_name || u.t_int_name || "";
        const ageText = ages.age_basis === "numeric_ma"
          ? `${ages.age_young_ma} – ${ages.age_old_ma} Ma${intervalName ? " · " + intervalName : ""}`
          : (intervalName || "age interval incomplete — not stored as Ma");
        const refStr = refs[u.source_id] ? String(refs[u.source_id]) : "";
        const { flags, details } = evaluateMacrostratFlags(lat, lng, u);
        const commentWithheld = flags.includes("COMMENT_REGION_MISMATCH");

        const result = {
          status: "RESOLVED",
          source: "Macrostrat",
          endpoint: mapUrl,
          source_url: mapUrl,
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
          age_basis: ages.age_basis,
          age_young_ma: ages.age_young_ma,
          age_old_ma: ages.age_old_ma,
          age_text: ageText,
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
      periodForMa,
      detectMalaysiaJurisdiction,
      evaluateMacrostratFlags,
      classifyContrast,
      buildEvidenceCard,
      ageOverlap,
      keepCompetingAges,
      scientificGuards,
      caseForPoint,
      macrostratAgeFields,
      jmgAgeFields,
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
    periodForMa,
    createResolver,
    detectMalaysiaJurisdiction,
    evaluateMacrostratFlags,
    classifyContrast,
    pointInGeometry,
    EVIDENCE_CARD_VERSION,
    buildEvidenceCard,
    ageOverlap,
    keepCompetingAges,
    scientificGuards,
    caseForPoint,
    macrostratAgeFields,
    jmgAgeFields,
  };
});
