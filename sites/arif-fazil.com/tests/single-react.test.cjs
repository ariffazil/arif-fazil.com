// One React per bundle. 2026-12-14: a stray node_modules/node_modules copy made
// react-dom resolve a second React, the bundle shipped two copies, and /words/
// rendered blank ("Cannot read properties of null (reading 'useEffect')").
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const nm = path.join(root, 'node_modules');

test('no nested node_modules/node_modules shadow tree', () => {
  assert.ok(!fs.existsSync(path.join(nm, 'node_modules')),
    'node_modules/node_modules exists: move it to /root/_to_delete/ and rebuild');
});

test('react resolves to one file from every consumer', () => {
  const want = require.resolve('react', { paths: [root] });
  for (const from of ['react-dom', 'react-router', 'react-router-dom']) {
    const dir = path.join(nm, from);
    if (!fs.existsSync(dir)) continue;
    assert.strictEqual(require.resolve('react', { paths: [dir] }), want, `${from} sees a second React`);
  }
});
