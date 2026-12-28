#!/usr/bin/env node
// Dependency-free claim-parity gate for arif-fazil.com homepage.
// Usage: node scripts/claim-parity.cjs <dist-or-html> [baseline.txt] [allow.json]
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const targetArg = process.argv[2] || 'dist';
const baselineFile = process.argv[3] || path.join(__dirname, 'parity', 'baseline.txt');
const allowFile = process.argv[4] || path.join(__dirname, 'parity', 'allow.json');

function resolveHtmlPath(arg) {
  const stat = fs.existsSync(arg) ? fs.statSync(arg) : null;
  if (stat && stat.isFile()) return arg;
  for (const name of ['zen-home.html', 'index.html']) {
    const cand = path.join(arg, name);
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return cand;
  }
  throw new Error(`No HTML file found for target: ${arg}`);
}

function toLines(html) {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|section|tr|td|th|a|button|figcaption|summary|blockquote|span)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

const VOLATILE_RE = [
  /^\d{2}:\d{2}:\d{2}$/,
  /^UTC \d{2}:\d{2}:\d{2}$/,
  /^\d{4}-\d{2}-\d{2} · MYT$/,
];

const clean = (arr) => arr.filter((l) => !VOLATILE_RE.some((r) => r.test(l)));

if (process.argv.includes('--dump-lines')) {
  const htmlPath = resolveHtmlPath(targetArg);
  const lines = clean(toLines(fs.readFileSync(htmlPath, 'utf8')));
  process.stdout.write(lines.join('\n') + '\n');
  process.exit(0);
}

const htmlPath = resolveHtmlPath(targetArg);
const html = fs.readFileSync(htmlPath, 'utf8');
const cur = clean(toLines(html));
const base = clean(
  fs.readFileSync(baselineFile, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
);

const allow = fs.existsSync(allowFile)
  ? JSON.parse(fs.readFileSync(allowFile, 'utf8'))
  : { removed: [], added: [] };

const mustKeep = [
  'Contributed to four Malay Basin exploration discoveries, including three in the Central Malay Basin.',
  'Personal professional record — not institutional claims on behalf of PETRONAS.',
  'Hypothetical decision illustration',
  'Real drilling decisions are not executed by arifOS.',
  'no benchmark score claims fabricated here',
  'A recorded decision is not proof it was right.',
  'never institutional claims on behalf of PETRONAS',
];

const forbidden = [
  /11 hydrocarbon-bearing intervals/i,
  /verified reservoir/i,
  /\bSOUL\b/,
  /five constitutional organs/i,
  /5 Organs Under One Sovereign/i,
];

const errors = [];
const joined = cur.join('\n');

for (const phrase of mustKeep) {
  if (!joined.includes(phrase)) errors.push(`MISSING must-keep: "${phrase}"`);
}
for (const re of forbidden) {
  if (re.test(joined)) errors.push(`FORBIDDEN pattern present: ${re}`);
}

const baseSet = new Set(base);
const curSet = new Set(cur);
const allowRemoved = new Set(allow.removed || []);
const allowAdded = new Set(allow.added || []);

const removed = [...new Set(base.filter((l) => !curSet.has(l) && !allowRemoved.has(l)))];
const added = [...new Set(cur.filter((l) => !baseSet.has(l) && !allowAdded.has(l)))];

for (const l of removed) errors.push(`REMOVED not allowed: "${l}"`);
for (const l of added) errors.push(`ADDED not allowed: "${l}"`);

const extractNums = (arr) => new Set(arr.join(' ').match(/\b\d[\d,.]*\b/g) || []);
const bn = extractNums(base);
const cn = extractNums(cur);
for (const n of cn) {
  if (!bn.has(n) && !(allow.added || []).some((l) => l.includes(n))) {
    errors.push(`NEW number: ${n}`);
  }
}
for (const n of bn) {
  if (!cn.has(n) && !(allow.removed || []).some((l) => l.includes(n))) {
    errors.push(`LOST number: ${n}`);
  }
}

const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
let fetchPriorityCount = 0;
for (let i = 0; i < imgs.length; i++) {
  const tag = imgs[i];
  if (!/\balt="[^"]*"/.test(tag)) errors.push(`IMG without alt: ${tag.slice(0, 90)}`);
  if (!/\bwidth="\d+"/.test(tag) || !/\bheight="\d+"/.test(tag)) {
    errors.push(`IMG without fixed width/height: ${tag.slice(0, 90)}`);
  }
  const hasFP = /\bfetchpriority="high"/i.test(tag);
  if (hasFP) {
    fetchPriorityCount++;
    if (i !== 0) errors.push(`fetchpriority="high" allowed only on hero img: ${tag.slice(0, 90)}`);
  } else if (!/\bloading="lazy"/i.test(tag)) {
    errors.push(`Below-fold IMG missing loading="lazy": ${tag.slice(0, 90)}`);
  }
}
if (imgs.length > 0 && fetchPriorityCount !== 1) {
  errors.push(`Expected exactly 1 hero img with fetchpriority="high", found ${fetchPriorityCount}`);
}

if (errors.length > 0) {
  console.error(`claim-parity FAILED (${errors.length})`);
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}

console.log(
  `claim-parity OK — target=${path.basename(htmlPath)} lines=${cur.length} base=${base.length} mustKeep=${mustKeep.length}/${mustKeep.length} forbidden=0 imgs=${imgs.length} allowedRemoved=${allowRemoved.size} allowedAdded=${allowAdded.size}`
);
