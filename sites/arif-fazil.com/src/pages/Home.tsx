import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { PageMeta } from '@/components/PageMeta'
import { RevealOnScroll } from '@/components/RevealOnScroll'
import { discoveries } from '@/data/discoveries'
import publicIdentity from '@/data/public-identity.json'
import { VERIFIED_CAPABILITY_LANES } from '@/lib/publicCapabilityMembrane'

import { useNowStrip, ageLabel } from '@/hooks/useNowStrip'

/**
 * Home — Temporal Minimal (human-first apex surface).
 * Visual hierarchy:
 *   1. Full-viewport Digital Clock (live MYT / UTC+8 temporal horizon)
 *   2. ARIF FAZIL (largest typographic presence after the clock)
 *   3. Single human statement + primary path
 *   4. Three clear layers: Who · What I have done · What I build
 * Machine doors remain available and subordinate in the footer.
 */

function HeroDigitalClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(id)
  }, [])

  const timeStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kuala_Lumpur',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now)

  const dateStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kuala_Lumpur',
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
    .format(now)
    .toUpperCase()

  // Compact strip only. The giant clock was the loudest element on the page and
  // duplicated the nav clock; the hero's job is the claim, not the timepiece.
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#9AA0A8]"
      role="timer"
      aria-label={`Kuala Lumpur time ${timeStr} MYT`}
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-block w-2 h-2 rounded-full bg-[#D4A853]" aria-hidden="true" />
        <span className="text-[#EDEAE2]/80">KUALA LUMPUR</span>
        <span className="text-[#4B525E]">·</span>
        <span>UTC+8</span>
        <span className="text-[#4B525E]">·</span>
        <span className="tabular-nums">{timeStr}</span>
        <span className="text-[#D4A853]">MYT</span>
      </div>
      <div className="tabular-nums">{dateStr}</div>
    </div>
  )
}

/** Build-time federation state. The stamps are the point: no claim without an observed_at. */
function NowStrip() {
  const { snap, failed } = useNowStrip()
  if (failed) {
    return (
      <div className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9AA0A8]">
        Federation snapshot unavailable on this build — status not claimed.
      </div>
    )
  }
  if (!snap) {
    return (
      <div
        className="mt-10 border-t border-[#EDEAE2]/10 pt-4 min-h-[44px]"
        aria-hidden="true"
      >
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9AA0A8]">
          Loading federation snapshot…
        </div>
      </div>
    )
  }

  const chips = [
    {
      k: 'Kernel',
      v: snap.kernel.status,
      s:
        snap.kernel.floors_measured != null
          ? `${snap.kernel.floors_measured}/${snap.kernel.floors_total} floors measured`
          : 'floor count unavailable',
    },
    {
      k: 'Flow',
      v: snap.flow.constellation ?? snap.flow.status,
      s: snap.flow.holds_total != null ? `${snap.flow.holds_total.toLocaleString('en-US')} holds recorded` : 'holds unavailable',
    },
    {
      k: 'Ledger',
      v: snap.vault.seal_chain_lines != null ? `${snap.vault.seal_chain_lines.toLocaleString('en-US')} chain lines` : 'unavailable',
      s: snap.vault.seal_last_append ? `last append ${snap.vault.seal_last_append.slice(0, 10)}` : 'no append recorded',
    },
  ]

  return (
    <div className="mt-10 border-t border-[#EDEAE2]/10 pt-4 min-h-[44px]">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em]">
        <span className="text-[#9AA0A8]">Now · observed {ageLabel(snap.generated_at)} ago</span>
        {chips.map((c) => (
          <span key={c.k} className="text-[#9AA0A8]">
            <span className="text-[#D4A853]">{c.k}</span> {c.v}
            <span className="text-[#9AA0A8]"> · {c.s}</span>
          </span>
        ))}
        <a href="/data/now.json" className="text-[#D4A853] underline underline-offset-4 hover:text-[#E2BC6B]">
          snapshot →
        </a>
      </div>
    </div>
  )
}

const PROOF_CASES = [
  {
    id: 'bekantan-1',
    outcome: 'Shallowest flowing oil discovery recorded in the Malay Basin.',
    trail: 'Role → Evidence → What changed',
  },
  {
    id: 'puteri-basement',
    outcome: 'Fractured granite basement play test; commercial hydrocarbons discovered in overlying K-5 sands and charge/seal risk calibrated.',
    trail: 'Play origination → Basement test → Risk bounds',
  },
  {
    id: 'lebah-emas-1',
    outcome: '11 hydrocarbon-bearing intervals; opened a new hinge play fairway.',
    trail: 'Decision lineage → Evidence → Uncertainty',
  },
  {
    id: 'bunga-tasbih-1',
    outcome: 'Commercial oil in post-rift sands; syn-rift risk recalibrated across the margin.',
    trail: 'Case → Evidence → Learning',
  },
] as const

const EPISTEMIC_CONTRACT = [
  { label: 'OBSERVED', meaning: 'Direct physical or recorded evidence' },
  { label: 'INTERPRETED', meaning: 'Reasoned from incomplete evidence' },
  { label: 'UNKNOWN', meaning: 'Not enough evidence to claim' },
  { label: 'HOLD', meaning: 'Pause until authority and proof exist' },
] as const

// ALIGNMENT 2026-11-22 (kimi-code/FI-008): the system map now matches the site's own
// canon (canon/navigation.json secondary_links_organs) — every organ appears once, every
// destination is distinct, and every one resolves. The previous list pointed arifOS at
// /arifos/ (a static surface with no client route → NotFound), pointed A-FORGE at /forge/
// (no client route → NotFound) and GEOX at /earth, which duplicated the organ map with the
// human surfaces below. Canonical organ hosts carry the map; human surfaces stay below.
const SYSTEMS = [
  {
    name: 'arifOS',
    role: 'Judgment',
    desc: 'Decides whether a machine action is admissible before execution.',
    refuses: 'Refuses any action with no named authority, no scope, or no evidence path.',
    count: '13 floors · 12 instrumented',
    href: 'https://mcp.arif-fazil.com/',
    external: true,
  },
  {
    name: 'AAA',
    role: 'Attention',
    desc: 'Separates routine machine work from decisions that genuinely require ARIF.',
    refuses: 'Refuses to judge, execute, or write the ledger — it routes, it does not decide.',
    count: '1 gateway · 1 agent card per warga',
    href: 'https://aaa.arif-fazil.com/',
    external: true,
  },
  {
    name: 'arifOS MCP',
    role: 'Execution',
    desc: 'Changes external state only after authority and scope are established.',
    refuses: 'Refuses to run without a seal verdict id and the hash of the exact action judged.',
    count: '2 gates before any mutation',
    href: 'https://a-forge.arif-fazil.com/',
    external: true,
  },
  {
    name: 'GEOX',
    role: 'Earth',
    desc: 'Grounds reasoning against physical subsurface and geological evidence.',
    refuses: 'Refuses to adjudicate authority — it computes evidence, it does not rule.',
    count: 'Basin, well, seismic, petrophysics',
    href: 'https://geox.arif-fazil.com',
    external: true,
  },
  {
    name: 'WEALTH',
    role: 'Capital',
    desc: 'Reads capital, market and risk into decisions that stay defensible.',
    refuses: 'Refuses to authorise execution or move money.',
    count: 'NPV · risk · market · portfolio',
    href: 'https://wealth.arif-fazil.com',
    external: true,
  },
  {
    name: 'WELL',
    role: 'Human',
    desc: 'Keeps human and machine vitality measurable, so readiness is never assumed.',
    refuses: 'Refuses to diagnose a person, decide worth, or veto the sovereign.',
    count: 'Readiness measured, never assumed',
    href: 'https://well.arif-fazil.com',
    external: true,
  },
  {
    name: 'Observatory',
    role: 'Witness',
    desc: 'Publishes what is measured, proven, stale, degraded, or unknown.',
    refuses: 'Refuses to round an unmeasured floor up to a pass.',
    count: '1 unmeasured floor, published',
    href: 'https://arifos.arif-fazil.com/',
    external: true,
  },
] as const

// The five steps below are the homepage's miniature of /orchestration: one real
// question, one ground, one judge, one scope, one receipt.
const DECISION_FLOW = [
  ['Question', '“Is this interval worth testing?”'],
  ['Ground', 'GEOX checks it against well and seismic evidence.'],
  ['Judge', 'arifOS checks policy and approves or stops the action when authority or proof is missing.'],
  ['Scope', 'A-FORGE changes state only inside the granted scope.'],
  ['Receipt', 'Hash-chained, timestamped, public. If the chain is stale, the seal is not claimed.'],
] as const

// ALIGNMENT 2026-11-22: /world/petronas/shadow/ and /map have no client route (both
// soft-200 at the server, NotFound in the router). Replaced with routes that exist:
// /politics/shadow (ShadowPMs) and /graph (RealityGraphView).
const EXPLORE_AXES = [
  { label: 'Earth', sub: 'Subsurface & Malay Basin', to: '/earth' },
  { label: 'Wealth', sub: 'Putrajaya ⇄ KLCC Telemetry', to: '/wealth' },
  { label: 'Shadow', sub: 'Institutional Governance', to: '/politics/shadow' },
  { label: 'Living Map', sub: 'Full Ecosystem Topology', to: '/graph' },
] as const

export function Home() {
  const { snap } = useNowStrip()
  const entries = snap?.receipts?.ledger_entries
  const entriesLabel = entries != null ? entries.toLocaleString('en-US') : null
  const lastSeal = snap?.receipts?.last_seal?.slice(0, 10) ?? null
  const staleHours = snap?.receipts?.chain_staleness_hours

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#EDEAE2]">
      <PageMeta
        title="Arif Fazil — Exploration Geoscientist & AI Governance Architect"
        description="Exploration geoscientist (13 years offshore Malaysia, 4 discoveries) and architect of arifOS — policy-before-execute AI governance, MCP/A2A orchestration, and 4-week supervised pilots."
        path="/"
      />

      {/* ── 01 HERO — ENTITY → NUMBERS → ONE DOOR ───────────────────────
          The first three sentences are the entity definition and must appear verbatim
          on /about and in /llms.txt. Numbers come before adjectives; the single CTA is
          a briefing, everything else is a quiet line. */}
      <section className="border-b border-[#EDEAE2]/10">
        <div className="mx-auto w-full max-w-[1200px] px-6 py-12 md:py-20">
          <HeroDigitalClock />

          <div className="mt-10 md:mt-12">
            <h1
              className="font-sans font-bold uppercase tracking-[0.04em] leading-[0.94] text-[#EDEAE2]"
              style={{ fontSize: 'clamp(2.6rem, 7vw, 6rem)' }}
            >
              ARIF FAZIL
            </h1>

            <p className="mt-3 font-mono text-xs md:text-sm uppercase tracking-[0.18em] text-[#D4A853]">
              {publicIdentity.headline} · {publicIdentity.location}
            </p>

            <p className="mt-6 max-w-4xl font-display text-xl md:text-2xl text-[#EDEAE2] leading-[1.45] font-normal">
              Arif Fazil is an exploration geoscientist (13 years, offshore Malaysia) and the
              builder of <span className="text-[#D4A853]">arifOS</span>, a governed federation of AI
              agents with judges, verifiers and sealed receipts.
            </p>

            <p className="mt-4 max-w-3xl font-sans text-base md:text-lg text-[#D4A853] leading-relaxed">
              {publicIdentity.supporting_narrative}
            </p>

            <p className="mt-3 max-w-3xl font-sans text-base md:text-lg text-[#9AA0A8] leading-relaxed">
              {publicIdentity.proof_line}
            </p>

            {/* Numbers, not manifesto. Every metric is verifiable on the linked surface. */}
            <dl className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-5 border-y border-[#EDEAE2]/10 py-5">
              {[
                ['13', 'years offshore', '/work/exploration-2013-2026/'],
                ['4', 'basin discoveries', '/work'],
                ['7', 'governed AI systems', '/orchestration'],
                ['96', 'calibrated predictions', '/facts'],
                ['4 wk', 'supervised AI pilot', '/pilot/'],
              ].map(([n, label, href]) => (
                <div key={label} className="group">
                  <dt className="font-mono text-2xl md:text-3xl text-[#EDEAE2] tabular-nums">
                    {href === '/pilot/' ? (
                      <a href={href} className="hover:text-[#D4A853] transition-colors">
                        {n}
                      </a>
                    ) : (
                      <Link to={href} className="hover:text-[#D4A853] transition-colors">
                        {n}
                      </Link>
                    )}
                  </dt>
                  <dd className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9AA0A8] mt-1">
                    {href === '/pilot/' ? (
                      <a href={href} className="hover:text-[#D4A853] transition-colors">
                        {label}
                      </a>
                    ) : (
                      <Link to={href} className="hover:text-[#D4A853] transition-colors">
                        {label}
                      </Link>
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/engage"
                  className="inline-flex items-center gap-2 bg-[#D4A853] text-[#0A0B0D] font-mono text-xs font-bold uppercase tracking-[0.14em] px-6 py-3 rounded hover:bg-[#E2BC6B] transition-colors"
                >
                  Start a pilot or briefing <span aria-hidden="true">→</span>
                </Link>
                <Link
                  to="/work"
                  className="inline-flex items-center gap-2 border border-[#EDEAE2]/25 text-[#EDEAE2] font-mono text-xs font-semibold uppercase tracking-[0.14em] px-6 py-3 rounded hover:border-[#D4A853] hover:text-[#D4A853] transition-colors"
                >
                  Explore verified work <span aria-hidden="true">→</span>
                </Link>
                <a
                  href="/institution/"
                  className="font-mono text-xs uppercase tracking-[0.14em] text-[#D4A853] underline underline-offset-4 hover:text-[#E2BC6B] px-2 py-2"
                >
                  Commercial briefing →
                </a>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#9AA0A8]">
                <Link to="/earth" className="underline underline-offset-4 hover:text-[#D4A853] transition-colors">
                  Earth / GEOX →
                </Link>
                <span className="text-[#4B525E]">·</span>
                <Link to="/orchestration" className="underline underline-offset-4 hover:text-[#D4A853] transition-colors">
                  How I run agents →
                </Link>
                <span className="text-[#4B525E]">·</span>
                <Link to="/about" className="underline underline-offset-4 hover:text-[#D4A853] transition-colors">
                  About →
                </Link>
                <span className="text-[#4B525E]">·</span>
                <Link to="/facts" className="underline underline-offset-4 hover:text-[#D4A853] transition-colors">
                  Twenty facts →
                </Link>
              </div>
            </div>

            {/* Three capability lanes — progressive disclosure without 13-floor prerequisite */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
              {VERIFIED_CAPABILITY_LANES.map((lane) => (
                <Link
                  key={lane.id}
                  to={`/engage#${lane.id}`}
                  className="rounded border border-[#EDEAE2]/15 bg-[#101216] p-4 hover:border-[#D4A853]/60 transition-colors block"
                >
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D4A853] mb-1">
                    {lane.code}
                  </div>
                  <div className="font-sans text-sm font-semibold text-[#EDEAE2] mb-1.5">
                    {lane.title}
                  </div>
                  <p className="font-sans text-xs text-[#9AA0A8] leading-relaxed">
                    {lane.bounded_deliverable}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 02 RULE — ONE RULE, TWO PARAGRAPHS, ONE INSTRUMENT ─────────── */}
      <section className="py-20 md:py-28 border-b border-[#EDEAE2]/10 bg-[#0D0F13]" id="rule">
        <div className="mx-auto max-w-[1200px] px-6">
          <RevealOnScroll>
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4A853] mb-3">
              01 · Rule
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-normal tracking-tight text-[#EDEAE2] max-w-3xl leading-[1.15]">
              Know what is observed, name what is unknown, never let confidence outrun evidence.
            </h2>
          </RevealOnScroll>

          <RevealOnScroll delay={100}>
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7 space-y-5 font-sans text-base md:text-lg text-[#9AA0A8] leading-relaxed">
                <p className="text-[#EDEAE2]">
                  Seismic is incomplete. Wells are sparse. Models contradict each other. Real capital
                  still depends on the call.
                </p>
                <p>
                  Modern AI fails the same way at larger scale: missing evidence gets replaced with
                  fluent confidence. I build around one rule — know what is observed, name what is
                  unknown, never let confidence outrun evidence. That rule runs on paper, in a basin,
                  and in code.
                </p>
                <p className="text-[#EDEAE2]">
                  In arifOS it is not a slogan: twelve of thirteen floors are instrumented, one is not,
                  and the system reports <em className="not-italic text-[#D4A853]">degraded</em> rather
                  than claiming a pass it cannot prove.
                </p>
              </div>

              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                {EPISTEMIC_CONTRACT.map((item) => (
                  <div
                    key={item.label}
                    className="rounded border border-[#EDEAE2]/10 bg-[#0A0B0D] p-4"
                  >
                    <div className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#D4A853] mb-1.5">
                      {item.label}
                    </div>
                    <p className="font-sans text-xs md:text-sm text-[#EDEAE2]/85 leading-snug">
                      {item.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ── 03 WHAT I HAVE DONE — SUBSURFACE PROOF ─────────────────────── */}
      <section className="py-20 md:py-28 border-b border-[#EDEAE2]/10 bg-[#0A0B0D]" id="wells">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4A853] mb-3">
                02 · What I Have Done
              </div>
              <h2 className="font-display text-3xl md:text-4xl font-normal tracking-tight text-[#EDEAE2]">
                Work in the ground
              </h2>
            </div>
            <Link
              to="/work"
              className="font-mono text-xs uppercase tracking-[0.16em] text-[#D4A853] hover:underline"
            >
              Full work record →
            </Link>
          </div>

          <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9AA0A8]">
            Four discoveries in the Malay Basin, 2017–2025.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PROOF_CASES.map((c) => {
              const d = discoveries.find((x) => x.id === c.id)
              if (!d) return null
              return (
                <article
                  key={d.id}
                  className="rounded border border-[#EDEAE2]/10 bg-[#101216] p-6 flex flex-col justify-between hover:border-[#D4A853]/45 transition-colors"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-3 mb-2">
                      <h3 className="font-sans text-lg font-bold uppercase tracking-wide text-[#EDEAE2]">
                        {d.title}
                      </h3>
                      <span className="font-mono text-xs text-[#D4A853] tabular-nums whitespace-nowrap">
                        {d.year}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9AA0A8] mb-4">
                      {d.location}
                    </p>
                    <p className="font-sans text-sm text-[#EDEAE2]/90 leading-relaxed">
                      {c.outcome}
                    </p>
                    <p className="mt-4 font-mono text-[11px] text-[#9AA0A8]">{c.trail}</p>
                  </div>
                  <div className="pt-4 mt-5 border-t border-[#EDEAE2]/10 flex items-center justify-between gap-2">
                    <Link
                      to="/work"
                      className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4A853] hover:underline"
                    >
                      Read case &amp; evidence →
                    </Link>
                    <span className="font-mono text-[10px] text-[#9AA0A8]">
                      Verified at publication · re-verified quarterly
                    </span>
                  </div>
                </article>
              )
            })}
          </div>

          <p className="mt-8 font-mono text-[11px] leading-relaxed text-[#9AA0A8] max-w-3xl">
            Personal professional contribution — not claims on behalf of PETRONAS. Decision
            lineage, uncertainty, evidence, and withheld boundaries live on{' '}
            <Link to="/work" className="text-[#D4A853] underline underline-offset-4 hover:text-[#E2BC6B]">
              the full work record
            </Link>
            . Verified at publication and re-verified quarterly; claims and their evidence live on the full work record.
          </p>
        </div>
      </section>

      {/* ── 04 WHAT I BUILD — SYSTEMS AS SECONDARY DOORS ───────────────── */}
      <section className="py-20 md:py-28 border-b border-[#EDEAE2]/10 bg-[#0D0F13]" id="systems">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4A853] mb-3">
                03 · What I Build
              </div>
              <h2 className="font-display text-3xl md:text-4xl font-normal tracking-tight text-[#EDEAE2]">
                Systems bounded by evidence
              </h2>
            </div>
            <a
              href="/arifos/"
              className="font-mono text-xs uppercase tracking-[0.16em] text-[#D4A853] hover:underline"
            >
              Open Observatory →
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SYSTEMS.map((sys) => {
              const cardClass =
                'group rounded border border-[#EDEAE2]/10 bg-[#0A0B0D] p-5 hover:border-[#D4A853]/45 transition-colors flex flex-col justify-between'
              const inner = (
                <>
                  <div>
                    <div className="font-sans text-base font-bold text-[#EDEAE2] group-hover:text-[#D4A853] transition-colors">
                      {sys.name}
                      <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#D4A853] font-normal">
                        {sys.role}
                      </span>
                    </div>
                    <p className="mt-2 font-sans text-sm text-[#9AA0A8] leading-relaxed">{sys.desc}</p>
                    <p className="mt-2 font-sans text-xs text-[#EDEAE2]/85 leading-relaxed">
                      {sys.refuses}
                    </p>
                  </div>
                  <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9AA0A8] group-hover:text-[#EDEAE2] transition-colors">
                    {sys.count}
                  </div>
                </>
              )
              return sys.external ? (
                <a key={sys.name} href={sys.href} className={cardClass}>
                  {inner}
                </a>
              ) : (
                <Link key={sys.name} to={sys.href} className={cardClass}>
                  {inner}
                </Link>
              )
            })}
          </div>

          {/* Quiet secondary exploration axes */}
          <div className="mt-10 pt-8 border-t border-[#EDEAE2]/10">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9AA0A8] mb-4">
              Active research surfaces
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {EXPLORE_AXES.map((axis) => (
                <Link
                  key={axis.label}
                  to={axis.to}
                  className="rounded border border-[#EDEAE2]/10 bg-[#0A0B0D]/70 px-4 py-3 hover:border-[#D4A853]/40 transition-colors flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-mono text-xs font-semibold text-[#EDEAE2]">
                      {axis.label}
                    </div>
                    <div className="font-sans text-xs text-[#9AA0A8]">{axis.sub}</div>
                  </div>
                  <span className="font-mono text-xs text-[#D4A853]">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 04 HOW A DECISION MOVES — FIVE STEPS, ONE REAL QUESTION ─────── */}
      <section className="py-20 md:py-28 border-b border-[#EDEAE2]/10 bg-[#0A0B0D]" id="decision">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4A853] mb-3">
                04 · How a decision moves
              </div>
              <h2 className="font-display text-3xl md:text-4xl font-normal tracking-tight text-[#EDEAE2]">
                Five steps, one real question
              </h2>
            </div>
            <Link
              to="/orchestration"
              className="font-mono text-xs uppercase tracking-[0.16em] text-[#D4A853] hover:underline"
            >
              The full operating record →
            </Link>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {DECISION_FLOW.map(([step, line], i) => (
              <li
                key={step}
                className="rounded border border-[#EDEAE2]/10 bg-[#101216] p-4 flex flex-col"
              >
                <div className="font-mono text-[10px] text-[#D4A853] tabular-nums mb-2">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div className="font-sans text-sm font-semibold text-[#EDEAE2] mb-1">{step}</div>
                <p className="font-sans text-xs text-[#9AA0A8] leading-relaxed">{line}</p>
              </li>
            ))}
          </ol>

          <p className="mt-6 font-mono text-[11px] leading-relaxed text-[#9AA0A8] max-w-3xl">
            Every step is a real gate, not a diagram: the question is logged, the ground is sourced,
            the judge can refuse, the scope is bounded, and the receipt is hash-chained. Read the
            mechanism at{' '}
            <Link to="/orchestration" className="text-[#D4A853] underline underline-offset-4 hover:text-[#E2BC6B]">
              /orchestration
            </Link>{' '}
            or check the numbers at{' '}
            <Link to="/facts" className="text-[#D4A853] underline underline-offset-4 hover:text-[#E2BC6B]">
              /facts
            </Link>
            .
          </p>

          <p className="mt-4 font-mono text-[11px] leading-relaxed text-[#9AA0A8] max-w-3xl">
            Live verification record:{' '}
            {entriesLabel ? `${entriesLabel} ledger entries, ` : ''}
            {snap?.receipts?.seal_verified != null
              ? `chain ${snap.receipts.seal_verified ? 'verified' : 'not verified'}, last seal ${lastSeal ?? 'unknown'}${
                  staleHours != null ? `, ${staleHours.toFixed(1)}h stale and labelled as such` : ''
                }`
              : 'seal state unmeasured on this build'}
            .{' '}
            {snap?.kernel.floors_measured != null
              ? `${snap.kernel.floors_measured} of ${snap.kernel.floors_total} governance rules instrumented, ${snap.kernel.floors_unmeasured} unmeasured, none failing`
              : 'rule instrumentation unmeasured on this build'}
            .{' '}
            <Link to="/999/verify" className="text-[#D4A853] underline underline-offset-4 hover:text-[#E2BC6B]">
              inspect the proof chain →
            </Link>
          </p>

          <NowStrip />
        </div>
      </section>

      {/* ── 05 PATHS & SUBORDINATE MACHINE FOOTER ──────────────────────── */}
      <section className="py-16 md:py-20 bg-[#08090C]" id="routes">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-12">
            <Link
              to="/work"
              className="rounded border border-[#EDEAE2]/10 bg-[#0D0F13] p-5 hover:border-[#D4A853]/45 transition-colors block"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9AA0A8] mb-2">
                Understand my work
              </div>
              <div className="font-mono text-xs text-[#EDEAE2] uppercase tracking-wider">
                Wells &amp; evidence →
              </div>
            </Link>
            {/* ALIGNMENT 2026-11-22: /words was the one canon journey door
                (canon/navigation.json primary_links_journey → Read) the homepage
                never offered. RULE 2 wants every core destination within 3 clicks. */}
            <Link
              to="/words"
              className="rounded border border-[#EDEAE2]/10 bg-[#0D0F13] p-5 hover:border-[#D4A853]/45 transition-colors block"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9AA0A8] mb-2">
                Read the writing
              </div>
              <div className="font-mono text-xs text-[#EDEAE2] uppercase tracking-wider">
                Essays &amp; doctrine →
              </div>
            </Link>
            <a
              href="/institution/"
              className="rounded border border-[#EDEAE2]/10 bg-[#0D0F13] p-5 hover:border-[#D4A853]/45 transition-colors block"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9AA0A8] mb-2">
                Work with me
              </div>
              <div className="font-mono text-xs text-[#EDEAE2] uppercase tracking-wider">
                Request a briefing →
              </div>
            </a>
            <Link
              to="/999"
              className="rounded border border-[#EDEAE2]/10 bg-[#0D0F13] p-5 hover:border-[#D4A853]/45 transition-colors block"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9AA0A8] mb-2">
                Verify a claim
              </div>
              <div className="font-mono text-xs text-[#EDEAE2] uppercase tracking-wider">
                Evidence &amp; provenance →
              </div>
            </Link>
            <a
              href="https://mcp.arif-fazil.com/"
              className="rounded border border-[#EDEAE2]/10 bg-[#0D0F13] p-5 hover:border-[#D4A853]/45 transition-colors block"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9AA0A8] mb-2">
                For machines &amp; agents
              </div>
              <div className="font-mono text-xs text-[#EDEAE2] uppercase tracking-wider">
                MCP &amp; /llms.txt →
              </div>
            </a>
          </div>

          <p className="mt-8 font-mono text-[11px] leading-relaxed text-[#9AA0A8] max-w-2xl">
            Personal site of ARIF FAZIL. Views and interpretations are personal unless explicitly
            identified as published institutional material. No confidential subsurface or
            commercial information is presented.
          </p>
        </div>
      </section>
    </div>
  )
}

export default Home
