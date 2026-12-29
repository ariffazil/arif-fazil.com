const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const SCRIPT = path.resolve(__dirname, '../../../scripts/sync-observatory-baseline.mjs');
const BEGIN = '<!-- OBSERVATORY-NOJS-BASELINE:BEGIN -->';
const END = '<!-- OBSERVATORY-NOJS-BASELINE:END -->';

function fixture(observedAt, publicState = null) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'observatory-baseline-'));
  const snapshot = {
    observed_at: observedAt,
    governance: { floors: {} },
    organs: {},
    capabilities: {},
    federation_edges: { edges: [] },
    signature: {},
  };
  const snapshotPath = path.join(dir, 'snapshot.json');
  const publicStatePath = path.join(dir, 'public-state.json');
  const pagePath = path.join(dir, 'index.html');
  fs.writeFileSync(snapshotPath, JSON.stringify(snapshot));
  fs.writeFileSync(publicStatePath, JSON.stringify(publicState || { federation_edges: { edges: [] } }));
  fs.writeFileSync(pagePath, `<html><body>${BEGIN}<div data-observed-at="${observedAt}" data-floor-count="0" data-organ-count="0">STALE VISIBLE CONTENT</div>${END}</body></html>`);
  return {
    dir,
    pagePath,
    env: {
      ...process.env,
      OBS_PAGE: pagePath,
      OBS_SNAPSHOT_FILE: snapshotPath,
      OBS_PUBLIC_STATE_FILE: publicStatePath,
    },
  };
}

function run(args, env) {
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    env,
    encoding: 'utf8',
    timeout: 20000,
  });
}

test('check rejects fresh metadata wrapped around stale visible baseline content', () => {
  const observedAt = new Date().toISOString();
  const f = fixture(observedAt);
  const result = run(['--check'], f.env);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /complete no-JS baseline differs/);
  fs.rmSync(f.dir, { recursive: true, force: true });
});

test('write refuses a stale snapshot instead of refreshing stale content with stale evidence', () => {
  const observedAt = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const f = fixture(observedAt);
  const before = fs.readFileSync(f.pagePath, 'utf8');
  const result = run(['--write'], f.env);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /stale or future-dated/);
  assert.equal(fs.readFileSync(f.pagePath, 'utf8'), before);
  fs.rmSync(f.dir, { recursive: true, force: true });
});

test('write then check accepts a complete freshly rendered baseline', () => {
  const observedAt = new Date().toISOString();
  const f = fixture(observedAt);
  const written = run(['--write'], f.env);
  assert.equal(written.status, 0, written.stdout + written.stderr);
  const checked = run(['--check'], f.env);
  assert.equal(checked.status, 0, checked.stdout + checked.stderr);
  assert.match(checked.stdout, /complete block agrees/);
  fs.rmSync(f.dir, { recursive: true, force: true });
});

test('fresh snapshot wins over stale public-state edges', () => {
  const observedAt = new Date().toISOString();
  const stalePublicState = {
    observed_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    federation_edges: { edges: [{ source: 'STALE_EDGE', target: 'MUST_NOT_EMBED' }] },
  };
  const f = fixture(observedAt, stalePublicState);
  const written = run(['--write'], f.env);
  assert.equal(written.status, 0, written.stdout + written.stderr);
  const checked = run(['--check'], f.env);
  assert.equal(checked.status, 0, checked.stdout + checked.stderr);
  assert.doesNotMatch(fs.readFileSync(f.pagePath, 'utf8'), /STALE_EDGE/);
  fs.rmSync(f.dir, { recursive: true, force: true });
});
