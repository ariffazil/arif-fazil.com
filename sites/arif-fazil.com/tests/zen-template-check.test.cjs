#!/usr/bin/env node
/**
 * Regression tests for scripts/zen-template/check.mjs (FI-008 §333).
 *
 * Defect classes proven before fix:
 *   1. Missing root directory returned exit 0.
 *   2. Empty directory / zero marked pages returned exit 0.
 *   3. Unmarked HTML tree returned exit 0.
 *   4. Invalid marked metadata returned exit 1 (must stay exit 1).
 *   5. Missing registry-declared required page must fail closed.
 *   6. Valid scoped tree with --json emits complete coverage schema.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const test = require('node:test');
const assert = require('node:assert/strict');

const SITE_ROOT = path.resolve(__dirname, '..');
const CHECK_SCRIPT = path.join(SITE_ROOT, 'scripts', 'zen-template', 'check.mjs');
const TOKENS_CSS = fs.readFileSync(path.join(SITE_ROOT, 'scripts', 'zen-template', 'tokens.css'), 'utf8');
const TOKENS_SHA = crypto.createHash('sha256').update(TOKENS_CSS).digest('hex');

function makeTmpDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function makeRegistry(dir, records) {
  const regPath = path.join(dir, 'route-registry.view.json');
  fs.writeFileSync(
    regPath,
    JSON.stringify({
      schema: 'canon/route-registry/v1',
      records,
    }, null, 2),
  );
  return regPath;
}

function validZenHtml(title = 'Home', tokensSha = TOKENS_SHA, version = '1.0.0') {
  return `<!DOCTYPE html>
<html lang="en" data-template="orthogonal-zen" data-template-version="${version}" data-tokens="${tokensSha}">
<head>
<meta charset="utf-8">
<meta name="zen-tokens" content="sha256:${tokensSha}">
<title>${title}</title>
</head>
<body>
<header class="site"><nav class="primary" aria-label="Primary"><a href="/earth/">Earth</a></nav></header>
<main><h1>${title}</h1></main>
</body>
</html>`;
}

function runCheck(args) {
  return spawnSync(process.execPath, [CHECK_SCRIPT, ...args], {
    encoding: 'utf8',
    cwd: SITE_ROOT,
  });
}

test('1. missing root directory fails closed (non-zero exit)', () => {
  const missing = path.join(os.tmpdir(), `zen-missing-${Date.now()}`);
  const res = runCheck([missing]);
  assert.notEqual(res.status, 0, `expected non-zero exit for missing root, got ${res.status}\nstdout: ${res.stdout}\nstderr: ${res.stderr}`);
});

test('2. empty directory / zero marked pages fails closed', () => {
  const dir = makeTmpDir('zen-empty-');
  try {
    const res = runCheck([dir]);
    assert.notEqual(res.status, 0, `expected non-zero exit for empty tree, got ${res.status}\nstdout: ${res.stdout}\nstderr: ${res.stderr}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('3. unmarked HTML tree fails closed', () => {
  const dir = makeTmpDir('zen-unmarked-');
  const regDir = makeTmpDir('zen-reg-');
  try {
    const reg = makeRegistry(regDir, [
      { canonical_path: '/', nav_slot: 'primary', nav_order: 0, rendering_mode: 'static', family: '/' },
    ]);
    fs.writeFileSync(path.join(dir, 'index.html'), '<!DOCTYPE html><html><head><title>Plain</title></head><body><h1>Plain</h1></body></html>');
    const res = runCheck(['--registry', reg, dir]);
    assert.notEqual(res.status, 0, `expected non-zero exit for unmarked HTML tree, got ${res.status}\nstdout: ${res.stdout}\nstderr: ${res.stderr}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(regDir, { recursive: true, force: true });
  }
});

test('4. invalid marked metadata fails closed (exit 1)', () => {
  const dir = makeTmpDir('zen-invalid-');
  const regDir = makeTmpDir('zen-reg-');
  try {
    const reg = makeRegistry(regDir, [
      { canonical_path: '/', nav_slot: 'primary', nav_order: 0, rendering_mode: 'static', family: '/' },
    ]);
    fs.writeFileSync(path.join(dir, 'index.html'), validZenHtml('Bad', '0'.repeat(64), '9.9.9'));
    const res = runCheck(['--registry', reg, dir]);
    assert.equal(res.status, 1, `expected exit 1 for invalid marked metadata, got ${res.status}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(regDir, { recursive: true, force: true });
  }
});

test('5. missing registry-declared ZEN_REQUIRED page fails closed and reports missing', () => {
  const dir = makeTmpDir('zen-missing-req-');
  const regDir = makeTmpDir('zen-reg-');
  try {
    const reg = makeRegistry(regDir, [
      { canonical_path: '/', nav_slot: 'primary', nav_order: 0, rendering_mode: 'static', family: '/' },
      { canonical_path: '/earth/', nav_slot: 'primary', nav_order: 1, rendering_mode: 'static', family: '/earth' },
    ]);
    fs.writeFileSync(path.join(dir, 'index.html'), validZenHtml('Home'));
    const res = runCheck(['--registry', reg, '--json', dir]);
    assert.notEqual(res.status, 0, `expected non-zero exit when /earth/ is missing`);
    const payload = JSON.parse(res.stdout);
    assert.ok(Array.isArray(payload.missing) && payload.missing.some((m) => m.includes('/earth/')), `expected /earth/ in missing, got ${JSON.stringify(payload.missing)}`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(regDir, { recursive: true, force: true });
  }
});

test('6. valid scoped tree with --json passes and emits complete coverage schema', () => {
  const dir = makeTmpDir('zen-valid-');
  const regDir = makeTmpDir('zen-reg-');
  try {
    const reg = makeRegistry(regDir, [
      { canonical_path: '/', nav_slot: 'primary', nav_order: 0, rendering_mode: 'static', family: '/' },
      { canonical_path: '/earth/', nav_slot: 'primary', nav_order: 1, rendering_mode: 'static', family: '/earth' },
      { canonical_path: '/robots.txt', nav_slot: 'none', rendering_mode: 'static', family: '/robots.txt' },
    ]);
    fs.writeFileSync(path.join(dir, 'index.html'), validZenHtml('Home'));
    fs.mkdirSync(path.join(dir, 'earth'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'earth', 'index.html'), validZenHtml('Earth'));
    const res = runCheck(['--registry', reg, '--strict-required', '--json', dir]);
    assert.equal(res.status, 0, `expected exit 0, got ${res.status}\nstdout: ${res.stdout}\nstderr: ${res.stderr}`);
    const payload = JSON.parse(res.stdout);
    for (const key of ['expected', 'discovered', 'inspected', 'passed', 'required_passed', 'additional_passed', 'failed', 'exempt', 'missing', 'unclassified', 'coverage', 'artifact_hash', 'source_commit']) {
      assert.ok(key in payload, `missing key ${key} in coverage JSON`);
    }
    assert.equal(payload.expected, 2);
    assert.equal(payload.required_passed, 2);
    assert.equal(payload.additional_passed, 0);
    assert.equal(payload.inspected, 2);
    assert.equal(payload.passed, 2);
    assert.ok(payload.coverage <= 1, `coverage must not exceed 1, got ${payload.coverage}`);
    assert.equal(payload.failed, 0);
    assert.equal(payload.missing.length, 0);
    assert.ok(payload.artifact_hash && payload.artifact_hash.length === 64);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(regDir, { recursive: true, force: true });
  }
});

test('7. empty dummy marker without h1/nav fails under --strict-required', () => {
  const dir = makeTmpDir('zen-dummy-');
  const regDir = makeTmpDir('zen-reg-');
  try {
    const reg = makeRegistry(regDir, [
      { canonical_path: '/', nav_slot: 'primary', nav_order: 0, rendering_mode: 'static', family: '/' },
    ]);
    const dummy = `<!DOCTYPE html><html data-template="orthogonal-zen" data-template-version="1.0.0" data-tokens="${TOKENS_SHA}"><head><meta name="zen-tokens" content="sha256:${TOKENS_SHA}"></head><body></body></html>`;
    fs.writeFileSync(path.join(dir, 'index.html'), dummy);
    const res = runCheck(['--registry', reg, '--strict-required', dir]);
    assert.notEqual(res.status, 0, 'dummy HTML marker with empty body must fail strict-required');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(regDir, { recursive: true, force: true });
  }
});
