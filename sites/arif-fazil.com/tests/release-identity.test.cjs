#!/usr/bin/env node
/**
 * Release identity contract — the honesty of /arifos/verify/release/.
 *
 * The release verification page renders one release identity from
 * /api/public-state. Two defects were paying attention tax:
 *   - an ABSENT deployment_alignment rendered as the em-dash '—' with class
 *     'ok' (GREEN) — an absent measurement read as a passing state;
 *   - the fetch failure path interpolated the raw exception into the headline.
 *
 * Contract: absence is the site's own vocabulary — the literal label UNKNOWN,
 * rendered in --muted (.unknown). Never '—', never '?', never a raw exception.
 *
 * 6 cases, source-as-text + a tiny hand-rolled document/fetch harness
 * (node:vm, no jsdom, no npm dependency):
 *   1. absent `release` block -> every release field is the literal UNKNOWN
 *   2. absent deployment_alignment -> UNKNOWN + .unknown, NOT .ok (no false green)
 *   3. deployment_alignment = 'DRIFTED' -> class bad
 *   4. deployment_alignment = 'IN_SYNC' -> class ok
 *   5. fetch failure -> bounded label, raw exception never interpolated
 *   6. no em-dash absence fallback in the page; .unknown CSS class declared
 *
 * Run: node --test tests/release-identity.test.cjs
 */
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const test = require('node:test')
const assert = require('node:assert/strict')

const ROOT = path.join(__dirname, '..')
const PAGE = path.join(ROOT, 'public/arifos/verify/release/index.html')
const html = fs.readFileSync(PAGE, 'utf8')

const ELEMENT_IDS = [
  'title', 'path-label',
  'v-release', 'v-headline', 'v-tools', 'v-align', 'v-source', 'v-deployed',
  'v-transport', 'v-gov', 'v-fed', 'v-receipt', 'v-snap', 'v-hash',
  'btn-connect', 'findings',
]

const RELEASE_FIELDS = [
  'v-release', 'v-headline', 'v-tools', 'v-align', 'v-source', 'v-deployed',
  'v-transport', 'v-gov', 'v-fed', 'v-receipt', 'v-snap', 'v-hash',
]

/** Pull the one inline behaviour script out of the page (skip src= and ld+json). */
function extractInlineScript(src) {
  const re = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g
  let m
  while ((m = re.exec(src)) !== null) {
    if (/application\/ld\+json/.test(m[1])) continue
    if (m[2].includes('getElementById')) return m[2]
  }
  throw new Error('inline release script not found')
}

/** Minimal element store — only the properties the page's script writes. */
function makeElements() {
  const els = new Map()
  for (const id of ELEMENT_IDS) {
    els.set(id, { id, textContent: '', innerHTML: '', className: '', href: '' })
  }
  return els
}

/** Drive the page's inline script against a fake document/location/fetch. */
async function renderPage(publicState, opts = {}) {
  const els = makeElements()
  const document = { getElementById: (id) => els.get(id) || null }
  const location = { pathname: opts.pathname || '/arifos/verify/release/' }
  const consoleStub = { warn() {}, log() {}, error() {} }
  const fetch = async () => {
    if (opts.reject) throw new Error(opts.reject)
    const status = opts.status || 200
    return { ok: status >= 200 && status < 300, status, json: async () => publicState }
  }
  const ctx = { document, location, fetch, console: consoleStub }
  vm.createContext(ctx)
  vm.runInContext(extractInlineScript(html), ctx)
  // Let the fetch -> json -> render / catch promise chain settle.
  for (let i = 0; i < 5; i++) await new Promise((resolve) => setImmediate(resolve))
  return els
}

test('absent release block renders the literal label UNKNOWN on every release field', async () => {
  const els = await renderPage({ schema: 'arifos.public-state.v1' })
  assert.equal(
    els.get('title').textContent,
    'Release UNKNOWN',
    'an absent release_id/name must read "Release UNKNOWN", never the status word "Release current"'
  )
  for (const id of RELEASE_FIELDS) {
    const el = els.get(id)
    assert.equal(
      el.textContent,
      'UNKNOWN',
      `${id} must render the literal UNKNOWN when absent, got ${JSON.stringify(el.textContent)}`
    )
    assert.ok(!el.textContent.includes('—'), `${id} must not fall back to an em-dash`)
    assert.ok(!/^\?$/.test(el.textContent), `${id} must not fall back to a question mark`)
    assert.notEqual(el.textContent, '…', `${id} must not stay on the static ellipsis placeholder`)
  }
})

test('absent deployment_alignment is UNKNOWN with .unknown — never the ok class', async () => {
  const els = await renderPage({ schema: 'arifos.public-state.v1', release: {} })
  const align = els.get('v-align')
  assert.equal(align.textContent, 'UNKNOWN')
  assert.equal(align.className, 'unknown')
  assert.notEqual(align.className, 'ok', 'an absent measurement must not display as a passing state')
})

test('present deployment_alignment DRIFTED still renders bad', async () => {
  const els = await renderPage({
    schema: 'arifos.public-state.v1',
    release: { deployment_alignment: 'DRIFTED' },
  })
  const align = els.get('v-align')
  assert.equal(align.textContent, 'DRIFTED')
  assert.equal(align.className, 'bad')
})

test('present deployment_alignment IN_SYNC still renders ok', async () => {
  const els = await renderPage({
    schema: 'arifos.public-state.v1',
    release: { deployment_alignment: 'IN_SYNC' },
  })
  const align = els.get('v-align')
  assert.equal(align.textContent, 'IN_SYNC')
  assert.equal(align.className, 'ok')
})

test('fetch failure shows bounded UNKNOWN everywhere and never interpolates the raw exception', async () => {
  const SENTINEL = 'SENTINEL-RAW-EXCEPTION-7f3a'
  for (const opts of [{ reject: SENTINEL }, { status: 503 }]) {
    const els = await renderPage(null, opts)
    const headline = els.get('v-headline').textContent
    assert.ok(!headline.includes('Failed to load'), 'raw failure copy is not the site idiom')
    assert.equal(headline, 'UNKNOWN — public state unavailable')
    assert.ok(headline.startsWith('UNKNOWN'), 'bounded headline must lead with the UNKNOWN label')
    for (const id of RELEASE_FIELDS) {
      if (id === 'v-headline') continue
      const el = els.get(id)
      assert.equal(
        el.textContent,
        'UNKNOWN',
        `${id} must be UNKNOWN when the public state fails to load, got ${JSON.stringify(el.textContent)}`
      )
      assert.notEqual(el.textContent, '…', `${id} must not stay on the static ellipsis placeholder`)
    }
    assert.equal(els.get('v-align').className, 'unknown', 'a failed load is not a passing alignment state')
    const findings = els.get('findings')
    assert.equal(findings.textContent, 'UNKNOWN')
    assert.notEqual(findings.textContent, '…')
    for (const el of els.values()) {
      for (const leak of [SENTINEL, 'public-state HTTP']) {
        assert.ok(!String(el.textContent).includes(leak), `raw failure detail leaked into textContent of ${el.id}`)
        assert.ok(!String(el.innerHTML).includes(leak), `raw failure detail leaked into innerHTML of ${el.id}`)
      }
    }
  }
})

test('page has no em-dash absence fallback and declares the .unknown CSS class', () => {
  assert.ok(!html.includes("'—'"), "page still uses a quoted em-dash ('—') as an absence value")
  assert.match(
    html,
    /\.unknown\s*\{[^}]*var\(--muted\)/,
    '.unknown CSS class must be declared using the --muted token'
  )
})
