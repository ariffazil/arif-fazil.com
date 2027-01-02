<!-- SOT-MANIFEST
federation_release: v2026.12.31
last_verified: 2026-12-31T01:51:07Z
live_commit: b3987f81 (derived: the live build stamp in https://arif-fazil.com/data/now.json reads 2026-12-30T15:11:10Z)
live_note: merging to main does not deploy; ask the live stamp, not this line
scope: /root/arif-fazil.com → ariffazil/arif-fazil.com
epistemic_status: OBS
apex_zen: A2A delegates ⊥ MCP equips ⊥ ACT mutates ⊥ arifOS governs ⊥ F13 decides
truth_rule: live git push + VPS Caddy origin deploy beat any static count in prose
doctrine: Satu domain. Satu web surface. Banyak organ, tetap bersempadan.
-->

# 🌐 arif-fazil.com — Unified Federation Web Surface

**Declared** [![License: AGPL-3.0](https://img.shields.io/github/license/ariffazil/arif-fazil.com?style=flat-square)](./LICENSE)

**Checked by machines** [![deploy](https://img.shields.io/github/actions/workflow/status/ariffazil/arif-fazil.com/deploy.yml?branch=main&label=deploy&style=flat-square)](https://github.com/ariffazil/arif-fazil.com/actions/workflows/deploy.yml) [![governance gate](https://img.shields.io/github/actions/workflow/status/ariffazil/arif-fazil.com/governance-gate.yml?branch=main&label=governance%20gate&style=flat-square)](https://github.com/ariffazil/arif-fazil.com/actions/workflows/governance-gate.yml) [![sites CI](https://img.shields.io/github/actions/workflow/status/ariffazil/arif-fazil.com/sites-ci.yml?branch=main&label=sites%20CI&style=flat-square)](https://github.com/ariffazil/arif-fazil.com/actions/workflows/sites-ci.yml) [![playwright audit](https://img.shields.io/github/actions/workflow/status/ariffazil/arif-fazil.com/playwright-audit.yml?branch=main&label=playwright%20audit&style=flat-square)](https://github.com/ariffazil/arif-fazil.com/actions/workflows/playwright-audit.yml) [![routing](https://img.shields.io/github/actions/workflow/status/ariffazil/arif-fazil.com/repo-routing-validation.yml?branch=main&label=routing&style=flat-square)](https://github.com/ariffazil/arif-fazil.com/actions/workflows/repo-routing-validation.yml) [![repo hygiene](https://img.shields.io/github/actions/workflow/status/ariffazil/arif-fazil.com/repo-hygiene-weekly.yml?branch=main&label=repo%20hygiene&style=flat-square)](https://github.com/ariffazil/arif-fazil.com/actions/workflows/repo-hygiene-weekly.yml) [![Site](https://img.shields.io/website?url=https%3A%2F%2Farif-fazil.com&label=arif-fazil.com&style=flat-square)](https://arif-fazil.com)

**Repository activity** [![Issues](https://img.shields.io/github/issues/ariffazil/arif-fazil.com?style=flat-square)](https://github.com/ariffazil/arif-fazil.com/issues) [![Pull requests](https://img.shields.io/github/issues-pr/ariffazil/arif-fazil.com?style=flat-square)](https://github.com/ariffazil/arif-fazil.com/pulls) [![Last commit](https://img.shields.io/github/last-commit/ariffazil/arif-fazil.com/main?style=flat-square)](https://github.com/ariffazil/arif-fazil.com/commits/main) [![Commits per month](https://img.shields.io/github/commit-activity/m/ariffazil/arif-fazil.com?style=flat-square)](https://github.com/ariffazil/arif-fazil.com/commits/main) [![Top language](https://img.shields.io/github/languages/top/ariffazil/arif-fazil.com?style=flat-square)](https://github.com/ariffazil/arif-fazil.com) [![Repo size](https://img.shields.io/github/repo-size/ariffazil/arif-fazil.com?style=flat-square)](https://github.com/ariffazil/arif-fazil.com)

<sub>All badges except the licence are read live. Red stays visible on purpose: the routing check is failing at the time of writing. A passing build says the files were deployed, not that every page is true.</sub>

## In 30 seconds

| | |
|---|---|
| **What this is** | The source of the public website for the arifOS federation: one domain, one front door for humans, agents and scrapers. |
| **Who decides** | The human author. The organs behind the site judge, compute or execute; the site only represents them. |
| **Try it** | Open [arif-fazil.com](https://arif-fazil.com). Organ endpoints (`geox.`, `chron.`, `mcp.` and others) are doors for agents, not rival home pages. |
| **What is not proven yet** | That every page matches the live organs behind it. A deploy that succeeds proves delivery, not accuracy. |

## Where the site sits in the loop

The federation loop is: human purpose, [arifOS](https://github.com/ariffazil/arifOS#how-the-federation-works) judges, [A-FORGE](https://github.com/ariffazil/A-FORGE#the-loop-with-arifos) executes, [FRAME](https://github.com/ariffazil/FRAME#where-frame-sits-in-the-loop) and [CHRON](https://chron.arif-fazil.com/) check what happened. This repository is the last step: what the public is told. Source on GitHub, the running copy on the server and the page a visitor sees are three different things, and each must be checked on its own. Observed 2026-12-13: `https://arif-fazil.com` and `/arifos/` answered `200 text/html`.

> **arif-fazil.com is the surface. One domain. Many organs. One truth.**
> **DITEMPA BUKAN DIBERI — Forged, Not Given.**

**arif-fazil.com** is the unified public **human world model** for the arifOS Federation — one entry point for humans, agents, and scrapers.

**Organ domains** (`geox` · `wealth` · `well` · `frame` · `chron` · `arifflow` · `mcp` · `arifos` …) are **agent doors and MCP edges**, not rival human home pages. Link them from machine footer / Federation / Connect; do not put them on the primary nav. Full map: [`docs/AGENTIC_WEB_WORLD_MODEL.md`](./docs/AGENTIC_WEB_WORLD_MODEL.md). Narrative organ paths stay under the apex (`/arifos/`, `/geox/`, …). Legacy subdomains redirect or serve protocol doors — never delete, never break.

---

## 🏛️ What This Repo Owns

This repo owns the **SURFACE** — the observable face of every federation organ:

```
One domain. One web surface. All federation organs exposed as paths.
```

```mermaid
graph TB
    subgraph EDGE [☁️ Cloudflare Edge]
        CF[Cloudflare DNS / Proxy<br/>TLS + Edge Cache]
    end
    CF -->|routes| CADDY[🔄 Caddy :443<br/>VPS Reverse Proxy]
    subgraph VPS [🖥️ VPS Origin]
        CADDY --> ROOT[arif-fazil.com/<br/>React 19 Cockpit]
        CADDY --> ARIFOS[arifos.arif-fazil.com<br/>Observatory / :8088]
        CADDY --> AAA[aaa.arif-fazil.com<br/>Control Plane / :3001]
        CADDY --> GEOX[geox.arif-fazil.com<br/>Earth Lab / :8081]
        CADDY --> WEALTH[wealth.arif-fazil.com<br/>Capital / :18082]
        CADDY --> WELL[well.arif-fazil.com<br/>Readiness / :18083]
        CADDY --> FRAME[frame.arif-fazil.com<br/>Observer / :18085]
        CADDY --> CHRON[chron.arif-fazil.com<br/>Temporal / :18102]
        CADDY --> FLOW[arifflow.arif-fazil.com<br/>Metabolism / :7073]
        CADDY --> FORGE[forge.arif-fazil.com<br/>Execution / :7071]
        CADDY --> MCP[mcp.arif-fazil.com<br/>MCP Gateway]
    end
```

---

## 🌐 Unified Path Structure

Measured 2026-10-22 against live routing (curl, status + redirect target):

```
https://arif-fazil.com/
├── /               ← React 19 Cockpit (SPA)
├── /000/           ← Genesis / Identity                      [200]
├── /999/           ← Seal Verification                        [200]
├── /arifos/        ← Observatory & Proof                      [200, apex path]
├── /aaa/           → 301  https://aaa.arif-fazil.com/         (subdomain serves it)
├── /geox/          → 308  https://geox.arif-fazil.com/        (subdomain serves it)
├── /wealth/        → 308  /vitals/                            (capital pulse lives at /vitals/)
├── /well/          ← Human Readiness                          [200, apex path]
├── /forge/         → 301  https://forge.arif-fazil.com/       (subdomain; MCP edge)
├── /mcp/           → 307  /mcp  (protocol door — GET returns 405; POST JSON-RPC only)
├── /wiki/          → 301  https://wiki.arif-fazil.com/        (subdomain serves it)
├── /world/         ← World hub: Atlas · Keluarga Bayang · Markets (KLCI/USD-MYR) · Oil/Gas/Gold
├── /world/politics/shadow/   ← PM Bayang                      [200, registry live]
├── /world/ai/shadow/         ← AI Labs Bayang                 [200, registry live]
├── /world/petronas/shadow/   ← Kerusi Bayang                  [200, registry live]
├── /oil/ /gas/ /gold/        ← Commodity Dashboards           [200]
├── /earth/         ← Earth Evidence                           [200]
├── /words/writing/ ← Sovereign Essays (canonical — /essays/ 308s here)
├── /doctrine/      ← Doctrine (canonical — /federation/ 301s here)
├── /work/proof/    ← Proof Pack (canonical — /proof/ 308s here)
└── /_shared/       ← Design System & Assets
```

---

## 🔄 Legacy Subdomain Redirects

Organ surfaces live on their own subdomains; apex paths redirect TO them
(direction is subdomain-ward, re-measured 2026-12-31):

| Apex path | → | Organ home | Status |
|-----------|---|------------|--------|
| `/aaa/` | → | `aaa.arif-fazil.com` | 301 |
| `/geox/` | → | `geox.arif-fazil.com` | 308 |
| `/forge/` | → | `forge.arif-fazil.com` | 301 |
| `/wiki/` | → | `wiki.arif-fazil.com` | 301 |
| `/mcp/` | → | `mcp.arif-fazil.com` (protocol door; the endpoint is `/mcp`, POST JSON-RPC) | 301 |

Apex-native paths (serve directly, no subdomain): `/arifos/`, `/well/`, `/earth/`,
`/world/*`, `/words/*`, `/work/*`, `/vitals/`, `/oil/`, `/gas/`, `/gold/`, `/000/`, `/999/`.

Subdomain → apex legacy aliases that still resolve (200): `arifos`, `wealth` (→ `/vitals/`),
`well`, `mcp` subdomains all respond; none were broken.

---

## 🏗️ Repository Structure

```
arif-fazil.com/
├── sites/                       # Static frontends
│   ├── arif-fazil.com/          # React 19 + Vite 8 Cockpit
│   ├── geox.arif-fazil.com/     # Earth Lab surface
│   └── shared/                  # Shared design assets
├── infra/                       # Constitutional manifests, domain routing
├── deploy/                      # Caddyfile, systemd snippets, Docker patches
├── scripts/                     # Deployment & audit scripts (deploy-vps.sh, verify-pages.sh)
├── surfaces.json                # ⭐ CANONICAL surface registry (repo root, 2026-10-22) —
│                                #    208 entries on 2026-12-31 (165 live / 40 redirect / 3 gone); sitemap,
│                                #    discovery views and DTI gates generate from this
└── deploy-makcik.sh             # Editorial surface deploy script
```

**Registry rule (2026-10-22):** if a surface is not in `surfaces.json`, it is not
served to machines. Adding a page = register it here first; sitemap and discovery
views regenerate from this one source.

---

## 🏛️ Federation Navigation

| Organ | Role | Port | Repo | MCP | Health | LLMs |
|:---|:---|:---:|:---|:---|:---|:---|
| **⚖️ arifOS** | Constitutional Kernel — judges, seals | 8088 | [repo](https://github.com/ariffazil/arifOS) | [mcp](https://mcp.arif-fazil.com/mcp) | [health](https://arifos.arif-fazil.com/health) | [llms.txt](https://arifos.arif-fazil.com/llms.txt) |
| **⚒️ A-FORGE** | Execution Engine — builds, deploys | 7071/72 | [repo](https://github.com/ariffazil/A-FORGE) | [mcp](https://forge.arif-fazil.com/mcp) | [health](https://forge.arif-fazil.com/health) | [llms.txt](https://forge.arif-fazil.com/llms.txt) |
| **🏛️ AAA** | Control Plane — A2A gateway, cockpit | 3001 | private | — | [health](https://aaa.arif-fazil.com/health) | [llms.txt](https://aaa.arif-fazil.com/llms.txt) |
| **🌍 GEOX** | Earth Intelligence — seismic, wells | 8081 | [repo](https://github.com/ariffazil/GEOX) | [mcp](https://geox.arif-fazil.com/mcp) | [health](https://geox.arif-fazil.com/health) | [llms.txt](https://geox.arif-fazil.com/llms.txt) |
| **💰 WEALTH** | Capital Intelligence — NPV, risk | 18082 | private | [mcp](https://wealth.arif-fazil.com/mcp) | [health](https://wealth.arif-fazil.com/health) | [llms.txt](https://wealth.arif-fazil.com/llms.txt) |
| **🫀 WELL** | Vitality Guard — human & machine readiness | 18083 | [repo](https://github.com/ariffazil/WELL) | [mcp](https://well.arif-fazil.com/mcp) | [health](https://well.arif-fazil.com/health) | [llms.txt](https://well.arif-fazil.com/llms.txt) |
| **🖼️ FRAME** | Frame Observer — live fleet probe & drift | 18085/86 | [repo](https://github.com/ariffazil/FRAME) | [mcp](https://frame.arif-fazil.com/mcp) | [health](https://frame.arif-fazil.com/health) | [llms.txt](https://frame.arif-fazil.com/llms.txt) |
| **⏳ CHRON** | Temporal Epistemology — predictions & witness | 18102 | private | [mcp](https://chron.arif-fazil.com/mcp) | [health](https://chron.arif-fazil.com/health) | [llms.txt](https://chron.arif-fazil.com/llms.txt) |
| **🌊 arifFlow** | Metabolism Pulse — FQ check & receipt stream | 7073 | [repo](https://github.com/ariffazil/arifFLOW) | — | [health](https://arifflow.arif-fazil.com/health) | — |
| **🔮 HERMES** | Multi-Modal Bridge — meaning relay & webhook | 18087/8644 | private | [mcp](https://hermes.arif-fazil.com/mcp) | [health](https://hermes.arif-fazil.com/health) | [llms.txt](https://hermes.arif-fazil.com/llms.txt) |
| **🌐 arif-fazil.com** | Public Web Surface — one domain | 443 | [repo](https://github.com/ariffazil/arif-fazil.com) | — | [verify](https://arif-fazil.com/999/verify) | — |

---

## 🏛️ Separation of Powers

| Layer | Role | Can | Cannot |
|-------|------|-----|--------|
| **ARIF** | Sovereign | Veto, approve, decide | Be overridden |
| **arifOS** | Judge | Issue SEAL/HOLD/VOID/SABAR | Execute mutations |
| **AAA** | State / Cockpit | Display, route, queue, register | Judge, execute, seal |
| **Domain Organs** | Witnesses | Compute and reflect evidence | Decide alone |
| **A-FORGE** | Executor | Build, deploy, mutate | Self-authorize |
| **arif-fazil.com** | Public Surface | Host surfaces, route domains | Adjudicate, compute |
| **VAULT999** | Ledger | Record immutable seals | Edit or delete history |

> AAA routes and displays. arifOS judges. Domain organs witness. A-FORGE executes. arif-fazil.com hosts the surface. VAULT999 records. ARIF decides.

---

## 🛡️ CI Governance (F13 verdict 2026-08-10)

This repo follows the federation's CI governance pattern (replicated from `ariffazil/arifOS` PR #683). The pattern ensures Dependabot PRs receive a real, reproducible unprivileged verdict — no more all-red check rolls from structurally-incompatible gates.

**Per-repo adapter** (see `.github/workflows/` for the actual files):

- `.github/dependabot.yml` — `uv` (Python) / `cargo` (Rust) / `npm` (TypeScript) ecosystem; cooldown 3d; open-PRs 5; constitutional packages un-grouped (no `ignore:` — visibility preserved)
- `.github/workflows/dependabot-ci.yml` — unprivileged gate; runs ONLY on Dependabot PRs; SHA-bound probes
- `.github/workflows/{ci-uv-lock-invariant|cargo-lock-invariant|npm-lock-invariant}.yml` — universal `{uv lock --check && uv sync --frozen | cargo check --locked && cargo build --locked | npm ci}` invariant on every PR + push to main
- `.github/workflows/auto-merge-dependabot.yml` — constitutional package denylist (per-language); F13 review the only merge path
- Privileged workflows gated with `if: github.actor != 'dependabot[bot]' && github.actor != 'app/dependabot'` — so they SKIP for Dependabot PRs where their inputs cannot be satisfied

**Constitutional packages** (denied auto-merge, require F13 review):

| Language | Denylist |
|---|---|
| Python | `protobuf`, `cryptography`, `fastmcp-slim`, `fastmcp`, `caio`, `sentence-transformers`, `pynacl`, `blake3` |
| Rust    | `serde`, `tokio`, `hyper`, `axum`, `reqwest`, `rustls`, `async-trait`, `clap`, `tracing` |
| TypeScript | `zod`, `@modelcontextprotocol/sdk`, `fastmcp`, `mcp-sdk`, `tsx`, `vitest`, `@types/node`, `typescript`, `ts-node` |
| Static site | `vite`, `react`, `react-dom`, `react-router`, `@tanstack/react-query`, `tailwindcss` |

**Reference:** `/root/AGENTS.md` (host operational doctrine) · `AAA/docs/ORGAN.md` — topology.

DITEMPA BUKAN DIBERI — governance is forged, not given.

## External Footprint & Discovery

arif-fazil.com is the public ingress and federation web constellation entry point.

- **Discoverable:** YES (Public web domains, Caddy gateway)
- **Installable / Callable:** YES (Web pages, client configs, public `/llms.txt`)
- **Inspectable & Forkable:** YES
- **Independent Validation:** NOT YET ESTABLISHED

Canonical Witness Ledger: [EXTERNAL_WITNESS_LEDGER.md](https://github.com/ariffazil/arifOS/blob/main/docs/EXTERNAL_WITNESS_LEDGER.md)

---

## 📜 Sovereignty & License

- **License:** GNU Affero General Public License v3.0 (**AGPL-3.0**)
- **Sovereign:** **Muhammad Arif bin Fazil** (F13 SOVEREIGN)

> *DITEMPA BUKAN DIBERI — Forged, Not Given.*  
> *Satu domain. Satu web surface. Banyak organ, tetap bersempadan. 999 SEAL ALIVE.*

---

<!-- FEDERATION-STANDARD v2026-12-13 START :: 333-AGI federation alignment :: source: this README's own statements + live probe 2026-12-13 -->
## 🔗 Federation Identity
| Field | Value |
|---|---|
| Organ | `arif-fazil.com` · SURFACE · human_web_surface |
| Role | The human-facing website of the federation, built and served from this repository |
| Public URL | https://arif-fazil.com (answered 2026-12-13) |
| Authority | None. The site shows; it authorizes nothing. |
| Federation overview | The whole federation in plain language: [arifOS README](https://github.com/ariffazil/arifOS/blob/main/README.md), section "One federation, distinct responsibilities". The ratified boundaries are in [FEDERATION_CONTRACT.md](https://github.com/ariffazil/arifOS/blob/main/FEDERATION_CONTRACT.md). |
| Agent discovery (A2A) | https://aaa.arif-fazil.com/.well-known/agent.json - AAA owns the federation's single discovery card; no component publishes a competing copy |
| Flow graph | [FEDERATION_CONTRACT.md](https://github.com/ariffazil/arifOS/blob/main/FEDERATION_CONTRACT.md) section 4 authority chain and section 2 organ map (ratified, public). |
<!-- FEDERATION-STANDARD v2026-12-13 END -->
