#!/usr/bin/env node
// Phantom-success guard for the SERVED site (2026-12-16 FI-002).
// A 200 is not content. Fails when a public page answers 200 but carries no content
// (< MIN_BYTES) or carries the homepage <title> on a non-home path (SPA fallback
// answering for a page that does not exist as itself).
// Inputs: live /sitemap.xml + every onsite link in the /words/ list.
// Usage: node scripts/check-phantom-200.mjs [base=https://arif-fazil.com]
const BASE = process.argv[2] || process.env.SITE_BASE || 'https://arif-fazil.com';
const MIN_BYTES = 300;
const SKIP = /\.(json|png|jpe?g|svg|css|js|txt|md|xml|pdf|ico|webp)$/i;

async function fetchText(url) {
  try {
    const r = await fetch(url, { redirect: 'follow', headers: { accept: 'text/html', 'user-agent': 'phantom-200-guard' } });
    return { status: r.status, text: await r.text(), finalUrl: r.url };
  } catch (e) { return { status: 0, text: '', finalUrl: url }; }
}
const titleOf = (h) => (h.match(/<title>([^<]*)<\/title>/i) || [])[1]?.trim() || '';

const home = await fetchText(BASE + '/');
const homeTitle = titleOf(home.text);
if (home.status !== 200 || !homeTitle) { console.error('❌ homepage unreachable or untitled'); process.exit(2); }

const paths = new Set();
const sm = await fetchText(BASE + '/sitemap.xml');
for (const m of sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)) { try { const u = new URL(m[1]); if (u.origin === new URL(BASE).origin) paths.add(u.pathname); } catch {} }
const words = await fetchText(BASE + '/words/');
for (const m of words.text.matchAll(/<li><time[^>]*>[^<]*<\/time>[^<]*(?:<span[^>]*>[^<]*<\/span> )?<a href="(\/[^"#?]+)"/g)) paths.add(m[1]);
if (paths.size < 20) { console.error(`❌ discovered only ${paths.size} paths — sitemap or /words/ list unreadable`); process.exit(2); }

const bad = [];
for (const p of [...paths].filter((p) => p !== '/' && !SKIP.test(p))) {
  const r = await fetchText(BASE + p);
  if (r.status !== 200) continue; // a 404/410 is honest; redirects are followed
  if (new URL(r.finalUrl).pathname === '/') continue; // redirected home on purpose
  if (r.text.length < MIN_BYTES) bad.push(`${p}  200 with ${r.text.length} bytes`);
  else if (titleOf(r.text) === homeTitle) bad.push(`${p}  200 with the homepage <title> (SPA fallback, not this page)`);
}
if (bad.length) { console.error(`❌ ${bad.length} phantom 200(s):\n  ` + bad.join('\n  ')); process.exit(1); }
console.log(`✅ ${paths.size} public paths checked — no 200 without content, no homepage title on a non-home path`);
