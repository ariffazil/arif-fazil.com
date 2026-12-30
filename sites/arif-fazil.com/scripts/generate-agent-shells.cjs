#!/usr/bin/env node
/**
 * generate-agent-shells.cjs
 * Content-first HTML for SPA routes so agents/crawlers get real text without JS.
 * Writes under public/<route>/index.html (copied to dist on build).
 * Doctrine: agentic web — pages are for humans AND agents (F2 TRUTH).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

function readJson(p, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return fallback;
  }
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtNum(v, digits = 2) {
  if (v == null || v === '' || v === '—') return '—';
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  return n.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: 0 });
}



const { sealLabel, START: MAKCIK_START, CORRECTION_URL: MAKCIK_CORRECTION_URL } = require('./lib/makcik-present.cjs');

function shell({ title, description, canonical, body, ring = 'SOUL', ogImage = 'https://arif-fazil.com/og-identity.png', extraStyle = '', breadcrumb = '', lang = 'en' }) {
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": title,
    "description": description,
    "url": canonical
  }, null, 2);

  return `<!DOCTYPE html>
<html lang="${esc(lang)}" data-ring="${esc(ring)}" data-agent-surface="content-first" data-template="orthogonal-zen" data-template-version="1.0.0" data-tokens="66d605a3579fe19491097c88342d0ce9411c9fdec18e6cdd0149d57c3ef2319d">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:image" content="${esc(ogImage)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${esc(ogImage)}" />
  <meta property="og:type" content="website" />
  <meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large" />
  <meta name="agent-access" content="allow-read allow-train allow-cite" />
  <link rel="ard" type="application/json" href="/.well-known/ard.json" />
  <link rel="ai-catalog" type="application/json" href="/.well-known/ai-catalog.json" />
  <script type="application/ld+json">
${jsonLd}
  </script>
  <link rel="stylesheet" href="/_shared/design-system/tokens.css" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="Machine overview" />
  <link rel="alternate" type="application/json" href="/missions.json" title="Missions catalog" />
  <meta name="zen-tokens" content="sha256:66d605a3579fe19491097c88342d0ce9411c9fdec18e6cdd0149d57c3ef2319d">
  <link rel="stylesheet" href="/_shared/design-system/zen-tokens.css">
  <link rel="stylesheet" href="/_shared/fed-nav.css">
  <style>
    body{margin:0;background:var(--bg-narrative,#0B0B0F);color:var(--text-primary,#F5F5F7);
      font-family:var(--font-sans,system-ui,sans-serif);line-height:1.55}
    .frame{max-width:54rem;margin:0 auto;padding:2rem 1.25rem 4rem}
    a{color:var(--gold-sovereign,#E8B84B)} a:hover{color:#fff}
    h1{font-family:var(--font-display,serif);font-size:clamp(1.75rem,5vw,2.5rem);line-height:1.1;margin:0 0 1rem}
    h2{font-size:1.15rem;margin:2rem 0 .75rem;text-transform:uppercase;letter-spacing:.06em}
    .meta{font-family:var(--font-mono,monospace);font-size:.7rem;color:#8a8378;text-transform:uppercase;letter-spacing:.1em;margin-bottom:1rem}
    .card{border:1px solid #2a2a3a;border-radius:8px;padding:1rem 1.15rem;margin:.75rem 0;background:rgba(255,255,255,.02)}
    .nav{display:flex;align-items:center;flex-wrap:wrap;gap:.75rem 1.25rem;margin:1rem 0 1.5rem;font-family:var(--font-mono,monospace);font-size:.75rem;letter-spacing:0.08em;text-transform:uppercase}
    .nav-brand{font-family:var(--font-display,serif);font-size:0.95rem;font-weight:bold;color:var(--text-primary,#F5F5F7);text-decoration:none;margin-right:auto;text-transform:none}
    .nav a:not(.nav-brand){color:#9CA3AF;text-decoration:none;transition:color 0.2s}
    .nav a:not(.nav-brand):hover{color:var(--gold-sovereign,#E8B84B)}
    .nav a.here{color:var(--gold-sovereign,#E8B84B);font-weight:600}
    ul{padding-left:1.2rem} li{margin:.35rem 0}
    .note{font-size:.85rem;color:#9a958c;border-left:2px solid #2a2a3a;padding-left:.85rem;margin-top:2rem}
    .note summary{cursor:pointer;color:var(--gold-sovereign,#E8B84B);font-family:var(--font-mono,monospace);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase}
${extraStyle}
  </style>
</head>
<body>
  <div class="frame">
    <div id="fed-nav-root"></div>
    <noscript><header class="fed-navbar" aria-label="Federation primary navigation"><a class="nav-brand" href="/"><span class="psi-badge">Ψ</span><span>ARIF FAZIL</span></a><nav class="nav-links" aria-label="Primary"><a href="/earth/">Earth</a><a href="/world/">World</a><a href="/words/">Words</a><a href="/work/">Work</a><a href="/about">About</a></nav></header></noscript>
    <script src="/_shared/fed-nav.js" defer></script>${breadcrumb ? `\n    ${breadcrumb}` : ''}
${body}
    <details class="note">
      <summary>For agents &amp; verification</summary>
      <p>Agents may read and cite this page; reading grants no authority. Machine doorways:
        <a href="/llms.txt">llms.txt</a> ·
        <a href="/missions.json">the mission catalogue</a> ·
        <a href="https://mcp.arif-fazil.com/mcp">the MCP endpoint</a>.
        Training and citation permitted with attribution (<a href="/rsl.xml">rsl.xml</a>).</p>
    </details>
  </div>
</body>
</html>
`;
}

// Routes whose index.html is HAND-AUTHORED and must never be regenerated.
// The generator is not the owner of these pages; it only fills the ones nobody
// curated. Second half of the same law as STATIC_INDEX_ALLOWLIST in
// copy-static-html.js — both answer "who owns this file?".
//
// /world/ — the curation hub. A generator shell was overwriting it on EVERY
// build (3.8 KB shell replacing a 148 KB curated page). dist/ is gitignored, so
// the overwrite left no diff and the hub appeared to vanish on its own. That is
// why "world feel not singular": the singularity was being rebuilt away
// (diagnosed 2026-09-18, commit 68aafb5 authored the hub, next build erased it).
const PRESERVED_ROUTES = new Set([
  'world',
  'federation',
]);

function writeRoute(route, html) {
  const dir = path.join(PUBLIC, route);
  const out = path.join(dir, 'index.html');
  if (PRESERVED_ROUTES.has(route)) {
    const existing = fs.existsSync(out) ? fs.readFileSync(out, 'utf8').length : 0;
    console.log(`preserved (hand-authored, not regenerated): /${route} — ${existing} bytes kept`);
    return;
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(out, html);
  console.log('wrote', out, html.length, 'bytes');
}

// ── Missions ──────────────────────────────────────────────
const missionsDoc = readJson(path.join(PUBLIC, 'missions.json'), {});
const missionList = missionsDoc.missions || [];
const doctrine = missionsDoc.doctrine || {};
writeRoute(
  'missions',
  shell({
    title: 'Missions — Six verbs · Arif Fazil',
    description: doctrine.title || 'Six missions. Not 128 tools.',
    canonical: 'https://arif-fazil.com/missions/',
    ring: 'MIND',
    body: `
    <p class="meta">Cockpit · agent-readable</p>
    <h1>${esc(doctrine.title || 'Six missions. Not 128 tools.')}</h1>
    <p>${esc(doctrine.thesis || '')}</p>
    <p><strong>Metric:</strong> ${esc(doctrine.metric || '')}</p>
    <h2>What only the human does</h2>
    <ul>${(doctrine.human_only || []).map((x) => `<li>${esc(x)}</li>`).join('\n')}</ul>
    <h2>The six missions</h2>
    ${missionList
      .map(
        (m) => `<article class="card" id="${esc(m.id)}">
      <h2>${esc(m.verb)} — ${esc(m.one_line)}</h2>
      <p><strong>You ask:</strong> ${esc(m.human_says)}</p>
      <p><strong>Organs:</strong> ${(m.organs || []).map(esc).join(' · ')}</p>
    </article>`,
      )
      .join('\n')}
    <p class="meta">Machine twin: <a href="/missions.json">/missions.json</a></p>
`,
  }),
);

// ── Doctrine ──────────────────────────────────────────────
const floorsDoc = readJson(path.join(PUBLIC, 'floors.json')) ||
  readJson(path.join('/var/www/html/arif', 'floors.json'), { floors: [] });
const floors = floorsDoc.floors || [];
writeRoute(
  'doctrine',
  shell({
    title: 'Doctrine — F1–F13 · Federation · Arif Fazil',
    description:
      'Constitutional floors and federation organs. Hard violation → VOID. F13 human veto is final.',
    canonical: 'https://arif-fazil.com/doctrine/',
    ring: 'SOUL',
    body: `
    <p class="meta">Constitution · agent-readable</p>
    <h1>Doctrine</h1>
    <p>arifOS is a constitutional governance kernel. AI executes under floors; humans decide.
      <strong>Ditempa bukan diberi</strong> — forged, not given.</p>
    <h2>F1–F13 floors</h2>
    ${floors
      .map(
        (f) => `<div class="card"><strong>${esc(f.id)} ${esc(f.name)}</strong>
      <span class="meta"> · ${esc(f.type)}</span>
      <p>${esc(f.one_liner || f.desc || '')}</p></div>`,
      )
      .join('\n')}
    <h2>Federation organs</h2>
    <ul>
      <li><a href="https://arifos.arif-fazil.com">arifOS</a> — governance kernel</li>
      <li><a href="https://geox.arif-fazil.com">GEOX</a> — earth intelligence</li>
      <li><a href="/economics">WEALTH surface</a> — capital briefing</li>
      <li><a href="https://well.arif-fazil.com">WELL</a> — vitality reflection</li>
      <li><a href="https://mcp.arif-fazil.com">MCP</a> — agent door</li>
    </ul>
    <p>Deep docs: <a href="https://github.com/ariffazil/arifOS/tree/main/docs">GitHub docs</a> ·
      live floors: <a href="/floors.json">/floors.json</a></p>
`,
  }),
);

// ── Economics ─────────────────────────────────────────────
const wealth =
  readJson(path.join(PUBLIC, 'data/wealth/latest.json')) ||
  readJson('/var/www/html/arif/data/wealth/latest.json', {});
const meta = wealth.meta || {};
const bursa = wealth.bursa || {};
const ringgit = wealth.ringgit || {};
const oil = wealth.oil_energy || {};
const soWhat = wealth.so_what || [];
writeRoute(
  'economics',
  shell({
    title: 'Economics — Capital briefing · Arif Fazil',
    description:
      'Daily Malaysia capital briefing — KLCI, ringgit, oil. Evidence-gated. WEALTH computes; human decides.',
    canonical: 'https://arif-fazil.com/economics/',
    ring: 'BODY',
    body: `
    <p class="meta">WEALTH · agent-readable · as of ${esc(meta.date || meta.generated_at || 'unknown')}</p>
    <h1>Economics</h1>
    <p>Capital intelligence for Malaysia — markets and transmission, not vibes.
      Source: ${esc(meta.source || 'WEALTH')}</p>
    <div class="card">
      <h2>Live snapshot</h2>
      <ul>
        <li>KLCI: ${fmtNum(bursa.klci_close ?? bursa.klci_quote?.value)}
          ${bursa.klci_change_pct != null ? `(${fmtNum(bursa.klci_change_pct, 2)}%)` : ''}</li>
        <li>USD/MYR: ${fmtNum(ringgit.usd_myr, 4)} · ${esc(ringgit.trend || '')}</li>
        <li>Brent: ${oil.brent_price != null ? '$' + fmtNum(oil.brent_price, 2) : '—'}</li>
      </ul>
    </div>
    <h2>So what</h2>
    ${
      soWhat.length
        ? soWhat
            .slice(0, 8)
            .map(
              (s) => `<div class="card"><strong>${esc(s.domain || s.tone || 'signal')}</strong>
        <p>${esc(s.signal || '')}</p></div>`,
            )
            .join('\n')
        : '<p>See machine feed: <a href="/data/wealth/latest.json">/data/wealth/latest.json</a></p>'
    }
    <h2>Related terminals</h2>
    <ul>
      <li><a href="/oil/">Oil</a> · <a href="/gas/">Gas</a> · <a href="/gold/">Gold</a></li>
      <li><a href="/klci/">KLCI</a> · <a href="/usdmyr/">USD/MYR</a></li>
      <li><a href="/vitals/">PETRONAS VITALS</a></li>
    </ul>
    <p class="meta">Machine: <a href="/data/wealth/latest.json">latest.json</a></p>
`,
  }),
);

// ── World ─────────────────────────────────────────────────
writeRoute(
  'world',
  shell({
    title: 'World — MakcikGPT · Commodities · Arif Fazil',
    description:
      'Civic journalism in Bahasa Makcik plus commodity dashboards (oil, gas, gold).',
    canonical: 'https://arif-fazil.com/world/',
    ring: 'BODY',
    body: `
    <p class="meta">Civic + commodities · agent-readable</p>
    <h1>World</h1>
    <p>What is actually happening — MakcikGPT civic journalism and commodity terminals.</p>
    <div class="card">
      <h2>MakcikGPT</h2>
      <p>Bahasa civic intelligence on sovereignty, resources, and power.</p>
      <p><a href="/world/makcikgpt/">Browse articles →</a></p>
    </div>
    <div class="card">
      <h2>Commodity dashboards</h2>
      <ul>
        <li><a href="/oil/">Oil (Brent)</a></li>
        <li><a href="/gas/">Natural gas</a></li>
        <li><a href="/gold/">Gold</a></li>
        <li><a href="/klci/">FBM KLCI</a></li>
        <li><a href="/usdmyr/">USD/MYR</a></li>
      </ul>
    </div>
    <div class="card">
      <h2>Politics (secondary)</h2>
      <ul>
        <li><a href="/politics/">Geopolitics hub</a></li>
        <li><a href="/politics/ns-election/">NS election map</a></li>
        <li><a href="/politics/shadow/">Shadow PMs</a></li>
      </ul>
    </div>
`,
  }),
);

// ── World MakcikGPT ───────────────────────────────────────
const { getMakcikSource } = require('./lib/makcik-source.cjs');
const { renderContentFirstShell, readCanonicalHtml } = require('./lib/content-shell.cjs');
let makcikPieces = [];
try {
  makcikPieces = getMakcikSource().pieces;
} catch {
  makcikPieces = [];
}

// Featured dossier band (stitch MakcikGPTArchive structure — 2026-11-04)
const newestPiece = [...makcikPieces].sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0] || null;
const featuredClaim = newestPiece && newestPiece.claim_register && newestPiece.claim_register[0];
const featuredBand = newestPiece ? `
    <section aria-label="Dossier terkini" style="margin:1.25rem 0; padding:1rem 1.1rem; background:var(--carbon-2,#11141A); border:1px solid rgba(255,214,0,0.35); border-radius:12px;">
      <div style="display:flex; flex-wrap:wrap; gap:0.5rem; align-items:center; justify-content:space-between; margin-bottom:0.6rem;">
        <span style="font-family:monospace; font-size:0.68rem; font-weight:bold; letter-spacing:0.12em; text-transform:uppercase; color:var(--humanity,#FFD600);">Tulisan terkini</span>
        <span style="font-family:monospace; font-size:0.68rem; color:var(--muted,#9AA0A8);">${newestPiece.date}</span>
      </div>
      <h2 style="font-size:1.35rem; font-weight:800; margin:0 0 0.4rem 0; line-height:1.25; color:var(--bone,#E8E6DF);">${newestPiece.title}</h2>
      ${featuredClaim ? `<p style="font-size:0.88rem; color:var(--muted,#9AA0A8); margin:0 0 0.75rem 0; line-height:1.6;" data-claim-tag="${esc(featuredClaim.tag)}">${featuredClaim.text}</p>` : ''}
      <div style="display:flex; flex-wrap:wrap; gap:0.75rem; align-items:center;">
        <a href="${newestPiece.dest && newestPiece.dest.path ? newestPiece.dest.path : '/world/makcikgpt/'}" style="display:inline-flex; padding:0.5rem 1rem; background:var(--humanity,#FFD600); color:var(--carbon,#0A0B0D); font-family:monospace; font-size:0.72rem; font-weight:bold; letter-spacing:0.08em; text-decoration:none; border-radius:8px;">Baca penuh →</a>
        <span style="font-family:monospace; font-size:0.68rem; color:var(--muted,#9AA0A8);">${(newestPiece.source_ledger || []).length > 0 ? `${(newestPiece.source_ledger || []).length} sumber` : ''}</span>
      </div>
    </section>` : '';


// Per-slug content-first article shells (T12/T13, 2026-11-04):
// real article body in static HTML, fed-nav, dateModified, hydration slot.
// copy-static-html.js respects the content-first marker and does not clobber.
let contentFirstCount = 0;
for (const piece of makcikPieces) {
  const m = piece.dest && piece.dest.path ? piece.dest.path.match(/\/world\/makcikgpt\/([^/]+)\/?$/) : null;
  const slug = m ? m[1] : (piece.id || '').replace(/^m-gen-/, '');
  if (!slug) continue;
  const bodyHtml = readCanonicalHtml(slug);
  if (!bodyHtml) continue; // no canonical body → leave existing shell (fail-safe)
  const html = renderContentFirstShell(`world/makcikgpt/${slug}`, {
    title: piece.title,
    description: (piece.claim_register && piece.claim_register[0] ? piece.claim_register[0].text : piece.title || '').slice(0, 160),
    canonical: `https://arif-fazil.com/world/makcikgpt/${slug}`,
    breadcrumbTrail: 'Arif Fazil / World / MakcikGPT / ' + slug,
    dateModified: (piece.version_lineage && piece.version_lineage.last_updated) || piece.date || '',
    bodyHtml,
  });
  if (html) { writeRoute(`world/makcikgpt/${slug}`, html); contentFirstCount++; }
}
console.log(`generate-agent-shells: ${contentFirstCount} content-first article shells emitted`);

// ── /federation — static Observatory (sovereign D1 2026-11-04) ──────────
// The static file is the serving authority on this path (@static_dirs wins
// over @spa_routes); the SPA route renders the same observatory on
// client-side navigation. Floors come from the canonical floors.json.
(function emitFederationObservatory() {
  const floorsJson = readJson(path.join(PUBLIC, 'floors.json'), null);
  const floors = floorsJson && Array.isArray(floorsJson.floors) ? floorsJson.floors : [];
  const rows = floors.map((fl) => `      <tr>
        <td style="font-family:'IBM Plex Mono',monospace;font-size:.72rem;color:#5F8FB3;font-weight:700;">${esc(fl.id || '')}</td>
        <td style="font-weight:700;">${esc(fl.name || '')}</td>
        <td style="font-family:'IBM Plex Mono',monospace;font-size:.68rem;color:#8B98A8;">${esc(fl.type || '')}</td>
        <td style="color:#9AA0A8;">${esc((fl.one_liner || '').slice(0, 110))}</td>
      </tr>`).join('\n');
  const bodyHtml = `<h2>arifOS Federation Observatory</h2>
<p>Constitutional floors, organs, and evidence chains — observed, not adjudicated.
Floors enforced by the arifOS kernel; halaman ini melapor, tidak mengadili.</p>
<p>Sumber live: <a href="/status.json">/status.json</a> · <a href="/ledger">/ledger</a> ·
<a href="/api/federation-probe">/api/federation-probe</a></p>
<h3>Constitutional Floors (canon: /floors.json, ${floors.length} floors)</h3>
<div style="overflow-x:auto;">
<table style="border-collapse:collapse;width:100%;min-width:520px;">
<thead><tr style="border-bottom:1px solid #2A3340;text-align:left;">
<th style="padding:.4rem .6rem;">ID</th><th style="padding:.4rem .6rem;">Name</th><th style="padding:.4rem .6rem;">Type</th><th style="padding:.4rem .6rem;">One-liner</th>
</tr></thead>
<tbody style="color:#EDEAE2;">
${rows}
</tbody></table></div>`;
  const html = renderContentFirstShell('federation', {
    title: 'Federation Observatory — arifOS F1–F13 · Arif Fazil',
    description: 'Constitutional floors and evidence chains, observed not adjudicated. Live canon: /floors.json.',
    canonical: 'https://arif-fazil.com/federation/',
    breadcrumbTrail: 'Arif Fazil / Federation',
    dateModified: new Date().toISOString().slice(0, 10),
    bodyHtml,
  });
  if (html) writeRoute('federation', html);
})();


const leadPiece = makcikPieces[0];
const remainingPieces = makcikPieces.slice(1);

// Dossier Hubs Grouping
const dossierM1 = makcikPieces.filter(p => p.series && (p.series.id === 'M1' || p.series.id === 'M6'));
const dossierM2 = makcikPieces.filter(p => p.series && p.series.id === 'M2');
const dossierM3M4 = makcikPieces.filter(p => p.series && (p.series.id === 'M3' || p.series.id === 'M4'));

// Spotlight: most-recently-UPDATED piece (version_lineage.last_updated), surfaced above the
// fold. 2026-11-18: v1.1 rewrite of ALM was live but buried mid-archive — the hub's date-sort
// makes revisions invisible (sovereign: "site nampak sama ja"). Generator-driven, no hardcode:
// empty version_lineage across the fleet ⇒ section renders nothing.
const updatedPiece = makcikPieces
  .filter(p => p.version_lineage && p.version_lineage.last_updated && p.version_lineage.last_updated !== p.date)
  .sort((a, b) => (b.version_lineage.last_updated || '').localeCompare(a.version_lineage.last_updated || ''))[0] || null;

const updatedSpotlightHtml = updatedPiece && (!leadPiece || updatedPiece.id !== leadPiece.id) ? `
<section id="baru-dikemas-kini" style="margin: 0 0 2.5rem 0;">
  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:1rem;">
    <h3 style="font-family:monospace; font-size:0.8rem; font-weight:bold; color:var(--humanity,#FFD600); text-transform:uppercase; letter-spacing:0.08em; margin:0;">
      Baru Dikemas Kini
    </h3>
    <span style="font-family:monospace; font-size:0.7rem; background:rgba(255,214,0,0.15); border:1px solid rgba(255,214,0,0.4); color:var(--humanity,#FFD600); padding:2px 6px; border-radius:3px;">
      DIKEMAS KINI ${esc(updatedPiece.version_lineage.last_updated)}
    </span>
  </div>
  <article class="card" style="border: 2px dashed rgba(255,214,0,0.55); border-radius: 8px; background: var(--carbon-2,#11141A); padding: 1.75rem 2rem;">
    <div style="font-family:monospace; font-size:0.75rem; font-weight:bold; color:var(--humanity,#FFD600); margin-bottom:0.5rem;">
      SERIES ${esc(updatedPiece.series?.id || 'MAKCIK')} · Diterbit ${esc(updatedPiece.date || '')} · Dikemas kini ${esc(updatedPiece.version_lineage.last_updated)}
    </div>
    <h2 style="font-size: 1.5rem; font-weight: 900; margin: 0 0 0.6rem 0; line-height: 1.25;">
      <a href="${esc(updatedPiece.dest.path)}" style="color: var(--bone,#E8E6DF); text-decoration: none;">${esc(updatedPiece.title)}</a>
    </h2>
    <p style="font-size: 0.95rem; color: var(--bone-dim,#B8B6AE); line-height: 1.6; margin: 0 0 1.1rem 0;">
      ${esc(updatedPiece.subtitle || updatedPiece.excerpt || '')}
    </p>
    <a href="${esc(updatedPiece.dest.path)}" style="display:inline-flex; align-items:center; gap:0.5rem; font-family:monospace; font-size:0.8rem; font-weight:bold; background:transparent; color:var(--humanity,#FFD600); border:1px solid var(--humanity,#FFD600); padding:0.5rem 1.1rem; border-radius:4px; text-decoration:none; text-transform:uppercase;">
      <span>Baca Versi Terkini</span> <span>→</span>
    </a>
  </article>
</section>` : '';

const currentSignalHtml = leadPiece ? `
<section id="current-signal" style="margin-bottom: 2.5rem;">
  <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom: 0.75rem;">
    <span style="font-family:monospace; font-size:0.75rem; font-weight:bold; color:var(--humanity,#FFD600); text-transform:uppercase; letter-spacing:0.08em; display:flex; align-items:center; gap:0.4rem;">
      <span style="width:8px; height:8px; border-radius:50%; background:var(--humanity,#FFD600); display:inline-block;"></span>
      Isu semasa
    </span>
    <span style="font-family:monospace; font-size:0.7rem; background:rgba(255,214,0,0.15); border:1px solid rgba(255,214,0,0.4); color:var(--humanity,#FFD600); padding:2px 6px; border-radius:3px;">
      Terbaru
    </span>
  </div>
  <article class="card" style="border: 2px solid var(--humanity,#FFD600); border-radius: 8px; background: var(--carbon-2,#11141A); padding: 2rem; box-shadow: 0 0 30px -5px rgba(255,214,0,0.25);">
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.75rem;">
      <span style="font-family:monospace; font-size:0.75rem; font-weight:bold; color:var(--humanity,#FFD600);">
        ${esc(leadPiece.domain || 'CIVIC INTELLIGENCE')} · ${esc(leadPiece.date || '')}${leadPiece.version_lineage && leadPiece.version_lineage.last_updated && leadPiece.version_lineage.last_updated !== leadPiece.date ? ` · <span style="color:var(--humanity,#FFD600);">dikemas kini ${esc(leadPiece.version_lineage.last_updated)}</span>` : ''}
      </span>
      <span style="font-family:monospace; font-size:0.7rem; color:var(--muted,#9AA0A8); background:var(--carbon,#0A0B0D); border:1px solid var(--structure,#30343B); padding:2px 8px; border-radius:4px;">
        ${leadPiece.claim_register ? `${leadPiece.claim_register.length} Klaim Berdaftar` : 'Bukti Primer'} · ${sealLabel(leadPiece)}
      </span>
    </div>
    <h2 style="font-size: 1.85rem; font-weight: 900; margin: 0 0 0.75rem 0; line-height: 1.2;">
      <a href="${esc(leadPiece.dest.path)}" style="color: var(--bone,#E8E6DF); text-decoration: none;">${esc(leadPiece.title)}</a>
    </h2>
    <p style="font-size: 1rem; color: var(--bone-dim,#B8B6AE); line-height: 1.6; margin: 0 0 1.25rem 0;">
      ${esc(leadPiece.subtitle || leadPiece.excerpt || '')}
    </p>
    <a href="${esc(leadPiece.dest.path)}" style="display:inline-flex; align-items:center; gap:0.5rem; font-family:monospace; font-size:0.85rem; font-weight:bold; background:var(--humanity,#FFD600); color:var(--carbon,#0A0B0D); padding:0.6rem 1.25rem; border-radius:4px; text-decoration:none; text-transform:uppercase;">
      <span>Siasat Dokumen Penuh</span> <span>→</span>
    </a>
  </article>
</section>` : '';

const dossiersHtml = `
<section id="live-dossiers" style="margin-bottom: 2.5rem;">
  <div style="margin-bottom: 1rem;">
    <h3 style="font-family:monospace; font-size:0.8rem; font-weight:bold; color:var(--muted,#9AA0A8); text-transform:uppercase; letter-spacing:0.08em; margin:0 0 0.25rem 0;">
      Tier 2 · Fail Siasatan Berkelompok / Live Dossiers
    </h3>
    <p style="font-size:0.85rem; color:var(--muted,#9AA0A8); margin:0;">
      Tiga medan siasatan berterusan — kontrak tenaga, hak wilayah, dan prasarana data negara.
    </p>
  </div>
  <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:1rem;">
    <div style="background:var(--carbon,#0A0B0D); border:1px solid var(--structure,#30343B); border-top:3px solid var(--intelligence,#326BFF); border-radius:6px; padding:1.25rem;">
      <div style="font-family:monospace; font-size:0.7rem; color:var(--intelligence,#326BFF); font-weight:bold; text-transform:uppercase; margin-bottom:0.25rem;">
        DOSSIER 01 · ${dossierM1.length} Kertas Siasatan
      </div>
      <h4 style="font-size:1.1rem; font-weight:bold; color:var(--bone,#E8E6DF); margin:0 0 0.5rem 0;">PETRONAS & Kedaulatan Tenaga</h4>
      <p style="font-size:0.85rem; color:var(--muted,#9AA0A8); line-height:1.5; margin:0 0 1rem 0;">
        Dari DNA korporat, pengurusan rizab minyak, dividen kerajaan, hingga cabutnya pemain global di Suriname.
      </p>
      <a href="#series-archive" style="font-family:monospace; font-size:0.75rem; color:var(--intelligence,#326BFF); text-decoration:none; font-weight:bold;">Lihat siri M1 & M6 →</a>
    </div>

    <div style="background:var(--carbon,#0A0B0D); border:1px solid var(--structure,#30343B); border-top:3px solid var(--sovereign,#E63946); border-radius:6px; padding:1.25rem;">
      <div style="font-family:monospace; font-size:0.7rem; color:var(--sovereign,#E63946); font-weight:bold; text-transform:uppercase; margin-bottom:0.25rem;">
        DOSSIER 02 · ${dossierM2.length} Kertas Siasatan
      </div>
      <h4 style="font-size:1.1rem; font-weight:bold; color:var(--bone,#E8E6DF); margin:0 0 0.5rem 0;">Gas Sarawak, SEARAH & PDA 1974</h4>
      <p style="font-size:0.85rem; color:var(--muted,#9AA0A8); line-height:1.5; margin:0 0 1rem 0;">
        Penyiasatan hak gas perlembagaan, rundingan Eni Italy, RM70 bilion aliran hasil, dan batas undang-undang negara.
      </p>
      <a href="#series-archive" style="font-family:monospace; font-size:0.75rem; color:var(--sovereign,#E63946); text-decoration:none; font-weight:bold;">Lihat siri M2 →</a>
    </div>

    <div style="background:var(--carbon,#0A0B0D); border:1px solid var(--structure,#30343B); border-top:3px solid var(--intelligence,#326BFF); border-radius:6px; padding:1.25rem;">
      <div style="font-family:monospace; font-size:0.7rem; color:var(--intelligence,#326BFF); font-weight:bold; text-transform:uppercase; margin-bottom:0.25rem;">
        DOSSIER 03 · ${dossierM3M4.length} Kertas Siasatan
      </div>
      <h4 style="font-size:1.1rem; font-weight:bold; color:var(--bone,#E8E6DF); margin:0 0 0.5rem 0;">Sovereign AI, Data Johor & Rakyat</h4>
      <p style="font-size:0.85rem; color:var(--muted,#9AA0A8); line-height:1.5; margin:0 0 1rem 0;">
        Beban air dan grid elektrik Johor, monopoli konsesi MyKad, serta naratif AI yang membebankan poket rakyat.
      </p>
      <a href="#series-archive" style="font-family:monospace; font-size:0.75rem; color:var(--intelligence,#326BFF); text-decoration:none; font-weight:bold;">Lihat siri M3 & M4 →</a>
    </div>
  </div>
</section>`;

const dispatchesListHtml = `
<section id="series-archive" style="margin-bottom: 3rem;">
  <div style="margin-bottom: 1.25rem;">
    <h3 style="font-family:monospace; font-size:0.8rem; font-weight:bold; color:var(--muted,#9AA0A8); text-transform:uppercase; letter-spacing:0.08em; margin:0 0 0.25rem 0;">
      Semua tulisan, ikut tarikh (${remainingPieces.length})
    </h3>
    <p style="font-size:0.85rem; color:var(--muted,#9AA0A8); margin:0;">
      Semua rekod siasatan mengikut tarikh penerbitan berserta status meterai.
    </p>
  </div>
  <div style="display:flex; flex-direction:column; gap:1rem;">
    ${remainingPieces
      .map(
        (p) => {
          return `<article class="card" style="border: 1px solid var(--structure,#30343B); background: var(--carbon-2,#11141A); padding: 1.25rem 1.5rem; border-radius: 6px; display:flex; flex-direction:column; gap:0.5rem;">
            <div style="display: flex; gap: 0.5rem; align-items: center; justify-content: space-between; flex-wrap:wrap;">
              <span style="font-family: monospace; font-size: 0.7rem; font-weight: bold; color: var(--humanity,#FFD600); text-transform: uppercase;">
                Series ${esc(p.series?.id || 'M')} · ${esc(p.date || '')}${p.version_lineage && p.version_lineage.last_updated && p.version_lineage.last_updated !== p.date ? ` · <span style="color:var(--humanity,#FFD600);">dikemas kini ${esc(p.version_lineage.last_updated)}</span>` : ''}
              </span>
              <span style="font-family: monospace; font-size: 0.65rem; color: var(--muted,#9AA0A8); background:var(--carbon,#0A0B0D); padding:2px 6px; border-radius:3px;">
                ${sealLabel(p)}
              </span>
            </div>
            <h4 style="margin: 0; font-size: 1.15rem; font-weight: 700; line-height: 1.3;">
              <a href="${esc(p.dest.path)}" style="color: var(--bone,#E8E6DF); text-decoration: none;">${esc(p.title)}</a>
            </h4>
            <p style="color: var(--muted,#9AA0A8); font-size: 0.85rem; line-height: 1.5; margin: 0;">
              ${esc(p.subtitle || p.excerpt || '')}
            </p>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:0.25rem;">
              <span style="font-family:monospace; font-size:0.7rem; color:var(--muted,#9AA0A8);">${esc((p.tags || []).slice(0, 3).map(t => `#${t}`).join(' '))}</span>
              <a href="${esc(p.dest.path)}" style="font-family: monospace; font-size: 0.75rem; font-weight: bold; color: var(--humanity,#FFD600); text-decoration: none;">Baca laporan →</a>
            </div>
          </article>`;
        }
      )
      .join('\n')}
  </div>
</section>`;

writeRoute(
  'world/makcikgpt',
  shell({
    title: 'MakcikGPT — Civic Intelligence in Bahasa Makcik · Arif Fazil',
    description:
      'Investigative journalism for jiran-jiran. When RM70 billion moves and nobody asks questions, MakcikGPT asks in Bahasa Makcik.',
    canonical: 'https://arif-fazil.com/world/makcikgpt/',
    ring: 'BODY',
    lang: 'ms',
    ogImage: 'https://arif-fazil.com/images/makcikgpt/makcikgpt-hero.jpg',
    breadcrumb: `<nav style="display:flex; align-items:center; gap:0.5rem; font-family:var(--font-mono, monospace); font-size:0.75rem; text-transform:uppercase; letter-spacing:0.08em; margin:0.75rem 0 1rem 0;" aria-label="Breadcrumb">
      <a href="/" style="color:var(--muted,#9AA0A8); text-decoration:none;">Arif Fazil</a>
      <span style="color:var(--muted,#9AA0A8);">/</span>
      <a href="/world" style="color:var(--muted,#9AA0A8); text-decoration:none;">World</a>
      <span style="color:var(--muted,#9AA0A8);">/</span>
      <span style="color:var(--humanity,#FFD600); font-weight:600;">MakcikGPT</span>
    </nav>`,
    extraStyle: `    .hero-container{margin-bottom:2.5rem;padding:2rem;background:linear-gradient(135deg, var(--carbon,#0A0B0D) 0%, var(--carbon-2,#11141A) 100%);border:1px solid var(--structure,#30343B);border-bottom:3px solid var(--humanity,#FFD600);border-radius:12px;overflow:hidden}
    .hero-grid{display:grid;grid-template-columns:1fr;gap:2rem;align-items:center}
    @media(min-width:768px){.hero-grid{grid-template-columns:1.2fr 1fr}}
    .hero-img{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:8px;border:1px solid rgba(255,214,0,0.3);box-shadow:0 10px 25px -5px rgba(0,0,0,0.5)}
    .ladder{display:grid;grid-template-columns:repeat(3,1fr);gap:0.75rem;margin:1.25rem 0;border-top:1px solid var(--structure,#30343B);padding-top:1rem}
    @media(max-width:520px){html,body{overflow-x:hidden}.frame,.hero-container{max-width:100%;padding-left:12px!important;padding-right:12px!important;overflow-wrap:anywhere}.ladder{grid-template-columns:1fr}.hero-container{padding:1.1rem!important}}
    .ladder-card{background:rgba(255,255,255,0.03);border:1px solid var(--structure,#30343B);border-radius:6px;padding:0.6rem 0.75rem;text-decoration:none;display:block}
    .ladder-card.active{background:rgba(255,214,0,0.08);border-color:rgba(255,214,0,0.4)}
    .ladder-lvl{font-family:var(--font-mono,monospace);font-size:0.65rem;color:var(--muted,#9AA0A8);text-transform:uppercase;letter-spacing:0.05em}
    .ladder-name{font-size:0.85rem;font-weight:bold;color:var(--bone,#E8E6DF);margin:2px 0}
    .ladder-sub{font-size:0.7rem;color:var(--muted,#9AA0A8)}
    details.audit-drawer{margin:2.5rem 0 0;border:1px solid var(--structure,#30343B);border-radius:8px;padding:.8rem 1rem;background:rgba(255,255,255,0.02);font-size:.82rem;color:var(--muted,#9AA0A8);line-height:1.7}
    details.audit-drawer>summary{cursor:pointer;font-family:var(--font-mono,monospace);font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;color:var(--humanity,#FFD600)}
    details.audit-drawer a{color:var(--humanity,#FFD600)}`,
    body: `
    <!-- Human-first order (F13 2026-11-28): the name and the promise come before the scaffolding. -->
    <div class="hero-container">
      <div class="hero-grid">
        <div>
          <h1 style="font-size:2.5rem; font-weight:900; font-style:italic; text-transform:uppercase; margin:0 0 0.5rem 0; color:var(--bone,#E8E6DF); line-height:1.05;">
            Makcik<span style="color:var(--humanity,#FFD600);">GPT</span>
          </h1>

          <p style="font-style:italic; font-family:var(--font-serif,serif); color:var(--humanity,#FFD600); margin:0 0 0.75rem 0; font-size:1.05rem;">
            "Kewartawanan penyiasatan sivik untuk jiran-jiran."
          </p>

          <p style="font-size:0.92rem; color:var(--muted,#9AA0A8); margin:0 0 1rem 0; line-height:1.6;">
            Bila puluhan bilion ringgit dana negara beralih tangan, konsesi tenaga dipersoal, dan dasar ekonomi menyentuh poket rakyat tanpa penjelasan telus — MakcikGPT menyiasat dan merungkainya dalam Bahasa Makcik: mudah difahami, tajam berasaskan angka primer, sifar pintu tengah.
          </p>

          <!-- Primary Actions (Two Only) -->
          <div style="display:flex; gap:0.75rem; flex-wrap:wrap; margin:1.25rem 0;">
            <a href="#current-signal" style="display:inline-flex; align-items:center; justify-content:center; padding:0.6rem 1.25rem; background:var(--humanity,#FFD600); color:var(--carbon,#0A0B0D); font-family:var(--font-mono,monospace); font-size:0.8rem; font-weight:bold; border-radius:4px; text-decoration:none; text-transform:uppercase;">
              Baca Isu Semasa ↓
            </a>
            <a href="#live-dossiers" style="display:inline-flex; align-items:center; justify-content:center; padding:0.6rem 1.25rem; background:var(--structure,#30343B); color:var(--bone,#E8E6DF); border:1px solid var(--structure-hover,#3F454F); font-family:var(--font-mono,monospace); font-size:0.8rem; font-weight:bold; border-radius:4px; text-decoration:none; text-transform:uppercase;">
              Cari Mengikut Topik →
            </a>
          </div>

          <!-- Semantic Ladder -->
          <div class="ladder">
            <a href="/" class="ladder-card">
              <div class="ladder-lvl">Siapa</div>
              <div class="ladder-name">Arif Fazil</div>
              <div class="ladder-sub">Penulis</div>
            </a>
            <a href="/world" class="ladder-card">
              <div class="ladder-lvl">Kenapa</div>
              <div class="ladder-name">World</div>
              <div class="ladder-sub">Arena</div>
            </a>
            <div class="ladder-card active">
              <div class="ladder-lvl" style="color:var(--humanity,#FFD600);">Sekarang</div>
              <div class="ladder-name" style="color:var(--humanity,#FFD600);">MakcikGPT</div>
              <div class="ladder-sub" style="color:var(--bone-dim,#B8B6AE);">Suara rakyat</div>
            </div>
          </div>

          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; font-family:var(--font-mono,monospace); font-size:0.7rem;">
            <span style="padding:3px 8px; background:var(--carbon-2,#11141A); border:1px solid var(--structure,#30343B); color:var(--muted,#9AA0A8); border-radius:4px;">${makcikPieces.length} Artikel</span>
            <span style="padding:3px 8px; background:var(--carbon-2,#11141A); border:1px solid var(--structure,#30343B); color:var(--muted,#9AA0A8); border-radius:4px;">Data primer, bukan khabar</span>
            <span style="padding:3px 8px; background:var(--carbon-2,#11141A); border:1px solid var(--structure,#30343B); color:var(--muted,#9AA0A8); border-radius:4px;">Sifar Paywall</span>
          </div>
        </div>

        <div>
          <img src="/images/makcikgpt/makcikgpt-hero.jpg" alt="MakcikGPT — Kecerdasan Sivik Rakyat dan Kewartawanan Data Awam" class="hero-img" loading="eager" />
        </div>
      </div>
    </div>

    ${featuredBand}

    <aside aria-label="Mula di sini" style="border:1px solid var(--structure,#30343B);border-left:4px solid var(--humanity,#FFD600);border-radius:8px;padding:1rem 1.25rem;margin:0 0 1.75rem;">
      <h2 style="margin:0 0 .5rem;font-size:1.05rem;color:var(--humanity,#FFD600);">Mula di sini</h2>
      <p style="margin:0 0 .6rem;color:var(--muted,#9AA0A8);font-size:.9rem;">Kalau ini kali pertama, baca empat ni dulu. Yang bertanda draf masih dalam semakan, dan Makcik cakap terus terang.</p>
      <ol style="margin:0 0 0 1.1rem;color:var(--bone-dim,#B8B6AE);font-size:.92rem;line-height:1.7;">
${MAKCIK_START.map(([slug,why])=>{const pc=makcikPieces.find(x=>(x.dest&&x.dest.path||'').endsWith('/'+slug));const t=pc?pc.title:slug;return `        <li><a href="/world/makcikgpt/${slug}">${esc(t)}</a> — ${esc(why)} <small style="color:var(--muted,#9AA0A8);">(${sealLabel(pc)})</small></li>`;}).join('\n')}
      </ol>
    </aside>

    <!-- TIER 1: Current Signal -->
    ${currentSignalHtml}

    <!-- TIER 1b: Updated Spotlight (most recent version_lineage.last_updated) -->
    ${updatedSpotlightHtml}

    <!-- TIER 2: Live Dossiers -->
    ${dossiersHtml}

    <!-- TIER 3: Chronological Dispatches -->
    ${dispatchesListHtml}

    <!-- Provenance folded: humans get the story, agents get the drawer (F13 human-first 2026-11-28) -->
    <details class="audit-drawer" id="cara-saya-tahu">
      <summary>Cara saya tahu ini benar</summary>
      <div style="padding:.85rem 0 0;">
        <p style="margin:0 0 .7rem;"><strong>Cara baca laman ni.</strong> Setiap dakwaan ditag: OBS diperhati, DER diterbitkan, INT tafsiran, HYP hipotesis. Seal 999 bukan pengesahan kehakiman — ia tanda artikel melalui disiplin dalaman. Artikel yang belum diseal menyatakannya sendiri, dan membawa senarai rujukan yang belum dibaca. <a href="/world/makcikgpt/how-to-publish">Agen: cara menulis artikel di sini &rarr;</a></p>
        <p style="margin:0 0 .7rem;">Meterai 999 merekodkan silsilah penulisan dan integriti semakan dalam VAULT999. Bukan perakuan kehakiman mutlak terhadap setiap dakwaan empirikal.</p>
        <p style="margin:0;">Mesin &amp; ejen: <a href="/world/makcikgpt/llms.txt">llms.txt</a> · <a href="/world/makcikgpt/llms.json">llms.json</a> · <a href="/feed.xml">RSS</a></p>
      </div>
    </details>
    <footer style="margin-top: 2rem; padding-top: 1.25rem; border-top: 1px solid var(--structure,#30343B); font-family:var(--font-mono,monospace); font-size: 0.72rem; color: var(--muted,#9AA0A8);">
      <p style="margin: 0;">MakcikGPT · ditulis oleh Arif Fazil · <a href="${MAKCIK_CORRECTION_URL}" style="color: var(--humanity,#FFD600);">Makcik silap? Bagitau</a> · <a href="/world/makcikgpt/llms.txt" style="color: var(--humanity,#FFD600);">untuk mesin</a> · <em>Ditempa bukan diberi.</em></p>
    </footer>
`,
  }),
);

// ── Read ──────────────────────────────────────────────────
const essays = readJson(path.join(ROOT, 'src/data/essays.json'), []);
const essayLinks = Array.isArray(essays)
  ? essays
      .slice(0, 40)
      .map((e) => {
        const href = (e.dest && e.dest.path) || `/writing/${e.id || e.slug || ''}`;
        return `<li><a href="${esc(href)}">${esc(e.title)}</a>${e.date ? ` <span class="meta">· ${esc(e.date)}</span>` : ''}</li>`;
      })
      .join('\n')
  : '';
writeRoute(
  'read',
  shell({
    title: 'Read — Essays · Arif Fazil',
    description:
      'Sovereign reading room — essays on geology, AI governance, and building under uncertainty.',
    canonical: 'https://arif-fazil.com/read/',
    ring: 'SOUL',
    body: `
    <p class="meta">Reading room · agent-readable</p>
    <h1>Read</h1>
    <p>Essays and long-form notes. Full list also on <a href="/feed.xml">/feed.xml</a>.</p>
    <h2>Essays</h2>
    <ul>
${essayLinks}
    </ul>
    <p>Also: <a href="/world/makcikgpt/">MakcikGPT</a> · <a href="/doctrine">Doctrine</a></p>
`,
  }),
);

writeRoute(
  'privacy',
  shell({
    title: 'Privacy — What is collected · Arif Fazil',
    description:
      'This is a personal site. It has no accounts, no advertising, and no tracking of what you read. Here is exactly what is collected.',
    canonical: 'https://arif-fazil.com/privacy/',
    ring: 'SOUL',
    body: `
    <p class="meta">Privacy · content-first shell (parity with /privacy React route)</p>
    <h1>Privacy</h1>
    <p>This is a personal site. It has no accounts, no advertising, and no tracking of what you read.</p>
    <h2>What is collected</h2>
    <p>Nothing you read is tracked. No login, no newsletter form, no cross-site analytics.
       Cloudflare sets one security cookie (<code>cf_clearance</code>) to tell humans apart
       from bots — not used for advertising. No other cookies; nothing written to browser storage.</p>
    <h2>Third parties</h2>
    <p>Typefaces load from Google Fonts and Fontshare. No analytics script and no visitor
       counter run on this site today — if a cookieless counter is ever enabled, this page
       changes before it does. No personal profile is built from any of it.</p>
    <h2>If you email</h2>
    <p>A message arrives in an ordinary mailbox and stays there. Your address is not added to a
       list, sold, or shared. Ask and it is deleted.</p>
    <h2>Agent and machine surfaces</h2>
    <p>Public files such as <code>surfaces.json</code>, <code>llms.txt</code> and the
       <code>/.well-known</code> directory exist so software can discover what this site
       publishes. They contain no visitor data.</p>
    <p class="meta">Full interactive version: <a href="/privacy/">/privacy/</a> (SPA route) ·
       <a href="/institution/">Contact</a></p>
`,
  }),
);

console.log('generate-agent-shells: done');
