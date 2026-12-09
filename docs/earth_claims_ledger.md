# /earth — claim ledger (W2 proposal)

Branch `earth-agentic-20261210` @ `72df3554`. Measured 2026-12-10 01:38–02:05 MYT.
This is a **proposal**. No claim below has been changed on any page.

Every row carries: **layer** (observation / derivation / interpretation-mainstream /
interpretation-contested), **scope**, **source**, **status**
(VERIFIED-against-source / UNVERIFIED / NOT-ON-SITE).

---

## 0. Two ledgers already exist. Do not mint a third.

| artifact | shape | owner | status |
|---|---|---|---|
| `data/claims_ledger.json` | 29 claims, `claim_id` / `label` (OBS·DER·INT) / `method` / `lat`·`lon` / `georeference_status` / `kill_power` / `transect_ref` | Sabah-observatory Moho work | live, `last_updated` 2026-12-07 |
| `data/studies.json` | `studies: []` | — | live, **empty by declaration**: "Zero entries is an honest state, not a failure — nothing ships invented." |
| `docs/earth_claims_ledger.md` (this file) | site-wide source + claim audit | this lane | proposal |

The Sabah ledger has its own verdict rules (R1–R4…) already in force, e.g.
*"No model-family verdict may be rendered DECISIVE unless the killing claim has
georeference_status containing a point or a declared footprint that overlaps the
prediction, AND matching interface_definition."* This lane does not restate or
override them.

---

## 1. Part A — what each page declares as its sources

Read from the `Data sources & verification` block the builder landed on all 11
pages (commits `011b5601` → `f1eb1144`, **committed, not deployed**).

| page | declared sources | flag |
|---|---|---|
| `index.html` | Macrostrat tiles (CC-BY 4.0) · JMG MyGEMS bedrock 1:500,000 + faults (live reference only, no redistribution) · USGS earthquakes · PB2002 (Bird, 2003) · plate reconstruction | PB2002 must be labelled "plate boundaries, 2003 model" per brief |
| `borneo-sections.html` | NOAA NCEI global DEM mosaic · Sandwell & Smith V34.1 gravity (Scripps) · Natural Earth 1:10m coastline | all open data — clean |
| `carbonate-provinces/` | **exactly five**: Hutchison (2014) · Hutchison and Vijayan (2010) · Badalì, Hsieh and D'Annibale (2022) · Badalì (2024, abstract only, doi:10.1190/INT-2023-0014.1) · Vijayan, Foss and Stagg (2013) | two of the five are **not in the mission's seed ledger** |
| `jmg-reference.html` | JMG MyGEMS 1:500,000 bedrock reference image, live | see P0 licence note |
| `kinabalu-basin/` | **PETRONAS MPM (2025)** · Morley et al. (2023) · Ab Ghani et al. EAGE 2026 · Cornwell et al. JGR 2025 · SRTM via open-meteo.com · bathymetry −3,016 m (**GEBCO_2019**) | **G4 question** — see §5 |
| `kinabalu-cross-section.html` | published geodetic registry (833 km, WGS84) · Moho: Sidek et al. 2016 (KMY) · Gilligan et al. 2026 (KINA, MTM) · Cornwell et al. 2025 (slab, 45–55 km) | — |
| `lifecycle/` | build-time snapshot of GEOX live status JSON, "public-safe; zero proprietary subsurface data" · Equinor Volve · FORCE 2020 · **GEBCO_2019** · F3 Netherlands 3D SEG-Y | clean |
| `macrostrat-ingestion/` | JMG MyGEMS 1:500,000 live · UW-Macrostrat MVT (CC-BY 4.0) · OpenFreeMap Dark | — |
| `malay-basin/` | PETRONAS Group A–M stratigraphy (Madon 2013, Ishlah 2015) · tectonics (Tjia 1989, Madon 2013) · play fairways (Scherer 2018) · **"well records from a private register"** · "13+ years of my own field reading" | **G4 question** — see §5 |
| `malay-basin-cross-section.html` | SRTM via open-meteo.com · PETRONAS Group A–M convention (Madon 2013, Ishlah 2015) · Tjia 1989 · Madon 2013 · **4 founder wells** | **G4 question** — see §5 |
| `sabah-observatory/` | Gilligan et al. (2026) · Pilia et al. (2023) · Morley et al. (2023) · Cottam et al. (2013) · Hall (2013) · Sidek 2016 · Madon 2025 · **GEBCO (2026)** basemap | — |

### A.1 GEBCO edition conflict — measured

`grep -o "GEBCO[ _]?[0-9]{4}"` over live HTML: **14 × `GEBCO_2019`, 3 × `GEBCO 2026`**.

Two different editions are cited on one site. Whichever edition is current, one of
the two is stale. The brief says to verify the current edition and WMS
availability directly — that is with the researcher, not assumed here.

### A.2 Madon & Jong year conflict — measured

Mission ledger says **Madon & Jong 2021**. The live tree's author-year scan
returns **"Madon & Jong (2022)"** on `kinabalu-basin/index.html`, and
`malay-basin-cross-section.html` cites "Madon (2021)". Three different years
attach to similar names on one site. Needs a single ruling.

---

## 2. Part B — the mission's seed ledger, checked against the LIVE SITE

"on-site" is measured by case-insensitive grep over live HTML, backups excluded.
The **Hutchison rows are now VERIFIED against the primary PDF** (below). Rows
12–24 remain `PENDING-RESEARCH` — two lanes are still running.

### B.0 Source identity — and a correction to this lane's own prompt

**The paper at Bull. Geol. Soc. Malaysia 60:19–26 (2014), Charles S. Hutchison, is
titled "South China Sea carbonate build-up seismic characteristics".**
DOI `10.7186/bgsm60201402`. PDF read in full, 8 pages, from
`gsm.org.my/wp-content/uploads/gsm_file_2/702001-101652-PDF.pdf`.

**Correction at the claim site:** the delegation prompt this lane wrote named the
paper *"The Bornéo oil and gas province: lessons from the South China Sea"*. That
title was **my error, invented from memory**. It appears nowhere in the paper and
nowhere on the GSM site. It never reached any page, the site, or the brief — the
brief gives only author, journal, volume and pages, and the site gives only
"Charles Hutchison, Bulletin of the Geological Society of Malaysia 60 (2014),
pages 19–26". **The site is not affected.** The working route was the newer
`gsm.org.my` archive; the `gsmpubl.wordpress.com` mirror tops out at Volume 59.

### B.1 Hutchison 2014 — verified claim by claim

Page = journal page (PDF page + 18).

| # | seed claim | verdict | verbatim | page | where |
|---|---|---|---|---|---|
| 1a | Central Luconia buried by Upper Miocene influx from Sarawak | **VERIFIED** | "Central Luconia build-ups within the continental shelf remained in shallow water and were buried by an Upper Miocene influx from nearby Sarawak, known onland as the Setap Shale." | 19 | abstract (+ body p.24) |
| 1b | DG + NW Borneo Trough buildups drowned, occasionally thinly draped | **VERIFIED** | "Build-ups within the continental rise (Dangerous Grounds) and North-West Borneo Trough were drowned by rapidly deepening water then occasionally draped over by a thin layer of deep water sediments." | 19 | abstract |
| 1c | Spratly reefs kept pace, still alive | **VERIFIED** | "Spratly Islands reef builders colonized cuesta highs and kept pace with the deepening sea. The build-ups now continued to be active and none were drowned." | 19 | abstract (+ body p.22) |
| 2 | >600 Spratly reefs | **VERIFIED** | "More than 600 active reefs in the Spratly Islands" | 19 | abstract; **also body p.22** and Conclusions p.24 |
| 3 | >200 Luconia buildups | **VERIFIED — in body text** | "There are more than 200 carbonate build-ups and Vahrenkamp (1998, 2000) has described their stratigraphic dating" | 20 | **body**. Abstract p.19 says only "200", without "more than" |
| 4 | 64 drowned buildups in the trough | **VERIFIED** | "Large sea-floor conical edifices rise above the flat ~2 km deep trough (Hutchison, 2010a) and are now analysed for the first time as 64 drowned carbonate build-ups." | 19 | body |
| 5 | Epting categories | **REFUTED on the year — Epting 1980, not 1989** | "The categories of reef behaviour discussed by Epting (1980) are:" | 19 | body |
| 6 | reef depth "commonly as deep as 1.9 km"; inter-reef water ≥1.8 km | **VERIFIED — two different quantities** | "The reefs occur within a province of very deep water, commonly as deep as 1.9 km (Figure 6)" / "within the sea between the reefs that had deepened to at least 1.8 km" | 22 / 19 | body / abstract |
| 7 | Sunda Shelf crust 25–30 km, locally 16 km (Holt 1998) | **VERIFIED, attribution explicit** | "Holt (1998) has shown that on average the Sunda Shelf is characteristically of crustal thickness between 25 and 30 km but may locally be as thin as 16 km beneath the deeper basins, such as the Malay Basin." | 20 | body |
| 8 | gradients 43 °C/km west, 28 °C/km east of West Baram Line | **VERIFIED** | "West of the Line the average geothermal gradient is 43°C km-1 and east of the line the average geothermal gradient is only 28°C km-1 (Hutchison, 2007)." | 21 | body |
| 9 | Taipingdao 165 m core | **VERIFIED** | "Only one reef has been drilled. A core to a depth of 165 m on the island of Taipingdao on the Zhanghe Bank (Figure 6) logged a succession of coral-algal limestone with several caliche horizons indicating frequent subaerial exposure." | 22 | body |
| 10 | hydrocarbons in Spratly buildups "very unlikely"; unpenetrated | **VERIFIED** | "However the total build-up remains unpenetrated. It seems very unlikely that any of the build-ups would have reservoired hydrocarbons because of the absence of a seal and frequent subaerial exposure." | 22 | body |
| 11 | all buildups began at the MMU (~15.97 Ma) | **VERIFIED — and internally contradicted** | "All may be concluded to have begun at the Middle Miocene Unconformity (Langhian, 15.97 Ma)." | 24 | body (Conclusions) |

### B.2 Three findings that change how the site should read

1. **Epting is 1980, not 1989 — and only categories 1–4 are Epting's.** Hutchison
   adds 5 (Reef exposure) and 6 (Reef burial) himself: *"To be complete, two
   additional categories should be added"*. Any page citing "Epting categories"
   without that split misattributes two of the six.

2. **The MMU age contradicts itself inside the paper.** Conclusions p.24 says the
   build-ups began at the MMU "(Langhian, 15.97 Ma)". But p.21 says the MMU *"most
   likely occurred in the very late Lower Miocene"*, and p.19 cites Krebs & Van
   Vliet (2009) and Robinson et al. (2009) as showing *"the unconformity is indeed
   late Lower Miocene"*. Hutchison's own reference list carries the counter-title:
   *"The Middle Miocene Unconformity (MMU): neither Middle Miocene nor
   unconformity?"*
   **The live site is already more careful than the paper's conclusion** — it says
   only "He also ties their start to the Middle Miocene Unconformity. That tie is
   his regional correlation, not an age measured on every mound," and prints no
   15.97. Keep it that way.

3. **Hutchison gives no crustal thickness for the Dangerous Grounds or the NW
   Borneo Trough.** The only crustal-thickness number in the paper is the Sunda
   Shelf (25–30 km, locally 16 km). For the continental rise he gives *water
   depth*: *"the crust of the succeeding continental rise has subsided to an
   isostatic depth of between 200m and 3.5 km"* (p.20); for the abyssal plain,
   *"the continental crust has been completely attenuated"*; for the Trough, *"the
   flat ~2 km deep trough"*. **The Vijayan, Foss & Stagg (2013) 25–30 km figure
   therefore stands alone for DG/CLP — Hutchison cannot corroborate it.**

### B.3 Terms Hutchison does not use — measured after whitespace normalisation

- **"double ocean paradox" — absent.** The word `paradox` does not occur anywhere
  in the 8 pages.
- **"fossil trench" — absent.** His vocabulary is *"extinct convergent plate
  margin (trench)"*, *"extinct accretionary prism"*, *"foredeep"* — all hedged
  (*"has been interpreted as"*, *"may be interpreted as"*, *"may then be referred
  to as"*) and all citing his own Hutchison (2010a). This supports the brief's
  rule that "fossil trench" must never be stated as fact.

### B.4 Method note (audit trail)

The researcher hit the exact wrapped-line failure class the brief warns about —
its first corpus build returned all-zero for every search — detected it with
positive controls, rebuilt from genuinely whitespace-collapsed per-page text, and
re-ran. Two independent extractors disagreed on the Epting list (`pdftotext
-layout` interleaved two columns and dropped item 5); PyMuPDF's reading order
recovered it. Every verdict above rests on the corrected corpus, with 10
positive-control phrase checks before searching.

### B.5 The remaining seed rows, against the live site

| # | seed claim | on-site? | what the site actually says | layer | scope | status |
|---|---|---|---|---|---|---|
| 12 | ~8 Ma demise at Lapan Unconformity (Jamaludin et al. 2021) | **no** | `Jamaludin` 0 | interpretation-mainstream | — | not on site · PENDING-RESEARCH |
| 13 | 18–19 Ma Sr date, Cycle II limestone, well G2-1 | **no** | — | observation | well G2-1 | not on site · PENDING-RESEARCH |
| 14 | Upper Eocene–Lower Oligocene limestone on anticlines | **no** | — | observation | — | not on site · PENDING-RESEARCH |
| 15 | DG + NW Borneo Trough crust 20–30 km (Vijayan, Foss & Stagg 2013) | **yes, as 25–30 km** | "Vijayan, Foss and Stagg… report about **25–30 km** of total crust across the Central Luconia Platform and the Dangerous Grounds" | derivation | DG / CLP | **site says 25–30, brief says 20–30 — conflict** · PENDING-RESEARCH |
| 16 | Sabah transect 15–20 km | **yes** | "A mean Dangerous Grounds thickness of 15–20 km is also in the literature… (Ding and others, 2013, as cited by Liang and others, 2019, Tectonics)." | derivation | DG | site shows both, no winner — matches brief |
| 17 | Sabah Trough heat flow 42 mW/m² (Madon & Jong) | **no** | page states "prints no heat-flow number" | observation | Sabah Trough | **correctly withheld** |
| 18 | 65 Tcf Luconia gas | **no** | `65 Tcf` 0 | — | — | **correctly withheld — NO SOURCE** |
| 19 | buildup thickness >1 km | **no** | — | — | — | **correctly withheld — NO SOURCE** |
| 20 | "−200 m DG peaks" | **no** | — | — | — | **correctly withheld — NO SOURCE** |
| 21 | −70 mGal free-air | **no** | `Milsom` 0 | — | — | **correctly withheld — UNVERIFIED** |
| 22 | Gakkel detachment | **no** | `Gakkel` 0 | — | — | not on site · PENDING-RESEARCH |
| 23 | SWIR 64°30′E detachment | **no** | `SWIR` 0, `64°30` 0 | — | — | not on site · PENDING-RESEARCH |
| 24 | "Magde & Sparks", "Scarani" | **no** | 0 / 0 | — | — | **not on site — good, both UNVERIFIED** |

### B.6 Banned phrases — measured, all clean

`75 faults` · `carbonate means continental crust` · `steep margin proves` ·
`icehouse proved` · `bright reflector is gas` · `ridges are made of blobs` ·
`double ocean paradox` · `fossil trench`

**0 occurrences each** across all live HTML. `double-sided subduction` also 0 —
so the literature term the brief prefers is not on the site either; the site
simply makes no subduction-terminology claim.

### B.7 Two wording targets the brief asks to change are already done

| brief instruction | measured state |
|---|---|
| retitle "Why this is the real Earth" → "What this map is made of" | **already done.** `Why this is the real Earth` = 0 occurrences; `<h2>What this map is made of</h2>` at `index.html:621` |
| move the Sagan quote below the globe | **already done.** `#globeViz` at `index.html:387`; `<blockquote class="earth-sagan-quote">` at `index.html:764` |
| replace the "4% unverified" figure | **nothing to replace.** `4%` = 0 occurrences on the hub |

The brief's wording section is partly stale. Re-verify before acting on it.

---

## 3. Part C — vocabulary conflict: three tag systems, none reconciled

| system | tags | where it comes from |
|---|---|---|
| the brief's evidence tags | Live · Published · Interpreted · Teaching · Field record | mission §8 |
| the brief's epistemic layers | observation · derivation · interpretation-mainstream · interpretation-contested | mission G5 |
| the site's labels | Measured · Derived · Interpreted · Schematic | `Data sources & verification` on all 11 pages |
| the site's Malay gloss | pemerhatian · tafsiran · had epistemik · `[Belum disahkan]` | `carbonate-provinces/` |
| the Sabah ledger's labels | OBS · DER · INT | `data/claims_ledger.json` |

The site defines its four in its own words: *"Measured means read from a published
source or a public dataset. Derived means computed from published values.
Interpreted means an interpretation, such as a published one adopted here.
Schematic means illustrative geometry only."*

**`Schematic` has no counterpart in either of the brief's two systems.** And the
brief's five evidence tags have no counterpart on the site. One vocabulary must
win before the learning path is built, because step 7 of `/earth/learn/` is
"How to read an evidence label" and it cannot teach two systems.

**888 HOLD — which label vocabulary is canonical?**

---

## 4. Part D — the P0 age-code rows

The age-decoding defect is written up in full in `docs/earth_upgrade_plan.md` §P0.
Its ledger rows:

| # | claim | layer | scope | source | status |
|---|---|---|---|---|---|
| P0-1 | `GAM` / `GAX` are coded-value legend codes, not Ma | observation | JMG MyGEMS `Litology_by_Negeri`, all 30 layers | live MapServer `/{id}?f=json`, re-probed 2026-12-10, `GAM: type=codedValue n=61` | **VERIFIED-against-source** |
| P0-2 | The click-a-point path reads them as Ma | observation | `_shared/earth-geology-resolver.js:449` | code + live feature OID 1221 | **VERIFIED — reproduced** |
| P0-3 | OID 1221 renders "223–222 Ma (Triassic)" for a Miocene–Pliocene intrusive | observation | layer 26 `Lithology of Sabah`, G. Kinabalu | live `/query` + the shipped function | **VERIFIED — reproduced** |
| P0-4 | `jmg_normalize.js` maps 11 of 61 served codes; 50 unmapped | observation | `macrostrat-ingestion/jmg_normalize.js` | code vs live codedValues | **VERIFIED** |
| P0-5 | 3 label mismatches: 100 `Recent`→`Holocene`, 220 `Tertiary`→`Cenozoic`, 224 `Palaeogene`→`Paleogene` | observation | same | same | **VERIFIED** |
| P0-6 | `GLS` code rendered raw (`410` shown instead of `Intrusive`) | observation | resolver line 479 | code + live codedValues | **VERIFIED** |
| P0-7 | `GLR` (17 served codes) never read | observation | resolver + normaliser | code | **VERIFIED** |
| P0-8 | `maForPeriodName` alias midpoints are unsourced (QUATERNARY 0.5, NEOGENE 14.0, PALEOGENE 45.0, TERTIARY 30.0) and it returns sentinel `9999` | derivation | resolver | code | **VERIFIED as unsourced** |
| P0-9 | 15 of 30 JMG layers have no cached domain | observation | `_shared/jmg-viewport-layers.json` (`layer_count: 15`) vs live MapServer (30) | live probe | **VERIFIED** |
| P0-10 | cached 15 layers match live exactly (layer 0: 61 codes, 0 drift, 0 label mismatch) | observation | layer 0 | live re-probe 2026-12-10 | **VERIFIED — cache is current, just incomplete** |
| P0-11 | Macrostrat returned empty at Kinabalu | observation | Kinabalu | site | must stay visible |
| P0-12 | JMG reuse licence is UNKNOWN; resolver prints `(c) JMG Malaysia - attribution required; no redistribution` | interpretation | site-wide | that string is **not** published by JMG | **UNVERIFIED — unsourced text on a public page** |

---

## 5. Part E — G4 (PETRONAS / private well data) — measured, with one open question

**Coordinates: clean.** `data/wells.json` holds 4 wells. Every `lat` and `lng` is
`null`. `ANY non-null coordinate: False`. The file's own `epistemic` field says:
*"Existence tier carries NO coordinates, depths, or results. Markers are rendered
at jittered basin-level positions client-side; basin anchors are coarse public
geography, not well locations."* The single `basin_anchors` entry is labelled
*"NOT a well coordinate"*. **G4's coordinate rule is satisfied and self-documented.**

**But the file declares its own unresolved contradiction**, and it is still open:

> `tier_policy_amendment_proposed.status`:
> `PROPOSED_PENDING_SOVEREIGN_RATIFICATION — data values NOT modified; this flag records the contradiction and the proposed resolution`
>
> `contradiction`: "The 2026-07-20 ruling declares existence tier = 'no results', yet per-well fields `status` and `significance` carry outcome narrative (e.g. 'shallowest flowing oil'). Pages previously published both the ruling text and outcome-flavoured cards, so the declared disclosure policy and the displayed content disagreed."
>
> `resolution`: two named tiers — EXISTENCE (name only) and ATTESTED (name + founder-signed narrative, every rendering labelled `PRIVATE WITNESS · NOT PUBLICLY AUDITABLE`).

All four wells carry `operator: "PETRONAS"` and block references
(`Block PM304 / Cendor Graben Flank`, `Block PM6/12`, `Malaysia Bid Round Plus`).

**888 HOLD — three G4 questions, one owner each:**

1. **The tier amendment** has been `PROPOSED_PENDING_SOVEREIGN_RATIFICATION` since
   2026-10-26. The declared policy and the displayed content still disagree.
   Ratify, amend, or reject.
2. **`malay-basin/index.html:761`** publishes the sentence *"Well records are my
   own signed field notes, held on a private register at …"* and links
   `wells.json`. Is naming the private register on a public page inside G4?
3. **`kinabalu-basin/`** cites `PETRONAS MPM (2025)`. Is that a public published
   source under G4, or does it need the same treatment as the heat-flow number?

This lane changed nothing and asserts no violation — it surfaces the questions.

---

## 6. Part F — research workstreams still running

| workstream | scope | state |
|---|---|---|
| **Hutchison 2014** | 12 claims against Bull. Geol. Soc. Malaysia 60:19–26, whitespace-normalised | **DONE** — 11 VERIFIED, 1 REFUTED (Epting year). See §B.1–B.4 |
| **non-Hutchison sources** | Jamaludin 2021 · Vijayan/Foss/Stagg 2013 · Madon & Jong · Milsom · "Magde & Sparks" · "Scarani" · SWIR 64°30′E · Gakkel 2026 | running |
| **external layers + links** | GEBCO edition + WMS · PB2002 · USGS feeds · Smithsonian weekly volcano report · IRIS/WHOI/NOAA learning links · MOR science claims | running |

Rows in §B.5 marked `PENDING-RESEARCH` are **not** VERIFIED and must not be
treated as such. This document is not signed by an independent VERIFIER.

---

## 7. What this ledger does not do

- It does not rewrite any page.
- It does not re-verify the builder's 11 provenance blocks claim-by-claim. The
  brief asks for that list; it is W3b work, after the sovereign approves the
  method. What is here is the source-level audit, which is the prerequisite.
- It does not resolve the 20–30 km vs 25–30 km crustal-thickness discrepancy. Both
  readings stay on the page with no winner, which is what the brief requires.
