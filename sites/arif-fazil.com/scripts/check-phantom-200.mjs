#!/usr/bin/env node
// Phantom-success guard for the SERVED site (2026-12-16 FI-002; v2 closes v1's blind spots).
// A 200 is not content, and a skip is not a pass. For every path the site itself publishes
// (live /sitemap.xml + onsite links in the /words/ list), fail on:
//   - any status other than 200 (a published page that 404s/500s is broken, not "honest")
//   - a redirect to a different page (published URLs must answer as themselves)
//   - a 200 with < MIN_BYTES of body
//   - the homepage <title> on a non-home path (SPA fallback answering for a missing page)
//   - two different paths serving byte-identical HTML (content identity: one page, one URL)
// Reports discovered vs tested counts separately.
// Usage: node scripts/check-phantom-200.mjs [base=https://arif-fazil.com]
import crypto from 'node:crypto';
const BASE = process.argv[2] || process.env.SITE_BASE || 'https://arif-fazil.com';
const MIN_BYTES = 300;
const ASSET = /\.(json|png|jpe?g|svg|css|js|txt|md|xml|pdf|ico|webp)$/i;
const norm = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

async function fetchText(url) {
  try {
    const r = await fetch(url, { redirect: 'follow', headers: { accept: 'text/html', 'user-agent': 'phantom-200-guard' } });
    return { status: r.status, text: await r.text(), finalUrl: r.url };
  } catch (e) { return { status: 0, text: '', finalUrl: url, err: String(e) }; }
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

const targets = [...paths].filter((p) => p !== '/' && !ASSET.test(p));
const bad = []; const byHash = new Map(); let tested = 0;
for (const p of targets) {
  const r = await fetchText(BASE + p); tested++;
  const finalPath = (() => { try { return new URL(r.finalUrl).pathname; } catch { return p; } })();
  if (r.status !== 200) { bad.push(`${p}  HTTP ${r.status || 'unreachable'}`); continue; }
  if (norm(finalPath) !== norm(p)) { bad.push(`${p}  redirects to ${finalPath} — a published URL must answer as itself`); continue; }
  if (r.text.length < MIN_BYTES) { bad.push(`${p}  200 with ${r.text.length} bytes`); continue; }
  if (titleOf(r.text) === homeTitle) { bad.push(`${p}  200 with the homepage <title> (SPA fallback, not this page)`); continue; }
  const h = crypto.createHash('sha256').update(r.text).digest('hex');
  (byHash.get(h) || byHash.set(h, []).get(h)).push(p);
}
for (const [h, ps] of byHash) if (ps.length > 1) bad.push(`${ps.join(' = ')}  identical HTML (sha256 ${h.slice(0, 12)}) on different URLs`);
const summary = `discovered ${paths.size} · tested ${tested} (skipped: / and ${paths.size - 1 - targets.length} asset paths)`;
if (tested !== targets.length) { console.error(`❌ tested ${tested} of ${targets.length} targets`); process.exit(2); }
if (bad.length) { console.error(`❌ ${bad.length} phantom/broken page(s) — ${summary}\n  ` + bad.join('\n  ')); process.exit(1); }
console.log(`✅ ${summary} — every published page answers 200 as itself, with content, unique HTML, no homepage title`);
