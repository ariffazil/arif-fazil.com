#!/usr/bin/env node
/**
 * generate-discovery.cjs — Single source of truth for sitemap + llms parity.
 *
 * Reads src/data/essays.json and regenerates discovery surfaces:
 *   - public/sitemap.xml  (under /world/makcikgpt/, NOT /wealth/makcikgpt/)
 *   - public/llms.txt     (compact professional map; MakcikGPT is Optional pointer)
 *   - public/llms.json    (route_roles + related_sites + machine_surfaces)
 *   - public/page.json    (machine-readable site overview)
 * Article headlines belong in feed.xml / llms-full.txt, not the start-here map.
 *
 * Single Source of Truth rule (F4 CLARITY):
 *   - essays.json → scripts/lib/makcik-source.cjs → page (React) + feed.xml
 *                    + sitemap.xml + llms.{txt,json} + page.json
 *                    + makcikgpt-md/index.html
 *
 * The canonical subset (BM + onsite under /world/makcikgpt/) is owned
 * exclusively by makcik-source.cjs. This script is a renderer only.
 *
 * Run from site root:  node scripts/generate-discovery.cjs
 * Output:              public/{sitemap.xml, llms.txt, llms.json, page.json}
 *                      (also copies llms.json + page.json to the site root
 *                       for vite root-served parity)
 */

const fs = require("fs");
const path = require("path");
const {
  getMakcikSource,
  SITE_ROOT,
} = require("./lib/makcik-source.cjs");

const SITE_BASE = "https://arif-fazil.com";
const CANONICAL_LANDING = `${SITE_BASE}/world/makcikgpt/`;
const LLMS_TXT_PATH = `${SITE_BASE}/llms.txt`;

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

// ── sitemap.xml ─────────────────────────────────────────────────────────
function buildSitemap(pieces) {
  const urls = [
    // L0 & Identity / Engagement
    { loc: `${SITE_BASE}/`, priority: 1.0, changefreq: "weekly", lastmod: "2026-11-29" },
    { loc: `${SITE_BASE}/orchestration`, priority: 0.95, changefreq: "monthly", lastmod: "2026-11-29" },
    { loc: `${SITE_BASE}/facts`, priority: 0.9, changefreq: "monthly", lastmod: "2026-11-29" },
    { loc: `${SITE_BASE}/about`, priority: 0.9, changefreq: "monthly" },
    { loc: `${SITE_BASE}/pilot/`, priority: 0.9, changefreq: "weekly" },
    { loc: `${SITE_BASE}/institution/`, priority: 0.9, changefreq: "monthly" },
    { loc: `${SITE_BASE}/human/`, priority: 0.85, changefreq: "monthly" },
    { loc: `${SITE_BASE}/privacy/`, priority: 0.6, changefreq: "yearly", lastmod: "2026-11-14" },

    // Room 1: Earth (hub first, then the family rail order, then the JMG reference viewer, then the PDF)
    { loc: `${SITE_BASE}/earth/`, priority: 0.9, changefreq: "monthly", lastmod: "2026-11-28" },
    // W3f 2026-12-10: the seven-step learning path. Static, no JS, every claim VERIFIED in the ledger.
    { loc: `${SITE_BASE}/earth/learn/`, priority: 0.85, changefreq: "monthly", lastmod: "2026-12-10" },
    { loc: `${SITE_BASE}/earth/malay-basin/`, priority: 0.85, changefreq: "monthly", lastmod: "2026-11-28" },
    { loc: `${SITE_BASE}/earth/malay-basin-cross-section.html`, priority: 0.8, changefreq: "monthly", lastmod: "2026-11-28" },
    { loc: `${SITE_BASE}/earth/kinabalu-basin/`, priority: 0.85, changefreq: "monthly", lastmod: "2026-11-28" },
    { loc: `${SITE_BASE}/earth/kinabalu-cross-section.html`, priority: 0.8, changefreq: "monthly", lastmod: "2026-11-28" },
    { loc: `${SITE_BASE}/earth/borneo-sections.html`, priority: 0.8, changefreq: "monthly", lastmod: "2026-11-28" },
    { loc: `${SITE_BASE}/earth/sabah-observatory/`, priority: 0.85, changefreq: "monthly", lastmod: "2026-11-28" },
    // /earth/macrostrat-ingestion/ is not listed: that page is noindex,nofollow by design
    // (JMG reuse permission UNKNOWN — its own audit drawer says so), and a sitemap must
    // not list a noindex page. It stays reachable from the hub and the family rail.
    // site-zen 2026-12-09, gap G10.
    { loc: `${SITE_BASE}/earth/carbonate-provinces/`, priority: 0.7, changefreq: "monthly", lastmod: "2026-12-07" },
    { loc: `${SITE_BASE}/earth/lifecycle/`, priority: 0.7, changefreq: "monthly", lastmod: "2026-11-28" },
    { loc: `${SITE_BASE}/earth/jmg-reference.html`, priority: 0.8, changefreq: "monthly", lastmod: "2026-12-09" },
    { loc: `${SITE_BASE}/earth/kinabalu-basin.pdf`, priority: 0.7, changefreq: "monthly", lastmod: "2026-11-18" },

    // Room 2: Economics & Wealth (Coupled Sovereign-Corporate + Live Boards)
    { loc: `${SITE_BASE}/economics/`, priority: 0.9, changefreq: "daily" },
    { loc: `${SITE_BASE}/economics/briefing/`, priority: 0.9, changefreq: "daily" },
    { loc: `${SITE_BASE}/world/economics/`, priority: 0.8, changefreq: "daily" },
    { loc: `${SITE_BASE}/wealth/malaysia/`, priority: 0.9, changefreq: "weekly", lastmod: "2026-11-28" },
    { loc: `${SITE_BASE}/petronas/`, priority: 0.9, changefreq: "weekly" },
    { loc: `${SITE_BASE}/world/economics/klci/`, priority: 0.85, changefreq: "daily" },
    { loc: `${SITE_BASE}/world/economics/usdmyr/`, priority: 0.85, changefreq: "daily" },
    { loc: `${SITE_BASE}/gold/`, priority: 0.85, changefreq: "daily" },
    { loc: `${SITE_BASE}/oil/`, priority: 0.85, changefreq: "daily" },
    { loc: `${SITE_BASE}/gas/`, priority: 0.85, changefreq: "daily" },

    // Room 3: World, Shadow Atlases, Geopolitics & 2027 Forecast
    { loc: `${SITE_BASE}/world/`, priority: 0.8, changefreq: "daily" },
    { loc: `${SITE_BASE}/world/petronas/shadow/`, priority: 0.85, changefreq: "weekly" },
    { loc: `${SITE_BASE}/world/petronas/shadow/tengku-muhammad-taufik/`, priority: 0.55, changefreq: "weekly", lastmod: "2026-11-28" },
    { loc: `${SITE_BASE}/world/politics/`, priority: 0.7, changefreq: "monthly" },
    { loc: `${SITE_BASE}/world/politics/shadow/`, priority: 0.5, changefreq: "monthly" },
    { loc: `${SITE_BASE}/world/politics/shadow/anwar-ibrahim/`, priority: 0.45, changefreq: "monthly" },
    { loc: `${SITE_BASE}/world/politics/shadow/mahathir-mohamad/`, priority: 0.45, changefreq: "monthly", lastmod: "2026-11-28" },
    { loc: `${SITE_BASE}/world/politics/ns-election/`, priority: 0.8, changefreq: "weekly" },
    { loc: `${SITE_BASE}/world/politics/ns-election/compare/`, priority: 0.75, changefreq: "weekly" },
    { loc: `${SITE_BASE}/world/politics/ns-election/playbook/`, priority: 0.75, changefreq: "weekly" },
    { loc: `${SITE_BASE}/world/ai/shadow/`, priority: 0.8, changefreq: "weekly" },
    { loc: `${SITE_BASE}/world/2027/`, priority: 0.85, changefreq: "monthly", lastmod: "2026-09-18" },
    { loc: `${SITE_BASE}/world/2027/malaysia/`, priority: 0.8, changefreq: "monthly", lastmod: "2026-09-18" },
    { loc: `${SITE_BASE}/world/2027/receipts/`, priority: 0.75, changefreq: "monthly", lastmod: "2026-09-18" },
    { loc: `${SITE_BASE}/world/2027/ai-agents-2027-dossier.pdf`, priority: 0.7, changefreq: "monthly", lastmod: "2026-09-18" },

    // Room 4: Words (Essays, Doctrine, Constitution, Wiki & Papers)
    { loc: `${SITE_BASE}/words/`, priority: 0.85, changefreq: "weekly" },
    { loc: `${SITE_BASE}/words/writing/`, priority: 0.85, changefreq: "weekly" },
    { loc: `${SITE_BASE}/words/doctrine/`, priority: 0.9, changefreq: "monthly" },
    { loc: `${SITE_BASE}/words/constitution/`, priority: 0.85, changefreq: "monthly" },
    { loc: `${SITE_BASE}/words/wiki/`, priority: 0.75, changefreq: "monthly" },
    { loc: `${SITE_BASE}/words/papers/`, priority: 0.8, changefreq: "monthly", lastmod: "2026-11-28" },
    { loc: `${SITE_BASE}/words/papers/reality-engineering/`, priority: 0.8, changefreq: "monthly", lastmod: "2026-11-28" },
    { loc: `${SITE_BASE}/witness-theory/`, priority: 0.8, changefreq: "weekly", lastmod: "2026-11-18" },
    { loc: `${SITE_BASE}/laws/`, priority: 0.85, changefreq: "monthly", lastmod: "2026-11-18" },
    { loc: `${SITE_BASE}/charter/`, priority: 0.7, changefreq: "monthly", lastmod: "2026-11-18" },

    // Room 5: Work & Exploration Portfolio
    { loc: `${SITE_BASE}/work/`, priority: 0.85, changefreq: "monthly" },
    { loc: `${SITE_BASE}/work/exploration-2013-2026/`, priority: 0.85, changefreq: "monthly", lastmod: "2026-10-02" },
    { loc: `${SITE_BASE}/work/exploration-2013-2026/evidence/`, priority: 0.75, changefreq: "monthly", lastmod: "2026-10-02" },
    { loc: `${SITE_BASE}/work/exploration-2013-2026/portfolio.pdf`, priority: 0.7, changefreq: "monthly", lastmod: "2026-10-02" },
    { loc: `${SITE_BASE}/work/missions/`, priority: 0.8, changefreq: "monthly", lastmod: "2026-11-28" },

    // Room 6: Constitutional Kernel, Map, Proof & Verification
    { loc: `${SITE_BASE}/000/`, priority: 0.7, changefreq: "monthly" },
    { loc: `${SITE_BASE}/sanctuary/`, priority: 0.7, changefreq: "monthly", lastmod: "2026-11-18" },
    { loc: `${SITE_BASE}/999/`, priority: 0.7, changefreq: "monthly" },
    { loc: `${SITE_BASE}/verify/`, priority: 0.7, changefreq: "weekly", lastmod: "2026-11-18" },
    { loc: `${SITE_BASE}/ledger`, priority: 0.8, changefreq: "weekly", lastmod: "2026-09-20" },
    { loc: `${SITE_BASE}/receipts/`, priority: 0.7, changefreq: "weekly", lastmod: "2026-11-18" },
    { loc: `${SITE_BASE}/arifos/`, priority: 0.75, changefreq: "monthly" },
    { loc: `${SITE_BASE}/federation/`, priority: 0.75, changefreq: "monthly", lastmod: "2026-11-18" },
    { loc: `${SITE_BASE}/discovery/`, priority: 0.7, changefreq: "monthly", lastmod: "2026-11-18" },
    { loc: `${SITE_BASE}/map/`, priority: 0.85, changefreq: "weekly", lastmod: "2026-11-28" },
    { loc: `${SITE_BASE}/machine/`, priority: 0.6, changefreq: "monthly", lastmod: "2026-11-18" },
    { loc: `${SITE_BASE}/machines/`, priority: 0.6, changefreq: "monthly", lastmod: "2026-11-18" },
  ];
  // Canonical landing first, then every onsite BM piece (M-series)
  urls.push({ loc: CANONICAL_LANDING, priority: 0.5, changefreq: "weekly" });
  for (const p of pieces) {
    urls.push({
      loc: `${SITE_BASE}${p.dest.path}`,
      priority: 0.3,
      changefreq: "yearly",
    });
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Human Surface -->
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${
      u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""
    }
  </url>`,
  )
  .join("\n")}
</urlset>
`;
}

// ── llms.txt (compact professional map; civic index is Optional pointer) ─────
function buildLlmsTxt(_pieces) {
  // Canonical llms.txt is a curated professional and machine discovery map.
  // MakcikGPT articles live in feed.xml + /llms-full.txt + /world/makcikgpt/.
  return `# arif-fazil.com

> Arif Fazil is an exploration geoscientist (13 years, offshore Malaysia) and the builder of arifOS, a governed federation of AI agents with judges, verifiers and sealed receipts.
> Thirteen years reading incomplete Earth data. Four Malay Basin exploration discoveries. Seven AI systems with a judge that is allowed to say no.

This file is a curated map, not a sitemap and not a permission grant. Convention: llmstxt.org (not a ratified standard). Full dump: /llms-full.txt.
Ditempa Bukan Diberi — forged, not given.

## Human Navigation
Brand: ARIF FAZIL
Primary hubs:
- Earth: https://arif-fazil.com/earth
- Words: https://arif-fazil.com/words
- World: https://arif-fazil.com/world
- Work: https://arif-fazil.com/work

## Start Here (Three Human Doors)
- [Orchestration](https://arif-fazil.com/orchestration): How one request becomes an audited action — seven organs, thirteen floors, one sealed receipt.
- [Facts](https://arif-fazil.com/facts): Twenty-one dated, sourced statements with a number and an evidence link each.
- [Ground / Earth](https://arif-fazil.com/earth/): Source-linked Earth model (GEOX). Computes. Does not adjudicate.
- [Systems / Governance](https://arif-fazil.com/arifos/): Governance kernel — judge before execute. Not a model.
- [Writing / Words](https://arif-fazil.com/words/): Essays, derivations, and doctrine.
- [Core Laws](https://arif-fazil.com/laws/): Ratified F1–F13 constitutional floors and evidence mappings.
- [Sovereign anchor](https://arif-fazil.com/arif/): The human seat — F13 veto, the contract, and the boundary every agent reads before acting.
- [About](https://arif-fazil.com/about): Who Arif is.
- [Agent contract](https://arif-fazil.com/human): What you may retrieve, what requires approval.
- [Briefing](https://arif-fazil.com/institution/): Human / institutional engagement path.
- [Design Partner Pilot](https://arif-fazil.com/pilot/): 4-week supervised AI action control around your agent workflow — eight measurable criteria, receipt chain.
- [Policy](https://arif-fazil.com/policy.json): Public limits and human veto.
- [Identity](https://arif-fazil.com/.well-known/identity.json): Person record + DID.

## Read-only resources
- [Earth / GEOX](https://arif-fazil.com/earth/): Live source-linked Earth model. Computes. Does not adjudicate.
- [Selected work](https://arif-fazil.com/work/): Wells and systems, with withheld-material notes.
- [Exploration 2013–2026](https://arif-fazil.com/work/exploration-2013-2026/): Web-native career artifact — thirteen years of offshore exploration geoscience, evidence-tagged.
- [Portfolio evidence ledger](https://arif-fazil.com/work/exploration-2013-2026/evidence/): Every claim tagged by truth class and publication class.
- [arifOS](https://arif-fazil.com/arifos/): Governance layer — judge before execute. Not a model.
- [Verification](https://arif-fazil.com/999/): Evidence snapshots, not self-issued certificates.
- [Core Laws](https://arif-fazil.com/laws/): F1–F13 constitutional floors.

## Agent connection
- [MCP declaration](https://arif-fazil.com/.well-known/mcp.json)
- [Agent contract JSON](https://arif-fazil.com/.well-known/agent.json)
- [MCP endpoint](https://mcp.arif-fazil.com/mcp) (streamable HTTP, MCP protocol 2026-07-28; backwards-compatible to 2025-11-25)
- Canonical 9 tools: arif_init, arif_observe, arif_think, arif_route, arif_memory, arif_judge, arif_forge, arif_seal, arif_report

## Safety boundaries
- No authority is delegated by reading this site.
- Public surfaces are informational unless a capability file explicitly states otherwise.
- State-changing operations require authenticated authorization and explicit human approval (Floor F1–F13).
- Do not infer private, confidential, or employer information.
- Public A2A is at https://aaa.arif-fazil.com/a2a (POST, A2A-Version: 1.0). It routes; it does not judge.

## Contact
- [Email](mailto:arifbfazil@gmail.com)
- [GitHub](https://github.com/ariffazil)
- Three-link offer: [who](https://github.com/ariffazil) · [GEOX](https://github.com/ariffazil/GEOX) · [arifOS](https://github.com/ariffazil/arifOS)

## Optional — Tulisan peribadi (editorial)
Personal writing and civic commentary: [MakcikGPT](https://arif-fazil.com/world/makcikgpt/). Editorial, not the professional identity contract, and deliberately not weighted above the field record.
Canonical landing: ${CANONICAL_LANDING}
Voice card: https://arif-fazil.com/world/makcikgpt/soul.md
Index: https://arif-fazil.com/feed.xml (RSS) and https://arif-fazil.com/llms-full.txt (full dump).

## Words subpages
- [Words / Essays](https://arif-fazil.com/words/): Long-form essays by Arif Fazil — formal derivations, philosophical treatises. The civic column (MakcikGPT) lives at /world/makcikgpt/. (/words/essays/ is an alias of /words/.)
- [Words / Wiki & Knowledge](https://arif-fazil.com/words/wiki/): Canonical documentation for concepts, biographical evidence, geological derivations, and agent guides. Identity, subsurface methodology, agents & federation, civilizational order.

## Economics — the capital & commodity door
- [Economics](https://arif-fazil.com/economics/): The one door for the Economics domain — Bursa, Ringgit, oil macro intelligence, Malaysia economic briefing, and the PETRONAS dossier.
- [Daily briefing](https://arif-fazil.com/economics/briefing/): Live daily briefing — markets, policy, and the Malaysian economy in public numbers.
- [Boards index](https://arif-fazil.com/world/economics/): Brent, gas, gold, FBM KLCI, USD/MYR — each board on its own URL.
- [PETRONAS dossier](https://arif-fazil.com/petronas/): Dompet hari ini, tangki masa depan — the wallet and the tank, in audited public numbers.
- [WEALTH cockpit](https://wealth.arif-fazil.com/): The live organ — sovereign capital & market synthesis.

## World — AI Agents 2027 dossier (forged 2026-09-18)
- [Global dossier](https://arif-fazil.com/world/2027/): Five engines of chaos, ranked by likelihood × impact. What agentic AI actually does to trust, money, labour, and Malaysia.
- [Malaysia slice](https://arif-fazil.com/world/2027/malaysia/): Tenant of the AI economy — energy, water, on-ramp.
- [Receipts & grades](https://arif-fazil.com/world/2027/receipts/): Permanent citations page, 19 graded receipts.
- [PDF](https://arif-fazil.com/world/2027/ai-agents-2027-dossier.pdf): Full 15-page A4 dossier.

## World — Politics
- [PM Bayang](https://arif-fazil.com/world/politics/shadow/): Jungian shadow analysis of all 9 Malaysian Prime Ministers — Persona / Bayang / Tragedi / Legasi. Framework analysis from public records; editorial, not biographical fact.
- [Anwar Ibrahim — 33 Bayang](https://arif-fazil.com/world/politics/shadow/anwar-ibrahim/): Three-axis deep-dive (Sosiopolitik / Ekonomi / Peribadi), 322 cited public sources, editorial psychology analysis.

## World — AI Labs Shadow
- [AI Labs Bayang](https://arif-fazil.com/world/ai/shadow/): Institutional shadow atlas of 10 major AI model labs — promises, ownership, compute, model reflection, and displaced consequences. Structure and causality ladder (Level 0–5). Fully machine-traversable (index.json, providers.json, claims.json, receipts.json, graph.json, manifest.json).

## Also
- Sitemap: https://arif-fazil.com/sitemap.xml
- RSS (editorial): https://arif-fazil.com/feed.xml
- Full text dump: https://arif-fazil.com/llms-full.txt
- Repos: https://github.com/ariffazil/arif-fazil.com
`;
}

// ── llms-full.txt (complete markdown corpus dump) ─────────────────────────
function buildLlmsFullTxt(pieces) {
  let out = `# arif-fazil.com — Full Content for AI Agents
# Generated: ${todayISO()}
# Source: essays.json via makcik-source.cjs
# Total Articles: ${pieces.length}
# Canonical index: https://arif-fazil.com/llms.txt
# License: https://arif-fazil.com/rsl.xml (RSL 1.0 — ai-train/ai-input permitted with attribution)

> Muhammad Arif bin Fazil — Exploration Geoscientist & Sovereign Systems Architect
> Ditempa Bukan Diberi — Forged, Not Given.

`;

  for (const p of pieces) {
    const slug = path.basename(p.dest.path);
    const mdPath = path.join(SITE_ROOT, "public/makcikgpt-md", `${slug}.md`);
    let content = "";
    if (fs.existsSync(mdPath)) {
      content = fs.readFileSync(mdPath, "utf8");
    } else {
      content = `# ${p.title}\n\nCanonical URL: https://arif-fazil.com${p.dest.path}\n`;
    }
    out += `\n---\n## MakcikGPT — ${slug}\n## Canonical: https://arif-fazil.com${p.dest.path}\n---\n\n${content}\n`;
  }
  return out;
}

// ── llms.json ───────────────────────────────────────────────────────────
function buildLlmsJson(pieces) {
  const routeRoles = {
    "/": "professional human entry — three doors (Arif / GEOX / arifOS) plus briefing",
    "/about": "who Arif is",
    "/human": "agent start-here contract — retrieve vs approval",
    "/institution/": "human / institutional briefing and engagement path",
    "/orchestration": "how a request becomes an audited action — agent deployment, authority boundaries, escalation paths, failure-mode documentation, monitoring",
    "/facts": "twenty dated, sourced atomic facts about the exploration record and the agent federation",
    "/earth/": "live source-linked Earth model; computes, does not adjudicate",
    "/000/": "genesis and wisdom archive — origin context for agents",
    "/999/": "trust and proof chamber — verification artifacts",
    "/laws/": "Core Laws — F1–F13 constitutional floors and evidence mappings",
    "/economics/": "The Economics door — Bursa, Ringgit, oil macro intelligence, Malaysia economic briefing",
    "/economics/briefing/": "WEALTH daily briefing — markets, policy, and the Malaysian economy in public numbers",
    "/world/economics/": "Economics boards index — Brent, gas, gold, FBM KLCI, USD/MYR",
    "/petronas/": "PETRONAS dossier — dompet hari ini, tangki masa depan; audited public numbers",
    "/world/makcikgpt/":
      "MakcikGPT civic intelligence — BM articles on sovereignty, governance, technology accountability (canonical landing)",
    "/world/politics/shadow/": "PM Bayang — Jungian shadow analysis of all 9 Malaysian Prime Ministers (Persona / Bayang / Tragedi / Legasi)",
    "/world/politics/shadow/anwar-ibrahim/": "33 Bayang Anwar Ibrahim — three-axis deep-dive (Sosiopolitik / Ekonomi / Peribadi), 322 public sources, editorial psychology analysis",
    "/world/ai/shadow/": "AI Labs Bayang — institutional shadow atlas of major AI model labs (OpenAI, Anthropic, Google DeepMind, xAI, Meta, Microsoft, Mistral, Cohere, DeepSeek, Alibaba) — promises, ownership, compute, model reflection, and displaced consequences",
  };
  for (const p of pieces) {
    routeRoles[p.dest.path] = `MakcikGPT article — ${p.title}`;
  }
  routeRoles["/constellation/"] = "federation map — system topology and organ status";
  routeRoles["/canon/"] = "constitutional canon — written law of arifOS";
  routeRoles["/discoveries/"] = "well portfolio — exploration record and subsurface dossier";
  routeRoles["/essays/"] = "long-form writing and analysis";
  // 2026-10-01 — peer subpages of the /words/ hub. Discovery parity with the React IA.
  routeRoles["/words/essays/"] = "Alias of /words/ (zen C 2026-11-23): static shell carries rel=canonical to /words/; SPA Navigates there. One URL per page.";
  routeRoles["/words/wiki/"] = "Words — Wiki subpage. Canonical documentation for concepts, biographical evidence, geological derivations, and agent guides. Identity, subsurface methodology, agents & federation, civilizational order.";

  return {
    site_name: "arif-fazil.com",
    domain: "arif-fazil.com",
    role: "public home of Muhammad Arif bin Fazil: geoscience, Earth computation, governed agents",
    canonical: LLMS_TXT_PATH,
    repository: "https://github.com/ariffazil/arif-fazil.com",
    route_roles: routeRoles,
    related_sites: [
      "https://arifos.arif-fazil.com",
      "https://arifos.arif-fazil.com/wiki",
      "https://aaa.arif-fazil.com",
      "https://geox.arif-fazil.com",
    ],
    machine_surfaces: [
      "https://arif-fazil.com/llms.txt",
      "https://arif-fazil.com/llms-full.txt",
      "https://arif-fazil.com/llms.json",
      "https://arif-fazil.com/page.json",
      "https://arif-fazil.com/authority.json",
      "https://arif-fazil.com/policy.json",
      "https://arif-fazil.com/graph.json",
      "https://arif-fazil.com/knowledge/corpus.json",
      "https://arif-fazil.com/.well-known/identity.json",
      "https://arif-fazil.com/.well-known/capability.json",
      "https://arif-fazil.com/.well-known/agent.json",
      "https://arif-fazil.com/.well-known/did.json",
      "https://arif-fazil.com/.well-known/arifos-federation.json",
      "https://arif-fazil.com/.well-known/webmcp.json",
      "https://arif-fazil.com/soul.json",
      "https://arif-fazil.com/proof/geologist-credential.json",
    ],
    mcp_endpoint: "https://mcp.arif-fazil.com/mcp",
    did: "did:web:arif-fazil.com",
    semantic_architecture: {
      pre_rendered: true,
      json_ld: "NewsArticle (Schema.org)",
      open_graph: true,
      twitter_cards: true,
      robots: "AI crawlers explicitly whitelisted (GPTBot, ClaudeBot, PerplexityBot, Bytespider, Applebot)",
      llms_txt: true,
      sitemap: true,
    },
    last_updated: todayISO(),
  };
}

// ── page.json ───────────────────────────────────────────────────────────
function buildPageJson() {
  return {
    name: "arif-fazil.com",
    purpose:
      "Public site of Muhammad Arif bin Fazil. Uncertain Earth data into defensible decisions. AI bounded by evidence and human authority.",
    audience: ["humans", "collaborators", "agents", "verifiers"],
    canonical_url: "https://arif-fazil.com/",
    route_model: {
      "/": "human L1 — three doors + briefing",
      "/about": "who",
      "/orchestration": "operating answer to the agent-orchestrator question — with numbers",
      "/facts": "atomic dated facts — RAG substrate",
      "/human": "agent start-here",
      "/institution/": "institutional briefing",
      "/earth/": "GEOX human globe",
      "/work/": "selected work — wells, systems, evidence",
      "/work/exploration-2013-2026/": "career artifact — 13 years exploration geoscience, evidence-tagged",
      "/work/exploration-2013-2026/evidence/": "evidence ledger — claims, truth classes, publication classes",
      "/000/": "genesis and wisdom archive",
      "/999/": "trust and proof chamber",
      "/world/makcikgpt/": "MakcikGPT civic intelligence (editorial, optional)",
    },
    content_scope: {
      includes: [
        "identity",
        "selected work",
        "working style",
        "collaboration",
        "proof discovery",
        "civic intelligence (MakcikGPT)",
      ],
      excludes: ["runtime internals", "placeholder routes", "retired hostnames"],
    },
    machine_surfaces: {
      llms_path: "/llms.txt",
      llms_json_path: "/llms.json",
      page_json_path: "/page.json",
      sitemap_path: "/sitemap.xml",
      feed_path: "/feed.xml",
      authority_path: "/authority.json",
      policy_path: "/policy.json",
      graph_path: "/graph.json",
      knowledge_corpus_path: "/knowledge/corpus.json",
      capability_path: "/.well-known/capability.json",
      identity_path: "/.well-known/identity.json",
      agent_card_path: "/.well-known/agent.json",
      did_path: "/.well-known/did.json",
    },
    related_sites: [
      {
        name: "wiki",
        url: "https://arifos.arif-fazil.com/wiki",
        relationship: "canonical wiki destination; legacy alias wiki.arif-fazil.com permanently redirects here",
      },
      {
        name: "aaa",
        url: "https://aaa.arif-fazil.com",
        relationship: "protocol cockpit",
      },
      {
        name: "mcp",
        url: "https://mcp.arif-fazil.com",
        relationship: "tools and runtime",
      },
      {
        name: "geox",
        url: "https://geox.arif-fazil.com",
        relationship: "earth intelligence apps",
      },
    ],
    last_updated: todayISO(),
  };
}

function writeIfChanged(filePath, content) {
  const existing = fs.existsSync(filePath)
    ? fs.readFileSync(filePath, "utf8")
    : null;
  if (existing === content) {
    console.log(`  unchanged: ${path.relative(SITE_ROOT, filePath)}`);
    return;
  }
  fs.writeFileSync(filePath, content, "utf8");
  console.log(`  wrote:     ${path.relative(SITE_ROOT, filePath)}`);
}

function main() {
  const { pieces } = getMakcikSource();
  console.log(`✓ ${pieces.length} canonical MakcikGPT pieces (bm + onsite)`);

  // Write all four files
  writeIfChanged(
    path.join(SITE_ROOT, "public/sitemap.xml"),
    buildSitemap(pieces),
  );
  writeIfChanged(
    path.join(SITE_ROOT, "public/llms.txt"),
    buildLlmsTxt(pieces),
  );
  writeIfChanged(
    path.join(SITE_ROOT, "public/llms.json"),
    JSON.stringify(buildLlmsJson(pieces), null, 2) + "\n",
  );
  writeIfChanged(
    path.join(SITE_ROOT, "public/page.json"),
    JSON.stringify(buildPageJson(), null, 2) + "\n",
  );
  writeIfChanged(
    path.join(SITE_ROOT, "public/llms-full.txt"),
    buildLlmsFullTxt(pieces),
  );

  // ── MakcikGPT Scoped Agent Surfaces ────────────────────────────────────
  const makcikDir = path.join(SITE_ROOT, "public/world/makcikgpt");
  if (!fs.existsSync(makcikDir)) {
    fs.mkdirSync(makcikDir, { recursive: true });
  }

  const makcikLlmsTxt = `# MakcikGPT — Civic Intelligence in Bahasa Makcik

> Editorial civic-intelligence publication authored by Muhammad Arif bin Fazil.
> Investigating Malaysian sovereignty, resource governance, institutional integrity, and technology accountability.

## Reading & Truth Policy
- Editorial Nature: Authored civic analysis and public-interest inquiries in Bahasa Makcik, not neutral wire reporting.
- Epistemic Labels:
  - CLAIM: An attributed factual assertion with source references.
  - PLAUSIBLE: Reasoned interpretation with indirect or incomplete evidence.
  - HYPOTHESIS: Analytical model or open question for public scrutiny.
  - UNKNOWN: Material information unverified or absent from public record.
- Seal 999 Meaning: Records authorship, Merkle content integrity, and revision lineage in VAULT999. It does NOT constitute independent judicial certification of empirical claims.
- Corpus Statistics: ${pieces.length} canonical articles. Latest update: ${todayISO()}.

## Discovery Endpoints
- Canonical Web Landing: https://arif-fazil.com/world/makcikgpt/
- Machine Article Manifest: https://arif-fazil.com/world/makcikgpt/articles.json
- RSS Syndication: https://arif-fazil.com/feed.xml
- Root AI Map: https://arif-fazil.com/llms.txt

## Canonical Articles (${pieces.length})
${pieces.map(p => `- [${p.title}](https://arif-fazil.com${p.dest.path}) (${p.date} · Series ${p.series?.id || 'M'}${p.version_lineage && p.version_lineage.last_updated && p.version_lineage.last_updated !== p.date ? ` · dikemas kini ${p.version_lineage.last_updated}` : ''})`).join("\n")}
`;
  writeIfChanged(path.join(makcikDir, "llms.txt"), makcikLlmsTxt);

  const makcikLlmsJson = {
    schemaVersion: "1.0",
    surface: "makcikgpt",
    canonicalUrl: CANONICAL_LANDING,
    generatedAt: new Date().toISOString(),
    articleCount: pieces.length,
    latestPublishedAt: pieces[0]?.date || todayISO(),
    epistemicPolicy: {
      preserveLabels: true,
      sealMeaning: "authorship_and_revision_lineage",
      notIndependentVerification: true,
      labels: ["CLAIM", "PLAUSIBLE", "HYPOTHESIS", "UNKNOWN"]
    },
    discovery: {
      articles: "/world/makcikgpt/articles.json",
      feed: "/feed.xml",
      rootLlms: "/llms.txt"
    }
  };
  writeIfChanged(path.join(makcikDir, "llms.json"), JSON.stringify(makcikLlmsJson, null, 2) + "\n");

  const makcikArticlesJson = pieces.map(p => ({
    id: p.id,
    title: p.title,
    date: p.date,
    series: p.series?.id || "M",
    series_number: p.series?.n || 1,
    path: p.dest.path,
    canonical_url: `${SITE_BASE}${p.dest.path}`,
    seal: p.seal ?? null, // an unsealed article must never be stamped "999" (2026-12-07)
    claims_count: Array.isArray(p.claim_register) ? p.claim_register.length : 0,
    tags: p.tags || []
  }));
  writeIfChanged(path.join(makcikDir, "articles.json"), JSON.stringify(makcikArticlesJson, null, 2) + "\n");

  // Mirror machine discovery documents to makcikgpt-md so crawlers and bots hitting
  // /world/makcikgpt/{articles.json,llms.txt,llms.json} are served the raw JSON/TXT
  // instead of falling back to the markdown index.
  const makcikMdDir = path.join(SITE_ROOT, "public/makcikgpt-md");
  if (fs.existsSync(makcikMdDir)) {
    writeIfChanged(path.join(makcikMdDir, "llms.txt"), makcikLlmsTxt);
    writeIfChanged(path.join(makcikMdDir, "llms.json"), JSON.stringify(makcikLlmsJson, null, 2) + "\n");
    writeIfChanged(path.join(makcikMdDir, "articles.json"), JSON.stringify(makcikArticlesJson, null, 2) + "\n");
  }

  // Phase 6 (Lebih Bijaksana blueprint): copy the signed agents.txt from canonical source.
  // Source-of-truth lives in forge_work/proposals/333-AGI/2026-09-17-agentic-surface/agents.txt.
  // If you edit that file, run sign-discovery.py to re-sign before this emit picks it up.
  const fsAgentsSrc = "/root/arif-fazil.com/forge_work/proposals/333-AGI/2026-09-17-agentic-surface/agents.txt";
  const fsAgentsDest = path.join(SITE_ROOT, "public/agents.txt");
  try {
    if (fs.existsSync(fsAgentsSrc)) {
      writeIfChanged(fsAgentsDest, fs.readFileSync(fsAgentsSrc, "utf8"));
    } else {
      console.warn("[discovery] agents.txt source not present at " + fsAgentsSrc);
    }
  } catch (e) {
    console.warn("[discovery] agents.txt emit failed:", e.message);
  }



  // Sync canonical surfaces.json to public for vite build and machine serving
  const canonicalSurfacesPath = path.resolve(SITE_ROOT, "../../surfaces.json");
  if (fs.existsSync(canonicalSurfacesPath)) {
    writeIfChanged(
      path.join(SITE_ROOT, "public/surfaces.json"),
      fs.readFileSync(canonicalSurfacesPath, "utf8")
    );
  }

  // Keep the existing root-level JSON sources in sync for site tooling.
  for (const name of ["llms.json", "page.json", "surfaces.json"]) {
    const src = path.join(SITE_ROOT, `public/${name}`);
    const dst = path.join(SITE_ROOT, name);
    if (fs.existsSync(src)) {
      writeIfChanged(dst, fs.readFileSync(src, "utf8"));
    }
  }
}

main();