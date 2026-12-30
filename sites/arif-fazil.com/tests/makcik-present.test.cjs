// Zen gate: MakcikGPT presentation must match the shared tokens and stay honest.
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const P = require("../scripts/lib/makcik-present.cjs");
const ROOT = path.join(__dirname, "..");

test("ZEN tokens equal sites/shared/design-system/design-tokens.css", () => {
  const css = fs.readFileSync(path.join(ROOT, "../shared/design-system/design-tokens.css"), "utf8");
  for (const [k, v] of Object.entries(P.ZEN)) {
    const m = css.match(new RegExp(`--${k}:\\s*(#[0-9A-Fa-f]{6})`));
    assert.ok(m, `token --${k} missing in design-tokens.css`);
    assert.equal(m[1].toUpperCase(), v.toUpperCase(), `token drift: --${k}`);
  }
});

test("tailwind zen palette equals ZEN tokens", () => {
  // Parse as text: the config requires plugins that may be absent in a bare checkout.
  const src = fs.readFileSync(path.join(ROOT, "tailwind.config.js"), "utf8");
  const block = src.match(/zen:\s*\{([\s\S]*?)\}/);
  assert.ok(block, "tailwind zen palette missing");
  const zen = {};
  for (const m of block[1].matchAll(/"?([a-z0-9-]+)"?\s*:\s*"(#[0-9A-Fa-f]{6})"/g)) zen[m[1]] = m[2];
  assert.deepEqual(Object.keys(zen).sort(), Object.keys(P.ZEN).sort());
  for (const k of Object.keys(P.ZEN)) assert.equal(zen[k].toUpperCase(), P.ZEN[k].toUpperCase(), `tailwind drift: ${k}`);
});

test("no MakcikGPT surface hardcodes SEAL 999 or raw hex", () => {
  const spa = fs.readFileSync(path.join(ROOT, "src/pages/MakcikGPT.tsx"), "utf8");
  assert.ok(!/SEAL 999/.test(spa), "SPA hardcodes SEAL 999");
  assert.ok(!/\[#[0-9A-Fa-f]{6}\]/.test(spa), "SPA uses raw hex instead of zen-* tokens");
  for (const f of ["public/world/makcikgpt/index.html", "public/makcikgpt-md/index.html"]) {
    const p = path.join(ROOT, f);
    if (fs.existsSync(p)) assert.ok(!/SEAL 999 ·|· SEAL 999/.test(fs.readFileSync(p, "utf8")), `${f} hardcodes SEAL 999`);
  }
});

test("sealLabel never upgrades a draft", () => {
  for (const s of [null, undefined, "0", "", "99"]) assert.equal(P.sealLabel({ seal: s }), P.SEAL_TEXT.draft);
  assert.equal(P.sealLabel({ seal: "999" }), P.SEAL_TEXT.sealed);
});
