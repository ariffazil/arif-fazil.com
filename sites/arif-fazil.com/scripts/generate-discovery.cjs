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
const IDENTITY_PATH = path.join(SITE_ROOT, "src/data/public-identity.json");

function loadPublicIdentity() {
  return JSON.parse(fs.readFileSync(IDENTITY_PATH, "utf8"));
}

// F13 "jalan C D" (C6) — the route list comes from the canon route registry
// (canon/route-registry.view.json, generated from web-canon/canon/route-registry.yaml
// by generate-nav-view.py). The hardcoded url array was retired 2026-12-16.
const { execFileSync } = require("child_process");

function gitLastMod(relPathFromSite) {
  try {
    const out = execFileSync(
      "git",
      ["-C", SITE_ROOT, "log", "-1", "--format=%cs", "--", relPathFromSite],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    ).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null;
  } catch {
    return null;
  }
}

function loadRegistryRecords() {
  const viewPath = path.join(SITE_ROOT, "..", "..", "canon", "route-registry.view.json");
  const reg = JSON.parse(fs.readFileSync(viewPath, "utf8"));
  return reg.records;
}

function loadRegistryUrls() {
  return loadRegistryRecords().map((r) => ({
    loc: `${SITE_BASE}${r.canonical_path}`,
    priority: (r.sitemap && r.sitemap.priority) || 0.5,
    changefreq: (r.sitemap && r.sitemap.changefreq) || "monthly",
    ...(r.sitemap && r.sitemap.lastmod ? { lastmod: r.sitemap.lastmod } : {}),
  }));
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function loadExistingSitemapLastMod() {
  const map = new Map();
  const sitemapPath = path.join(SITE_ROOT, "public/sitemap.xml");
  if (!fs.existsSync(sitemapPath)) return map;
  const xml = fs.readFileSync(sitemapPath, "utf8");
  const blocks = xml.matchAll(/<url>([\s\S]*?)<\/url>/g);
  for (const m of blocks) {
    const locMatch = m[1].match(/<loc>\s*([^<\s]+)\s*<\/loc>/);
    const lmMatch = m[1].match(/<lastmod>\s*(\d{4}-\d{2}-\d{2})\s*<\/lastmod>/);
    if (locMatch && lmMatch) {
      map.set(locMatch[1], lmMatch[1]);
    }
  }
  return map;
}

// ── sitemap.xml ─────────────────────────────────────────────────────────
function buildSitemap(pieces) {
  const existingLastMod = loadExistingSitemapLastMod();
  let urls = loadRegistryUrls();
  // Personal essays under /words/writing/<slug>/ (discovered from public/words/writing/)
  const writingDir = path.join(SITE_ROOT, "public/words/writing");
  if (fs.existsSync(writingDir)) {
    const essaySlugs = fs
      .readdirSync(writingDir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && fs.existsSync(path.join(writingDir, e.name, "index.html")))
      .map((e) => e.name)
      .sort();
    for (const slug of essaySlugs) {
      const lm = gitLastMod(`public/words/writing/${slug}/index.html`);
      urls.push({
        loc: `${SITE_BASE}/words/writing/${slug}/`,
        priority: 0.75,
        changefreq: "monthly",
        ...(lm ? { lastmod: lm } : {}),
      });
    }
  }

  // Papers under /words/papers/<slug>/ (discovered from public/words/papers/)
  const papersDir = path.join(SITE_ROOT, "public/words/papers");
  if (fs.existsSync(papersDir)) {
    const paperSlugs = fs
      .readdirSync(papersDir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && fs.existsSync(path.join(papersDir, e.name, "index.html")))
      .map((e) => e.name)
      .sort();
    for (const slug of paperSlugs) {
      const lm = gitLastMod(`public/words/papers/${slug}/index.html`);
      urls.push({
        loc: `${SITE_BASE}/words/papers/${slug}/`,
        priority: 0.75,
        changefreq: "monthly",
        ...(lm ? { lastmod: lm } : {}),
      });
    }
  }

  // Canonical landing first, then every onsite BM piece (M-series)
  urls.push({ loc: CANONICAL_LANDING, priority: 0.5, changefreq: "weekly" });
  for (const p of pieces) {
    const lm = (p.version_lineage && p.version_lineage.last_updated) || p.date || null;
    urls.push({
      loc: `${SITE_BASE}${p.dest.path}`,
      priority: 0.3,
      changefreq: "yearly",
      ...(lm && /^\d{4}-\d{2}-\d{2}$/.test(lm) ? { lastmod: lm } : {}),
    });
  }

  // dedup by loc, registry rows win, BUT backfill missing lastmod from dynamic sources / git log
  const dedupMap = new Map();
  for (const u of urls) {
    if (!dedupMap.has(u.loc)) {
      dedupMap.set(u.loc, { ...u });
    } else if (!dedupMap.get(u.loc).lastmod && u.lastmod) {
      dedupMap.get(u.loc).lastmod = u.lastmod;
    }
  }
  for (const u of dedupMap.values()) {
    if (u.lastmod) continue;
    const p = u.loc.replace(SITE_BASE, "") || "/";
    if (p === "/") continue;
    const rel = p.replace(/^\/+/, "").replace(/\/+$/, "");
    for (const cand of [`public/${rel}/index.html`, `public/${rel}.html`, `public/${rel}`]) {
      if (fs.existsSync(path.join(SITE_ROOT, cand))) {
        const lm = gitLastMod(cand);
        if (lm) { u.lastmod = lm; break; }
      }
    }
    if (!u.lastmod && existingLastMod.has(u.loc)) {
      u.lastmod = existingLastMod.get(u.loc);
    }
  }
  urls = [...dedupMap.values()];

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
function buildLlmsTxt(_pieces, id) {
  // Canonical llms.txt is a curated professional and machine discovery map.
  // MakcikGPT articles live in feed.xml + /llms-full.txt + /world/makcikgpt/.
  return `# arif-fazil.com

> ${id.entity_definition}
> ${id.proof_line}

This file is a curated map, not a sitemap and not a permission grant. Convention: llmstxt.org (not a ratified standard). Full dump: /llms-full.txt.
Ditempa Bukan Diberi — forged, not given.

## Human Navigation
Brand: ARIF FAZIL
Primary hubs (5-slot canonical nav):
- Earth: https://arif-fazil.com/earth/
- World: https://arif-fazil.com/world/
- Words: https://arif-fazil.com/words/
- Work: https://arif-fazil.com/work/
- About: https://arif-fazil.com/about
Secondary CTA:
- Engage: https://arif-fazil.com/engage/

## Start Here
- [About](https://arif-fazil.com/about): Who Arif Fazil is — 13 years of exploration geoscience on Malaysian basins and governed AI systems.
- [Selected Work](https://arif-fazil.com/work/): Verified wells, standards crosswalk (Malaysia NAIO Bill, Singapore IMDA MGF v1.5, NIST AI RMF, ISO/IEC 42001), and measured system telemetry.
- [Exploration 2013–2026](https://arif-fazil.com/work/exploration-2013-2026/): Web-native career artifact — thirteen years of exploration geoscience on Malaysian basins, evidence-tagged.
- [Earth / GEOX](https://arif-fazil.com/earth/): Source-linked Earth model (Macrostrat, PB2002, USGS). Computes. Does not adjudicate.
- [Orchestration](https://arif-fazil.com/orchestration): How one request becomes an audited action — proposal, verification, policy check, scoped execution, and tamper-evident audit receipt.
- [Engage](https://arif-fazil.com/engage/): Three bounded capability lanes (Earth, Intelligence, Governance), regulatory alignment, and structured enquiry guidance.
- [Design Partner Pilot](https://arif-fazil.com/pilot/): 4-week supervised AI action control around your agent workflow — eight measurable criteria, receipt chain.
- [Briefing](https://arif-fazil.com/institution/): Human / institutional engagement path and commercial bands.
- [Facts](https://arif-fazil.com/facts): Dated, sourced statements with a number and an evidence link each.
- [Agent Contract](https://arif-fazil.com/human/): What machines may retrieve, sandbox boundaries, and what requires human approval.

## Read-only resources
- [Portfolio evidence ledger](https://arif-fazil.com/work/exploration-2013-2026/evidence/): Every claim tagged by truth class and publication class.
- [arifOS](https://arif-fazil.com/arifos/): Policy-before-execute governance runtime for AI agents. Not a model.
- [Verification](https://arif-fazil.com/999/): Evidence snapshots, not self-issued certificates.
- [Core Laws](https://arif-fazil.com/laws/): Thirteen inspectable governance rules and evidence mappings.
- [Policy](https://arif-fazil.com/policy.json): Public limits and human veto.
- [Identity](https://arif-fazil.com/.well-known/identity.json): Person record + DID (${id.did}).

## Agent connection
- [Markdown negotiation](https://arif-fazil.com/): Send \`Accept: text/markdown\` on \`/\` for \`/index.md\`
- [MCP endpoint](${id.mcp.endpoint}) (Streamable HTTP, MCP protocol ${id.mcp.protocol_version})
- [MCP server card](${id.mcp.server_card})
- [MCP tool schema](${id.mcp.tools_schema}) (authoritative live tool list; do not cache fixed counts)
- [MCP SEP-2127 card](https://arif-fazil.com/.well-known/mcp.json)
- [A2A v1.0 agent card](https://arif-fazil.com/.well-known/agent-card.json) (gateway: ${id.a2a.gateway_agent_card})
- [A2UI v1 catalogs](https://arif-fazil.com/.well-known/a2ui.json) (declarative JSON only; zero executable code)
- [WebMCP manifest](https://arif-fazil.com/.well-known/webmcp.json) (read-only; \`document.modelContext\` / polyfill)
- [W3C DID](https://arif-fazil.com/.well-known/did.json) (\`${id.did}\`)
- [RFC 9727 API catalog](https://arif-fazil.com/.well-known/api-catalog)
- [Agent skills index](https://arif-fazil.com/.well-known/agent-skills/index.json)
- [ARD v0.91 / AI catalog](https://arif-fazil.com/.well-known/ard.json)
- [Agent contract JSON](https://arif-fazil.com/.well-known/agent.json)
- [Public capability membrane](https://arif-fazil.com/.well-known/public-capabilities.json) (read-only & sandbox demonstration schema)

## Safety boundaries
- No authority is delegated by reading this site.
- Public surfaces are informational unless a capability file explicitly states otherwise.
- State-changing operations require authenticated authorization and explicit human approval.
- Do not infer private, confidential, or employer information.
- Public POST /a2a is not offered on arif-fazil.com. Federation A2A routing sits at ${id.a2a.gateway_url} (POST, A2A-Version: ${id.a2a.protocol_version}, ${id.a2a.authority_ceiling}).

## Contact & Public Identities
- [Briefing](https://arif-fazil.com/institution/)
- [Email](mailto:${id.contact.primary_email})
- [Telegram](${id.contact.telegram})
- [GitHub](https://github.com/ariffazil) — [arifOS](https://github.com/ariffazil/arifOS) · [GEOX](https://github.com/ariffazil/GEOX) · [FRAME](https://github.com/ariffazil/FRAME) · [CHRON](https://github.com/ariffazil/CHRON) · [A-FORGE](https://github.com/ariffazil/A-FORGE)
- [Hugging Face](https://huggingface.co/ariffazil) — 8 public datasets (AAA, BBB, CCC, DDD, EEE, FFF, I-ARIF-CANON, a2b-eval-results) · [Nusantara Validator](https://huggingface.co/spaces/ariffazil/nusantara-validator) (static Space)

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
- [PETRONAS dossier (3-Clock Twin)](https://arif-fazil.com/petronas/): Dompet hari ini, tangki masa depan — live Brent/FX/CHRON fast clock (live.json), RSS event signals (signals.json), gate tracker (gates.json), and audited primary filings (canon-facts.json, state.json v3).
- [Kerusi Bayang — PETRONAS Leadership 1974–2026](https://arif-fazil.com/world/petronas/shadow/): Institutional shadow gallery of every PETRONAS Chairman & CEO (1974–2026).
- [Tengku Muhammad Taufik — 33 Bayang](https://arif-fazil.com/world/petronas/shadow/tengku-muhammad-taufik/): Three-axis institutional shadow audit (Mandat / Dompet / Budaya), incumbent no-verdict discipline, reality-checked 30 Dec 2026.
- [WEALTH cockpit](https://wealth.arif-fazil.com/): The live organ — sovereign capital & market synthesis.

## World — AI Agents 2027 dossier (forged 2026-09-18)
- [Global dossier](https://arif-fazil.com/world/2027/): Five engines of chaos, ranked by likelihood × impact. What agentic AI actually does to trust, money, labour, and Malaysia.
- [Malaysia slice](https://arif-fazil.com/world/2027/malaysia/): Tenant of the AI economy — energy, water, on-ramp.
- [Receipts & grades](https://arif-fazil.com/world/2027/receipts/): Permanent citations page, 19 graded receipts.
- [PDF](https://arif-fazil.com/world/2027/ai-agents-2027-dossier.pdf): Full 15-page A4 dossier.

## World — Politics
- [PM Bayang](https://arif-fazil.com/world/politics/shadow/): Jungian shadow analysis of all 9 Malaysian Prime Ministers — Persona / Bayang / Tragedi / Legasi. Framework analysis from public records; editorial, not biographical fact.
- [Anwar Ibrahim — 33 Bayang](https://arif-fazil.com/world/politics/shadow/anwar-ibrahim/): Three-axis deep-dive (Sosiopolitik / Ekonomi / Peribadi), per-shadow cited public sources, reality-checked 29 Dec 2026, editorial psychology analysis.

## World — AI Labs Shadow
- [AI Labs Bayang](https://arif-fazil.com/world/ai/shadow/): Institutional shadow atlas of 10 major AI model labs — promises, ownership, compute, model reflection, and displaced consequences. Structure and causality ladder (Level 0–5). Fully machine-traversable (index.json, providers.json, claims.json, receipts.json, graph.json, manifest.json).

## Also
- Sitemap: https://arif-fazil.com/sitemap.xml
- RSS (editorial): https://arif-fazil.com/feed.xml
- Full text dump: https://arif-fazil.com/llms-full.txt
- Repos: https://github.com/ariffazil/arif-fazil.com
`;
}

// ── index.md (root Accept: text/markdown representation) ───────────────────
function buildIndexMd(id) {
  const lanes = (id.engagement_lanes || [])
    .map((l) => `- **${l.title}**: ${l.summary}`)
    .join("\n");
  const boundaries = (id.boundaries || []).map((b) => `- ${b}`).join("\n");
  return `---
title: "${id.display_name} — ${id.headline}"
canonical: "${id.canonical_url}/"
did: "${id.did}"
generated_from: "src/data/public-identity.json"
content_type: "text/markdown"
---

# ${id.display_name} — ${id.headline}

> ${id.entity_definition}
> ${id.supporting_narrative}

${id.proof_line}

## Core Capability Lanes

${lanes}

## Verified Subsurface & Systems Proof

Contributed to four Malay Basin exploration discoveries, including two in the Central Malay Basin:

- **PUTERI BASEMENT-1 (2017, Malay Basin):** Fractured granite basement play test; commercial hydrocarbons in overlying K-5 sands.
- **BUNGA TASBIH-1 (2020, Central Malay Basin):** Commercial oil in post-rift sands; syn-rift risk recalibrated across the margin.
- **BEKANTAN-1 (2024, Central Malay Basin):** Shallowest flowing oil discovery recorded in the Malay Basin.
- **LEBAH EMAS-1 (2025, Block PM6/12, Malay Basin margin, offshore Peninsular Malaysia):** Wildcat discovery, May-June 2025, new play near Duyong. Source: PETRONAS Activity Outlook 2026-2028, p.35. Role, Western Hinge margin framing, and interval count are a personal record.
- **arifOS & Federation:** [arifOS](https://github.com/ariffazil/arifOS) · [GEOX](https://github.com/ariffazil/GEOX) · [FRAME](https://github.com/ariffazil/FRAME) · [CHRON](https://github.com/ariffazil/CHRON) · [A-FORGE](https://github.com/ariffazil/A-FORGE) ([/orchestration](${SITE_BASE}/orchestration), [/work/](${SITE_BASE}/work/)).
- **Research & Datasets:** [Hugging Face (ariffazil)](https://huggingface.co/ariffazil) — 8 public datasets (AAA, BBB, CCC, DDD, EEE, FFF, I-ARIF-CANON, a2b-eval-results) and [Nusantara Validator](https://huggingface.co/spaces/ariffazil/nusantara-validator) (static Space, observed 2026-12-23).

*Personal professional contribution — not claims on behalf of PETRONAS. Withheld boundaries live on [/work/](${SITE_BASE}/work/).*

## Doors

- [About](${SITE_BASE}/about) — public professional journey
- [Work & Evidence](${SITE_BASE}/work/) — wells, systems, and evidence ledger
- [Essays](${SITE_BASE}/words/) — essays and doctrine (markdown: ${SITE_BASE}/words/index.md)
- [Observatory](${SITE_BASE}/arifos/) — public evidence of what the governance kernel measured
- [Verify the record](${SITE_BASE}/999/) — sealed decision ledger (raw: ${SITE_BASE}/999/verify)
- [Earth / GEOX](${SITE_BASE}/earth/) — source-linked Earth computation
- [Orchestration](${SITE_BASE}/orchestration) — how a request becomes an audited action
- [Briefing](${SITE_BASE}/institution/) — live institutional engagement path
- [Engage](${SITE_BASE}/engage/) — capability lanes and structured enquiry builder
- [Design Partner Pilot](${SITE_BASE}/pilot/) — 4-week supervised AI action control pilot
- [Agent Contract](${SITE_BASE}/human/) — machine retrieval & safety boundaries

## Machine Discovery

- Curated map: ${SITE_BASE}/llms.txt
- Sitemap: ${SITE_BASE}/sitemap.xml
- MCP endpoint: ${id.mcp.endpoint} (${id.mcp.transport}, ${id.mcp.protocol_version})
- MCP tool schema: ${id.mcp.tools_schema}
- Agent contract: ${SITE_BASE}/.well-known/agent.json
- Public capability membrane: ${SITE_BASE}/.well-known/public-capabilities.json
- A2A gateway: ${id.a2a.gateway_url} (${id.a2a.authority_ceiling})

## Contact

- Briefing: ${SITE_BASE}/institution/
- Email: ${id.contact.primary_email}
- Telegram: ${id.contact.telegram}
- GitHub: https://github.com/ariffazil

## Boundaries

${boundaries}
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
    "/petronas/": "PETRONAS 3-clock reality twin — live Brent/FX/CHRON fast clock (live.json), gate tracker (gates.json), signals (signals.json), and audited filings (canon-facts.json, state.json v3)",
    "/world/petronas/shadow/": "Kerusi Bayang — institutional shadow gallery of every PETRONAS Chairman & CEO (1974–2026)",
    "/world/petronas/shadow/tengku-muhammad-taufik/": "33 Bayang Tengku Muhammad Taufik — three-axis institutional shadow audit (Mandat / Dompet / Budaya), incumbent no-verdict discipline, reality-checked 30 Dec 2026",
    "/world/makcikgpt/":
      "MakcikGPT civic intelligence — BM articles on sovereignty, governance, technology accountability (canonical landing)",
    "/world/politics/shadow/": "PM Bayang — Jungian shadow analysis of all 9 Malaysian Prime Ministers (Persona / Bayang / Tragedi / Legasi)",
    "/world/politics/shadow/anwar-ibrahim/": "33 Bayang Anwar Ibrahim — three-axis deep-dive (Sosiopolitik / Ekonomi / Peribadi), per-shadow cited public sources, reality-checked 29 Dec 2026, editorial psychology analysis",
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
  const id = loadPublicIdentity();
  console.log(`✓ ${pieces.length} canonical MakcikGPT pieces (bm + onsite)`);

  // Write discovery files
  writeIfChanged(
    path.join(SITE_ROOT, "public/sitemap.xml"),
    buildSitemap(pieces),
  );
  writeIfChanged(
    path.join(SITE_ROOT, "public/llms.txt"),
    buildLlmsTxt(pieces, id),
  );
  writeIfChanged(
    path.join(SITE_ROOT, "public/index.md"),
    buildIndexMd(id),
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



  // Reconcile canonical surfaces.json from route registry + essays + MakcikGPT + preserved metadata
  const canonicalSurfacesPath = path.resolve(SITE_ROOT, "../../surfaces.json");
  const fallbackSurfacesPath = path.join(SITE_ROOT, "public/surfaces.json");
  const baseSurfacesPath = fs.existsSync(canonicalSurfacesPath) ? canonicalSurfacesPath : fallbackSurfacesPath;
  if (fs.existsSync(baseSurfacesPath)) {
    const existing = JSON.parse(fs.readFileSync(baseSurfacesPath, "utf8"));
    const existingSurfaces = Array.isArray(existing.surfaces) ? existing.surfaces : [];
    const existingPatterns = Array.isArray(existing.route_patterns) ? existing.route_patterns : [];

    const isTemplatePath = (p) => /[:<>{}]/.test(String(p || ""));
    const routePatternsMap = new Map();
    for (const pat of existingPatterns) {
      routePatternsMap.set(pat.path, { ...pat, clickable: false, type: "pattern" });
    }

    const byPath = new Map();
    for (const s of existingSurfaces) {
      if (isTemplatePath(s.path)) {
        routePatternsMap.set(s.path, {
          ...s,
          clickable: false,
          type: s.status === "redirect" ? "redirect_pattern" : "pattern",
        });
        continue;
      }
      // Keep explicit retired/redirect metadata authoritative
      if (s.path === "/world/petronas/gentari/") {
        byPath.set(s.path, {
          ...s,
          status: "gone",
          code: 410,
          type: "retired",
        });
        continue;
      }
      if (s.path === "/constellation/") {
        byPath.set(s.path, {
          ...s,
          status: "redirect",
          code: 301,
          type: "redirect",
          redirects_to: "/words/doctrine/",
        });
        continue;
      }
      if (s.path === "/wealth/article/:slug") {
        routePatternsMap.set(s.path, { ...s, clickable: false, type: "redirect_pattern" });
        continue;
      }
      byPath.set(s.path, s);
    }

    // Add every concrete record from canon/route-registry.view.json
    const regRecords = loadRegistryRecords();
    const mkByPath = new Map(pieces.map((p) => [p.dest.path, p]));
    for (const r of regRecords) {
      const rp = r.canonical_path;
      if (!rp || isTemplatePath(rp)) continue;
      if (!byPath.has(rp)) {
        const mk = mkByPath.get(rp);
        if (mk) {
          byPath.set(rp, {
            path: rp,
            title: mk.title,
            mission: "interpret",
            status: "live",
            type: "document",
            priority: (r.sitemap && r.sitemap.priority) || 0.3,
            changefreq: (r.sitemap && r.sitemap.changefreq) || "yearly",
            description: `MakcikGPT article: ${mk.title}`,
          });
        } else if (rp.startsWith("/words/writing/")) {
          const slug = rp.replace(/^\/words\/writing\//, "").replace(/\/$/, "");
          byPath.set(rp, {
            path: rp,
            title: slug.replace(/-/g, " "),
            mission: "interpret",
            status: "live",
            type: "document",
            priority: (r.sitemap && r.sitemap.priority) || 0.75,
            changefreq: (r.sitemap && r.sitemap.changefreq) || "monthly",
            description: `Essay under /words/writing/${slug}/`,
          });
        } else {
          byPath.set(rp, {
            path: rp,
            title: r.label || rp,
            mission: "interpret",
            status: "live",
            type: r.instrument_registered ? "page" : "page",
            priority: (r.sitemap && r.sitemap.priority) || 0.5,
            changefreq: (r.sitemap && r.sitemap.changefreq) || "monthly",
            description: `Canonical route registered in route-registry.yaml (${r.rendering_mode || "static"})`,
          });
        }
      }
    }

    // Ensure every discovered paper directory is in surfaces.json
    const papersDir = path.join(SITE_ROOT, "public/words/papers");
    if (fs.existsSync(papersDir)) {
      for (const e of fs.readdirSync(papersDir, { withFileTypes: true })) {
        if (!e.isDirectory() || !fs.existsSync(path.join(papersDir, e.name, "index.html"))) continue;
        const pp = `/words/papers/${e.name}/`;
        if (!byPath.has(pp)) {
          byPath.set(pp, {
            path: pp,
            title: e.name.replace(/-/g, " "),
            mission: "interpret",
            status: "live",
            type: "document",
            priority: 0.75,
            changefreq: "monthly",
            description: `Working paper at ${pp}`,
          });
        }
      }
    }

    // Ensure every MakcikGPT piece is present
    for (const p of pieces) {
      const mp = p.dest && p.dest.path;
      if (!mp) continue;
      if (!byPath.has(mp)) {
        byPath.set(mp, {
          path: mp,
          title: p.title,
          mission: "interpret",
          status: "live",
          type: "document",
          priority: 0.3,
          changefreq: "yearly",
          description: `MakcikGPT article: ${p.title}`,
        });
      }
    }

    // Ensure every writing essay directory is present
    const writingDir = path.join(SITE_ROOT, "public/words/writing");
    if (fs.existsSync(writingDir)) {
      for (const e of fs.readdirSync(writingDir, { withFileTypes: true })) {
        if (!e.isDirectory() || !fs.existsSync(path.join(writingDir, e.name, "index.html"))) continue;
        const wp = `/words/writing/${e.name}/`;
        if (!byPath.has(wp)) {
          byPath.set(wp, {
            path: wp,
            title: e.name.replace(/-/g, " "),
            mission: "interpret",
            status: "live",
            type: "document",
            priority: 0.75,
            changefreq: "monthly",
            description: `Essay at ${wp}`,
          });
        }
      }
    }

    const reconciled = {
      ...existing,
      last_updated: todayISO(),
      surfaces: [...byPath.values()],
      route_patterns: [...routePatternsMap.values()],
    };
    const serialized = JSON.stringify(reconciled, null, 2) + "\n";
    writeIfChanged(canonicalSurfacesPath, serialized);
    writeIfChanged(path.join(SITE_ROOT, "public/surfaces.json"), serialized);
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