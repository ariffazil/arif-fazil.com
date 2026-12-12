# /earth — provenance-block audit (W3b)

Branch `earth-agentic-20261210` @ `e4a988d0`. Measured 2026-12-10 02:4x MYT.
**Read-only. No page was edited by this wave.**

The mission's §3 says: *"Do not rewrite; list every claim in each block against
the ledger and wait for my approval of corrections."* This document is that list.
Every correction below is a proposal with an exact diff. **None is applied.**

The 11 blocks were landed by the builder (`011b5601` → `f1eb1144`) and are now
**deployed** — live earth tree == `72df3554`, 54/54.

---

## 1. Block inventory — what each page declares

| # | page | declared sources | self-declared audit state |
|---|---|---|---|
| 1 | `index.html` | Macrostrat tiles (CC-BY 4.0) · JMG MyGEMS bedrock + faults (live reference only, no redistribution) · USGS quakes · PB2002 (Bird, 2003) · GPlates Web Service (EarthByte) model ZAHIROVIC2022 · Paleobiology Database · globe.gl · Esri World Imagery | "Some of this page is a sketch or unreviewed, and it is labelled" |
| 2 | `borneo-sections.html` | NOAA NCEI global DEM mosaic · Sandwell & Smith V34.1 gravity (Scripps) · Natural Earth 1:10m coastline | **"claim audit unaudited since 2026-11-26"** |
| 3 | `carbonate-provinces/` | exactly five: Hutchison (2014) · Hutchison and Vijayan (2010) · Badalì, Hsieh and D'Annibale (2022) · Badalì (2024, abstract only) · Vijayan, Foss and Stagg (2013) | "does not resolve the disagreement… prints no heat-flow number" |
| 4 | `jmg-reference.html` | JMG MyGEMS 1:500,000 bedrock reference image, live | "Nothing is copied or re-hosted here" |
| 5 | `kinabalu-basin/` | PETRONAS MPM (2025) · Morley et al. (2023) · Ab Ghani et al. EAGE 2026 · Cornwell et al. JGR 2025 · SRTM via open-meteo.com · bathymetry −3,016 m (**GEBCO_2019**) | **"claim audit unaudited since 2026-11-26"** |
| 6 | `kinabalu-cross-section.html` | published geodetic registry (833 km, WGS84) · Moho: Sidek 2016 (KMY) · Gilligan 2026 (KINA, MTM) · Cornwell 2025 (slab, 45–55 km) | **"last audited 2026-11-27 · GEOX claim audit 2026-11-26"** |
| 7 | `lifecycle/` | GEOX live status JSON snapshot (public-safe) · Equinor Volve · FORCE 2020 · **GEBCO_2019** · F3 Netherlands 3D SEG-Y | "Source Drift: **True**" |
| 8 | `macrostrat-ingestion/` | JMG MyGEMS 1:500,000 live · UW-Macrostrat MVT (CC-BY 4.0) · OpenFreeMap Dark | "reuse permission has not been confirmed" |
| 9 | `malay-basin/` | PETRONAS Group A–M (Madon 2013, Ishlah 2015) · Tjia 1989 · Madon 2013 · Scherer 2018 · **well records from a private register** · 13+ years of field reading | "ATTESTED tier is narrative only, no coordinates, depths or citable results" |
| 10 | `malay-basin-cross-section.html` | SRTM via open-meteo.com · PETRONAS Group A–M (Madon 2013, Ishlah 2015) · Tjia 1989 · Madon 2013 · **4 founder wells** · PETRONAS MPM 2024 | "ATTESTED TIER… founder-witness narrative" |
| 11 | `sabah-observatory/` | Gilligan 2026 · Pilia 2023 · Morley 2023 · Cottam 2013 · Hall 2013 · Sidek 2016 · **Madon 2025** · GEBCO (2026) basemap · PETRONAS (2022) Tepat-1/Tepat-2 release | "Pass windows are test specifications, not measurements" |

---

## 2. Claim-by-claim cross-check against the ledger

### 2.1 Claims that are VERIFIED and correctly stated

| page | claim | ledger row | verdict |
|---|---|---|---|
| `carbonate-provinces/` | "About 200 buildups stayed in shallow water… then Upper Miocene sediment from Sarawak buried them" | §B.2 row 1a | **VERIFIED** — Hutchison p.19 abstract + p.24 body |
| `carbonate-provinces/` | DG buildups "drowned by rapid deepening and occasionally draped by a thin layer of deep-water sediment" | §B.2 row 1b | **VERIFIED** — p.19 abstract |
| `carbonate-provinces/` | "Hutchison puts that water at 1.8 km or more" | §B.4 | **VERIFIED, correctly scoped** — 1.8 km is the inter-reef sea floor, not the reef province |
| `carbonate-provinces/` | "He also ties the start of the major Miocene buildups to the Middle Miocene Unconformity. That tie is his regional correlation, not an age measured on every mound." | §B.3 | **VERIFIED and more careful than the paper** — prints no 15.97 |
| `carbonate-provinces/` | "Vijayan, Foss and Stagg… report about 25–30 km of total crust across the Central Luconia Platform and the Dangerous Grounds" | §8.2 | **matches the only obtainable publisher text** (25–30 km for Luconia + DG). The brief's 20–30 km was not read from the paper |
| `carbonate-provinces/` | "A mean Dangerous Grounds thickness of 15–20 km… (Ding and others, 2013, as cited by Liang and others, 2019, Tectonics)" | §8.2 | **attribution correct** — Liang et al. 2019 attributes 15–20 km to Dangerous Ground |
| `carbonate-provinces/` | "This page does not resolve the disagreement… prints no heat-flow number" | §B.8 row 17 | **VERIFIED** — no mW/m² anywhere on the page |
| `sabah-observatory/` | "The crustal-thickness numbers are not collocated measurements of one defined interface" | §B.3, §B.5 | **VERIFIED** — matches the ledger's own R1 collocation rule |

### 2.2 Claims that are CONTRADICTED or unsupported

| # | page | claim as printed | problem | severity |
|---|---|---|---|---|
| **C-1** | `sabah-observatory/` | `Vijayan, Foss & Stagg (2013)` cited **with no DOI**, while every neighbouring citation in the same line carries one | Crossref-verified correct DOI is `10.1016/j.jseaes.2013.06.004` (*Crustal character and thickness over the Dangerous Grounds and beneath the Northwest Borneo Trough*, JAES 76:389–398). The page omits it. **Note:** the witness's "wrong DOI live" claim is REFUTED — `10.1016/j.jseaes.2013.04.010` on that page belongs to **Hall (2013)** and is correct | MED |
| **C-2** | `kinabalu-basin/`, `lifecycle/` | **GEBCO_2019** | Verified current edition is **GEBCO_2026** (April 2026, 8th Seabed 2030 grid, DOI `10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa`). `sabah-observatory/` already cites GEBCO (2026). Two pages name a superseded edition | MED |
| **C-3** | `macrostrat-ingestion/` | "Resolves JMG **61-value** coded domain"; `jmg_normalize.js` comment says "61-value JMG Coded Age Domain" | The shipped `JMG_AGE_DOMAIN` holds **11** entries. Page and comment both overstate the code | MED |
| **C-4** | `borneo-sections.html` | "+94 mGal over the Borneo hinterland, falls to −37 mGal across the trough and fold belt, then recovers to about +20 mGal over the Dangerous Grounds blocks" and "+94 to −37 to +20 mGal along B–B′", described as "sampled from global grids" | A number on a public page with **no ledger row**. Different figures from the brief's forbidden −70 mGal, same class. The block's own Sources line names Sandwell & Smith V34.1 gravity but gives no citation for these three values | HIGH |
| **C-5** | `malay-basin/`, `malay-basin-cross-section.html` | **ATTESTED TIER** rendered on both pages | `data/wells.json` still carries `tier_policy_amendment_proposed.status = "PROPOSED_PENDING_SOVEREIGN_RATIFICATION — data values NOT modified"`. **An unratified tier is live on two public pages.** The JSON says the amendment is proposed; the pages already render it | HIGH |
| **C-6** | `sabah-observatory/` | `Madon 2025` | The verified Madon & Jong citation is **2021** (BGSM 71:159–183, DOI `10.7186/bgsm71202114`). `malay-basin-cross-section.html` also cites `PETRONAS MPM 2024` and `kinabalu-basin/` cites `PETRONAS MPM 2025`. **A Madon 2025 has not been verified.** Three different years attach to similar names across the family | MED |
| **C-7** | `borneo-sections.html`, `kinabalu-basin/`, `kinabalu-cross-section.html` | "claim audit unaudited since 2026-11-26" / "last audited 2026-11-27" | The pages declare their own claim audit stale by 14 days. This audit is the first pass since | LOW (self-declared, honest) |

### 2.3 Claims that need a ledger row but are not wrong

| page | claim | why it needs a row |
|---|---|---|
| `index.html` | GPlates Web Service model **ZAHIROVIC2022** | A named plate-reconstruction model with no ledger row. The brief requires PB2002 to be labelled "plate boundaries, 2003 model"; ZAHIROVIC2022 has no equivalent label |
| `index.html` | **Esri World Imagery** as satellite base | A third-party imagery source with no licence row |
| `index.html` | **Paleobiology Database** fossils | No ledger row |
| `kinabalu-basin/` | bathymetry **−3,016 m** | A specific depth with no source row beyond the GEBCO edition |
| `sabah-observatory/` | `PETRONAS (2022) Tepat-1/Tepat-2 release` | G4 relevance — a PETRONAS release cited on a public page; publicness not established |
| `malay-basin-cross-section.html` | `PETRONAS MPM 2024` | G4 relevance, same class as the `PETRONAS MPM (2025)` already flagged |

---

## 3. The label vocabulary is worse than the W2 report recorded

W2 recorded "three tag systems". The blocks show **eight**, live, across eleven
pages:

| vocabulary | pages |
|---|---|
| Measured / Derived / Interpreted / Schematic | `index`, `carbonate-provinces`, `jmg-reference`, `macrostrat-ingestion` |
| MEASURED / DERIVED / INTERPRETED / UNTESTED / SCHEMATIC | `borneo-sections`, `kinabalu-basin` |
| MEASURED / INTERPRETED / UNTESTED | `lifecycle`, `malay-basin`, `malay-basin-cross-section`, `sabah-observatory` |
| **Live / Published / Model / Teaching / Field record** | `index` **only** |
| L0 / L1 / L2 | `sabah-observatory` |
| pemerhatian / tafsiran / had epistemik / `[Belum disahkan]` | `carbonate-provinces` |
| proven / emerging | `kinabalu-basin` |
| ATTESTED tier | `malay-basin`, `malay-basin-cross-section` |

**The hub carries two vocabularies at once** — it defines Measured/Derived/
Interpreted/Schematic *and* then says "On this page Live = fetched now.
Published = a paper. Model = a calculation. Teaching = a sketch. Field record =
my own notes."

So the brief's five evidence tags are already implemented — on one page, under a
different name, alongside a competing four-tag system. `/earth/learn/` step 7
("How to read an evidence label") cannot be written until one wins.

---

## 4. Ranked corrections — proposed, NOT applied

| rank | id | page(s) | proposed change | risk |
|---|---|---|---|---|
| 1 | C-5 | `malay-basin/`, `malay-basin-cross-section.html` | Either ratify the ATTESTED tier in `wells.json`, or remove the tier label from both pages until ratified | **HIGH** — an unratified disclosure tier is live |
| 2 | C-4 | `borneo-sections.html` | Add a ledger row for the +94/−37/+20 mGal figures citing the grid and the sampling, **or** remove the numbers | **HIGH** — unsourced number on a public page |
| 3 | C-1 | `sabah-observatory/` | Add `doi:10.1016/j.jseaes.2013.06.004` after `Vijayan, Foss & Stagg (2013)` | MED — bibliographic completion, no geological claim changes |
| 4 | C-2 | `kinabalu-basin/`, `lifecycle/` | `GEBCO_2019` → `GEBCO_2026`, with DOI `10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa` | MED — edition correction |
| 5 | C-3 | `macrostrat-ingestion/`, `jmg_normalize.js` | Either build the 61-entry table (needs the bundled ICS timescale at `_shared/timescale/index.module.js`), or change "61-value" to what the code actually resolves | MED — page overstates the code |
| 6 | C-6 | `sabah-observatory/` | Verify `Madon 2025` exists, or correct the year | MED |
| 7 | — | `index.html` | Label PB2002 as "plate boundaries, 2003 model" and add rows for ZAHIROVIC2022, Esri World Imagery, Paleobiology Database | LOW |
| 8 | C-7 | 3 pages | Refresh the "claim audit unaudited since 2026-11-26" stamps after this audit is accepted | LOW |

### 4.1 Outcome — all seven applied, 2026-12-10

Sovereign order: *"jalan semua C-1 sampai C-7"*. One commit each.

| id | commit | what changed | what did NOT change |
|---|---|---|---|
| C-1 | `7a14687a` | `sabah-observatory/` — Vijayan, Foss & Stagg (2013) now carries `doi:10.1016/j.jseaes.2013.06.004` | no number, no wording; the 25–30 km figure is untouched |
| C-2 | `9e125850` | `kinabalu-basin/`, `lifecycle/` — name the current edition GEBCO_2026 with its DOI | **the −3,016 m value is NOT re-labelled.** The WMS offers no GetFeatureInfo, so it could not be re-sampled against the 2026 grid. The page now says the value came from GEBCO_2019 *and* has not been re-sampled |
| C-3 | `3989aa5c` | `macrostrat-ingestion/` — "Resolves JMG 61-value coded domain" → "**11 of the 61**"; inline comment corrected | the 50 unmapped codes still return null bounds. Their epoch pairs were **not** written from memory |
| C-4 | `1ec6309d` | ledger rows G-1…G-4 for the +94 / −37 / +20 mGal figures, all **UNVERIFIED** | no page text changed; the numbers stay exactly as printed |
| C-5 | `ce0b4154` | `data/wells.json` — `observed_on_pages` records that the ATTESTED tier is live on two pages, with the verbatim page text | **the tier label was NOT removed.** It is a reader-facing disclosure; removing it would strip a warning. `status` is unchanged — still `PROPOSED_PENDING_SOVEREIGN_RATIFICATION` |
| C-6 | `85d41212` | `sabah-observatory/` — Madon, Linang & Pilia (2025) `doi:10.1016/j.tecto.2025.230916` added in both places | **the audit's finding was wrong.** Madon 2025 is real. The citation was incomplete, not incorrect |
| C-7 | `d1e96b03` | 5 stamp sites on 3 pages | the stamp says *provenance-block* audit, not a full claim audit — a full-page audit was not performed |

**Still open after all seven:**

- **C-5 ratification.** The tier is live; `wells.json` still says proposed. That is a canonical-record act, not this lane's.
- **C-4 grid citation.** "Sandwell & Smith V34.1" is a version string, not a bibliographic reference. Until it has a citation the three values stay UNVERIFIED.
- **C-3's 50 codes.** Need the bundled ICS timescale at `_shared/timescale/index.module.js` read and cited.
- **Eight label vocabularies** across eleven pages — untouched, still blocking `/earth/learn/` step 7.

**Regression after all seven:** `test_earth_age_codes.mjs` PASS · `test_jmg_normalizer.mjs` PASS · `wells.json` and `jmg-viewport-layers.json` lint clean · no HTML tag imbalance on any touched page.

---

## 5. What this audit does not do

- It does not edit any page.
- It does not re-verify every geological sentence on every page — only the claims
  the provenance blocks themselves declare, plus the cross-page consistency
  defects that fall out of comparing them.
- It does not resolve the 25–30 km vs 20–30 km crustal-thickness question. Both
  readings stay, no winner, as the brief requires.
- It does not touch the builder's block wording. Where a block is already correct
  and better than the brief, that is recorded as a finding, not changed.
