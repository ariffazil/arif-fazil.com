#!/usr/bin/env node
/**
 * browser_probe.mjs — Canonical KVM8 headless Chrome verifier for arif-fazil.com constellation.
 *
 * Solves the measured KVM8 failure classes:
 *   1. Playwright module resolution without manual NODE_PATH setup
 *   2. Missing chromium_headless_shell -> uses /usr/bin/google-chrome + --no-sandbox
 *   3. networkidle 25s hangs on fonts/Cloudflare -> uses waitUntil: "load" + explicit settle
 *   4. HeadlessChrome UA routing to bot lane -> forces standard human Desktop/Mobile UA
 *   5. Verifies HTTP 200, 0 pageerrors, 0 console errors, non-empty DOM, <=2px horizontal overflow,
 *      plus WELL sphere/orbital geometry checks.
 *
 * Usage:
 *   node scripts/web-zen/browser_probe.mjs [--json] [--settle-ms=1200] [--url=https://...]
 */

import { createRequire } from "module";
import fs from "fs";

const require = createRequire(import.meta.url);

function loadPlaywright() {
  const candidates = [
    "/root/arif-fazil.com/sites/arif-fazil.com/node_modules/playwright",
    "playwright",
  ];
  for (const cand of candidates) {
    try {
      return require(cand);
    } catch {
      // try next candidate
    }
  }
  throw new Error("Could not resolve 'playwright' module in arif-fazil.com node_modules or NODE_PATH");
}

const { chromium } = loadPlaywright();

const CHROME_PATH = process.env.CHROME_EXECUTABLE || "/usr/bin/google-chrome";
const HUMAN_DESKTOP_UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const HUMAN_MOBILE_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

const DEFAULT_URLS = [
  "https://arif-fazil.com/",
  "https://arif-fazil.com/about",
  "https://arif-fazil.com/work/",
  "https://arif-fazil.com/institution/",
  "https://arif-fazil.com/999/",
  "https://arif-fazil.com/earth/kinabalu-cross-section.html",
  "https://geox.arif-fazil.com/",
  "https://well.arif-fazil.com/",
];

const argv = process.argv.slice(2);
const asJson = argv.includes("--json");
const settleArg = argv.find((a) => a.startsWith("--settle-ms="));
const settleMs = settleArg ? Number(settleArg.split("=")[1]) || 1200 : 1200;
const customUrls = argv
  .filter((a) => a.startsWith("--url="))
  .map((a) => a.slice("--url=".length))
  .filter(Boolean);
const urls = customUrls.length > 0 ? customUrls : DEFAULT_URLS;

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900, userAgent: HUMAN_DESKTOP_UA },
  { name: "mobile", width: 390, height: 844, userAgent: HUMAN_MOBILE_UA },
];

async function probeTarget(browser, url, vp) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    userAgent: vp.userAgent,
  });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];

  page.on("pageerror", (err) => pageErrors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });

  let status = 0;
  let navError = "";
  try {
    const resp = await page.goto(url, { waitUntil: "load", timeout: 25000 });
    status = resp ? resp.status() : 0;
    await page.waitForTimeout(settleMs);
  } catch (err) {
    navError = String(err);
  }

  let metrics = {
    title: "",
    textLen: 0,
    scrollWidth: 0,
    innerWidth: 0,
    overflowPx: 0,
    wellChecks: null,
  };

  if (!navError) {
    metrics = await page.evaluate(() => {
      const docEl = document.documentElement;
      const bodyText = (document.body?.innerText || "").trim();
      const scrollWidth = docEl ? docEl.scrollWidth : 0;
      const innerWidth = window.innerWidth || 0;

      let wellChecks = null;
      if (window.location.hostname === "well.arif-fazil.com") {
        const heroSphere = document.getElementById("hero-sphere");
        const orbSphere = document.getElementById("orbital-sphere");
        const orbCards = Array.from(document.querySelectorAll(".orbital-card"));
        const overlaps = [];
        if (orbSphere && orbCards.length > 0 && innerWidth >= 1024) {
          const sr = orbSphere.getBoundingClientRect();
          for (const card of orbCards) {
            const cr = card.getBoundingClientRect();
            const hit =
              sr.left < cr.right &&
              sr.right > cr.left &&
              sr.top < cr.bottom &&
              sr.bottom > cr.top;
            if (hit) {
              overlaps.push(card.getAttribute("data-layer") || card.textContent?.slice(0, 24) || "card");
            }
          }
        }
        const heroBox = heroSphere ? heroSphere.getBoundingClientRect() : null;
        wellChecks = {
          heroSphereOk: Boolean(heroBox && heroBox.width > 50 && heroBox.height > 50),
          orbitalOverlaps: overlaps,
        };
      }

      return {
        title: document.title || "",
        textLen: bodyText.length,
        scrollWidth,
        innerWidth,
        overflowPx: Math.max(0, scrollWidth - innerWidth),
        wellChecks,
      };
    });
  }

  await context.close();

  const failures = [];
  if (navError) failures.push(`nav_error: ${navError}`);
  if (status !== 200) failures.push(`http_${status}`);
  if (pageErrors.length > 0) failures.push(`page_errors=${pageErrors.length}`);
  if (consoleErrors.length > 0) failures.push(`console_errors=${consoleErrors.length}`);
  if (metrics.textLen < 100) failures.push(`empty_dom(textLen=${metrics.textLen})`);
  if (metrics.overflowPx > 2) failures.push(`horizontal_overflow(${metrics.overflowPx}px)`);
  if (metrics.wellChecks) {
    if (!metrics.wellChecks.heroSphereOk) failures.push("well_hero_sphere_missing");
    if (metrics.wellChecks.orbitalOverlaps.length > 0) {
      failures.push(`well_orbital_overlap=${metrics.wellChecks.orbitalOverlaps.join(",")}`);
    }
  }

  return {
    url,
    viewport: vp.name,
    ok: failures.length === 0,
    status,
    title: metrics.title,
    textLen: metrics.textLen,
    overflowPx: metrics.overflowPx,
    pageErrors,
    consoleErrors,
    wellChecks: metrics.wellChecks,
    failures,
  };
}

async function main() {
  if (!fs.existsSync(CHROME_PATH)) {
    const errOut = { ok: false, error: `Missing system Chrome at ${CHROME_PATH}`, results: [] };
    if (asJson) console.log(JSON.stringify(errOut, null, 2));
    else console.error(`FATAL: ${errOut.error}`);
    process.exit(1);
  }

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  const results = [];
  try {
    for (const url of urls) {
      for (const vp of VIEWPORTS) {
        const res = await probeTarget(browser, url, vp);
        results.push(res);
      }
    }
  } finally {
    await browser.close();
  }

  const ok = results.every((r) => r.ok);
  const summary = {
    ok,
    chrome: CHROME_PATH,
    total: results.length,
    passed: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    results,
  };

  if (asJson) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(`browser_probe · ${ok ? "PASS" : "FAIL"} (${summary.passed}/${summary.total})`);
    for (const r of results) {
      const mark = r.ok ? "✓" : "✗";
      const extra = r.ok
        ? `HTTP ${r.status} text=${r.textLen} overflow=${r.overflowPx}px`
        : `FAIL [${r.failures.join("; ")}]`;
      console.log(`  ${mark} [${r.viewport}] ${r.url} — ${extra}`);
    }
  }

  process.exit(ok ? 0 : 1);
}

main().catch((err) => {
  if (asJson) {
    console.log(JSON.stringify({ ok: false, error: String(err), results: [] }, null, 2));
  } else {
    console.error("FATAL:", err);
  }
  process.exit(1);
});
