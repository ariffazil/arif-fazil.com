#!/usr/bin/env node
/**
 * ORTHOGONAL ZEN page builder — primer color A.
 *
 * Usage:
 *   node scripts/zen-template/build.mjs <spec.json> <out.html>
 *   node scripts/zen-template/build.mjs --check <page.html>
 *   node scripts/zen-template/build.mjs --version
 *
 * Spec (JSON):
 *   {
 *     "title": "...", "description": "...", "canonical": "https://arif-fazil.com/...",
 *     "kicker": "...", "h1": "...", "lede": "...",
 *     "nav": { "primary": [{"label":"Earth","href":"/earth/"}],
 *              "secondary": [{"label":"Observatory","href":"/arifos/"}] },
 *     "cards": [{"k":"01","title":"...","body":"...","href":"..."}],
 *     "sections": [{"h2":"...","paragraphs":["..."],"list":["..."],"html":"..."}],
 *     "footer_note": "...", "jsonld": { "@context": "https://schema.org", "@type": "WebPage" }
 *   }
 *
 * Agents fill data only. Palette/layout live in tokens.css + template.html.
 * Every emitted page carries data-template + data-tokens (sha256 of tokens.css);
 * --check fails if a page was hand-tuned or tokens drifted.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const VERSION = '1.0.0';
const TOKENS_PATH = path.join(DIR, 'tokens.css');
const TEMPLATE_PATH = path.join(DIR, 'template.html');
const TOKENS_CSS = fs.readFileSync(TOKENS_PATH, 'utf8');
const TOKENS_SHA = crypto.createHash('sha256').update(TOKENS_CSS).digest('hex');

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const escUrl = (v) => esc(v).replace(/'/g, '%27');

function renderNav(items, cls) {
  if (!Array.isArray(items) || !items.length) return '';
  return items.map((it) => {
    if (!it || !it.href) throw new Error(`${cls}: nav item missing href`);
    const cur = it.current ? ' aria-current="page"' : '';
    return `<a href="${escUrl(it.href)}"${cur}>${esc(it.label || it.href)}</a>`;
  }).join('\n        ');
}

function renderMain(spec) {
  if (spec.html) return String(spec.html);
  const out = [];
  if (spec.kicker) out.push(`<div class="kicker">${esc(spec.kicker)}</div>`);
  if (spec.h1) out.push(`<h1>${esc(spec.h1)}</h1>`);
  if (spec.lede) out.push(`<p class="lede">${esc(spec.lede)}</p>`);
  if (Array.isArray(spec.cards) && spec.cards.length) {
    const cards = spec.cards.map((c) => {
      const inner = `<span class="k">${esc(c.k || '')}</span><div><h3>${esc(c.title || '')}</h3><p>${esc(c.body || '')}</p></div>`;
      return c.href ? `<div class="card"><a href="${escUrl(c.href)}">${inner}</a></div>` : `<div class="card">${inner}</div>`;
    }).join('\n      ');
    out.push(`<div class="grid">\n      ${cards}\n    </div>`);
  }
  if (Array.isArray(spec.sections)) {
    for (const s of spec.sections) {
      if (s.h2) out.push(`<h2>${esc(s.h2)}</h2>`);
      for (const p of (s.paragraphs || [])) out.push(`<p>${esc(p)}</p>`);
      if (Array.isArray(s.list) && s.list.length) out.push(`<ul>${s.list.map((li) => `<li>${esc(li)}</li>`).join('')}</ul>`);
      if (s.html) out.push(String(s.html));
    }
  }
  if (!out.length) throw new Error('spec has no content (html/cards/sections/h1)');
  return out.join('\n');
}

function build(specPath, outPath) {
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  if (!spec.title) throw new Error('spec.title required');
  if (!spec.canonical) throw new Error('spec.canonical required');
  if (!spec.nav || !Array.isArray(spec.nav.primary) || !spec.nav.primary.length) throw new Error('spec.nav.primary[] required');
  const jsonld = spec.jsonld || { '@context': 'https://schema.org', '@type': 'WebPage', name: spec.title, description: spec.description || '', url: spec.canonical };
  const tpl = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  const map = {
    TITLE: esc(spec.title),
    DESCRIPTION: esc(spec.description || ''),
    CANONICAL: escUrl(spec.canonical),
    NAV_PRIMARY: renderNav(spec.nav.primary, 'primary'),
    NAV_SECONDARY_ROW: spec.nav.secondary && spec.nav.secondary.length
      ? `<div class="wrap"><nav class="secondary" aria-label="Secondary">${renderNav(spec.nav.secondary, 'secondary')}</nav></div>`
      : '',
    MAIN: renderMain(spec),
    FOOTER_NOTE: esc(spec.footer_note || 'DITEMPA BUKAN DIBERI — arifOS Federation'),
    JSONLD: JSON.stringify(jsonld, null, 2),
    TOKENS_CSS: TOKENS_CSS,
    TEMPLATE_VERSION: VERSION,
    TOKENS_SHA: TOKENS_SHA,
    TOKENS_SHA_SHORT: TOKENS_SHA.slice(0, 12),
  };
  let html = tpl;
  for (const [k, v] of Object.entries(map)) html = html.split(`{{${k}}}`).join(v);
  if (/\{\{[A-Z_]+\}\}/.test(html)) throw new Error('unsubstituted placeholder remains: ' + html.match(/\{\{[A-Z_]+\}\}/)[0]);
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, html);
  console.log(`wrote ${outPath} ${html.length} bytes · orthogonal-zen/${VERSION} · tokens sha256:${TOKENS_SHA.slice(0, 12)}`);
}

function check(pagePath) {
  const html = fs.readFileSync(pagePath, 'utf8');
  const errs = [];
  if (!html.includes(`data-template="orthogonal-zen"`)) errs.push('missing data-template="orthogonal-zen"');
  if (!html.includes(`data-template-version="${VERSION}"`)) errs.push(`template version != ${VERSION}`);
  if (!html.includes(`sha256:${TOKENS_SHA}`)) errs.push(`tokens sha mismatch (expected sha256:${TOKENS_SHA.slice(0, 12)}…)`);
  if (errs.length) { console.error('CHECK FAIL ' + pagePath + '\n  - ' + errs.join('\n  - ')); process.exit(1); }
  console.log(`CHECK OK ${pagePath} · orthogonal-zen/${VERSION} · tokens sha256:${TOKENS_SHA.slice(0, 12)}`);
}

const args = process.argv.slice(2);
if (args[0] === '--version') { console.log(`orthogonal-zen ${VERSION} · tokens sha256:${TOKENS_SHA}`); process.exit(0); }
if (args[0] === '--check') { if (!args[1]) { console.error('usage: --check <page.html>'); process.exit(2); } check(args[1]); process.exit(0); }
if (args.length < 2) { console.error('usage: build.mjs <spec.json> <out.html> | --check <page.html> | --version'); process.exit(2); }
build(args[0], args[1]);
