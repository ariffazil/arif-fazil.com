// Age-code integrity gate for /earth.
//
// P0 (docs/earth_upgrade_plan.md §P0): JMG MyGEMS GAM/GAX are coded-value LEGEND
// codes, not millions of years. The resolver must never read them as Ma.
//
// Measured 2026-12-10 against the live service:
//   - GET  .../MapServer/{id}/query   -> GAM/GAX arrive as NUMERIC CODES (222, 223)
//   - POST .../MapServer/identify     -> GAM/GAX arrive as DECODED LABELS ("Pliocene")
// So the two shapes are genuinely different, and only the first can be misread as Ma.
//
// Run: node scripts/test_earth_age_codes.mjs
import assert from "node:assert/strict";
import fs from "node:fs";

const REPO = new URL("..", import.meta.url).href;
const resolverUrl = new URL(
  "sites/arif-fazil.com/public/earth/_shared/earth-geology-resolver.js", REPO).href;
const layersPath = new URL(
  "sites/arif-fazil.com/public/earth/_shared/jmg-viewport-layers.json", REPO).pathname;

// The resolver is a UMD module; under ESM it publishes on globalThis.
await import(resolverUrl);
const R = globalThis.EarthGeologyResolver;
assert.ok(R, "resolver did not publish globalThis.EarthGeologyResolver");

const table = JSON.parse(fs.readFileSync(layersPath, "utf8"));
const DOM = table.domains;
assert.ok(DOM, "jmg-viewport-layers.json carries no top-level `domains` block");
assert.equal(DOM.GAM["222"], "Pliocene");
assert.equal(DOM.GAX["223"], "Miocene");
assert.equal(DOM.GLR["305"], "Lithodeme");
assert.equal(DOM.GLS["410"], "Intrusive");

// The two shapes the live service actually returns, for the same feature.
const IDENTIFY_SHAPE = {
  OBJECTID: "791", GAM: "Pliocene", GAX: "Miocene", GLR: "Lithodeme", GLS: "Intrusive",
  GLL: "LMiPi", GLN: "Unknown lithodeme", FNM: "Geological Lithodemic Unit",
  GFD: "Adamellite and granodiorite at G. Kinabalu, Poring and Paranchangan",
};
const QUERY_SHAPE = {
  OBJECTID: 1221, GAM: 222, GAX: 223, GLR: 305, GLS: 410, GLL: "LMiPi",
  GLN: "Unknown lithodeme", FNM: "Geological Lithodemic Unit",
  GFD: "Adamellite and granodiorite at G. Kinabalu, Poring and Paranchangan",
};

let failures = 0;
function check(name, fn) {
  try { fn(); console.log("  PASS", name); }
  catch (e) { failures++; console.log("  FAIL", name, "\n        ", e.message); }
}

console.log("1. the identify shape (decoded labels) must never be read as Ma");
check("identify shape is not numeric_ma", () => {
  const o = R.normalizeJmgFeature(IDENTIFY_SHAPE, 26);
  assert.notEqual(o.age_basis, "numeric_ma");
  assert.ok(!/\b\d+(\.\d+)?\s*Ma\b/.test(o.age_display || ""),
    `age_display leaks a Ma figure: ${o.age_display}`);
  assert.match(o.age_display, /Miocene/);
  assert.match(o.age_display, /Pliocene/);
  assert.ok(!/Triassic/.test(o.age_display), `age_display says Triassic: ${o.age_display}`);
});

console.log("2. the query shape (numeric codes) WITHOUT a domain must fail closed");
check("no numeric_ma branch is reachable", () => {
  const o = R.normalizeJmgFeature(QUERY_SHAPE, 26);
  assert.notEqual(o.age_basis, "numeric_ma",
    "legend codes were read as millions of years");
  assert.equal(o.age_basis, "unmapped");
  assert.equal(o.age_display, "AGE DECODING UNVERIFIED");
  assert.equal(o.age_old_ma, undefined);
  assert.equal(o.age_young_ma, undefined);
  assert.equal(o.period, null);
});

console.log("3. the query shape WITH the served domain decodes correctly");
check("coded_period, Miocene-Pliocene", () => {
  const o = R.normalizeJmgFeature(QUERY_SHAPE, 26, { GAM: DOM.GAM, GAX: DOM.GAX });
  assert.equal(o.age_basis, "coded_period");
  assert.match(o.age_display, /Miocene/);
  assert.match(o.age_display, /Pliocene/);
  assert.ok(!/Triassic/.test(o.age_display));
});

console.log("4. GLR / GLS codes are mapped through the served domain, never shown raw");
check("lithology and rank resolve to labels", () => {
  const o = R.normalizeJmgFeature(QUERY_SHAPE, 26,
    { GAM: DOM.GAM, GAX: DOM.GAX, GLR: DOM.GLR, GLS: DOM.GLS });
  assert.equal(o.lithology_display, "Intrusive");
  assert.equal(o.rank_display, "Lithodeme");
});

console.log("5. an unmapped code must not silently become a number");
check("unknown code stays unmapped", () => {
  const o = R.normalizeJmgFeature({ GAM: 999999, GAX: 999999, GLL: "X" }, 26,
    { GAM: DOM.GAM, GAX: DOM.GAX });
  assert.notEqual(o.age_basis, "numeric_ma");
  assert.equal(o.age_basis, "unmapped");
  assert.equal(o.age_display, "AGE DECODING UNVERIFIED");
});

console.log("6. no invented midpoints survive in the period->Ma helper");
check("maForPeriodName no longer returns the 9999 sentinel", () => {
  assert.equal(typeof R.maForPeriodName, "function", "maForPeriodName is not exported");
  assert.equal(R.maForPeriodName("Not A Real Period"), null);
  // The old alias table carried fabricated midpoints (QUATERNARY 0.5, NEOGENE 14.0,
  // PALEOGENE 45.0, TERTIARY 30.0). None may come back.
  for (const [name, old] of [["QUATERNARY", 0.5], ["NEOGENE", 14.0],
                             ["PALEOGENE", 45.0], ["TERTIARY", 30.0]]) {
    assert.notEqual(R.maForPeriodName(name), old, `${name} still returns the invented ${old}`);
  }
});

console.log(failures ? `\nFAIL earth age codes — ${failures} check(s)` : "\nPASS earth age codes");
process.exit(failures ? 1 : 0);
