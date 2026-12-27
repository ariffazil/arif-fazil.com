import { Link } from 'react-router-dom'
import { PageMeta } from '@/components/PageMeta'

/**
 * Facts — 20 atomic, dated, sourced statements.
 * This page is RAG substrate: each entry carries one number, one date, and one evidence link.
 * Nothing here is a claim without an instrument. Where the system does not know, it says so.
 */

interface Fact {
  id: string
  claim: string
  number: string
  date: string
  source: string
  sourceLabel: string
  external?: boolean
}

const FACTS: Fact[] = [
  {
    id: 'F-01',
    claim:
      'Arif Fazil has worked 13 years in exploration geoscience on Malaysian basins, from 2013 to 2026, inside PETRONAS Carigali in Kuala Lumpur. The career record is published as a web artifact with every milestone tied to a document, not a CV summary.',
    number: '13 years',
    date: '2013–2026',
    source: '/work/exploration-2013-2026/',
    sourceLabel: 'career artifact',
  },
  {
    id: 'F-02',
    claim:
      'BEKANTAN-1, drilled in 2024, is recorded as the shallowest flowing oil discovery in the Malay Basin. The case file separates what was observed in the well from what was interpreted afterwards, so a reader can test the call.',
    number: '1 discovery',
    date: '2024',
    source: '/work',
    sourceLabel: 'wells & evidence',
  },
  {
    id: 'F-03',
    claim:
      'LEBAH EMAS-1 (2025) is a wildcat discovery in Block PM6/12, offshore Peninsular Malaysia, drilled May-June 2025. PETRONAS Activity Outlook 2026-2028, page 35, records a new geological play near the mature Duyong field and a comparison with structures in Vietnam. Role and the working interval count are a personal record, not in that publication.',
    number: '1 discovery',
    date: '2025',
    source: '/work',
    sourceLabel: 'wells & evidence',
  },
  {
    id: 'F-04',
    claim:
      'BUNGA TASBIH-1 found commercial oil in post-rift sands and forced a recalibration of syn-rift risk across the margin. It is published as a learning case, not a triumph: what changed in the model matters more than the result.',
    number: '1 recalibration',
    // 2026-12-16: 2009 had no source; site data says 2020 (discoveries.ts) and 2024 (portfolio.ts,
    // likely the MBR+ award year). Year withheld until a primary record confirms it.
    date: 'year unconfirmed',
    source: '/work',
    sourceLabel: 'wells & evidence',
  },
  {
    id: 'F-05',
    claim:
      'arifOS enforces 13 constitutional floors, F1 to F13, before any machine action is admitted. The floors are written law with evidence mappings, not principles: each one names what it refuses and who may override it.',
    number: '13 floors',
    date: 'ratified 2026',
    source: '/laws/',
    sourceLabel: 'F1–F13',
  },
  {
    id: 'F-06',
    claim:
      'On 29 November 2026 the kernel measured 12 of its 13 floors and reported F6, human readiness, as unmeasured. An unmeasured floor is a HOLD, not a pass. The health endpoint publishes that gap rather than smoothing it.',
    number: '12 of 13 measured',
    date: '2026-11-29',
    source: '/arifos/',
    sourceLabel: 'Observatory',
  },
  {
    id: 'F-07',
    claim:
      'The federation runs seven organs: arifOS for judgment, AAA for attention, A-FORGE for execution, GEOX for earth, WEALTH for capital, WELL for vitality, and arifFlow for metabolism. Each has a declared authority and a public surface.',
    number: '7 organs',
    date: '2026-11-29',
    source: '/.well-known/arifos-federation.json',
    sourceLabel: 'federation manifest',
  },
  {
    id: 'F-08',
    claim:
      'arifOS exposes nine canonical verbs over MCP: init, observe, think, route, memory, judge, forge, seal and report. The order is the governance order. Execution is only reachable after judgment, and sealing is never available to the author alone.',
    number: '9 verbs',
    date: '2026-11-18',
    source: '/human',
    sourceLabel: 'agent contract',
  },
  {
    id: 'F-09',
    claim:
      'The public verifier at /999/verify read 79 canonical ledger entries with a verified hash chain and head sequence 62. It also published its own violation: the last seal was 294.4 hours old against a 168-hour freshness bound. A verifier that hides its staleness is not a verifier.',
    number: '79 canonical entries',
    date: '2026-11-29',
    source: '/999/verify',
    sourceLabel: 'public verifier',
  },
  {
    id: 'F-10',
    claim:
      'In the witness ledger snapshot of 21 November 2026, the reality claim gate held 3,443 logged verdicts, with narrative-emitted-as-observation the largest class at 1,609. It classifies sentences that claim observation without evidence. It flags them; it does not yet block them.',
    number: '3,443 verdicts',
    date: '2026-11-21 (snapshot)',
    source: '/ledger/ledger.json',
    sourceLabel: 'witness ledger',
  },
  {
    id: 'F-11',
    claim:
      'The witness ledger publishes six named defects in its own system, each with evidence, consequence and owner. One example: the output gate recorded 3,443 verdicts and 0 blocks, because blocking is disabled. A defect list that stays empty is treated as a sign the audit stopped running.',
    number: '6 defects',
    date: '2026-11-21 (snapshot)',
    source: '/ledger/ledger.json',
    sourceLabel: 'witness ledger',
  },
  {
    id: 'F-12',
    claim:
      'arifFlow measured a verify-to-execute quotient of 1.05 on 29 November 2026, with an all-steps quotient of 1.11 and a FLOWING vector constellation. The gap matters: read-only steps are excluded from the denominator, and that definitional split is published beside the number, not hidden.',
    number: 'FQ 1.05',
    date: '2026-11-29',
    source: '/arifos/',
    sourceLabel: 'Observatory',
  },
  {
    id: 'F-13',
    claim:
      'A-FORGE refuses to mutate external state without two things: the identifier of a seal verdict, and the hash of the exact action that was judged. Change one byte of the action and the hash no longer matches.',
    number: '2 gates',
    date: '2026-11-18',
    source: '/laws/',
    sourceLabel: 'authority envelope',
  },
  {
    id: 'F-14',
    claim:
      'Authority in this system never widens itself. An agent may propose, verify or execute inside a granted scope; only the human at F13 may extend that scope. Reading the site grants no authority at all.',
    number: '1 sovereign veto',
    date: '2026-11-14',
    source: '/arif/',
    sourceLabel: 'sovereign seat',
  },
  {
    id: 'F-15',
    claim:
      'The site publishes 133 public surfaces in a machine-readable catalog, each with a route and a role. The catalog exists so an agent can tell a live page from a redirect from a retired hostname without guessing.',
    number: '133 surfaces',
    date: '2026-11-29',
    source: '/surfaces.json',
    sourceLabel: 'surface catalog',
  },
  {
    id: 'F-16',
    claim:
      'The sitemap lists 130 canonical URLs. Editorial commentary is deliberately not weighted above the professional record, so a crawler reaches the field evidence before it reaches an opinion column.',
    number: '130 URLs',
    date: '2026-11-29',
    source: '/sitemap.xml',
    sourceLabel: 'sitemap',
  },
  {
    id: 'F-17',
    claim:
      'MakcikGPT carries 65 published articles in Bahasa Melayu on sovereignty, governance and technology accountability. It is editorial writing in a civic voice. It is filed behind one door and is not the professional identity contract.',
    number: '65 articles',
    date: '2026-11-29',
    source: '/world/makcikgpt/',
    sourceLabel: 'editorial index',
  },
  {
    id: 'F-18',
    claim:
      'The federation exposes a Model Context Protocol endpoint at mcp.arif-fazil.com, speaking the 2026-07-28 revision, with backwards compatibility declared. The declaration is public, so a client can verify conformance instead of trusting a claim.',
    number: '1 MCP revision',
    date: '2026-11-18',
    source: '/.well-known/mcp.json',
    sourceLabel: 'MCP declaration',
  },
  {
    id: 'F-19',
    claim:
      'The sovereign identity is anchored to a decentralized identifier, did:web:arif-fazil.com, with a published DID document and a signing key. Identity is not asserted in prose alone; it resolves at a URL.',
    number: '1 DID',
    date: '2026-11-18',
    source: '/.well-known/did.json',
    sourceLabel: 'DID document',
  },
  {
    id: 'F-20',
    claim:
      'Every claim on the portfolio carries one of four truth classes: observed, interpreted, unknown or hold. The classes are published beside the claim, so a reader can see the distance between evidence and inference instead of inferring it.',
    number: '4 truth classes',
    date: '2026-11-21',
    source: '/work/exploration-2013-2026/evidence/',
    sourceLabel: 'evidence ledger',
  },
  {
    id: 'F-21',
    claim:
      'PUTERI BASEMENT-1, 2017, originated a fractured granite basement play test in the Malay Basin. While the crystalline basement tested water-bearing (calibrating charge and top-seal risk bounds), overlying K-5 sandstone reservoirs discovered commercial hydrocarbons.',
    number: '1 play test',
    date: '2017',
    source: '/earth/malay-basin/',
    sourceLabel: 'Malay Basin map',
  },
]

export function Facts() {
  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#EDEAE2]">
      <PageMeta
        title="Facts — 21 dated, sourced statements about Arif Fazil and arifOS"
        description="Twenty-one atomic facts on the exploration record and the governed agent federation: each with one number, one date, and one evidence link. Raw material for verification and retrieval."
        path="/facts"
      />

      <div className="mx-auto max-w-[900px] px-6 py-16 md:py-24">
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4A853] mb-4">
          Facts · dated · sourced
        </div>
        <h1 className="font-sans font-bold uppercase tracking-[0.02em] leading-[0.98] text-[#EDEAE2]" style={{ fontSize: 'clamp(2.2rem, 5.6vw, 4rem)' }}>
          Twenty-one facts
        </h1>
        <p className="mt-5 max-w-2xl font-display text-lg md:text-xl text-[#EDEAE2]/80 leading-[1.5]">
          Each line carries one number, one date, and one link to where it can be checked. Where the
          system does not know, the line says so. Nothing here is rounded up.
        </p>

        <ol className="mt-12 space-y-0 divide-y divide-[#EDEAE2]/10 border-y border-[#EDEAE2]/10">
          {FACTS.map((f) => (
            <li key={f.id} className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6">
              <div className="md:col-span-1 font-mono text-[11px] text-[#D4A853]">{f.id}</div>
              <div className="md:col-span-8">
                <p className="font-sans text-base text-[#EDEAE2]/90 leading-relaxed">{f.claim}</p>
                <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#9AA0A8]">
                  {f.number} · {f.date}
                </div>
              </div>
              <div className="md:col-span-3 md:text-right">
                {f.external ? (
                  <a href={f.source} className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#D4A853] hover:underline">
                    {f.sourceLabel} →
                  </a>
                ) : (
                  <Link to={f.source} className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#D4A853] hover:underline">
                    {f.sourceLabel} →
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/orchestration" className="font-mono text-xs uppercase tracking-[0.14em] text-[#0A0B0D] bg-[#D4A853] px-4 py-2 rounded hover:bg-[#E2BC6B] transition-colors">
            How the system runs →
          </Link>
          <Link to="/999" className="font-mono text-xs uppercase tracking-[0.14em] text-[#EDEAE2] border border-[#EDEAE2]/25 px-4 py-2 rounded hover:border-[#D4A853]/60 transition-colors">
            Verify a claim →
          </Link>
        </div>

        <p className="mt-8 font-mono text-[11px] leading-relaxed text-[#9AA0A8]/75">
          Counts change. Every number above carries the date it was observed; machine-readable form
          lives in <a href="/data/now.json" className="text-[#D4A853] hover:underline">/data/now.json</a>.
          Last reviewed 2026-11-29. Counts carry the instrument and the date they were read.
        </p>
      </div>
    </div>
  )
}

export default Facts