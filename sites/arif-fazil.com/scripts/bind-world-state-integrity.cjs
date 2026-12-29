#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const siteRoot = path.resolve(__dirname, '..');
const statePath = process.env.WORLD_STATE || path.join(siteRoot, 'public/world-state.json');
const indexPath = process.env.WORLD_INDEX || path.join(siteRoot, 'public/world/index.html');

const stateBytes = fs.readFileSync(statePath);
const stateHash = crypto.createHash('sha256').update(stateBytes).digest('hex');
let html = fs.readFileSync(indexPath, 'utf8');
const binding = /(?!<meta[^>]*zen-tokens[^>]*>)(world-state\.json[\s\S]{0,120}?sha256:\s*(?:<code[^>]*>)?)([0-9a-f]{64})((?:<\/code>)?)/i;
if (!binding.test(html)) {
  const fallbackBinding = /(<code[^>]*>\s*sha256:\s*)([0-9a-f]{64})(<\/code>)|(sha256:\s*<code[^>]*>)([0-9a-f]{64})(<\/code>)/i;
  if (!fallbackBinding.test(html)) {
    console.error('❌ /world/ integrity footer is missing a 64-hex sha256 binding — refusing to deploy unbound state');
    process.exit(1);
  }
  const fm = html.match(fallbackBinding);
  const previous = fm[2] || fm[5];
  if (previous !== stateHash) {
    html = html.replace(fallbackBinding, (m, p1, h1, s1, p2, h2, s2) => (p1 ? `${p1}${stateHash}${s1}` : `${p2}${stateHash}${s2}`));
    fs.writeFileSync(indexPath, html);
    console.log(`✅ bound world-state.json sha256:${stateHash.slice(0, 12)}… into ${path.relative(siteRoot, indexPath)} (was ${previous.slice(0, 12)}…)`);
  } else {
    console.log(`✅ world-state.json sha256:${stateHash.slice(0, 12)}… already bound in ${path.relative(siteRoot, indexPath)}`);
  }
  process.exit(0);
}
const previous = html.match(binding)[2];
if (previous !== stateHash) {
  html = html.replace(binding, `$1${stateHash}$3`);
  fs.writeFileSync(indexPath, html);
  console.log(`✅ bound world-state.json sha256:${stateHash.slice(0, 12)}… into ${path.relative(siteRoot, indexPath)} (was ${previous.slice(0, 12)}…)`);
} else {
  console.log(`✅ world-state.json sha256:${stateHash.slice(0, 12)}… already bound in ${path.relative(siteRoot, indexPath)}`);
}
process.exit(0);
if (previous !== stateHash) {
  html = html.replace(binding, (match, old) => match.replace(old, stateHash));
  fs.writeFileSync(indexPath, html);
  console.log(`✅ rebound /world/ integrity: ${previous.slice(0, 12)}… → ${stateHash.slice(0, 12)}…`);
} else {
  console.log(`✅ /world/ integrity already bound: ${stateHash.slice(0, 12)}…`);
}
