/* JMG attribute normalizer. Ages are whole-epoch bounds from the coded domain.
   Hex colours are a display palette, not a JMG attribute. */
function __jmgFactory() {
  const JMG_AGE_DOMAIN = {
    "100": { name: "Holocene", b_age: 0.0117, t_age: 0.0, color: "#FEF2E0" },
    "210": { name: "Quaternary", b_age: 2.58, t_age: 0.0, color: "#F9F97F" },
    "211": { name: "Holocene", b_age: 0.0117, t_age: 0.0, color: "#FEF2E0" },
    "212": { name: "Pleistocene", b_age: 2.58, t_age: 0.0117, color: "#F9F97F" },
    "220": { name: "Cenozoic", b_age: 66.0, t_age: 2.58, color: "#FD9A52" },
    "221": { name: "Neogene", b_age: 23.03, t_age: 2.58, color: "#FFFF00" },
    "222": { name: "Pliocene", b_age: 5.333, t_age: 2.58, color: "#FFFF99" },
    "223": { name: "Miocene", b_age: 23.03, t_age: 5.333, color: "#FFFF00" },
    "224": { name: "Paleogene", b_age: 66.0, t_age: 23.03, color: "#FD9A52" },
    "225": { name: "Oligocene", b_age: 33.9, t_age: 23.03, color: "#FDC07A" },
    "330": { name: "Triassic", b_age: 251.9, t_age: 201.4, color: "#812B92" }
  };
  const JMG_GLS_DOMAIN = {
    "100": "unconsolidated sediments",
    "410": "intrusive igneous (granite/granodiorite)"
  };

  function blankToken(value) {
    const text = String(value == null ? "" : value).trim();
    if (!text || /^null$/i.test(text) || text === "—" || text === "-") return null;
    return text;
  }
  function formationName(value) {
    const text = blankToken(value);
    if (!text || /^unknown\b/i.test(text)) return null;
    return text;
  }
  function ageEntry(value) {
    if (value == null || String(value).trim() === "") return null;
    const token = String(value).trim();
    if (JMG_AGE_DOMAIN[token]) return JMG_AGE_DOMAIN[token];
    const lower = token.toLowerCase();
    return Object.values(JMG_AGE_DOMAIN).find((entry) => entry.name.toLowerCase() === lower) || null;
  }
  function isGenericClass(fnm) {
    return !!fnm && /^geological litho/i.test(fnm);
  }

  function normalizeJmgToMacrostrat(raw, layerId) {
    const a = raw || {};
    const gamEntry = ageEntry(a.GAM);
    const gaxEntry = ageEntry(a.GAX);
    let bEntry = gaxEntry || gamEntry;
    let tEntry = gamEntry || gaxEntry;
    if (bEntry && tEntry && bEntry.b_age < tEntry.b_age) {
      const tmp = bEntry; bEntry = tEntry; tEntry = tmp;
    }
    const rawAgeStr = blankToken(a.AGE);
    const t_int_name = tEntry ? tEntry.name : (rawAgeStr || "UNKNOWN");
    const b_int_name = bEntry ? bEntry.name : (rawAgeStr || "UNKNOWN");
    const best_t_age = tEntry ? tEntry.t_age : null;
    const best_b_age = bEntry ? bEntry.b_age : null;
    const color = (bEntry && bEntry.color) ? bEntry.color : null;

    const gll = blankToken(a.GLL);
    const gln = formationName(a.GLN);
    const fnm = blankToken(a.FNM);
    const gfd = blankToken(a.GFD);
    const hor = blankToken(a.HOR);
    const glsText = JMG_GLS_DOMAIN[String(a.GLS != null ? a.GLS : "")] || null;

    let strat_name = null;
    let name_basis = null;
    let unit_code = gll || blankToken(a.UGI) || null;
    if (gln) {
      strat_name = gln;
      name_basis = "formation";
    } else if (isGenericClass(fnm)) {
      strat_name = null;
      name_basis = gll ? "map_symbol" : null;
      unit_code = gll;
    } else if (gll) {
      strat_name = null;
      name_basis = "map_symbol";
      unit_code = gll;
    } else {
      strat_name = fnm;
      name_basis = fnm ? "feature_class" : null;
    }

    const age_warning = (gll && /^[EML]/i.test(gll))
      ? "Unit code may imply narrower interval; decoding rule UNKNOWN"
      : null;
    const literature_note = (gfd && /kinabalu/i.test(gfd))
      ? "External literature note, not a JMG field: published U-Pb ages for the Kinabalu granite are about 7–8 Ma. This is not the coded epoch bound."
      : null;

    return {
      source_id: "jmg_malaysia_1_500k",
      orig_id: a.OBJECTID != null ? a.OBJECTID : null,
      jmg_layer_id: layerId != null ? layerId : null,
      state: a.NAM || null,
      strat_name: strat_name,
      name_basis: name_basis,
      unit_name: gln || null,
      unit_code: unit_code,
      age: (b_int_name === t_int_name) ? b_int_name : `${b_int_name} – ${t_int_name}`,
      t_int_name: t_int_name,
      b_int_name: b_int_name,
      best_t_age: best_t_age,
      best_b_age: best_b_age,
      age_basis: (bEntry || tEntry) ? "coded_epoch_bounds" : null,
      age_precision: (bEntry || tEntry) ? "epoch" : null,
      age_note: (bEntry || tEntry) ? "Bounds are whole-epoch limits from JMG coded domain, not a measured rock age." : null,
      age_warning: age_warning,
      literature_note: literature_note,
      lith: [hor, glsText].filter(Boolean).join(" · ") || gfd || "lithology not recorded",
      descrip: gfd || hor || "",
      color: color,
      color_role: "display colour, not source attribute",
      license_status: "UNKNOWN — no written JMG clearance on this page (live REST stream)"
    };
  }

  return { normalizeJmgToMacrostrat, ageEntry, blankToken };
}
const __jmgApi = __jmgFactory();
if (typeof module !== "undefined" && module.exports) module.exports = __jmgApi;
if (typeof window !== "undefined") window.JmgNormalize = __jmgApi;
