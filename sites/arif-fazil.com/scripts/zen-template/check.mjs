#!/usr/bin/env node
/**
 * zen-template gate — verify every page that claims the ORTHOGONAL ZEN template
 * matches the current template version + tokens sha256.
 *
 * Scans the site public tree (default ../public) for HTML files carrying
 * data-template="orthogonal-zen". Legacy pages without the marker are ignored;
 * new pages built by build.mjs always carry it, so drift fails here.
 *
 * Usage: node scripts/zen-template/check.mjs [rootDir ...]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const VERSION = '1.0.0';
const TOKENS_CSS = fs.readFileSync(path.join(DIR, 'tokens.css'), 'utf8');
const TOKENS_SHA = crypto.createHash('sha256').update(TOKENS_CSS).digest('hex');
const roots = process.argv.slice(2).length ? process.argv.slice(2) : [path.join(DIR, '..', '..', 'public')];

function walk(dir, out) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === '.git') continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else if (ent.isFile() && ent.name.endsWith('.html')) out.push(p);
  }
}

let checked = 0, failed = 0;
for (const root of roots) {
  if (!fs.existsSync(root)) continue;
  const files = [];
  walk(root, files);
  for (const f of files) {
    const html = fs.readFileSync(f, 'utf8');
    if (!html.includes('data-template="orthogonal-zen"')) continue;
    checked++;
    const errs = [];
    if (!html.includes(`data-template-version="${VERSION}"`)) errs.push(`version != ${VERSION}`);
    if (!html.includes(`data-tokens="${TOKENS_SHA}"`)) errs.push('tokens sha mismatch');
    if (!html.includes(`sha256:${TOKENS_SHA}`)) errs.push('meta zen-tokens mismatch');
    if (errs.length) { failed++; console.error(`FAIL ${f}: ${errs.join('; ')}`); }
  }
}
if (failed) { console.error(`zen-template gate: ${failed} page(s) FAILED (${checked} marked checked)`); process.exit(1); }
console.log(`zen-template gate: OK — ${checked} marked page(s), orthogonal-zen/${VERSION}, tokens sha256:${TOKENS_SHA.slice(0, 12)}`);
