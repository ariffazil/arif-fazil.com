import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(REPO, "sites/arif-fazil.com/public/earth/index.html"), "utf8");
const src = html.match(/<script>([\s\S]*?)<\/script>/g).map(x => x.replace(/^<script>|<\/script>$/g, "")).sort((a,b)=>b.length-a.length)[0];
const m = src.match(/const LITE=\(function\(\)\{[\s\S]*?\}\)\(\);/);
if (!m) { console.log("FAIL: LITE block not found"); process.exit(1); }
const LITE_SRC = m[0];
function run(locationSearch, mql) {
  const fn = new Function("location", "window", "matchMedia", LITE_SRC + "; return LITE;");
  return fn({ search: locationSearch }, { matchMedia: mql }, mql);
}
const yes = () => ({ matches: true });
const no  = () => ({ matches: false });
const cases = [
  ["?lite", no, "url"],
  ["?x=1&lite=1", no, "url"],
  ["", yes, "media"],
  ["", no, ""],
  ["?lite", yes, "url"],
];
let bad = 0;
for (const [qs, mql, want] of cases) {
  const got = run(qs, mql);
  const ok = got === want;
  if (!ok) bad++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  search=${JSON.stringify(qs)} reduced-data=${mql().matches} -> ${JSON.stringify(got)} (want ${JSON.stringify(want)})`);
}
console.log(bad ? `\nFAIL lite detection — ${bad}` : "\nPASS lite detection");
process.exit(bad ? 1 : 0);
