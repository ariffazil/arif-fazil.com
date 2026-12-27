// post-build: copy static HTML pages into dist subdirectories
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); // for lib/route-fallback.cjs (CJS)

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const distRoot = path.join(root, "dist");
const publicRoot = path.join(root, "public");

const SKIP_DIRS = new Set([
  "assets",
  "arifos",          // arifos is an independent organ deployed to /var/www/html/arifos
  "node_modules",
  ".git",
]);

// SPA canonical routes that MUST use the React SPA bundle (dist/index.html)
const SPA_ROUTES = [
  "home",
  "about",
  "words",
  "words/essays",
  "words/wiki",
  "world",
  "work",
  "work/exploration-2013-2026",
  "work/exploration-2013-2026/evidence",
  // "AAA"/"aaa" REMOVED 2026-11-21: SPA_ROUTES replaced the AAA cockpit with the apex
  // shell on every build; the apex shell references /assets/* that do not exist on
  // the aaa host → broken/blank page on mobile. The cockpit is a STATIC surface.
  "makcikgpt",
  "world/makcikgpt",
  "missions",
  "economics",
  // 2026-11-22 FI-008 · the WEALTH daily briefing moved into the Economics
  // domain tree at /economics/briefing/ (was the orphan /wealth-live/).
  // Caddy serves /economics/* with try_files {path} {path}/index.html =404,
  // so this route REQUIRES a built shell or it hard-404s.
  "economics/briefing",
  "sanctuary",
  "graph",
  "evidence",
  "reality",
  "orchestration",
  "facts",
  "engage",
];

const SKIP_FILES = new Set([
  "feed.xml",
  "llms.json",
  "llms.txt",
  "llms-full.txt",
  "sitemap.xml",
  "rsl.xml",
  "robots.txt",
  "page.json",
  "missions.json",
  "soul.json",
]);

// Static index.html files that MUST be copied verbatim from public/ → dist/
// instead of being treated as SPA fallback targets. These are non-React pages
// (e.g. /world/politics/shadow/ PM Bayang hub + 33 Bayang Anwar Ibrahim).
// Route-specific metadata for SPA shells (2026-10-01, external audit P0).
// The SPA fallback served the ROOT title/description on every route — crawlers,
// link unfurlers, and no-JS users got the homepage shell on /about, /work/, etc.
// When injecting the SPA shell for a route, stamp that route's own identity.
// Values mirror each page's PageMeta component (client-side truth stays canonical).
const SITE = "https://arif-fazil.com";
const ROUTE_META = {
  about: {
    title: "About — Arif Fazil",
    description: "Muhammad Arif bin Fazil — exploration geoscientist, builder of governed systems. Based in Kuala Lumpur, Malaysia.",
    path: "/about",
    h1: "About Arif Fazil",
  },
  work: {
    title: "Selected Work — Arif Fazil",
    description: "Selected exploration work, public evidence, roles, outcomes, and governed AI systems by Arif Fazil.",
    path: "/work/",
    h1: "The Work & the Record",
  },
  "work/exploration-2013-2026": {
    title: "Exploration 2013–2026 — Arif Fazil",
    description: "Lebah Emas-1 (2025): wildcat discovery, Block PM6/12, offshore Peninsular Malaysia. Source: PETRONAS Activity Outlook 2026-2028, page 35. Role and interval count are labeled personal record.",
    path: "/work/exploration-2013-2026/",
    h1: "Arif Fazil — Subsurface · Systems · Intelligence",
  },
  "work/exploration-2013-2026/evidence": {
    title: "Exploration Portfolio — Evidence Ledger",
    description: "Claims for Lebah Emas-1 split public record (PETRONAS Activity Outlook 2026-2028, page 35) from personal record. Commercial farm-out completion is withheld as unknown.",
    path: "/work/exploration-2013-2026/evidence/",
    h1: "Evidence Ledger",
  },
  reality: {
    title: "Reality Domains — Arif Fazil",
    description: "The reality atlas: Earth, capital, institutions, and governed machines — each domain bounded by evidence.",
    path: "/reality/",
    h1: "Reality Domains",
  },
  orchestration: {
    title: "Orchestration — how a request becomes an audited action · Arif Fazil",
    description: "Agent deployment, authority boundaries, escalation paths, failure-mode documentation and monitoring inside arifOS: seven organs, thirteen floors, one sealed receipt per action.",
    path: "/orchestration",
    h1: "One request. One judge. One receipt.",
  },
  facts: {
    title: "Facts — 20 dated, sourced statements about Arif Fazil and arifOS",
    description: "Twenty atomic facts on the exploration record and the governed agent federation: each with one number, one date, and an evidence link. Raw material for verification and retrieval.",
    path: "/facts",
    h1: "Twenty facts",
  },
  evidence: {
    title: "Evidence Register — Arif Fazil",
    description: "Public evidence behind the claims on this site: sources, dates, limitations, and what is withheld.",
    path: "/evidence/",
    h1: "Evidence Register",
  },
  graph: {
    title: "Reality Graph — Arif Fazil",
    description: "The linked map of domains, claims, and evidence across the federation.",
    path: "/graph/",
    h1: "Reality Graph",
  },
  economics: {
    title: "Research — Arif Fazil",
    description: "Public-numbers research: PETRONAS vitals, Malaysian fiscal structure, commodities.",
    path: "/economics/",
    h1: "Research in Public Numbers",
  },
  "economics/briefing": {
    title: "Daily Briefing — Malaysia Economics | Arif Fazil",
    description: "Live daily economics briefing: markets, policy, and the Malaysian economy in public numbers.",
    path: "/economics/briefing/",
    h1: "Daily Briefing — Malaysia Economics",
  },
  missions: {
    title: "Missions — Arif Fazil",
    description: "Active missions across the federation: status, evidence, and boundaries.",
    path: "/missions/",
    h1: "Missions",
  },
  sanctuary: {
    title: "Sanctuary — arifOS",
    description: "arifOS is not a product. It is Witnessed Territory — a place where a human can think, decide, bear consequence, and grow.",
    path: "/sanctuary/",
    h1: "Sanctuary",
  },
};

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Stamp a route's own title/description/canonical/OG onto the SPA shell and
// give no-JS readers and crawlers real content inside #root (React replaces it on mount).
function stampRouteShell(spaHtml, route) {
  const meta = ROUTE_META[route];
  if (!meta) return spaHtml;
  const url = SITE + meta.path;
  let html = spaHtml;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${url}" />`
  );
  html = html.replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeHtml(meta.title)}" />`);
  html = html.replace(/<meta property="og:description"\s+content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escapeHtml(meta.description)}" />`);
  html = html.replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
  html = html.replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`);
  html = html.replace(/<meta name="twitter:description"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`);
  const ZEN_SHA = "5379458488618958872604f0d7f850a81c56403c68143aaf21dc359241032e47";
  if (route === "about" || route === "work") {
    html = html.replace(
      /<html([^>]*)>/i,
      (m, attrs) =>
        `<html${attrs.replace(/\s+data-(?:template|template-version|tokens)="[^"]*"/g, "")} data-template="orthogonal-zen" data-template-version="1.0.0" data-tokens="${ZEN_SHA}">`
    );
    if (!html.includes('name="zen-tokens"')) {
      html = html.replace(
        "</head>",
        `  <meta name="zen-tokens" content="sha256:${ZEN_SHA}" />\n  <link rel="stylesheet" href="/_shared/design-system/zen-tokens.css" />\n</head>`
      );
    }
  }
  // 2026-12-16 FI-002: rich no-JS body from published data where available (lib/route-fallback.cjs)
  const rich = require("./lib/route-fallback.cjs").body(route, meta);
  const navFallback =
    route === "about" || route === "work"
      ? `<nav aria-label="Primary"><a href="/earth/">Earth</a> · <a href="/world/">World</a> · <a href="/words/">Words</a> · <a href="/work/">Work</a> · <a href="/about">About</a></nav>` +
        `<nav aria-label="Secondary"><a href="/world/makcikgpt/">MakcikGPT</a> · <a href="/999/">Evidence</a> · <a href="/institution/">Institution</a> · <a href="/map/">Site Map</a> · <a href="/engage/">Engage</a></nav>`
      : "";
  const fallback = rich
    ? `${navFallback}${rich}`
    : `<main style="padding:2rem;max-width:48rem;margin:0 auto;font-family:sans-serif;">` +
      `${navFallback}` +
      `<h1>${escapeHtml(meta.h1)}</h1>` +
      `<p>${escapeHtml(meta.description)}</p>` +
      `<p><a href="/" style="color:#E4572E;">Home</a> · <a href="/work/" style="color:#E4572E;">Work</a> · <a href="/institution/" style="color:#E4572E;">Briefing</a></p>` +
      `</main>`;
  // Strip homepage <noscript> fallback so stamped routes never expose two <h1> nodes when JS is disabled.
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/gi, "");
  html = html.replace('<div id="root"></div>', `<div id="root">${fallback}</div>`);
  return html;
}

const STATIC_INDEX_ALLOWLIST = new Set([
  "world/politics/shadow/index.html",
  "world/politics/shadow/anwar-ibrahim/index.html",
  "world/ai/shadow/index.html",
  "institution/index.html",
  "human/index.html",
  "engage/index.html",
  // Sealed dossiers (2026-09-18). Deep static documents, not React routes.
  // served by the human-lane try_files {path}/index.html branch.
  "world/makcikgpt/petronas-full-reality-rakyat-dossier/index.html",
  "world/makcikgpt/petronas-leadership-1974-2026/index.html",
  // /world/ — curated static hub (2026-09-18). This route is ALSO in SPA_ROUTES;
  // without this entry every build replaced the hub with the SPA shell.
  "world/index.html",
  // /words/ — content-first static hub with Atlas & Compass + 7 Civilizations (2026-09-24).
  // Preserved so raw curl/agents get full semantic HTML; postbuild enriches with SPA bundle.
  "words/index.html",
  // Curated pages that Caddy ALREADY prefers over React. Its try_files lines read
  // `{path} {path}/index.html /<route>/index.html /index.html =404` and
  // `/world/makcikgpt/index.html /index.html =404` — static first, shell as fallback.
  // The build was injecting the SPA shell into dist/ BEFORE that fallback could ever
  // be reached, so the curated page never got deployed and every browser got the bare
  // React shell carrying the ROOT title. Found 2026-09-18 by nav audit: public/ had
  // Words 16.5 KB / Work 10.1 KB / MakcikGPT 42.1 KB with correct per-route titles;
  // the webroot had 8.6 KB of the homepage on all three.
  "world/makcikgpt/index.html",
  // /words/essays/, /words/wiki/ — peer subpages of the
  // Words hub (2026-10-01). Static shells with proper titles so agent/SEO
  // crawlers see correct metadata before React hydration. Hybrid enrichment
  // (same pattern as /words/index.html) injects Vite assets on build.
  // words/makcikgpt removed 2026-11-23 (zen B): Caddy 301 → /world/makcikgpt/.
  "words/essays/index.html",
  "words/wiki/index.html",
  // /000/ + /999/ — sovereign proof pages (2026-10-02). Hand-forged, NO SPA shell
  // injection, NO React hydration. The Caddy @genesis / @validation handlers route
  // the canonical trailing-slash URLs to these files; SPA bundle clobbering them
  // was the root cause of the witness's "DRIFT — SEAL MUST NOT RUN" verdict.
  // Removed from SPA_ROUTES above (no route-stamping, no overwrite).
  "000/index.html",
  "999/index.html",
  ]);

function shouldSkip(relativePath, isDir) {
  const parts = relativePath.split(path.sep);
  if (parts.some(p => SKIP_DIRS.has(p))) return true;
  // index.html: skip UNLESS on the static allowlist (those are non-React pages)
  if (!isDir && relativePath === "index.html") {
    return !STATIC_INDEX_ALLOWLIST.has(relativePath);
  }
  if (!isDir && SKIP_FILES.has(parts[parts.length - 1])) return true;
  return false;
}

function mirrorDir(srcDir, destDir, baseRel = "") {
  let entries;
  try { entries = fs.readdirSync(srcDir, { withFileTypes: true }); }
  catch { return; }
  for (const e of entries) {
    const rel = baseRel ? path.join(baseRel, e.name) : e.name;
    if (shouldSkip(rel, e.isDirectory())) continue;
    const sp = path.join(srcDir, e.name);
    const dp = path.join(destDir, e.name);
    if (e.isDirectory()) {
      fs.mkdirSync(dp, { recursive: true });
      mirrorDir(sp, dp, rel);
    } else if (e.isFile()) {
      fs.mkdirSync(path.dirname(dp), { recursive: true });
      fs.copyFileSync(sp, dp);
    }
  }
}

// 1. Mirror public/ → dist/
if (fs.existsSync(publicRoot)) {
  console.log("postbuild: mirroring public/ → dist/...");
  mirrorDir(publicRoot, distRoot);
}

// 2. Ensure all canonical SPA routes use the compiled React SPA entry (dist/index.html)
const spaEntryPath = path.join(distRoot, "index.html");
if (fs.existsSync(spaEntryPath)) {
  const spaHtml = fs.readFileSync(spaEntryPath, "utf8");
  for (const route of SPA_ROUTES) {
    const routeDir = path.join(distRoot, route);
    const targetFile = path.join(routeDir, "index.html");
    // A route may ALSO have a hand-built static page in public/. If that file is
    // allowlisted, it is the authority — do NOT clobber it with the SPA shell.
    // (2026-09-18: /world/ was in SPA_ROUTES with no allowlist entry, so every build
    // silently replaced the 148 KB curated hub with the 8.5 KB shell. dist/ is
    // gitignored, so the overwrite left no trace. That is why the hub kept vanishing.)
    if (STATIC_INDEX_ALLOWLIST.has(`${route}/index.html`) || STATIC_INDEX_ALLOWLIST.has(`${route}/index.html`.replace(/\\/g, "/"))) {
      console.log(`postbuild: preserving static page for /${route} (allowlisted, not injecting SPA shell)`);
      // Hybrid enrichment: inject Vite assets into any allowlisted static page so
      // React hydration still works on top of curated SEO shell. Pattern generalized
      // from the original /words/ case (2026-09-24) to all allowlisted routes including
      // the new /words/{essays,wiki,makcikgpt}/ peer subpages (2026-10-01).
      const staticDistPath = path.join(distRoot, route, "index.html");
      if (fs.existsSync(staticDistPath)) {
        let staticHtml = fs.readFileSync(staticDistPath, "utf8");
        const hasMountRoot = /\bid=["']root["']/i.test(staticHtml);
        const scriptMatches = [...spaHtml.matchAll(/<script type="module" crossorigin src="([^"]+)"><\/script>/g)];
        const cssMatches = [...spaHtml.matchAll(/<link rel="stylesheet" crossorigin href="([^"]+)">/g)];
        let changed = false;
        if (hasMountRoot) {
          for (const m of cssMatches) {
            if (!staticHtml.includes(m[0])) {
              staticHtml = staticHtml.replace("</head>", `  ${m[0]}\n</head>`);
              changed = true;
            }
          }
          for (const m of scriptMatches) {
            if (!staticHtml.includes(m[0])) {
              staticHtml = staticHtml.replace("</body>", `  ${m[0]}\n</body>`);
              changed = true;
            }
          }
          if (changed) {
            fs.writeFileSync(staticDistPath, staticHtml, "utf8");
            console.log(`postbuild: enriched /${route}/index.html with Vite assets for hybrid SPA hydration`);
          }
        } else {
          // Pure static HTML page with no #root mount node: strip any stale Vite module entry
          // so React createRoot(#root) cannot execute and crash with minified error #299.
          const cleaned = staticHtml.replace(
            /\s*<script type="module" crossorigin src="\/assets\/index-[^"]+"><\/script>/g,
            ""
          );
          if (cleaned !== staticHtml) {
            fs.writeFileSync(staticDistPath, cleaned, "utf8");
            console.log(`postbuild: stripped unmountable Vite module script from static /${route}/index.html`);
          }
        }
      }
      continue;
    }
    fs.mkdirSync(routeDir, { recursive: true });
    const stamped = stampRouteShell(spaHtml, route);
    fs.writeFileSync(targetFile, stamped, "utf8");
    console.log(`postbuild: injected SPA shell for /${route} -> ${path.relative(root, targetFile)}${stamped === spaHtml ? "" : " (route-stamped)"}`);
  }

  // 2b. Inject per-slug SPA shells for MakcikGPT articles so direct URL access renders the article
  // (not the listing fallback). This is critical for Telegram/social links — without it,
  // Cloudflare serves the parent listing HTML for direct /world/makcikgpt/<slug> requests.
  try {
    // Slugs live in src/data/makcikgpt/index.ts (TS source of truth).
    // Parse the makcikArticlesMeta array — look for slug: '...' lines.
    let slugs = [];
    const indexTsPath = path.join(root, "src/data/makcikgpt/index.ts");
    if (fs.existsSync(indexTsPath)) {
      const src = fs.readFileSync(indexTsPath, "utf8");
      const matches = [...src.matchAll(/^\s*slug:\s*['"]([^'"]+)['"]/gm)];
      slugs = matches.map((m) => m[1]).filter(Boolean);
    }
    const targetBaseDirs = [
      path.join(distRoot, "world/makcikgpt"),
      path.join(distRoot, "makcikgpt")
    ];
    let injectedCount = 0;
    const CONTENT_FIRST_MARKER = 'id="content-first-body"';
    for (const slug of slugs) {
      if (!slug) continue;
      for (const baseDir of targetBaseDirs) {
        const slugDir = path.join(baseDir, slug);
        fs.mkdirSync(slugDir, { recursive: true });
        const slugFile = path.join(slugDir, "index.html");
        // 2026-11-04 (T12/M1): content-first shells AND allowlisted hand-authored
        // pages are the authority for their route — never clobber. Policy lives
        // in lib/spa-inject-policy.cjs (tested).
        const relPath = path.join(path.basename(baseDir), slug, "index.html");
        const existing = fs.existsSync(slugFile) ? fs.readFileSync(slugFile, "utf8") : null;
        if (!shouldInjectSpaShell(existing, relPath, STATIC_INDEX_ALLOWLIST)) continue;
        fs.writeFileSync(slugFile, spaHtml, "utf8");
        injectedCount++;
      }
    }
    console.log(`postbuild: injected ${injectedCount} per-slug MakcikGPT SPA shells across world/makcikgpt and makcikgpt`);
  } catch (e) {
    console.warn(`postbuild: per-slug SPA shell injection skipped (${e.message})`);
  }
}

console.log(`postbuild: static html sync complete.`);
