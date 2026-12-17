// Verify the tactile zen-home build (grok commit 0f0aa953, cherry-picked onto main as 5a3a7ce3).
// Serves the built public/zen-home.html from an in-process server; stubs /api/public-state.
// Probe: render at 320/390/768/1440, touch targets, hover/active/focus, clock + ring,
// public-state truth cases, reduced motion, no-JS.
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import http from "http";

const require = createRequire(import.meta.url);
const { chromium } = require("/root/arif-fazil.com/sites/arif-fazil.com/node_modules/playwright");
const OUT = path.dirname(new URL(import.meta.url).pathname);
const REPO = path.resolve(OUT, "../../..");
const HTML_PATH = path.join(REPO, "sites/arif-fazil.com/public/zen-home.html");
const html = fs.readFileSync(HTML_PATH, "utf8");
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const FRESH = {
  observed_at: new Date(Date.now() - 30 * 1000).toISOString(),
  generated_at: new Date(Date.now() - 30 * 1000).toISOString(),
  headline: "GATEWAY OPERATIONAL",
  planes: { governance: "GOVERNANCE HOLD · MEASURED" },
  evidence_class: "reported",
};

const server = http.createServer((req, res) => {
  const p = (req.url || "/").split("?")[0];
  if (p === "/" || p === "/zen-home.html") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
    return;
  }
  res.writeHead(404);
  res.end("not found");
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});
const results = [];
const rec = (o) => { results.push(o); console.log(JSON.stringify(o)); };
const fulfill = (body) => (route) => route.fulfill({ status: 200, contentType: "application/json", body: typeof body === "string" ? body : JSON.stringify(body) });

fs.mkdirSync(path.join(OUT, "screens"), { recursive: true });

// 1) render + layout + touch targets at 320/390/768/1440 (reduced motion, still)
for (const vp of [{ n: "320", w: 320, h: 720 }, { n: "390", w: 390, h: 844 }, { n: "768", w: 768, h: 1024 }, { n: "1440", w: 1440, h: 900 }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, userAgent: UA, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  await page.route("**/api/public-state", fulfill(FRESH));
  await page.goto(BASE + "/?still=1", { waitUntil: "load", timeout: 20000 });
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => {
    const cols = (sel) => getComputedStyle(document.querySelector(sel)).gridTemplateColumns.split(" ").filter(Boolean).length;
    const ctrl = Array.from(document.querySelectorAll("nav.primary a, .subnav a, .btn, .still-btn, .door, .layers summary, .lane .go")).filter((e) => e.offsetWidth > 0 && e.offsetHeight > 0);
    const small = ctrl.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => (e.textContent || "").trim().slice(0, 24) + ":" + Math.round(e.getBoundingClientRect().height));
    const navSizes = Array.from(document.querySelectorAll("nav.primary a")).slice(0, 1).map((e) => getComputedStyle(e).fontSize);
    return {
      h1: (document.querySelector("h1") || {}).innerText,
      primary: Array.from(document.querySelectorAll("nav.primary a")).map((a) => a.textContent.trim()),
      secondary: Array.from(document.querySelectorAll(".subnav a")).map((a) => a.textContent.trim()),
      doors: Array.from(document.querySelectorAll(".door")).map((a) => a.getAttribute("data-domain") + ":" + a.getAttribute("href")),
      doorCols: cols(".doors"),
      overflow: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
      bodyFont: getComputedStyle(document.body).fontSize,
      navFont: navSizes[0],
      touchSmall: small,
      clockText: document.getElementById("myt-time").textContent,
      machineTag: document.getElementById("machine-tag").textContent,
      jsonld: document.querySelectorAll('script[type="application/ld+json"]').length,
      detailsOpen: document.getElementById("public-state").open,
    };
  });
  await page.screenshot({ path: path.join(OUT, "screens", `tactile-${vp.n}.png`), fullPage: true });
  rec({
    test: "render",
    viewport: vp.n,
    ok: m.overflow === 0 && m.primary.join(",") === "Earth,World,Words,Work,About" && m.secondary.join(",") === "MakcikGPT,Evidence,Institution,Site Map,Connect" && m.doors.length === 4 && m.touchSmall.length === 0 && m.bodyFont === "16px" && m.jsonld > 0 && errs.length === 0 && m.machineTag === "OBS",
    ...m,
    pageErrors: errs,
  });
  await ctx.close();
}

// 2) interaction grammar (desktop, default motion)
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, userAgent: UA });
  const page = await ctx.newPage();
  await page.route("**/api/public-state", fulfill(FRESH));
  await page.addInitScript(() => document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a"); if (a) e.preventDefault(); }, true));
  await page.goto(BASE + "/", { waitUntil: "load", timeout: 20000 });
  await page.waitForTimeout(300);

  // keyboard focus first (before any pointer interaction): Tab lands on a visible focus ring
  await page.keyboard.press("Tab");
  const focus = await page.evaluate(() => {
    const el = document.activeElement;
    const cs = getComputedStyle(el);
    return { tag: el.tagName, text: (el.textContent || "").trim().slice(0, 24), width: cs.outlineWidth, style: cs.outlineStyle, ok: el.matches(":focus-visible") };
  });
  rec({ test: "focus_visible", ok: focus.ok && parseFloat(focus.width) >= 2 && focus.style !== "none", ...focus });
  await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());

  const door = page.locator('.door[data-domain="earth"]');
  const before = await door.evaluate((el) => ({ border: getComputedStyle(el).borderColor, bg: getComputedStyle(el).backgroundColor }));
  await door.hover();
  await page.waitForTimeout(250);
  const hover = await door.evaluate((el) => ({ border: getComputedStyle(el).borderColor, bg: getComputedStyle(el).backgroundColor }));
  const box = await door.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(120);
  const active = await door.evaluate((el) => ({ translate: getComputedStyle(el).translate, bg: getComputedStyle(el).backgroundColor }));
  await page.mouse.up();
  rec({
    test: "hover_active",
    ok: hover.border !== before.border && hover.bg !== before.bg && (active.translate === "0px 1px" || active.translate === "0 1px"),
    before, hover, active,
  });

  // clock pause / resume + ring
  const t0 = await page.evaluate(() => document.getElementById("myt-time").textContent);
  const d0 = await page.evaluate(() => document.getElementById("ring-sec").getAttribute("stroke-dashoffset"));
  await page.locator("#stillBtn").click();
  const pausedLabel = await page.locator("#stillBtn").textContent();
  const pausedT0 = await page.evaluate(() => document.getElementById("myt-time").textContent);
  await page.waitForTimeout(1300);
  const pausedT1 = await page.evaluate(() => document.getElementById("myt-time").textContent);
  const pausedClass = await page.locator("#stillBtn").getAttribute("class");
  await page.locator("#stillBtn").click();
  await page.waitForTimeout(1300);
  const resumedT = await page.evaluate(() => document.getElementById("myt-time").textContent);
  const d1 = await page.evaluate(() => document.getElementById("ring-sec").getAttribute("stroke-dashoffset"));
  // ring should be absent in still mode until resumed; digits change after resume
  rec({
    test: "clock_pause_resume",
    ok: /Resume clock/.test(pausedLabel) && pausedT0 === pausedT1 && /is-paused/.test(pausedClass || "") && resumedT !== pausedT1 && d1 !== null,
    t0, d0, pausedLabel: pausedLabel.trim(), pausedClass, resumedT, d1,
  });

  // disclosure opens
  await page.locator("#public-state > summary").click();
  const open = await page.evaluate(() => document.getElementById("public-state").open);
  const stateVisible = await page.locator("#layer-machine").isVisible();
  rec({ test: "disclosure", ok: open && stateVisible, open, stateVisible });
  await ctx.close();
}

// 3) public-state truth cases
async function stateCase(name, handler, expect, query = "/?still=1") {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, userAgent: UA, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.route("**/api/public-state", handler);
  await page.goto(BASE + query, { waitUntil: "load", timeout: 20000 });
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => ({
    headline: document.getElementById("machine-headline").textContent,
    tag: document.getElementById("machine-tag").textContent,
    meta: document.getElementById("machine-meta").textContent,
    retryHidden: document.getElementById("retryState").hidden,
  }));
  rec({ test: "state_" + name, ok: expect(m), ...m });
  await ctx.close();
}
await stateCase("fresh", fulfill(FRESH), (m) => m.tag === "OBS");
await stateCase("stale", fulfill({ ...FRESH, observed_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString() }), (m) => m.tag === "STALE");
await stateCase("malformed", (r) => r.fulfill({ status: 200, contentType: "application/json", body: "{not json" }), (m) => m.tag === "UNKNOWN" && /malformed/.test(m.meta));
await stateCase("missing_ts", fulfill({ headline: "x" }), (m) => m.tag === "UNKNOWN");
await stateCase("future", fulfill({ ...FRESH, observed_at: new Date(Date.now() + 2 * 3600 * 1000).toISOString() }), (m) => m.tag === "UNKNOWN" && /future/.test(m.meta));
await stateCase("offline", (r) => r.abort(), (m) => m.tag === "UNKNOWN" && m.retryHidden === false);

// 4) reduced motion: ring must not animate; digits tick
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, userAgent: UA, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.route("**/api/public-state", fulfill(FRESH));
  await page.goto(BASE + "/", { waitUntil: "load", timeout: 20000 });
  await page.waitForTimeout(300);
  const d = await page.evaluate(() => document.getElementById("ring-sec").getAttribute("stroke-dashoffset"));
  const a = await page.evaluate(() => document.getElementById("myt-time").textContent);
  await page.waitForTimeout(1300);
  const b = await page.evaluate(() => document.getElementById("myt-time").textContent);
  rec({ test: "reduced_motion", ok: d === null, ringDashoffset: d, clockA: a, clockB: b });
  await ctx.close();
}

// 5) no-JS
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false, userAgent: UA });
  const page = await ctx.newPage();
  await page.goto(BASE + "/?still=1", { waitUntil: "load", timeout: 20000 });
  const h1 = (await page.locator("h1").first().textContent()) || "";
  const doors = await page.locator(".door").count();
  const headline = (await page.locator("#machine-headline").textContent()) || "";
  rec({ test: "no_js", ok: /I read the ground/.test(h1) && doors === 4 && /UNKNOWN/.test(headline), h1, doors, headline });
  await ctx.close();
}

await browser.close();
await new Promise((r) => server.close(r));
const passed = results.filter((r) => r.ok).length;
fs.writeFileSync(path.join(OUT, "verify-tactile.json"), JSON.stringify({
  generated_at: new Date().toISOString(),
  artifact: "sites/arif-fazil.com/public/zen-home.html",
  note: "in-process server; LAB render; /api/public-state stubbed; not a live claim",
  passed, failed: results.length - passed, results,
}, null, 1));
console.log(`SUMMARY passed=${passed} failed=${results.length - passed} of ${results.length}`);
process.exit(passed === results.length ? 0 : 1);
