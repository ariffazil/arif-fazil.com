import { useEffect, useState } from 'react'

export interface NowSnapshot {
  generated_at: string
  source: string
  kernel: {
    status: string
    floors_total: number
    floors_measured: number | null
    floors_unmeasured: number | null
    unmeasured_names: string[] | null
  }
  flow: {
    status: string
    constellation: string | null
    fq: number | null
    holds_total: number | null
    receipts_window: number | null
  }
  vault: {
    receipt_files: number | null
    receipt_newest: string | null
    seal_chain_lines: number | null
    seal_head_id: number | null
    seal_last_append: string | null
    claim_gate_verdicts: number | null
    named_defects: number | null
  }
  receipts: {
    ledger_entries: number | null
    seal_verified: boolean | null
    last_seal: string | null
    chain_staleness_hours: number | null
    violation_reasons: string[] | null
    verifier_probe: string
    witness_snapshot: {
      path: string
      generated_at: string | null
      claim_gate_verdicts: number | null
      named_defects: number | null
      receipt_entries: number | null
    }
    flow_actors: number | null
    organs: number
  }
}

/** Reads the build-time federation snapshot. Never invents a value: null renders as "unavailable". */
export function useNowStrip() {
  const [snap, setSnap] = useState<NowSnapshot | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    fetch('/data/now.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => alive && setSnap(d))
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
    }
  }, [])

  return { snap, failed }
}

export function ageLabel(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime()
  const h = Math.floor(ms / 3_600_000)
  if (!Number.isFinite(h) || h < 0) return 'unknown'
  if (h < 1) return `${Math.max(1, Math.floor(ms / 60_000))} min`
  if (h < 48) return `${h} h`
  return `${Math.floor(h / 24)} d`
}