import { Link } from 'react-router-dom'
import { PageMeta } from '@/components/PageMeta'
import { useNowStrip, ageLabel } from '@/hooks/useNowStrip'

/**
 * Orchestration — the operating answer to "what does an agent orchestrator actually do?"
 *
 * Written in the vocabulary of the role (agent deployment, authority boundaries,
 * escalation paths, failure-mode documentation, monitoring) because that is the
 * question this page answers. It is an operations record, not a philosophy page.
 * Every number carries the snapshot it came from; nothing here is a claim without a probe.
 */

const CHAIN = [
  {
    n: '01',
    step: 'Request enters',
    system: 'AAA gateway (:3001)',
    does: 'Receives one question or task. Records who asked, under what session and capability.',
    verify: '/.well-known/arifos-federation.json',
    verifyLabel: 'federation manifest',
  },
  {
    n: '02',
    step: 'An agent takes it',
    system: 'The owning organ',
    does: 'GEOX for earth evidence, WEALTH for capital, WELL for vitality, arifFlow for metabolism, A-FORGE for execution. One owner per question — no duplicated governance.',
    verify: '/arifos/',
    verifyLabel: 'organ map',
  },
  {
    n: '03',
    step: 'A judge blocks it',
    system: 'arifOS kernel (:8088)',
    does: 'Thirteen constitutional floors. Fail-closed: an unmeasured floor is HOLD, not PASS. Capability is never authority.',
    verify: '/laws/',
    verifyLabel: 'F1–F13',
  },
  {
    n: '04',
    step: 'What is allowed gets sealed',
    system: 'A-FORGE → VAULT999',
    does: 'Mutation requires a seal verdict and the hash of the exact action judged. Different action, different hash, no execution.',
    verify: '/999/',
    verifyLabel: 'proof chamber',
  },
  {
    n: '05',
    step: 'The receipt proves it',
    system: 'VAULT999 + /999',
    does: 'Hash-chained receipt with actor, session, verdict, timestamps. Anyone can read the chain; the author cannot edit it.',
    verify: '/999/',
    verifyLabel: 'seal chain',
  },
] as const

const BOUNDARIES = [
  ['Human veto', 'F13. Any agent act can be stopped; no agent can widen its own authority.'],
  ['Capability ≠ authority', 'A tool existing is not permission to use it. Scope, target and boundary must all match.'],
  ['Unmeasured = HOLD', 'A floor without an instrument fails closed. Silence is never read as compliance.'],
  ['Irreversible acts escalate', 'Deployments, deletions and key rotation stop at the judge and then at the human.'],
  ['One writer per path', 'Two agents editing one file is a conflict, not parallelism. Reconciled before either writes.'],
] as const

const FAILURE_MODES = [
  ['Echo loop', 'The same tool failing three times is a HOLD signal, not a retry signal. Documented, gated.'],
  ['Dead gate behind green logs', 'A pre-check that allows what it should refuse still logs success. Gates are tested red before trusted.'],
  ['Cache read as measurement', 'A stale head pointer is labelled ADVISORY on the same line, never reported as live state.'],
  ['Session closed ≠ reality closed', 'A receipt with open residues reports PARTIAL, not "done".'],
  ['Attestation drift', 'A pinned constraint that no longer matches the live surface fails closed until re-pinned.'],
] as const

export function Orchestration() {
  const { snap } = useNowStrip()
  const k = snap?.kernel
  const f = snap?.flow
  const r = snap?.receipts

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#EDEAE2]">
      <PageMeta
        title="Orchestration — how a request becomes an audited action · Arif Fazil"
        description="Agent deployment, authority boundaries, escalation paths, failure-mode documentation and monitoring inside arifOS: seven organs, thirteen floors, one sealed receipt per action."
        path="/orchestration"
      />

      <div className="mx-auto max-w-[1100px] px-6 py-16 md:py-24">
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4A853] mb-4">
          Orchestration · operations
        </div>
        <h1 className="font-sans font-bold uppercase tracking-[0.02em] leading-[0.98] text-[#EDEAE2]" style={{ fontSize: 'clamp(2.2rem, 5.6vw, 4.4rem)' }}>
          One request.<br />One judge.<br />One receipt.
        </h1>
        <p className="mt-6 max-w-3xl font-display text-xl md:text-2xl text-[#EDEAE2]/85 leading-[1.45]">
          Agent orchestrators decide which parts of a process go to agents, which stay with people,
          and how the handoff is proven. This page is that decision, running — not a description of it.
        </p>

        {/* five-line chain */}
        <ol className="mt-14 space-y-3">
          {CHAIN.map((c) => (
            <li key={c.n} className="rounded border border-[#EDEAE2]/10 bg-[#0D0F13] p-5 md:p-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start">
                <div className="md:col-span-1 font-mono text-sm text-[#D4A853]">{c.n}</div>
                <div className="md:col-span-3">
                  <div className="font-sans font-bold text-lg text-[#EDEAE2]">{c.step}</div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9AA0A8] mt-1">
                    {c.system}
                  </div>
                </div>
                <div className="md:col-span-6 font-sans text-sm md:text-base text-[#9AA0A8] leading-relaxed">
                  {c.does}
                </div>
                <div className="md:col-span-2 text-right">
                  <a href={c.verify} className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D4A853] hover:underline">
                    {c.verifyLabel} →
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ol>

        {/* live numbers */}
        <section className="mt-16 rounded border border-[#D4A853]/30 bg-[#101216] p-6 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl md:text-3xl text-[#EDEAE2]">State at last build</h2>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9AA0A8]">
              {snap ? `observed ${ageLabel(snap.generated_at)} before page load` : 'snapshot unavailable'}
            </span>
          </div>
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              ['Ledger entries verified', r?.ledger_entries ?? '—'],
              ['Seal chain', r?.seal_verified == null ? '—' : r.seal_verified ? 'verified' : 'not verified'],
              ['Last seal', r?.last_seal?.slice(0, 10) ?? '—'],
              ['Chain staleness (published)', r?.chain_staleness_hours != null ? `${r.chain_staleness_hours.toFixed(1)} h` : '—'],
              ['Floors instrumented', k?.floors_measured != null ? `${k.floors_measured}/${k.floors_total}` : '—'],
              ['Floors unmeasured', k?.floors_unmeasured ?? '—'],
              ['Holds recorded', f?.holds_total ?? '—'],
              ['Verify / execute', f?.fq != null ? f.fq.toFixed(2) : '—'],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded border border-[#EDEAE2]/10 bg-[#0A0B0D] p-4">
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9AA0A8]">{label}</div>
                <div className="mt-1 font-mono text-xl md:text-2xl text-[#EDEAE2] tabular-nums">{String(value)}</div>
              </div>
            ))}
          </div>
          <p className="mt-5 font-mono text-[11px] leading-relaxed text-[#9AA0A8]/80">
            Two instruments, named: seal state from the public verifier (
            <a href="/999/verify" className="text-[#D4A853] hover:underline">/999/verify</a>
            ) at build time; flow and floor state from the kernel and arifFlow health endpoints. An
            unmeasured floor is reported as unmeasured, not rounded up.
            {k?.floors_unmeasured ? ` Open instrument: ${k.unmeasured_names?.join(', ') || 'unknown'}.` : ''}
            {r?.violation_reasons?.length
              ? ` The verifier's own complaint is quoted, not hidden: ${r.violation_reasons.join('; ')}.`
              : ''}
          </p>
        </section>

        {/* boundaries */}
        <section className="mt-16">
          <h2 className="font-display text-2xl md:text-3xl text-[#EDEAE2]">Authority boundaries</h2>
          <p className="mt-2 font-sans text-sm text-[#9AA0A8] max-w-2xl">
            The rule the system is built to enforce before any agent touches anything.
          </p>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
            {BOUNDARIES.map(([name, line]) => (
              <div key={name} className="rounded border border-[#EDEAE2]/10 bg-[#0D0F13] p-4">
                <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4A853]">{name}</div>
                <p className="mt-1.5 font-sans text-sm text-[#EDEAE2]/85 leading-relaxed">{line}</p>
              </div>
            ))}
          </div>
        </section>

        {/* failure modes */}
        <section className="mt-16">
          <h2 className="font-display text-2xl md:text-3xl text-[#EDEAE2]">Failure modes — documented, not hidden</h2>
          <p className="mt-2 font-sans text-sm text-[#9AA0A8] max-w-2xl">
            Each one has been observed in this system, written down, and gated. The list is the record.
          </p>
          <div className="mt-6 divide-y divide-[#EDEAE2]/10 border-y border-[#EDEAE2]/10">
            {FAILURE_MODES.map(([name, line]) => (
              <div key={name} className="py-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6">
                <div className="md:col-span-3 font-sans font-semibold text-sm text-[#EDEAE2]">{name}</div>
                <div className="md:col-span-9 font-sans text-sm text-[#9AA0A8] leading-relaxed">{line}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded border border-[#EDEAE2]/10 bg-[#0D0F13] p-6 md:p-8">
          <h2 className="font-display text-2xl text-[#EDEAE2]">Verify any of this</h2>
          <p className="mt-2 font-sans text-sm text-[#9AA0A8] max-w-2xl">
            Do not trust this page. The mechanism is readable from outside: the constitution, the
            proof chamber, the agent contract, and the machine manifest.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {[
              ['/laws/', 'F1–F13 floors'],
              ['/999/', 'Proof chamber'],
              ['/human', 'Agent contract'],
              ['/arifos/', 'Observatory'],
              ['/facts', 'Atomic facts'],
            ].map(([to, label]) => (
              <Link key={to} to={to} className="font-mono text-xs uppercase tracking-[0.14em] text-[#0A0B0D] bg-[#D4A853] px-4 py-2 rounded hover:bg-[#E2BC6B] transition-colors">
                {label} →
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Orchestration