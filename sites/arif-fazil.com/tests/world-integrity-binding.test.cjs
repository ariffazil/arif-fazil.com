const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const SCRIPT = path.resolve(__dirname, '../../../scripts/bind-world-state-integrity.cjs');

function fixture(oldHash, newPayload) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'world-integrity-'));
  const statePath = path.join(dir, 'world-state.json');
  const indexPath = path.join(dir, 'index.html');
  fs.writeFileSync(statePath, JSON.stringify(newPayload));
  fs.writeFileSync(indexPath, `sha256: <code>${oldHash}</code>`);
  return {
    dir,
    indexPath,
    statePath,
    env: { ...process.env, WORLD_STATE: statePath, WORLD_INDEX: indexPath },
  };
}

test('binds the current world-state hash into the world integrity footer', () => {
  const f = fixture('0'.repeat(64), { provenance_witness: 'sha256', brent_crude_usd: 12.5, seal_status: 'OK' });
  const result = spawnSync(process.execPath, [SCRIPT], { env: f.env, encoding: 'utf8', timeout: 20000 });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const stateHash = require('node:crypto').createHash('sha256').update(fs.readFileSync(f.statePath)).digest('hex');
  assert.match(fs.readFileSync(f.indexPath, 'utf8'), new RegExp(stateHash));
  fs.rmSync(f.dir, { recursive: true, force: true });
});

test('fails closed when the integrity footer is missing', () => {
  const f = fixture('0'.repeat(64), { seal_status: 'OK' });
  fs.writeFileSync(f.indexPath, '<p>no binding</p>');
  const result = spawnSync(process.execPath, [SCRIPT], { env: f.env, encoding: 'utf8', timeout: 20000 });
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /integrity footer/);
  fs.rmSync(f.dir, { recursive: true, force: true });
});
