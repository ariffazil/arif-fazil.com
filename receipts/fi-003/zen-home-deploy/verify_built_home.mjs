// Verify integration-ready zen-home template (proposal zone; mimics scripts/zen-home/build.py JSONLD injection).
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import http from "http";
const require = createRequire(import.meta.url);
const { chromium } = require("/root/arif-fazil.com/sites/arif-fazil.com/node_modules/playwright");
const DIR = "/root/arif-fazil.com/forge_work/proposals/fi-008/orthogonal-zen/home-integrated";
const OUT = "/root/worktrees/qwen/arif-fazil.com/receipts/fi-003/zen-home-deploy";
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
// build.py-equivalent: inject jsonld.html into <!--JSONLD-->
let tpl = fs.readFileSync("/root/worktrees/qwen/arif-fazil.com/sites/arif-fazil.com/public/zen-home.html", "utf8");
if (tpl.includes("<!--JSONLD-->")) { console.error("unreplaced placeholder in built artifact"); process.exit(2); }
const SNAP = JSON.parse(fs.readFileSync("/root/worktrees/qwen/arif-fazil.com/receipts/fi-003/zen-home-deploy/public-state.live.json", "utf8"));
const INIT = `
  window.__lab = { lcp: null, cls: 0 };
  try {
    new PerformanceObserver((l) => { const e = l.getEntries(); if (e.length) window.__lab.lcp = e[e.length-1].startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__lab.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
  } catch (e) {}
`;
const server = http.createServer((req, res) => {
  const p = (req.url || "/").split("?")[0];
  if (p === "/" || p === "/zen-home.html") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); res.end(tpl); return; }
  res.writeHead(404); res.end("not found");
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const results = [];
const rec = (o) => { results.push(o); console.log(JSON.stringify(o)); };
const fulfillSnap = (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(SNAP) });

// 1) render at 320/390/768/1440
for (const vp of [{ n: "320", w: 320, h: 720 }, { n: "390", w: 390, h: 844 }, { n: "768", w: 768, h: 1024 }, { n: "1440", w: 1440, h: 900 }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, userAgent: UA, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errs = []; page.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await page.route("**/api/public-state", fulfillSnap);
  await page.addInitScript(INIT);
  await page.goto(BASE + "/?still=1", { waitUntil: "load", timeout: 20000 });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => ({
    primary: Array.from(document.querySelectorAll("nav.primary a")).map((a) => a.textContent.trim()),
    secondary: Array.from(document.querySelectorAll(".subnav a")).map((a) => a.textContent.trim()),
    h1: (document.querySelector("h1") || {}).innerText,
    machine: document.getElementById("machine-headline").textContent,
    tag: document.getElementById("machine-tag").textContent,
    overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    cls: window.__lab.cls != null ? Number(window.__lab.cls.toFixed(4)) : null,
    lcp: window.__lab.lcp ? Math.round(window.__lab.lcp) : null,
    jsonld: document.querySelectorAll('script[type="application/ld+json"]').length,
  }));
  await page.screenshot({ path: `${OUT}/screens/home-integrated-${vp.n}.png`, fullPage: true });
  rec({ test: "render", viewport: vp.n, ok: m.primary.join(",") === "Earth,World,Words,Work,About" && m.secondary.join(",") === "MakcikGPT,Evidence,Institution,Site Map,Connect" && m.overflow === 0 && errs.length === 0 && m.jsonld > 0, ...m, pageErrors: errs });
  await ctx.close();
}
// 2) clock with fixed time via Playwright clock
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, userAgent: UA, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.route("**/api/public-state", fulfillSnap);
  await page.clock.install({ time: new Date("2026-12-31T15:59:58Z") });
  await page.goto(BASE + "/", { waitUntil: "load", timeout: 20000 });
  await page.waitForTimeout(100);
  const t0 = await page.evaluate(() => ({ myt: document.getElementById("myt-time").textContent, utc: document.getElementById("utc-time").textContent }));
  await page.clock.runFor(2000);
  const t1 = await page.evaluate(() => ({ myt: document.getElementById("myt-time").textContent, utc: document.getElementById("utc-time").textContent }));
  rec({ test: "clock_rollover", initial: t0, after2s: t1, ok: t0.myt === "23:59:58" && t1.myt === "00:00:00" && t1.utc === "UTC 16:00:00" });
  await ctx.close();
}
// 3) state cases
const nowIso = (ms) => new Date(Date.now() + ms).toISOString();
async function stateCase(name, handler, expect) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, userAgent: UA, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.route("**/api/public-state", handler);
  await page.goto(BASE + "/?still=1", { waitUntil: "load", timeout: 20000 });
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => ({ headline: document.getElementById("machine-headline").textContent, tag: document.getElementById("machine-tag").textContent, meta: document.getElementById("machine-meta").textContent }));
  rec({ test: "state_" + name, ok: expect(m), ...m });
  await ctx.close();
}
await stateCase("fresh", fulfillSnap, (m) => m.tag === "OBS");
await stateCase("malformed", (r) => r.fulfill({ status: 200, contentType: "application/json", body: "{not json" }), (m) => m.tag === "UNKNOWN" && /malformed/.test(m.meta));
await stateCase("missing_ts", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ headline: "x" }) }), (m) => m.tag === "UNKNOWN");
await stateCase("expired", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ headline: "x", observed_at: nowIso(-2 * 3600 * 1000), evidence_class: "reported" }) }), (m) => m.tag === "STALE");
await stateCase("future", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ headline: "x", observed_at: nowIso(2 * 3600 * 1000) }) }), (m) => m.tag === "UNKNOWN" && /future/.test(m.meta));
await stateCase("offline", (r) => r.abort(), (m) => m.tag === "UNKNOWN" && /fetch failed/.test(m.meta));
// 4) no-JS
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false, userAgent: UA });
  const page = await ctx.newPage();
  await page.goto(BASE + "/?still=1", { waitUntil: "load", timeout: 20000 });
  const m = await page.evaluate(() => ({ primary: Array.from(document.querySelectorAll("nav.primary a")).length, h1: (document.querySelector("h1") || {}).innerText, machine: document.getElementById("machine-headline").textContent }));
  rec({ test: "no_js", ok: m.primary === 5 && /Reality above/.test(m.h1 || "") && /UNKNOWN/.test(m.machine), ...m });
  await ctx.close();
}
await browser.close();
await new Promise((r) => server.close(r));
const passed = results.filter((r) => r.ok).length;
fs.writeFileSync(`${OUT}/home-integrated-verify.json`, JSON.stringify({ generated_at: new Date().toISOString(),
  note: "proposal template (build.py-equivalent JSONLD injection); LAB; in-process node server; /api/public-state stubbed by captured snapshot, not live claim", passed, failed: results.length - passed, results }, null, 1));
console.log(`SUMMARY passed=${passed} failed=${results.length - passed} of ${results.length}`);
process.exit(passed === results.length ? 0 : 1);
