import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageMeta } from '@/components/PageMeta'
import { discoveries, type Discovery } from '@/data/discoveries'

/**
 * Featured cases — decision-first summaries for time-constrained evaluators.
 * Facts are derived from the corresponding entries in @/data/discoveries.
 */
const featuredCases = [
  {
    id: 'bekantan-1',
    decision: 'Evaluate shallow clastic reservoir potential in the central Malay Basin.',
    outcome: 'Shallowest flowing oil discovery recorded in the Malay Basin.',
  },
  {
    id: 'puteri-basement',
    decision: 'Originate and test a pre-Tertiary fractured granite basement play in the Malay Basin.',
    outcome: 'Basement tested water-bearing (calibrating charge/seal risk bounds), while overlying K-5 sands discovered commercial hydrocarbons.',
  },
  {
    id: 'lebah-emas-1',
    decision: 'Recommend a wildcat in Block PM6/12. Personal record. Authorisation documents are not published.',
    outcome: 'PUBLIC RECORD: landmark discovery, new play near Duyong, May-June 2025. PETRONAS Activity Outlook 2026-2028, p.35. Farm-out completion is unknown.',
  },
  {
    id: 'bunga-tasbih-1',
    decision: 'Evaluate syn-rift and post-rift plays in the central Malay Basin.',
    outcome: 'Commercial oil in post-rift Group I and J sands; syn-rift risk recalibrated across the margin; supported an MBR+ Round I Small Field Asset PSC award (2024).',
  },
] as const

const organBadges: Record<string, { badge: string; color: string }> = {
  mcp: { badge: 'GATEWAY', color: 'border-[#9AA0A8]/30 text-[#9AA0A8] bg-[#9AA0A8]/10' },
  hermes: { badge: 'VOICE', color: 'border-[#E4572E]/30 text-[#E4572E] bg-[#E4572E]/10' },
  geox: { badge: 'EARTH', color: 'border-[#31C48D]/30 text-[#31C48D] bg-[#31C48D]/10' },
  well: { badge: 'VITALITY', color: 'border-[#D4A853]/30 text-[#D4A853] bg-[#D4A853]/10' },
  wealth: { badge: 'CAPITAL', color: 'border-[#D4AF37]/30 text-[#D4AF37] bg-[#D4AF37]/10' },
  aaa: { badge: 'FEDERATION', color: 'border-[#91B0F2]/30 text-[#91B0F2] bg-[#91B0F2]/10' },
  arifos: { badge: 'KERNEL', color: 'border-[#00D4AA]/30 text-[#00D4AA] bg-[#00D4AA]/10' },
  forge: { badge: 'EXECUTION', color: 'border-[#E4572E]/30 text-[#E4572E] bg-[#E4572E]/10' },
}

export const agenticMirrors = [
  { label: 'mcp', name: 'MCP Gateway', href: 'https://mcp.arif-fazil.com/mcp', desc: 'WebMCP & Tool Discovery' },
  { label: 'hermes', name: 'HERMES', href: 'https://hermes.arif-fazil.com', desc: 'Meaning Integrity & Civic Voice' },
  { label: 'geox', name: 'GEOX', href: 'https://geox.arif-fazil.com', desc: 'Subsurface Earth Engine' },
  { label: 'well', name: 'WELL', href: 'https://well.arif-fazil.com', desc: 'Vitality & Homeostasis' },
  { label: 'wealth', name: 'WEALTH', href: 'https://wealth.arif-fazil.com', desc: 'Capital & Claims Registry' },
  { label: 'aaa', name: 'AAA', href: 'https://aaa.arif-fazil.com', desc: 'Sovereign Agent Cards & Skills' },
  { label: 'arifos', name: 'arifOS', href: 'https://arifos.arif-fazil.com', desc: 'F1-F13 Governance Kernel' },
  { label: 'forge', name: 'A-FORGE', href: 'https://forge.arif-fazil.com', desc: 'Execution & Mutation Shell' },
]

function LedgerCard({ d }: { d: Discovery }) {
  return (
    <article
      id={`case-${d.id}`}
      className="scroll-mt-24 rounded-lg border border-[#1F2733] bg-[#0F131D] p-6 flex flex-col justify-between hover:border-[#9AA0A8]/40 transition-colors"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <span className={`inline-block font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded border mb-2 ${
              d.category === 'wells'
                ? 'border-[#31C48D]/30 text-[#31C48D] bg-[#31C48D]/10'
                : d.category === 'regional'
                ? 'border-[#E4572E]/30 text-[#E4572E] bg-[#E4572E]/10'
                : 'border-[#91B0F2]/30 text-[#91B0F2] bg-[#91B0F2]/10'
            }`}>
              {d.categoryLabel}
            </span>
            <h3 className="font-display text-xl font-bold uppercase tracking-tight text-[#EDEAE2]">
              {d.title}
            </h3>
          </div>
          <span className="font-mono text-xs text-[#9AA0A8] whitespace-nowrap bg-[#161B26] px-2 py-1 rounded border border-[#1F2733]">
            {d.year}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-1 font-mono text-xs text-[#9AA0A8] mb-3 pb-3 border-b border-[#1F2733]">
          <div>Location: <span className="text-[#EDEAE2]">{d.location}</span></div>
          <div>Role: <span className="text-[#EDEAE2]">{d.role}</span></div>
        </div>

        <p className="font-sans text-sm text-[#9AA0A8] leading-relaxed mb-4">
          {d.summary}
        </p>

        {/* Interactive Evidence Drawer */}
        <details className="mt-3 group">
          <summary className="cursor-pointer select-none font-mono text-xs uppercase tracking-wider text-[#9AA0A8] hover:text-[#E4572E] transition-colors flex items-center justify-between py-1 border-t border-[#1F2733]">
            <span>Evidence packet ({d.evidence.length} items)</span>
            <span className="group-open:rotate-180 transition-transform">▾</span>
          </summary>
          <div className="mt-3 space-y-2 text-xs">
            <ul className="space-y-1.5 border-l-2 border-[#1F2733] pl-3">
              {d.evidence.map((e, idx) => (
                <li key={idx} className="text-[#EDEAE2]/90 leading-relaxed">
                  <span className="font-mono text-[#31C48D] mr-1.5">✓</span>
                  {e}
                </li>
              ))}
            </ul>
            <div className="mt-2 font-mono text-[11px] text-[#9AA0A8]/80 bg-[#141822] p-2.5 rounded border border-[#1F2733]">
              <span className="text-[#E4572E] font-semibold">Boundary limits:</span>{' '}
              {d.limits ?? 'Internal technical detail withheld.'}
            </div>
          </div>
        </details>
      </div>

      <div className="pt-4 mt-4 border-t border-[#1F2733] flex items-center justify-between">
        <span className="font-mono text-[11px] text-[#9AA0A8]">
          Verified Public Record
        </span>
        <a
          href={d.link ?? 'https://geox.arif-fazil.com'}
          target="_blank"
          rel="noreferrer"
          className="font-mono text-xs text-[#E4572E] hover:underline uppercase tracking-wider font-semibold"
        >
          {d.linkLabel ?? 'Explore Surface'} ↗
        </a>
      </div>
    </article>
  )
}

export function Work() {
  const [filter, setFilter] = useState<'all' | 'wells' | 'regional' | 'systems'>('all')

  const cases = featuredCases
    .map((c) => ({ ...c, record: discoveries.find((d) => d.id === c.id)! }))
    .filter((c) => c.record)

  const filteredDiscoveries = discoveries.filter((d) => {
    if (filter === 'all') return true
    return d.category === filter
  })

  const explorationRecords = discoveries.filter((d) => d.category === 'wells' || d.category === 'regional')
  const systemsRecords = discoveries.filter((d) => d.category === 'systems')

  const countFor = (cat: 'wells' | 'regional' | 'systems') =>
    discoveries.filter((d) => d.category === cat).length

  return (
    <div className="min-h-screen bg-[#07090E] text-[#EDEAE2] py-16 md:py-24">
      <PageMeta
        title="Selected Work & Evidence Ledger"
        description="Thirteen years of exploration decisions under incomplete data, and the governed AI systems built so machines cannot pretend certainty."
        path="/work/"
      />
      <div className="mx-auto max-w-[1280px] px-6">
        {/* Header */}
        <div className="mb-12 border-b border-[#1F2733] pb-10">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#31C48D] uppercase tracking-widest mb-3">
            <span>EXPLORATION GEOSCIENCE</span>
            <span>·</span>
            <span>WELLS</span>
            <span>·</span>
            <span>GOVERNED SYSTEMS</span>
          </div>
          <h1 className="font-display text-4xl md:text-6xl font-black uppercase tracking-tight text-[#EDEAE2] mb-4">
            The Work & The Record
          </h1>
          <p className="font-sans text-lg text-[#9AA0A8] max-w-3xl leading-relaxed mb-6">
            Thirteen years of exploration decisions under incomplete data, and the systems built so machines cannot pretend certainty.
            Each record follows the same discipline: context, uncertainty, evidence, role, outcome, and what remains withheld.
          </p>

          {/* Quick Action Navigation */}
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="/institution/"
              className="inline-flex items-center justify-center px-5 min-h-[44px] rounded bg-[#E4572E] text-[#07090E] font-mono text-xs uppercase tracking-wider font-bold hover:bg-[#E4572E]/90 transition-colors"
            >
              Request a briefing →
            </a>
            <a
              href="/earth/"
              className="inline-flex items-center justify-center px-5 min-h-[44px] rounded border border-[#1F2733] bg-[#0F131D] text-[#EDEAE2] font-mono text-xs uppercase tracking-wider font-semibold hover:border-[#31C48D]/50 hover:text-[#31C48D] transition-colors"
            >
              3D Earth & Basins ↗
            </a>
            <Link
              to="/999"
              className="inline-flex items-center justify-center px-5 min-h-[44px] rounded border border-[#1F2733] bg-[#0F131D] text-[#EDEAE2] font-mono text-xs uppercase tracking-wider font-semibold hover:border-[#D4AF37]/50 hover:text-[#D4AF37] transition-colors"
            >
              Proof & Verification →
            </Link>

          </div>
        </div>

        {/* Portfolio artifact — full career narrative (deep surface) */}
        <Link
          to="/work/exploration-2013-2026/"
          className="group mb-14 block rounded-lg border border-[#31C48D]/30 bg-gradient-to-br from-[#0F131D] to-[#0A1412] p-8 hover:border-[#31C48D]/60 transition-colors"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <div className="font-mono text-xs uppercase tracking-widest text-[#31C48D] mb-2">
                Career Artifact · Evidence-Grounded · 2026
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-tight text-[#EDEAE2] mb-3">
                Exploration 2013–2026 — The Full Portfolio
              </h2>
              <p className="font-sans text-sm text-[#9AA0A8] leading-relaxed">
                Thirteen years of exploration geoscience in one web-native artifact: career arc, six flagship
                cases, uncertainty discipline — and every claim tagged with its evidence class. Frozen PDF included.
              </p>
            </div>
            <span className="font-mono text-xs uppercase tracking-wider text-[#31C48D] group-hover:translate-x-1 transition-transform">
              Open the portfolio →
            </span>
          </div>
        </Link>

        {/* Featured live application — Reality Checker (GDG KL 2026) */}
        <a
          href="https://arif-fazil.com/work/scam-check/"
          className="group mb-14 block rounded-lg border border-[#38BDF8]/30 bg-gradient-to-br from-[#0F131D] to-[#0B1220] p-8 hover:border-[#38BDF8]/60 transition-colors"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#38BDF8] mb-2">
                <span>LIVE</span>
                <span>·</span>
                <span>CLIENT-SIDE</span>
                <span>·</span>
                <span>GDG KL 2026</span>
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-tight text-[#EDEAE2] mb-1">
                Reality Checker
              </h2>
              <div className="font-mono text-xs text-[#9AA0A8] mb-3">
                5-second scam-message verification
              </div>
              <p className="font-sans text-sm text-[#9AA0A8] leading-relaxed">
                A message is a claim, not proof. Check links, manipulation tactics and the safest next action
                without sending the message to an external service.
              </p>
            </div>
            <span className="font-mono text-xs uppercase tracking-wider text-[#38BDF8] group-hover:translate-x-1 transition-transform">
              Try Reality Checker →
            </span>
          </div>
        </a>

        {/* Executive readout — one line per case; the full record is the ledger below */}
        <section className="mb-14" aria-labelledby="featured-cases">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[#E4572E] mb-1">
                Executive Readout (30-Second Summary)
              </div>
              <h2 id="featured-cases" className="font-display text-2xl md:text-3xl font-bold uppercase tracking-tight text-[#EDEAE2]">
                Featured Exploration Decisions
              </h2>
            </div>
            <span className="hidden sm:inline font-mono text-xs text-[#9AA0A8]">
              4 Flagship Outcomes
            </span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#1F2733]">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-[#1F2733] bg-[#0A0D14]">
                  <th scope="col" className="font-mono text-[10px] uppercase tracking-widest text-[#9AA0A8] px-5 py-3">Case</th>
                  <th scope="col" className="font-mono text-[10px] uppercase tracking-widest text-[#E4572E] px-5 py-3">Decision</th>
                  <th scope="col" className="font-mono text-[10px] uppercase tracking-widest text-[#31C48D] px-5 py-3">Outcome</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => (
                  <tr key={c.id} className="border-b border-[#1F2733] last:border-b-0 hover:bg-[#0F131D]/60 transition-colors">
                    <td className="px-5 py-4 align-top">
                      <a href={`#case-${c.id}`} className="font-display text-base font-bold uppercase tracking-tight text-[#EDEAE2] hover:text-[#E4572E] transition-colors">
                        {c.record.title}
                      </a>
                      <span className="block font-mono text-[10px] text-[#9AA0A8] mt-1">{c.record.year}</span>
                    </td>
                    <td className="px-5 py-4 align-top font-sans text-sm text-[#9AA0A8] leading-relaxed">{c.decision}</td>
                    <td className="px-5 py-4 align-top font-sans text-sm text-[#EDEAE2] leading-relaxed">{c.outcome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 font-mono text-[11px] text-[#9AA0A8]/80">
            The full record — role, uncertainty, evidence, withheld boundaries — is the Evidence Ledger below.
          </p>
        </section>

        {/* Section 1: The Comprehensive Evidence Ledger with Category Filters */}
        <section className="mb-20" id="ledger">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[#E4572E] mb-2">
                Operational Records & Grounding
              </div>
              <h2 className="font-display text-3xl md:text-4xl font-bold uppercase tracking-tight text-[#EDEAE2]">
                Evidence Ledger
              </h2>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded font-mono text-xs uppercase tracking-wider transition-colors ${
                  filter === 'all'
                    ? 'bg-[#E4572E] text-[#07090E] font-bold'
                    : 'bg-[#0F131D] border border-[#1F2733] text-[#9AA0A8] hover:text-[#EDEAE2]'
                }`}
              >
                All ({discoveries.length})
              </button>
              <button
                onClick={() => setFilter('wells')}
                className={`px-3 py-1.5 rounded font-mono text-xs uppercase tracking-wider transition-colors ${
                  filter === 'wells'
                    ? 'bg-[#31C48D] text-[#07090E] font-bold'
                    : 'bg-[#0F131D] border border-[#1F2733] text-[#9AA0A8] hover:text-[#EDEAE2]'
                }`}
              >
                Wells ({countFor('wells')})
              </button>
              <button
                onClick={() => setFilter('regional')}
                className={`px-3 py-1.5 rounded font-mono text-xs uppercase tracking-wider transition-colors ${
                  filter === 'regional'
                    ? 'bg-[#E4572E] text-[#07090E] font-bold'
                    : 'bg-[#0F131D] border border-[#1F2733] text-[#9AA0A8] hover:text-[#EDEAE2]'
                }`}
              >
                Basin Syntheses ({countFor('regional')})
              </button>
              <button
                onClick={() => setFilter('systems')}
                className={`px-3 py-1.5 rounded font-mono text-xs uppercase tracking-wider transition-colors ${
                  filter === 'systems'
                    ? 'bg-[#91B0F2] text-[#07090E] font-bold'
                    : 'bg-[#0F131D] border border-[#1F2733] text-[#9AA0A8] hover:text-[#EDEAE2]'
                }`}
              >
                Systems ({countFor('systems')})
              </button>
            </div>
          </div>

          {filter === 'all' ? (
            <>
              <div className="flex items-baseline justify-between gap-4 mt-2 mb-6">
                <h3 className="font-display text-xl md:text-2xl font-bold uppercase tracking-tight text-[#EDEAE2]">
                  Exploration &amp; Earth
                </h3>
                <span className="font-mono text-xs text-[#9AA0A8]">{explorationRecords.length} records</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
                {explorationRecords.map((d) => <LedgerCard key={d.id} d={d} />)}
              </div>

              <div className="mb-14 rounded-lg border border-[#D4A853]/30 bg-[#0F131D] p-5">
                <p className="font-sans text-sm text-[#9AA0A8] leading-relaxed max-w-3xl">
                  The systems grew out of the same problem as the wells: making defensible decisions when
                  evidence is incomplete. The instruments below are that discipline, built in code.
                </p>
              </div>

              <div className="flex items-baseline justify-between gap-4 mb-6">
                <h3 className="font-display text-xl md:text-2xl font-bold uppercase tracking-tight text-[#EDEAE2]">
                  Systems &amp; Instruments
                </h3>
                <span className="font-mono text-xs text-[#9AA0A8]">{systemsRecords.length} records</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {systemsRecords.map((d) => <LedgerCard key={d.id} d={d} />)}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredDiscoveries.map((d) => <LedgerCard key={d.id} d={d} />)}
            </div>
          )}

          <div className="mt-8 p-4 rounded border border-[#1F2733] bg-[#0A0D14] font-mono text-xs text-[#9AA0A8] leading-relaxed">
            <span className="text-[#EDEAE2] font-semibold">Institutional Notice:</span> Work reflects personal professional contributions and publicly reported outcomes — never institutional claims on behalf of PETRONAS. Internal technical packs, seismic coordinates, and commercial evaluations are withheld under strict custody boundaries.
          </div>
        </section>

        {/* Section 1b: Enterprise Governance Crosswalk & Measured Telemetry (OBS 2026-12-13) */}
        <section className="mb-16" aria-labelledby="standards-crosswalk">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[#D4A853] mb-1">
                Standards &amp; Live Measurements · Observed 2026-12-13
              </div>
              <h2 id="standards-crosswalk" className="font-display text-2xl md:text-3xl font-bold uppercase text-[#EDEAE2]">
                Governance Standards &amp; Production Telemetry
              </h2>
            </div>
            <a href="/pilot/" className="font-mono text-xs text-[#D4A853] hover:underline uppercase">
              4-Week Pilot Spec →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              ['96', 'Calibrated Predictions · CHRON', 'OBS 2026-12-13 (chron_calibration_state): 60.3% accuracy · 0.227 Brier (skill vs chance 0.092 — near baseline, published openly)'],
              ['431 / 41', 'Cycles / Holds · arifFlow', 'OBS 2026-12-13 (flow_health): 431 invariant cycles & 41 recorded stops; live verify-to-execute quotient 1.14'],
              ['10 Organs', 'Drift Witness · FRAME', 'OBS 2026-12-13 (frame_health): continuous baseline & probe monitoring established 2026-08-06'],
              ['AGPL-3.0', 'Open Policy Runtime · arifOS', 'OBS 2026-12-13 (GitHub/PyPI): ariffazil/arifOS (54 stars, 10 forks), PyPI 1!2026.12.8 & live Streamable HTTP MCP'],
            ].map(([metric, title, detail]) => (
              <div key={title} className="rounded-lg border border-[#1F2733] bg-[#0F131D] p-5">
                <div className="font-mono text-2xl font-bold text-[#EDEAE2] tabular-nums mb-1">{metric}</div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#D4A853] mb-2">{title}</div>
                <p className="font-sans text-xs text-[#9AA0A8] leading-relaxed">{detail}</p>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#1F2733]">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-[#1F2733] bg-[#0A0D14]">
                  <th scope="col" className="font-mono text-[10px] uppercase tracking-widest text-[#D4A853] px-5 py-3">Framework / Standard</th>
                  <th scope="col" className="font-mono text-[10px] uppercase tracking-widest text-[#9AA0A8] px-5 py-3">Runtime Mechanism in arifOS / MCP / A2A</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Malaysia AI Governance Bill (NAIO, Q1 2027)', 'Risk-tiered action gating, named human risk owner, and inspectable refusal records before execution.'],
                  ['Singapore IMDA Agentic AI MGF (v1.5, May 2026)', 'Bounded tool scopes, sandboxed execution via A-FORGE, and stop-and-wait human approval gates.'],
                  ['NIST AI RMF (Govern · Map · Measure · Manage)', 'Policy-before-execute kernel (arifOS), independent drift observer (FRAME), and prediction calibration (CHRON).'],
                  ['ISO/IEC 42001 & EU AI Act (Aug 2026)', 'Separation of duties (propose ≠ verify ≠ judge ≠ execute), human-in-the-loop veto, and hash-chained audit logs.'],
                ].map(([standard, mechanism]) => (
                  <tr key={standard} className="border-b border-[#1F2733] last:border-b-0">
                    <td className="px-5 py-3.5 align-top font-mono text-xs text-[#EDEAE2]">{standard}</td>
                    <td className="px-5 py-3.5 align-top font-sans text-sm text-[#9AA0A8] leading-relaxed">{mechanism}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 2: Sovereign AI Systems (The Federation) */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[#91B0F2] mb-1">
                Autonomous Infrastructure
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold uppercase text-[#EDEAE2]">
                Sovereign Agent Federation Organs
              </h2>
            </div>
            <Link to="/AAA" className="font-mono text-xs text-[#91B0F2] hover:underline uppercase">
              Read AAA Doctrine →
            </Link>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {agenticMirrors.map((m) => {
              const meta = organBadges[m.label] ?? { badge: 'ORGAN', color: 'border-[#1F2733] text-[#9AA0A8] bg-[#161B26]' }
              return (
                <div key={m.label} className="rounded-lg border border-[#1F2733] bg-[#0F131D] p-5 flex flex-col justify-between hover:border-[#91B0F2]/40 transition-colors">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-sm font-bold uppercase text-[#EDEAE2]">{m.name}</span>
                      <span className={`font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded border ${meta.color}`}>
                        {meta.badge}
                      </span>
                    </div>
                    <p className="font-sans text-xs text-[#9AA0A8] leading-relaxed mb-4">
                      {m.desc}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#1F2733]">
                    <a
                      href={m.href}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-xs text-[#91B0F2] hover:underline uppercase tracking-wider flex items-center justify-between font-semibold"
                    >
                      <span>Open Organ</span>
                      <span>↗</span>
                    </a>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Work
