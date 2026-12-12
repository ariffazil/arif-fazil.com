import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageMeta } from '@/components/PageMeta'
import publicIdentity from '@/data/public-identity.json'
import {
  VERIFIED_CAPABILITY_LANES,
  check_engagement_fit,
  simulate_governance_decision,
  sanitizeUntrustedText,
  type EngagementFitResult,
  type GovernanceSimReceipt,
} from '@/lib/publicCapabilityMembrane'

export function Engage() {
  const [problemSummary, setProblemSummary] = useState('')
  const [domainHint, setDomainHint] = useState<'earth' | 'intelligence' | 'governance' | 'unsure'>('unsure')
  const [hasOwner, setHasOwner] = useState(true)
  const [hasSandbox, setHasSandbox] = useState(true)
  const [fitResult, setFitResult] = useState<EngagementFitResult | null>(null)

  const [simAction, setSimAction] = useState('Generate prospect uncertainty memo from verified well logs')
  const [simBlast, setSimBlast] = useState<'low' | 'medium' | 'high' | 'irreversible'>('low')
  const [simEvidence, setSimEvidence] = useState(true)
  const [simReversible, setSimReversible] = useState(true)
  const [simApprover, setSimApprover] = useState(true)
  const [simReceipt, setSimReceipt] = useState<GovernanceSimReceipt | null>(null)

  const [orgName, setOrgName] = useState('')
  const [senderRole, setSenderRole] = useState('')
  const [briefCopied, setBriefCopied] = useState(false)

  const handleFitCheck = (e: React.FormEvent) => {
    e.preventDefault()
    setFitResult(
      check_engagement_fit({
        problem_summary: problemSummary,
        domain_hint: domainHint,
        has_defined_owner: hasOwner,
        has_sandbox_or_data: hasSandbox,
      })
    )
  }

  const handleSimRun = (e: React.FormEvent) => {
    e.preventDefault()
    setSimReceipt(
      simulate_governance_decision({
        action_summary: simAction,
        blast_radius: simBlast,
        has_evidence: simEvidence,
        reversible: simReversible,
        human_approver_named: simApprover,
      })
    )
  }

  const safeOrg = sanitizeUntrustedText(orgName, 120) || '[Organisation]'
  const safeRole = sanitizeUntrustedText(senderRole, 120) || '[Your Name / Role]'
  const safeProblem = sanitizeUntrustedText(problemSummary, 500) || '[Describe the subsurface question, agent workflow, or governance gap]'

  const generatedBrief = [
    `Subject: Professional Enquiry — ${domainHint.toUpperCase()} (${safeOrg})`,
    `From: ${safeRole} (${safeOrg})`,
    `Lane: ${fitResult?.recommended_lane && fitResult.recommended_lane !== 'none' ? fitResult.recommended_lane.toUpperCase() : domainHint.toUpperCase()}`,
    `Fit pre-screen: ${fitResult ? fitResult.fit_verdict : 'Not run'}`,
    '',
    'Problem / Objective:',
    safeProblem,
    '',
    `Risk/Decision Owner Named: ${hasOwner ? 'Yes' : 'Not yet'}`,
    `Sandbox or Authorized Data Scope Ready: ${hasSandbox ? 'Yes' : 'Not yet'}`,
    '',
    'Note: Informational enquiry only. Subject to direct review, conflict-of-interest check, and written scope agreement.',
  ].join('\n')

  const mailtoHref = `mailto:${publicIdentity.contact.primary_email}?subject=${encodeURIComponent(
    `Professional Enquiry — ${safeOrg}`
  )}&body=${encodeURIComponent(generatedBrief)}`

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(generatedBrief)
      setBriefCopied(true)
      setTimeout(() => setBriefCopied(false), 2500)
    } catch {
      setBriefCopied(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#EDEAE2]">
      <PageMeta
        title="Engage — Capability Lanes & Enquiries"
        description="Three engagement lanes — Exploration Decision Intelligence, Agent Orchestration, and Institutional Decision Integrity — backed by verified evidence and clear boundaries."
        path="/engage/"
      />

      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="border-b border-[#EDEAE2]/10 py-14 md:py-20">
        <div className="mx-auto max-w-[1100px] px-6">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4A853] mb-4">
            Engage · Public Door
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-normal tracking-tight text-[#EDEAE2] max-w-4xl leading-[1.1]">
            Subsurface risk discipline applied to Exploration and Governed AI.
          </h1>
          <p className="mt-5 max-w-3xl font-sans text-base md:text-lg text-[#9AA0A8] leading-relaxed">
            {publicIdentity.supporting_narrative} Inspect the three bounded capability lanes below,
            verify fit deterministically, and prepare a structured enquiry for direct human review.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a
              href="#enquiry-builder"
              className="inline-flex items-center gap-2 bg-[#D4A853] text-[#0A0B0D] font-mono text-xs font-bold uppercase tracking-[0.14em] px-5 py-3 rounded hover:bg-[#E2BC6B] transition-colors"
            >
              Prepare structured enquiry →
            </a>
            <Link
              to="/work"
              className="inline-flex items-center gap-2 border border-[#EDEAE2]/25 text-[#EDEAE2] font-mono text-xs uppercase tracking-[0.14em] px-5 py-3 rounded hover:border-[#D4A853] transition-colors"
            >
              Inspect verified work
            </Link>
            <a
              href="/institution/"
              className="font-mono text-xs uppercase tracking-[0.14em] text-[#D4A853] underline underline-offset-4 hover:text-[#E2BC6B]"
            >
              Live institutional briefing →
            </a>
          </div>
        </div>
      </section>

      {/* ── THREE CAPABILITY LANES ───────────────────────────────────── */}
      <section className="border-b border-[#EDEAE2]/10 py-14 md:py-20 bg-[#0D0F13]">
        <div className="mx-auto max-w-[1100px] px-6">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4A853] mb-3">
            01 · Capability Lanes
          </div>
          <h2 className="font-display text-3xl font-normal text-[#EDEAE2] mb-10">
            Three bounded ways Arif contributes
          </h2>

          <div className="space-y-8">
            {VERIFIED_CAPABILITY_LANES.map((lane) => (
              <article
                key={lane.id}
                id={lane.id}
                className="rounded border border-[#EDEAE2]/15 bg-[#0A0B0D] p-6 md:p-8"
              >
                <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#D4A853] mb-2">
                  {lane.code}
                </div>
                <h3 className="font-display text-2xl md:text-3xl text-[#EDEAE2] mb-6">
                  {lane.title}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4A853] mb-2">
                      Problem Solved
                    </h4>
                    <p className="text-[#EDEAE2]/90 leading-relaxed">{lane.problem_solved}</p>
                  </div>

                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4A853] mb-2">
                      Who Experiences It
                    </h4>
                    <ul className="list-disc pl-5 space-y-1 text-[#9AA0A8]">
                      {lane.who_experiences_it.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4A853] mb-2">
                      What Arif Contributes
                    </h4>
                    <p className="text-[#9AA0A8] leading-relaxed">{lane.arif_contribution}</p>
                  </div>

                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4A853] mb-2">
                      Bounded Deliverable
                    </h4>
                    <p className="text-[#EDEAE2]/90 leading-relaxed">{lane.bounded_deliverable}</p>
                  </div>

                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4A853] mb-2">
                      Public Evidence
                    </h4>
                    <ul className="space-y-1.5">
                      {lane.public_evidence.map((ev) => (
                        <li key={ev.path}>
                          {ev.path.startsWith('http') ? (
                            <a
                              href={ev.path}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#D4A853] underline underline-offset-4 hover:text-[#E2BC6B]"
                            >
                              {ev.label} ↗
                            </a>
                          ) : (
                            <Link
                              to={ev.path}
                              className="text-[#D4A853] underline underline-offset-4 hover:text-[#E2BC6B]"
                            >
                              {ev.label} →
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E4572E] mb-2">
                      Explicitly Outside Scope
                    </h4>
                    <ul className="list-disc pl-5 space-y-1 text-[#9AA0A8]">
                      {lane.explicitly_outside_scope.map((ex) => (
                        <li key={ex}>{ex}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY NOW · 2026–2027 REGULATORY & INDUSTRY CONTEXT ─────────── */}
      <section className="border-b border-[#EDEAE2]/10 py-14 md:py-16 bg-[#0A0B0D]">
        <div className="mx-auto max-w-[1100px] px-6">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4A853] mb-3">
            01b · Why Now · Regulatory &amp; Sector Drivers
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-normal text-[#EDEAE2] mb-6">
            Provable decisions before enforcement arrives
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="rounded border border-[#EDEAE2]/15 bg-[#101216] p-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D4A853] mb-1.5">
                Malaysia · NAIO Bill
              </div>
              <p className="text-[#EDEAE2]/90 leading-relaxed">
                Public consultation on Malaysia&apos;s AI Governance Bill ran in Jul 2026, with risk-tiered oversight expected in Parliament around Q1 2027.
              </p>
            </div>
            <div className="rounded border border-[#EDEAE2]/15 bg-[#101216] p-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D4A853] mb-1.5">
                Singapore · IMDA MGF v1.5
              </div>
              <p className="text-[#EDEAE2]/90 leading-relaxed">
                IMDA&apos;s Model AI Governance Framework for Agentic AI (updated May 2026) sets auditable controls for action boundaries and human accountability.
              </p>
            </div>
            <div className="rounded border border-[#EDEAE2]/15 bg-[#101216] p-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D4A853] mb-1.5">
                Global · EU AI Act · ISO 42001
              </div>
              <p className="text-[#EDEAE2]/90 leading-relaxed">
                EU AI Act general application took effect Aug 2026. Controls map directly to NIST AI RMF, ISO/IEC 42001, and human-in-the-loop auditability.
              </p>
            </div>
            <div className="rounded border border-[#EDEAE2]/15 bg-[#101216] p-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D4A853] mb-1.5">
                Upstream Energy AI
              </div>
              <p className="text-[#EDEAE2]/90 leading-relaxed">
                As regional energy operators deploy agentic AI into upstream evaluation, decisions need physics-grounded evidence and auditable uncertainty bounds.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-[0.14em]">
            <a href="/pilot/" className="text-[#D4A853] underline underline-offset-4 hover:text-[#E2BC6B]">
              4-week pilot spec &amp; 8 exit criteria →
            </a>
            <a href="/institution/" className="text-[#9AA0A8] underline underline-offset-4 hover:text-[#EDEAE2]">
              Commercial terms &amp; briefing path →
            </a>
          </div>
        </div>
      </section>

      {/* ── SANDBOX DEMO & FIT CHECK ─────────────────────────────────── */}
      <section className="border-b border-[#EDEAE2]/10 py-14 md:py-20" id="enquiry-builder">
        <div className="mx-auto max-w-[1100px] px-6 grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Fit & Structured Enquiry */}
          <div className="rounded border border-[#EDEAE2]/15 bg-[#101216] p-6">
            <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#D4A853] mb-2">
              02 · Structured Enquiry &amp; Fit Check
            </div>
            <h2 className="font-display text-2xl text-[#EDEAE2] mb-3">
              Pre-screen alignment before emailing
            </h2>
            <p className="text-sm text-[#9AA0A8] mb-5">
              Deterministic client-side check. External text is treated strictly as untrusted data;
              no automated commitments are made.
            </p>

            <form onSubmit={handleFitCheck} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-[#9AA0A8] mb-1">
                    Your Name / Role
                  </span>
                  <input
                    type="text"
                    value={senderRole}
                    onChange={(e) => setSenderRole(e.target.value)}
                    placeholder="e.g. CTO / VP Exploration"
                    className="w-full rounded border border-[#EDEAE2]/20 bg-[#0A0B0D] px-3 py-2 text-[#EDEAE2]"
                  />
                </label>
                <label className="block">
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-[#9AA0A8] mb-1">
                    Organisation
                  </span>
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="e.g. Energy / AI Team"
                    className="w-full rounded border border-[#EDEAE2]/20 bg-[#0A0B0D] px-3 py-2 text-[#EDEAE2]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-[#9AA0A8] mb-1">
                  Domain Focus
                </span>
                <select
                  value={domainHint}
                  onChange={(e) =>
                    setDomainHint(e.target.value as 'earth' | 'intelligence' | 'governance' | 'unsure')
                  }
                  className="w-full rounded border border-[#EDEAE2]/20 bg-[#0A0B0D] px-3 py-2 text-[#EDEAE2]"
                >
                  <option value="unsure">Auto-classify from description</option>
                  <option value="earth">EARTH — Exploration Decision Intelligence</option>
                  <option value="intelligence">INTELLIGENCE — Agent Orchestration</option>
                  <option value="governance">GOVERNANCE — Institutional Decision Integrity</option>
                </select>
              </label>

              <label className="block">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-[#9AA0A8] mb-1">
                  Problem or Workflow Summary
                </span>
                <textarea
                  rows={3}
                  value={problemSummary}
                  onChange={(e) => setProblemSummary(e.target.value)}
                  placeholder="Describe the basin evaluation question, MCP/agent pipeline, or action-control gap."
                  className="w-full rounded border border-[#EDEAE2]/20 bg-[#0A0B0D] px-3 py-2 text-[#EDEAE2]"
                />
              </label>

              <div className="flex flex-col gap-2 text-xs text-[#9AA0A8]">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={hasOwner}
                    onChange={(e) => setHasOwner(e.target.checked)}
                  />
                  A named human decision/risk owner is available for scope review
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={hasSandbox}
                    onChange={(e) => setHasSandbox(e.target.checked)}
                  />
                  A staging sandbox or authorized non-confidential dataset exists
                </label>
              </div>

              <button
                type="submit"
                className="bg-[#D4A853] text-[#0A0B0D] font-mono text-xs font-bold uppercase tracking-[0.14em] px-4 py-2.5 rounded hover:bg-[#E2BC6B] transition-colors"
              >
                Evaluate fit (deterministic)
              </button>
            </form>

            {fitResult && (
              <div className="mt-5 rounded border border-[#D4A853]/40 bg-[#0A0B0D] p-4 text-xs space-y-2">
                <div className="font-mono uppercase tracking-wider text-[#D4A853]">
                  Verdict: {fitResult.fit_verdict} · Lane: {fitResult.recommended_lane.toUpperCase()}
                </div>
                <p className="text-[#EDEAE2]">{fitResult.score_summary}</p>
                <ul className="list-disc pl-4 text-[#9AA0A8] space-y-1">
                  {fitResult.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <p className="text-[#9AA0A8]">Next: {fitResult.next_step}</p>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-[#EDEAE2]/10 space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#9AA0A8]">
                Ready-to-review enquiry brief
              </div>
              <pre className="whitespace-pre-wrap rounded border border-[#EDEAE2]/10 bg-[#0A0B0D] p-3 font-mono text-[11px] text-[#9AA0A8] overflow-x-auto">
                {generatedBrief}
              </pre>
              <div className="flex flex-wrap gap-3">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-2 border border-[#D4A853] text-[#D4A853] font-mono text-xs uppercase tracking-[0.12em] px-4 py-2 rounded hover:bg-[#D4A853] hover:text-[#0A0B0D] transition-colors"
                >
                  Open in email client →
                </a>
                <button
                  type="button"
                  onClick={copyBrief}
                  className="border border-[#EDEAE2]/25 text-[#EDEAE2] font-mono text-xs uppercase tracking-[0.12em] px-4 py-2 rounded hover:border-[#D4A853] transition-colors"
                >
                  {briefCopied ? 'Copied' : 'Copy brief'}
                </button>
              </div>
            </div>
          </div>

          {/* Sandboxed Governance Simulator */}
          <div className="rounded border border-[#EDEAE2]/15 bg-[#101216] p-6">
            <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#D4A853] mb-2">
              03 · Sandboxed Governance Gate Demo
            </div>
            <h2 className="font-display text-2xl text-[#EDEAE2] mb-3">
              Test fail-closed action control
            </h2>
            <p className="text-sm text-[#9AA0A8] mb-5">
              Simulates how a bounded agent gate evaluates evidence, reversibility, and human
              approval. Outputs a clearly labelled demonstration receipt — never executes live
              production state.
            </p>

            <form onSubmit={handleSimRun} className="space-y-4 text-sm">
              <label className="block">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-[#9AA0A8] mb-1">
                  Proposed Agent Action
                </span>
                <input
                  type="text"
                  value={simAction}
                  onChange={(e) => setSimAction(e.target.value)}
                  className="w-full rounded border border-[#EDEAE2]/20 bg-[#0A0B0D] px-3 py-2 text-[#EDEAE2]"
                />
              </label>

              <label className="block">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-[#9AA0A8] mb-1">
                  Blast Radius
                </span>
                <select
                  value={simBlast}
                  onChange={(e) =>
                    setSimBlast(e.target.value as 'low' | 'medium' | 'high' | 'irreversible')
                  }
                  className="w-full rounded border border-[#EDEAE2]/20 bg-[#0A0B0D] px-3 py-2 text-[#EDEAE2]"
                >
                  <option value="low">low (read / local artifact)</option>
                  <option value="medium">medium (staging change)</option>
                  <option value="high">high (production state)</option>
                  <option value="irreversible">irreversible (permanent delete / funds / external)</option>
                </select>
              </label>

              <div className="flex flex-col gap-2 text-xs text-[#9AA0A8]">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={simEvidence}
                    onChange={(e) => setSimEvidence(e.target.checked)}
                  />
                  Supporting evidence packet attached
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={simReversible}
                    onChange={(e) => setSimReversible(e.target.checked)}
                  />
                  Action is reversible with rollback procedure
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={simApprover}
                    onChange={(e) => setSimApprover(e.target.checked)}
                  />
                  Named human approver assigned
                </label>
              </div>

              <button
                type="submit"
                className="bg-[#EDEAE2] text-[#0A0B0D] font-mono text-xs font-bold uppercase tracking-[0.14em] px-4 py-2.5 rounded hover:bg-[#D4A853] transition-colors"
              >
                Run sandbox demonstration
              </button>
            </form>

            {simReceipt && (
              <div className="mt-5 rounded border border-[#EDEAE2]/20 bg-[#0A0B0D] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#D4A853] mb-2">
                  {simReceipt.receipt_class} · Verdict: {simReceipt.verdict}
                </div>
                <pre className="whitespace-pre-wrap font-mono text-[11px] text-[#9AA0A8] overflow-x-auto">
                  {JSON.stringify(simReceipt, null, 2)}
                </pre>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-[#EDEAE2]/10 text-xs text-[#9AA0A8] space-y-2">
              <p>
                <strong className="text-[#EDEAE2]">Boundary Notice:</strong> Scope, availability,
                terms, and conflict-of-interest checks are established directly with Arif Fazil prior
                to any engagement. No pricing, availability commitment, or autonomous execution
                authority is granted by this page.
              </p>
              <p>
                Machine contract:{' '}
                <a
                  href="/.well-known/public-capabilities.json"
                  className="text-[#D4A853] underline underline-offset-4"
                >
                  /.well-known/public-capabilities.json
                </a>{' '}
                ·{' '}
                <a href="/human/" className="text-[#D4A853] underline underline-offset-4">
                  /human/
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Engage
