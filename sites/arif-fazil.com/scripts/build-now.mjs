#!/usr/bin/env node
/**
 * build-now.mjs — writes public/data/now.json
 *
 * The "now" strip on the homepage reads this file. It is a BUILD-TIME snapshot of
 * federation state, stamped with observed_at, so the page never claims live data it
 * does not have. Best-effort: any probe failure is recorded as "unavailable", never
 * guessed. Never throws — a missing snapshot must not block a build.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
const OUT = join(ROOT, 'public/data/now.json')

function readJson(p, fallback = null) {
  try {
    return JSON.parse(readFileSync(p, 'utf8'))
  } catch {
    return fallback
  }
}

async function probe(url, ms = 4000) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(ms) })
    if (!res.ok) return { status: `http_${res.status}` }
    return { status: 'ok', data: await res.json() }
  } catch (e) {
    return { status: 'unavailable', reason: String(e).slice(0, 80) }
  }
}

const ledger = readJson(join(ROOT, 'public/ledger/ledger.json'), {})
const kernel = await probe('http://127.0.0.1:8088/health')
const flow = await probe('http://127.0.0.1:7073/health')

// The seal authority is the public verifier, not a snapshot file with a similar name.
// Four different counters were being called "sealed receipts" (top-level receipt entries,
// files inside, SEALED_EVENTS.jsonl lines, canonical ledger entries). A reader can check
// /999/verify in 30 seconds, so that is the only number we publish.
const verify = await probe('https://arif-fazil.com/999/verify', 6000)

const flowActors = (() => {
  const n = flow?.data?.fq?.metric_frame?.actors_tracked
  return typeof n === 'number' ? n : null
})()

const floorsMeasured = (() => {
  const r = kernel?.data?.degraded_reasons?.find?.((x) => x.field === 'layer_health.constitutional.status')
  const m = r?.explanation?.match(/Measured floors: \[([^\]]*)\]/)
  return m ? m[1].split(',').map((s) => s.trim().replace(/'/g, '')).filter(Boolean) : null
})()

const now = {
  generated_at: new Date().toISOString(),
  source: 'build-now.mjs (build-time snapshot; not a live feed)',
  kernel: {
    status: kernel.data?.status ?? kernel.status,
    floors_total: 13,
    floors_measured: floorsMeasured ? floorsMeasured.length : null,
    floors_unmeasured: floorsMeasured ? 13 - floorsMeasured.length : null,
    unmeasured_names: floorsMeasured ? ['F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12','F13'].filter(f => !floorsMeasured.includes(f)) : null,
  },
  flow: {
    status: flow.data?.status ?? flow.status,
    constellation: flow.data?.vector?.diagnosis?.constellation ?? null,
    fq: flow.data?.fq?.quotient ?? null,
    holds_total: flow.data?.invariants?.hold_count ?? null,
    receipts_window: flow.data?.receipts ?? null,
  },
  vault: {
    receipt_files: ledger?.receipts?.count ?? null,
    receipt_newest: ledger?.receipts?.newest ?? null,
    seal_chain_lines: ledger?.seal_chain?.lines ?? null,
    seal_head_id: ledger?.seal_chain?.head_id ?? null,
    seal_last_append: ledger?.seal_chain?.last_append ?? null,
    claim_gate_verdicts: ledger?.gate?.lines ?? null,
    named_defects: Array.isArray(ledger?.defects) ? ledger.defects.length : null,
  },
  receipts: {
    // seal state comes from the public verifier (checkable by the reader)
    ledger_entries: verify.data?.canonical_entries ?? null,
    seal_verified: verify.data?.verified ?? null,
    last_seal: verify.data?.last_seal ?? null,
    chain_staleness_hours:
      typeof verify.data?.chain_staleness_hours === 'number'
        ? verify.data.chain_staleness_hours
        : null,
    violation_reasons: Array.isArray(verify.data?.violation_reasons)
      ? verify.data.violation_reasons
      : null,
    verifier_probe: verify.status,
    // named-instrument counters kept for the operations page, each labelled by file
    witness_snapshot: {
      path: 'public/ledger/ledger.json',
      generated_at: ledger?.generated_at ?? null,
      claim_gate_verdicts: ledger?.gate?.lines ?? null,
      named_defects: Array.isArray(ledger?.defects) ? ledger.defects.length : null,
      receipt_entries: ledger?.receipts?.count ?? null,
    },
    flow_actors: flowActors,
    organs: 7,
  },
}

writeFileSync(OUT, JSON.stringify(now, null, 2) + '\n', 'utf8')
console.log(`wrote public/data/now.json (kernel=${now.kernel.status}, flow=${now.flow.constellation ?? now.flow.status})`)