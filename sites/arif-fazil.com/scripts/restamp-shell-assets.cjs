#!/usr/bin/env node
/**
 * restamp-shell-assets.cjs — postbuild re-stamp for static shells (v2).
 *
 * Failure class (found 2026-11-14, M1.1): public/words/writing/<slug>/index.html
 * static shells were generated long ago and BAKED the then-current asset hash.
 * vite copies public/ verbatim into dist/, so stale shells reference a css file
 * the current build never emits -> 404 -> unstyled page. And when only the css
 * ref is fixed, the shell still shows its OLD prerendered template, then flashes
 * to the new shell on hydration.
 *
 * v2 policy: a shell whose /assets/index-*.css reference does NOT resolve is
 * DEAD — replace its whole body with a minimal SPA shell:
 *   original <title> + description kept, current css, #root, current entry js.
 * React hydration then renders the mandated ATLAS shell directly. No flash.
 *
 * Order matters: run AFTER copy-static-html.js (which copies public/ over dist).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const ASSETS = path.join(DIST, 'assets');

function emitted(suffix) {
  try {
    const files = fs
      .readdirSync(ASSETS)
      .filter((f) => new RegExp(`^index-.*\\.${suffix}$`).test(f))
      .sort();
    return files.length ? `/assets/${files[files.length - 1]}` : null;
  } catch {
    return null;
  }
}

function walk(dir, out = []) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

// Canonical must name the route the shell serves, not the site root.
// 2026-11-18: spaShell() hardcoded "https://arif-fazil.com/" for every re-stamped
// shell, so all 16 essay shells told crawlers "this page IS the homepage".
// Failure class: wrong-canonical. Fix: derive the canonical from the shell's path
// under dist/. A shell at dist/<route>/index.html canonicalises to /<route>/.
function canonicalFor(file) {
  let rel = path.relative(DIST, file).split(path.sep).join('/');
  if (!rel || rel === 'index.html') return 'https://arif-fazil.com/';
  rel = rel.replace(/(^|\/)index\.html$/, '$1');
  if (!rel) return 'https://arif-fazil.com/';
  return 'https://arif-fazil.com/' + rel;
}

function spaShell(title, desc, css, js, canonical, jsonLd, noscriptBlock = '') {
  return `<!doctype html>
<html lang="en" data-ring="SOUL">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="theme-color" content="#0A0B0D" />
    ${desc ? `<meta name="description" content="${desc}" />` : ''}
    <link rel="canonical" href="${canonical}" />
    <link rel="stylesheet" href="${css}" />
    <script type="module" src="${js}"></script>
    ${jsonLd || ''}
  </head>
  <body>
    ${noscriptBlock ? `${noscriptBlock}\n    ` : ''}<div id="root"></div>
  </body>
</html>
`;
}

function extract(html, re) {
  const m = html.match(re);
  return m ? m[1] : null;
}

function main() {
  const css = emitted('css');
  const js = emitted('js');
  if (!css || !js) {
    console.log('restamp: emitted index css/js not found — skipping');
    return;
  }
  const files = walk(DIST);
  let replaced = 0;
  let completed = 0;
  for (const f of files) {
    let html;
    try {
      html = fs.readFileSync(f, 'utf8');
    } catch {
      continue;
    }
    if (!html.includes('/assets/index-')) {
      // empty minimal shell (hand-authored SPA stub with no asset refs): complete it
      if (/<script type="module"><\/script>/.test(html) && html.includes('<div id="root">')) {
        const title = extract(html, /<title>([^<]+)<\/title>/) || 'Arif Fazil — arifOS';
        const desc = extract(html, /<meta name="description" content="([^"]*)"/);
        html = html.replace(
          '<script type="module"></script>',
          `<link rel="stylesheet" href="${css}" />\n    <script type="module" src="${js}"></script>`
        );
        fs.writeFileSync(f, html);
        completed += 1;
      }
      continue;
    }
    const cssRef = extract(html, /href="(\/assets\/index-[A-Za-z0-9_-]+\.css)"/);
    if (!cssRef) continue;
    if (fs.existsSync(path.join(ASSETS, path.basename(cssRef)))) continue; // healthy shell

    // dead shell: full SPA re-stamp (title/description preserved, canonical = own route)
    const title = extract(html, /<title>([^<]+)<\/title>/) || 'Arif Fazil — arifOS';
    const desc = extract(html, /<meta name="description" content="([^"]*)"/);
    // JSON-LD and <noscript> blocks survive shell replacement (coverage campaign 2026-11-21 + P0 2026-12-12) —
    // a dead shell's machine metadata and non-JS content must not die with its stale css hash.
    const jsonLd = (html.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g) || []).join('\n');
    const noscriptMatch = html.match(/<noscript>[\s\S]*?<\/noscript>/);
    const noscriptBlock = noscriptMatch ? noscriptMatch[0] : '';
    fs.writeFileSync(f, spaShell(title, desc, css, js, canonicalFor(f), jsonLd, noscriptBlock));
    replaced += 1;
  }
  if (replaced > 0) {
    console.log(`restamp: ${replaced} dead + ${completed} empty shell(s) stamped (css=${css}, js=${js})`);
  } else {
    console.log('restamp: all shell asset refs resolve — nothing to do');
  }
}

main();
