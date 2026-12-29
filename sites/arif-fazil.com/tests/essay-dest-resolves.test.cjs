// Every onsite essay in src/data/essays.json must point at a page that exists in public/.
// Guards the phantom-200 class: /writing/<short-slug> 301s to /words/writing/<short-slug>,
// no file there, the SPA fallback answers 200 with the homepage title (found 2026-12-16).
const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.join(__dirname, "..");
const essays = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/essays.json"), "utf8"));
// legacy /writing/* is 301'd by Caddy to /words/writing/*; resolve the same way
const toFile = (p) => path.join(ROOT, "public", p.replace(/^\/writing\//, "/words/writing/").replace(/\/?$/, "/index.html"));
test("no onsite essay links through the legacy /writing/ redirect", () => {
  const legacy = essays.filter((e) => e.dest && e.dest.type === "onsite" && /^\/writing\//.test(e.dest.path)).map((e) => `${e.id} ${e.dest.path}`);
  assert.deepStrictEqual(legacy, [], `legacy /writing/ paths (301 hop, URL does not answer as itself):\n${legacy.join("\n")}`);
});

test("every onsite essay dest.path resolves to a real page", () => {
  const broken = essays
    .filter((e) => e.dest && e.dest.type === "onsite" && !e.dest.path.startsWith("/world/makcikgpt/"))
    .filter((e) => !fs.existsSync(toFile(e.dest.path)))
    .map((e) => `${e.id} ${e.dest.path}`);
  assert.deepStrictEqual(broken, [], `phantom essay links:\n${broken.join("\n")}`);
});

test("words hub emits a markdown twin with the same entries", () => {
  const md = fs.readFileSync(path.join(ROOT, "public/words/index.md"), "utf8");
  const html = fs.readFileSync(path.join(ROOT, "public/words/index.html"), "utf8");
  const mdN = (md.match(/^- /gm) || []).length;
  const htmlN = (html.match(/<li><time/g) || []).length;
  assert.ok(mdN > 0 && mdN === htmlN, `md ${mdN} vs html ${htmlN}`);
});
