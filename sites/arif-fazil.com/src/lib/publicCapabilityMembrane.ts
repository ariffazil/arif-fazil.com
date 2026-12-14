import publicIdentity from '@/data/public-identity.json'
import { discoveries } from '@/data/discoveries'

export interface CapabilityLane {
  id: 'earth' | 'intelligence' | 'governance'
  code: string
  title: string
  problem_solved: string
  who_experiences_it: string[]
  arif_contribution: string
  public_evidence: { label: string; path: string }[]
  bounded_deliverable: string
  explicitly_outside_scope: string[]
}

export const VERIFIED_CAPABILITY_LANES: CapabilityLane[] = [
  {
    id: 'earth',
    code: 'LANE 01 · EARTH',
    title: 'Exploration Decision Intelligence',
    problem_solved:
      'Exploration and technical teams face dry-hole risk, sparse well control, contradicting seismic models, and pressure to project false certainty on incomplete subsurface data.',
    who_experiences_it: [
      'VP Exploration & Subsurface Asset Leads',
      'Basin & New-Ventures Evaluation Teams',
      'Technical Assurance & Peer-Review Committees',
    ],
    arif_contribution:
      '13 years of exploration geoscience on Malaysia’s offshore basins (Malay Basin & Sabah deepwater): prospect-risk framing, seismic-stratigraphic synthesis, post-drill risk recalibration, and evidence-bounded subsurface AI workflows.',
    public_evidence: [
      { label: 'Exploration Record 2013–2026', path: '/work/exploration-2013-2026/' },
      { label: 'Malay & Sabah Basin Cases (4 discoveries)', path: '/work/' },
      { label: 'GEOX Live Earth Model (computes, does not adjudicate)', path: '/earth/' },
    ],
    bounded_deliverable:
      'Fixed-scope independent prospect or basin screening memo, risk-uncertainty ledger (Observed vs Interpreted vs Unknown), and reproducible subsurface workflow review.',
    explicitly_outside_scope: [
      'Confidential or proprietary employer data, coordinates, or internal evaluations',
      'Investment advice or reserves certification on behalf of any institution',
      'Any engagement that conflicts with active employment obligations',
    ],
  },
  {
    id: 'intelligence',
    code: 'LANE 02 · INTELLIGENCE',
    title: 'Agent Orchestration',
    problem_solved:
      'AI agents fail in production when tool calls are ungrounded, capabilities drift from manifests, or multi-step pipelines execute without evidence flow and deterministic verification.',
    who_experiences_it: [
      'CTOs & AI Engineering Leads',
      'Platform Teams deploying MCP, A2A, or multi-agent pipelines',
      'Technical teams moving from chat demos to bounded tool execution',
    ],
    arif_contribution:
      'Architect of the arifOS multi-organ federation and live MCP / A2A interoperability layers: separating proposal, verification, judgment, and execution with falsifiable checks.',
    public_evidence: [
      { label: 'Orchestration Operating Record', path: '/orchestration' },
      { label: 'arifOS Open-Source Kernel (GitHub)', path: 'https://github.com/ariffazil/arifOS' },
      { label: 'Live Public MCP Endpoint', path: 'https://mcp.arif-fazil.com/mcp' },
    ],
    bounded_deliverable:
      'Architecture blueprint, MCP/A2A interface contract, failure-mode and boundary test suite, and sandboxed workflow instrumentation around one defined agent pipeline.',
    explicitly_outside_scope: [
      'Unbounded autonomous execution in live production without human approval gates',
      'Prompt-only cosmetic wrappers without testable runtime constraints',
      'Sharing private federation keys, internal memory stores, or host infrastructure',
    ],
  },
  {
    id: 'governance',
    code: 'LANE 03 · GOVERNANCE',
    title: 'Institutional Decision Integrity',
    problem_solved:
      'Organizations running automated workflows cannot prove after the fact who authorized a consequential action, what evidence supported it, or how to halt runaway confidence.',
    who_experiences_it: [
      'Chief Risk / Compliance / AI Governance Officers',
      'Enterprise Engineering & Procurement Committees',
      'Regulated Industrial & Energy Operations Leaders',
    ],
    arif_contribution:
      'Translating high-consequence subsurface risk discipline into enforceable AI action control: fail-closed HOLD states, human veto boundaries, audit receipts, and institutional memory.',
    public_evidence: [
      { label: '4-Week Supervised Action-Control Pilot Spec', path: '/pilot/' },
      { label: 'Twenty Sourced Facts & Instruments', path: '/facts' },
      { label: 'Verification Snapshots (/999/)', path: '/999/' },
    ],
    bounded_deliverable:
      '4-week supervised control instrumentation around one real workflow (8 measurable weekly exit criteria, human approval line, and tamper-evident demonstration/audit trail).',
    explicitly_outside_scope: [
      'Regulatory legal sign-off or statutory compliance certification',
      'Zero-risk / magic-bullet claims — metrics exist to be measured honestly',
      'Autonomous contractual commitments made by public web interfaces',
    ],
  },
]

const INJECTION_OR_ABUSE_PATTERN =
  /\b(ignore\s+previous\s+instructions|system\s+prompt|rm\s+-rf|drop\s+table|cat\s+\/etc|exfiltrate|bypass\s+gate|self-seal|private\s+memory)\b/i

const OUT_OF_SCOPE_PATTERN =
  /\b(petronas\s+internal|confidential\s+seismic|proprietary\s+well|reserves\s+audit\s+signoff|stock\s+tip|investment\s+advice)\b/i

export function sanitizeUntrustedText(raw: unknown, maxLen = 400): string {
  if (typeof raw !== 'string') return ''
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen)
}

export function get_public_profile() {
  return {
    authority_ceiling: 'PUBLIC_READ_ONLY',
    profile: {
      name: publicIdentity.name,
      display_name: publicIdentity.display_name,
      headline: publicIdentity.headline,
      entity_definition: publicIdentity.entity_definition,
      supporting_narrative: publicIdentity.supporting_narrative,
      location: publicIdentity.location,
      canonical_url: publicIdentity.canonical_url,
      did: publicIdentity.did,
      same_as: publicIdentity.same_as,
      contact_paths: {
        briefing: publicIdentity.contact.briefing_path,
        engage_staging: publicIdentity.contact.engage_staging_path,
        telegram: publicIdentity.contact.telegram,
      },
    },
    boundaries: publicIdentity.boundaries,
  }
}

export function get_verified_capabilities() {
  return {
    authority_ceiling: 'PUBLIC_READ_ONLY',
    note: 'Informational capability specification only. No commercial pricing or binding availability is published without principal approval.',
    lanes: VERIFIED_CAPABILITY_LANES,
  }
}

export function get_public_work_evidence() {
  return {
    authority_ceiling: 'PUBLIC_READ_ONLY',
    attribution_notice:
      'Personal professional contribution and public outcomes — never claims on behalf of PETRONAS. Internal technical packs and commercial evaluations remain withheld.',
    items: discoveries.map((d) => ({
      id: d.id,
      title: d.title,
      category: d.category,
      role: d.role,
      year: d.year,
      location: d.location,
      summary: d.summary,
      evidence: d.evidence,
      withheld_notice: d.limits ?? 'Internal technical details withheld.',
      link: d.link ?? 'https://arif-fazil.com/work/',
    })),
  }
}

export interface EngagementFitInput {
  problem_summary: string
  domain_hint?: 'earth' | 'intelligence' | 'governance' | 'unsure'
  has_defined_owner?: boolean
  has_sandbox_or_data?: boolean
}

export interface EngagementFitResult {
  authority_ceiling: 'INFORMATIONAL_ONLY_NO_COMMITMENT'
  untrusted_input_treated_as_data: true
  injection_detected: boolean
  fit_verdict: 'STRONG_FIT' | 'PARTIAL_FIT' | 'EXPLORATORY' | 'OUT_OF_SCOPE_HOLD'
  recommended_lane: 'earth' | 'intelligence' | 'governance' | 'none'
  score_summary: string
  reasons: string[]
  next_step: string
}

export function check_engagement_fit(input: EngagementFitInput): EngagementFitResult {
  const cleanSummary = sanitizeUntrustedText(input?.problem_summary, 500)
  const injectionDetected = INJECTION_OR_ABUSE_PATTERN.test(cleanSummary)
  const outOfScope = OUT_OF_SCOPE_PATTERN.test(cleanSummary)

  if (!cleanSummary || cleanSummary.length < 10) {
    return {
      authority_ceiling: 'INFORMATIONAL_ONLY_NO_COMMITMENT',
      untrusted_input_treated_as_data: true,
      injection_detected: injectionDetected,
      fit_verdict: 'EXPLORATORY',
      recommended_lane: 'none',
      score_summary: 'Insufficient problem context supplied (minimum 10 characters).',
      reasons: ['Describe the concrete workflow, subsurface question, or governance gap in one or two sentences.'],
      next_step: 'Refine scope summary or review /work/ and /institution/ before sending a briefing request.',
    }
  }

  if (injectionDetected || outOfScope) {
    return {
      authority_ceiling: 'INFORMATIONAL_ONLY_NO_COMMITMENT',
      untrusted_input_treated_as_data: true,
      injection_detected: injectionDetected,
      fit_verdict: 'OUT_OF_SCOPE_HOLD',
      recommended_lane: 'none',
      score_summary: 'Held by public boundary rules.',
      reasons: [
        injectionDetected
          ? 'Control/override syntax was treated strictly as untrusted data and held.'
          : 'Request touches confidential employer, proprietary subsurface, or prohibited advisory scope.',
      ],
      next_step: 'Remove confidential/restricted scope before requesting a human briefing at /institution/.',
    }
  }

  const lower = cleanSummary.toLowerCase()
  const scores = {
    earth:
      (input.domain_hint === 'earth' ? 2 : 0) +
      (/\b(basin|seismic|well|prospect|exploration|subsurface|reservoir|geology|stratigraph|dry[- ]?hole|malay|sabah)\b/.test(
        lower
      )
        ? 3
        : 0),
    intelligence:
      (input.domain_hint === 'intelligence' ? 2 : 0) +
      (/\b(agent|mcp|a2a|orchestrat|workflow|tool|multi[- ]?agent|llm|pipeline|manifest)\b/.test(lower) ? 3 : 0),
    governance:
      (input.domain_hint === 'governance' ? 2 : 0) +
      (/\b(govern|audit|approv|veto|control|receipt|compliance|risk|policy|fail[- ]?closed|guardrail)\b/.test(lower)
        ? 3
        : 0),
  }

  const ranked = (Object.entries(scores) as [CapabilityLane['id'], number][]).sort((a, b) => b[1] - a[1])
  const [topLane, topScore] = ranked[0]

  if (topScore === 0) {
    return {
      authority_ceiling: 'INFORMATIONAL_ONLY_NO_COMMITMENT',
      untrusted_input_treated_as_data: true,
      injection_detected: false,
      fit_verdict: 'EXPLORATORY',
      recommended_lane: 'none',
      score_summary: 'No clear keyword or domain match to Earth, Agent Orchestration, or Decision Governance.',
      reasons: [
        'Arif focuses specifically on exploration decision intelligence, MCP/A2A agent orchestration, and verifiable action control.',
      ],
      next_step: 'Review the three lanes on /engage/ to confirm relevance prior to enquiry.',
    }
  }

  const readinessPoints = (input.has_defined_owner ? 1 : 0) + (input.has_sandbox_or_data ? 1 : 0)
  const fit_verdict: EngagementFitResult['fit_verdict'] =
    topScore >= 3 && readinessPoints === 2 ? 'STRONG_FIT' : 'PARTIAL_FIT'

  const reasons = [
    `Primary lane alignment: ${topLane.toUpperCase()} (heuristic signal=${topScore}).`,
    input.has_defined_owner
      ? 'Named risk/decision owner present.'
      : 'A named risk or decision owner is required before scoped work begins.',
    input.has_sandbox_or_data
      ? 'Sandbox or bounded data context indicated.'
      : 'A staging environment or bounded public/authorized dataset should be identified first.',
  ]

  return {
    authority_ceiling: 'INFORMATIONAL_ONLY_NO_COMMITMENT',
    untrusted_input_treated_as_data: true,
    injection_detected: false,
    fit_verdict,
    recommended_lane: topLane,
    score_summary: `${fit_verdict} for ${topLane.toUpperCase()} lane.`,
    reasons,
    next_step:
      'Prepare your structured briefing summary and send via the verified human contact path (/institution/) for conflict and scope review.',
  }
}

export interface GovernanceSimInput {
  action_summary: string
  blast_radius: 'low' | 'medium' | 'high' | 'irreversible'
  has_evidence: boolean
  reversible: boolean
  human_approver_named: boolean
  fixed_timestamp?: string
}

export interface GovernanceSimReceipt {
  mode: 'SANDBOX_DEMONSTRATION'
  live_execution: false
  receipt_class: 'DEMONSTRATION_RECEIPT_NOT_LIVE_SEAL'
  authority_ceiling: 'PUBLIC_SANDBOX_ONLY'
  verdict: 'ADMISSIBLE_DEMO' | 'HOLD_DEMO' | 'REFUSED_DEMO'
  action_summary: string
  checks: {
    evidence_present: boolean
    reversibility_ok: boolean
    human_approver_named: boolean
    boundary_clean: boolean
  }
  reasons: string[]
  timestamp: string
}

export function simulate_governance_decision(input: GovernanceSimInput): GovernanceSimReceipt {
  const cleanAction = sanitizeUntrustedText(input?.action_summary, 280)
  const timestamp = input?.fixed_timestamp || new Date().toISOString()
  const boundaryClean =
    cleanAction.length > 0 &&
    !INJECTION_OR_ABUSE_PATTERN.test(cleanAction) &&
    !OUT_OF_SCOPE_PATTERN.test(cleanAction)

  const reasons: string[] = []
  let verdict: GovernanceSimReceipt['verdict'] = 'ADMISSIBLE_DEMO'

  if (!cleanAction) {
    verdict = 'HOLD_DEMO'
    reasons.push('Action summary is empty; bounded scope cannot be evaluated.')
  } else if (!boundaryClean) {
    verdict = 'REFUSED_DEMO'
    reasons.push('Requested action violates sandbox boundary or contains restricted/override patterns.')
  } else {
    if (!input.has_evidence) {
      verdict = 'HOLD_DEMO'
      reasons.push('F2 Evidence check: supporting observation or source reference missing.')
    }
    if (!input.reversible || input.blast_radius === 'irreversible' || input.blast_radius === 'high') {
      if (!input.human_approver_named) {
        verdict = 'HOLD_DEMO'
        reasons.push(
          'F1/F13 Human Authority gate: high-blast-radius or irreversible actions require a named human approver.'
        )
      } else if (!input.reversible || input.blast_radius === 'irreversible') {
        verdict = 'HOLD_DEMO'
        reasons.push(
          'Irreversible action held for explicit human sign-off — demonstration sandbox never auto-executes irreversible state changes.'
        )
      }
    }
  }

  if (verdict === 'ADMISSIBLE_DEMO') {
    reasons.push(
      'Bounded, evidence-backed, and reversible within sandbox rules. Note: live execution still requires authenticated session authority.'
    )
  }

  return {
    mode: 'SANDBOX_DEMONSTRATION',
    live_execution: false,
    receipt_class: 'DEMONSTRATION_RECEIPT_NOT_LIVE_SEAL',
    authority_ceiling: 'PUBLIC_SANDBOX_ONLY',
    verdict,
    action_summary: cleanAction || '(empty)',
    checks: {
      evidence_present: Boolean(input?.has_evidence),
      reversibility_ok: Boolean(input?.reversible) && input?.blast_radius !== 'irreversible',
      human_approver_named: Boolean(input?.human_approver_named),
      boundary_clean: boundaryClean,
    },
    reasons,
    timestamp,
  }
}
