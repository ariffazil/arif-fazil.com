# Agents Interface Protocol — arif-fazil.com

> Public agent contract for `https://arif-fazil.com` (`did:web:arif-fazil.com`). Reading this file grants **zero authority**.

## Access Posture: OBSERVE_ONLY

- Public callers remain `OBSERVE_ONLY` — read, cite, and verify only.
- No state mutation, deploy, Caddy change, secret access, or credential rotation is authorized from public surfaces.
- Public `POST /a2a` is **not** offered on `arif-fazil.com`. Federation A2A v1.0 gateway: `https://aaa.arif-fazil.com/a2a` (`DISPLAY_ONLY`).
- Every target file in the source repo declares authority: **CANON / DERIVED / SCRATCH / PROPOSAL / RECEIPT / RETIRED / UNKNOWN**. Before any repo write, read `https://arif-fazil.com/words/doctrine/file-authority.yaml`.

## Site Identity

- **Name:** arif-fazil.com — Human identity, exploration record & governed AI architecture
- **Owner:** Muhammad Arif bin Fazil — Exploration Geoscientist & AI Governance Architect (`F13`)
- **Motto:** *Ditempa Bukan Diberi* — forged, not given

## Canonical Read-Only Paths

- `/` — Human identity, four Malay Basin discoveries, system overview (`Accept: text/markdown` serves `/index.md`)
- `/earth/` — Interactive Earth globe, basin dossiers & geological cross-sections (GEOX computes; does not adjudicate)
- `/world/` — Economics, Malaysia & PETRONAS dossiers, civic journalism (`/world/makcikgpt/`)
- `/words/` — Essays, formal derivations, doctrine (`/words/doctrine/`), wiki (`/words/wiki/`)
- `/work/` — Selected work, exploration record (`/work/exploration-2013-2026/`), evidence ledger
- `/about` — Background and career journey
- `/arifos/` — arifOS Observatory (live governance witness, not a model)
- `/000/` — Genesis anchor (`BLAKE3`) · `/999/` — Proof chamber (`/999/verify`)
- `/laws/` — Constitutional floors `F1–F13`
- `/human/` — Start-here contract for agents · `/institution/` — Human briefing path · `/engage/` — Structured enquiry
- `/a2ui/catalogs/{arifos/cockpit,geox/evidence,wealth/capital,well/vitality}/v1/catalog.json` — Declarative A2UI v1 catalogs

## Protocol Endpoints

- **MCP (Streamable HTTP, `2025-11-25`):** `https://mcp.arif-fazil.com/mcp` (`tools/list` is authoritative; do not cache fixed counts)
- **MCP Server Card (SEP-2127):** `/.well-known/mcp.json` (canonical: `https://mcp.arif-fazil.com/.well-known/mcp/server.json`)
- **A2A v1.0 Agent Card:** `/.well-known/agent-card.json` (federation gateway: `https://aaa.arif-fazil.com/.well-known/agent-card.json`)
- **A2UI v1 Catalogs:** `/.well-known/a2ui.json` (declarative JSON only; zero executable code)
- **WebMCP (Read-Only):** `/.well-known/webmcp.json` (`document.modelContext` / `navigator.modelContext` polyfill; `origin_trial_active: false`)
- **W3C DID:** `/.well-known/did.json` (`did:web:arif-fazil.com`)

## Discovery Files

| File | Path | Purpose |
| --- | --- | --- |
| llms.txt | `/llms.txt` | Curated site map for AI agents |
| llms-full.txt | `/llms-full.txt` | Full text dump |
| robots.txt | `/robots.txt` | Crawl rules + Content-Signal |
| sitemap.xml | `/sitemap.xml` | Canonical 200 URL index |
| api-catalog | `/.well-known/api-catalog` | RFC 9727 linkset catalog |
| agent-skills | `/.well-known/agent-skills/index.json` | Six read-only mission skills |
| ard.json / ai-catalog.json | `/.well-known/ard.json` | ARD v0.91 resource discovery |
| agent.json | `/.well-known/agent.json` | Site agent contract |
| did.json | `/.well-known/did.json` | W3C DID document |
| webmcp.json | `/.well-known/webmcp.json` | Read-only WebMCP manifest |
| mcp.json | `/.well-known/mcp.json` | SEP-2127 MCP server card |
| a2ui.json | `/.well-known/a2ui.json` | A2UI v1 catalog discovery |

## Constitutional Floors (Summary)

- **F1 AMANAH** — Reversible-first, custody & trust
- **F2 TRUTH** — Evidence before narrative; never advertise dead endpoints
- **F4 CLARITY** — Human comprehension first (`ΔS ≤ 0`)
- **F6 MARUAH** — Human dignity and harm avoidance
- **F9 ANTI-HANTU** — No metaphysical or consciousness claims
- **F13 SOVEREIGN** — Human veto is absolute

## Contact

- **Email:** `arifbfazil@gmail.com`
- **Telegram:** `https://t.me/ariffazil`
- **GitHub:** `https://github.com/ariffazil`

---

*DITEMPA BUKAN DIBERI — Forged, Not Given*
