#!/usr/bin/env node
/**
 * generate-makcik-index.cjs — MakcikGPT article index (markdown surface)
 *
 * Renders public/makcikgpt-md/index.html from the single source of truth:
 * src/data/essays.json, via scripts/lib/makcik-source.cjs.
 *
 * The /makcikgpt-md/ directory is the "agentic web optimization" surface
 * — its .md siblings are bot-bypass payloads for AI crawlers, and this
 * index.html is the canonical entry that lists every piece in the order
 * they appear in /world/makcikgpt/.
 *
 * Single Source of Truth rule (F4 CLARITY):
 *   - essays.json → scripts/lib/makcik-source.cjs → makcikgpt-md/index.html
 *
 * Run from site root:  node scripts/generate-makcik-index.cjs
 * Output:              public/makcikgpt-md/index.html
 */

const fs = require("fs");
const path = require("path");
const {
  getMakcikSource,
  SITE_ROOT,
} = require("./lib/makcik-source.cjs");

const OUT_PATH = path.join(SITE_ROOT, "public/makcikgpt-md/index.html");
const SITE_BASE = "https://arif-fazil.com";

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function dateParts(iso) {
  const [y, m, d] = iso.split("-");
  return { y, m, d };
}

// Series metadata — single source of truth for the chips at the top of the TOC.
// (Cognitive-flow improvement 2026-07-29 — series grouping + filter chips.)
const P = require("./lib/makcik-present.cjs");
const SERIES_META = P.SERIES;
const sealText = (p) => P.sealLabel(p);

function buildIndexHtml(pieces) {
  const today = new Date().toISOString().slice(0, 10);
  const seen = new Set(pieces.map((p) => p.series.id));
  const presentSeries = [...P.SERIES_ORDER.filter((id) => seen.has(id)), ...[...seen].filter((id) => !P.SERIES_ORDER.includes(id)).sort()];

  // (flat duplicate list removed 2026-12-30: agents read it as a second copy)
  const _unusedFlat = pieces
    .map((p) => {
      const { y, m, d } = dateParts(p.date);
      return `    <li><a href="${escapeHtml(p.dest.path)}">${escapeHtml(p.title)}</a> <span class="date">— Series ${escapeHtml(p.series.id)}#${escapeHtml(p.series.n)}, ${y}-${m}-${d} · ${sealText(p)}${p.version_lineage && p.version_lineage.last_updated && p.version_lineage.last_updated !== p.date ? ` · <em class="upd">dikemas kini ${escapeHtml(p.version_lineage.last_updated)}</em>` : ""}</span></li>`;
    })
    .join("\n");

  // Grouped list — sections per series, newest first within each.
  const grouped = pieces.reduce((acc, p) => {
    (acc[p.series.id] ||= []).push(p);
    return acc;
  }, {});
  const sectionsHtml = presentSeries
    .map((sid) => {
      const meta = SERIES_META[sid] || { label: sid, topic: "" };
      const items = grouped[sid]
        .map((p) => {
          const { y, m, d } = dateParts(p.date);
          return `      <li><a href="${escapeHtml(p.dest.path)}">${escapeHtml(p.title)}</a> <span class="date">${y}-${m}-${d} · ${sealText(p)}${p.version_lineage && p.version_lineage.last_updated && p.version_lineage.last_updated !== p.date ? ` · <em class="upd">dikemas kini ${escapeHtml(p.version_lineage.last_updated)}</em>` : ""}</span></li>`;
        })
        .join("\n");
      return `    <details class="zen-reveal" open id="series-${escapeHtml(sid)}">
      <summary><strong>${escapeHtml(meta.label)}</strong> <span class="series-count">(siri ${escapeHtml(sid)}, ${grouped[sid].length} tulisan)</span></summary>
      <p class="series-topic">${escapeHtml(meta.topic)}</p>
      <ul class="series-list">
${items}
      </ul>
    </details>`;
    })
    .join("\n");

  // Series filter chips — anchor links to each section's id.
  const chipsHtml = presentSeries
    .map((sid) => {
      const meta = SERIES_META[sid] || { label: sid };
      return `  <a class="chip" href="#series-${escapeHtml(sid)}">${escapeHtml(meta.label)}</a>`;
    })
    .join("\n");

  const START = P.START;
  const startHtml = START.map(([slug, why]) => {
    const p = pieces.find((x) => x.dest.path.replace(/\/$/, "").endsWith("/" + slug));
    if (!p) return "";
    return `    <li><a href="${escapeHtml(p.dest.path)}">${escapeHtml(p.title)}</a> — ${escapeHtml(why)} <span class="date">(${sealText(p)})</span></li>`;
  }).join("\n");
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "MakcikGPT",
    inLanguage: "ms",
    url: `${SITE_BASE}/world/makcikgpt/`,
    author: { "@type": "Person", name: "Arif Fazil", url: SITE_BASE },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: pieces.length,
      itemListElement: pieces.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: SITE_BASE + p.dest.path,
        name: p.title,
      })),
    },
  }).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="ms">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>MakcikGPT — Civic Intelligence in Bahasa Makcik | arif-fazil.com</title>
<meta name="description" content="Kewartawanan sivik dalam Bahasa Makcik. ${pieces.length} tulisan tentang kedaulatan Malaysia, tadbir urus sumber, integriti institusi dan teknologi.">
<link rel="alternate" type="application/json" href="/world/makcikgpt/articles.json" title="Daftar artikel (JSON)">
<script type="application/ld+json">${jsonLd}</script>
<link rel="canonical" href="${SITE_BASE}/world/makcikgpt/">
<link rel="stylesheet" href="/_shared/design-system/design-tokens.css">
<style>
  /* ORTHOGONAL ZEN tokens (sites/shared/design-system/design-tokens.css); fallbacks only. */
  body { font-family: var(--sans, system-ui, sans-serif); max-width: 720px; margin: 2rem auto; padding: 0 1rem; line-height: 1.65; background: var(--carbon, #0A0B0D); color: var(--bone, #E8E6DF); }
  h1 { font-family: var(--serif, Georgia, serif); color: var(--bone, #E8E6DF); border-bottom: 2px solid var(--humanity, #FFD600); padding-bottom: 0.5rem; }
  .chips { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1.25rem 0 0.5rem; }
  .chip { display: inline-block; padding: 0.35rem 0.75rem; border: 1px solid var(--structure, #30343B); border-radius: var(--radius, 2px); background: var(--carbon-2, #11141A); color: var(--bone, #E8E6DF); font-size: 0.85rem; text-decoration: none; }
  .chip:hover { border-color: var(--humanity, #FFD600); }
  .zen-reveal { margin: 0.75rem 0; padding: 0.5rem 0.75rem; border-left: 2px solid var(--structure, #30343B); }
  .zen-reveal summary { cursor: pointer; padding: 0.25rem 0; }
  .series-count { color: var(--muted, #9AA0A8); font-size: 0.85rem; font-weight: normal; }
  .series-topic { color: var(--muted, #9AA0A8); font-size: 0.9rem; margin: 0.5rem 0 0.25rem; }
  .series-list { list-style: none; padding: 0; margin: 0.25rem 0 0; }
  .series-list li { margin: 0.4rem 0; padding: 0.25rem 0; border-bottom: 1px solid var(--structure, #30343B); }
  a { color: var(--humanity, #FFD600); text-decoration: none; }
  a:hover { text-decoration: underline; }
  .date { color: var(--muted, #9AA0A8); font-family: var(--mono, monospace); font-size: 0.8rem; }
  .upd { color: var(--bone-dim, #B8B6AE); font-style: normal; }
  .meta { color: var(--muted, #9AA0A8); font-size: 0.8rem; margin-top: 2rem; }
  aside { border: 1px solid var(--structure, #30343B); padding: 1rem 1.25rem; margin: 1.5rem 0; }
</style>
</head>
<body>

<!-- Top cognitive anchor — back to sovereign surface -->
<nav aria-label="Laluan" style="font-size: 0.85rem; padding: 0.5rem 0;">
  <a href="/">Arif Fazil</a> &middot; <a href="/world/">World</a> &middot; <strong>MakcikGPT</strong>
</nav>

<h1>MakcikGPT</h1>
<p>Makcik tanya soalan yang orang lain malas tanya: pasal duit negara, minyak dan gas, kuasa, AI, dan apa yang manusia sebenarnya mahu. Ditulis oleh Arif Fazil bersama Makcik, dalam bahasa kedai kopi, berpaksikan sumber yang hang boleh semak sendiri.</p>

<aside aria-label="Mula di sini" style="border-left:4px solid var(--humanity,#FFD600);">
  <h2 style="margin:0 0 .5rem;font-size:1.05rem;">Mula di sini</h2>
  <p style="margin:0 0 .6rem;">Kalau ini kali pertama, baca empat ni dulu. Yang bertanda draf masih dalam semakan.</p>
  <ol style="margin:0 0 0 1.1rem;">
${startHtml}
  </ol>
</aside>
<aside aria-label="Cara baca">
  <h2 style="margin:0 0 .4rem;font-size:1rem;">Cara baca laman ni</h2>
  <p style="margin:0;">Setiap dakwaan ditag: <strong>OBS</strong> diperhati, <strong>DER</strong> diterbitkan, <strong>INT</strong> tafsiran, <strong>HYP</strong> hipotesis. <strong>"Dah disemak"</strong> bermaksud tulisan tu dah lalu semakan dalaman (meterai 999). Ia bukan keputusan mahkamah. <strong>"Draf"</strong> bermaksud semakan belum habis, dan tulisan tu cakap sendiri apa yang belum dibaca. Makcik silap? <a href="${P.CORRECTION_URL}">Bagitau di sini</a>.</p>
</aside>
<p>${pieces.length} tulisan · dikemas kini ${escapeHtml(today)} · untuk mesin: <a href="/world/makcikgpt/articles.json">articles.json</a> · <a href="/world/makcikgpt/llms.txt">llms.txt</a> · <a href="/feed.xml">RSS</a></p>

<!-- SERIES FILTER — verb-led, not noun-led -->
<nav class="chips" aria-label="Lompat ke siri">
${chipsHtml}
</nav>

<!-- GROUPED LIST — collapsible by series (verbs > nouns) -->
<section>
${sectionsHtml}
</section>

<p class="meta">Semua tulisan di atas datang dari satu daftar yang sama, disegerakkan secara automatik. Ditempa bukan diberi.</p>
</body>
</html>
`;
}

function main() {
  const { pieces } = getMakcikSource();
  const html = buildIndexHtml(pieces);
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, html, "utf8");
  console.log(`✓ Wrote ${pieces.length} entries → ${path.relative(SITE_ROOT, OUT_PATH)}`);
}

main();
