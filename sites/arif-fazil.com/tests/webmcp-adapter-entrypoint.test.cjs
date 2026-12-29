// 333-AGI 2026-12-12 — regression test for the WebMCP adapter entry point.
// Failure class: an agent surface declares tools in a manifest while the runtime
// it targets exposes no such API (witnessed 2026-08-04 → 2026-12-12: the adapter
// probed navigator.modelContext; Chrome's trial exposes document.modelContext).
// Set WEBMCP_ADAPTER_PATH to point at another copy (e.g. the pre-fix blob) to see it go red.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ADAPTER =
  process.env.WEBMCP_ADAPTER_PATH ||
  path.resolve(__dirname, '../public/_shared/webmcp/arifos-webmcp-adapter.js');

function load({ documentContext = false, navigatorContext = false } = {}) {
  const calls = [];
  const modelContext = (via) => ({
    registerTool(tool) {
      calls.push({ via, tool });
      return Promise.resolve();
    },
  });
  const document = {
    documentElement: { getAttribute: () => 'MIND' },
    ...(documentContext ? { modelContext: modelContext('document') } : {}),
  };
  const navigator = navigatorContext ? { modelContext: modelContext('navigator') } : {};
  const window = {};
  const quiet = { log() {}, debug() {}, warn() {}, error() {} };
  const context = {
    window, document, navigator, console: quiet, setTimeout, clearTimeout,
    fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }),
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(ADAPTER, 'utf8'), context, { filename: 'adapter.js' });
  const api = window.arifosWebMCP;
  api.registerReadonly('site.get_agent_contract', 'test', { type: 'object', properties: {} }, async () => 'ok');
  return { calls, api };
}

test('registers on document.modelContext — the surface Chrome exposes', () => {
  const { calls } = load({ documentContext: true });
  assert.equal(calls.length, 1, 'one registration expected');
  assert.equal(calls[0].via, 'document');
  assert.equal(calls[0].tool.annotations.readOnlyHint, true, 'hint belongs under annotations');
});

test('still registers on navigator.modelContext for the polyfill', () => {
  const { calls } = load({ navigatorContext: true });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].via, 'navigator');
});

test('is a no-op, not an error, where no API exists (no origin-trial token)', () => {
  const { calls, api } = load({});
  assert.equal(calls.length, 0);
  assert.equal(api.isSupported(), false);
  assert.equal(typeof api.registerReadonly, 'function');
});
