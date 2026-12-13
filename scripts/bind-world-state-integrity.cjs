#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const statePath = process.env.WORLD_STATE || path.join(root, 'sites/arif-fazil.com/public/world-state.json');
const indexPath = process.env.WORLD_INDEX || path.join(root, 'sites/arif-fazil.com/public/world/index.html');

const stateBytes = fs.readFileSync(statePath);
const stateHash = crypto.createHash('sha256').update(stateBytes).digest('hex');
let html = fs.readFileSync(indexPath, 'utf8');
const binding = /sha256:\s*(?:<code[^>]*>)?([0-9a-f]{64})(?:<\/code>)?/i;
if (!binding.test(html)) {
  console.error('❌ /world/ integrity footer is missing a 64-hex sha256 binding — refusing to deploy unbound state');
  process.exit(1);
}
const previous = html.match(binding)[1];
if (previous !== stateHash) {
  html = html.replace(binding, (match, old) => match.replace(old, stateHash));
  fs.writeFileSync(indexPath, html);
  console.log(`✅ rebound /world/ integrity: ${previous.slice(0, 12)}… → ${stateHash.slice(0, 12)}…`);
} else {
  console.log(`✅ /world/ integrity already bound: ${stateHash.slice(0, 12)}…`);
}
