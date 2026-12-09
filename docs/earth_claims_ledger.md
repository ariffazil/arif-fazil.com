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

### 0.1 Provenance convention — `fetched_from` and fetch date

**Rule: no bibliographic field in this ledger is written from memory.** Every
title, author list, journal, volume, page range and DOI is copied from a page this
lane fetched, and each row carries where it came from and when.

| row class | `fetched_from` | fetch date |
|---|---|---|
| §A page-source declarations | `/var/www/html/earth/<path>` — the **served** file, read directly | 2026-12-10 |
| §B.0–B.7 Hutchison rows | `https://gsm.org.my/wp-content/uploads/gsm_file_2/702001-101652-PDF.pdf` (sha256 `4e88e3db…4525`) and `https://gsm.org.my/articles/702001-101652/` | 2026-12-10 |
| §B.8 site-presence rows | case-insensitive `grep` over live HTML under `/var/www/html/earth`, `.bak`/`.pre-` excluded | 2026-12-10 |
| §D P0 age-code rows | `_shared/earth-geology-resolver.js` + `macrostrat-ingestion/jmg_normalize.js` (branch `72df3554`), and `https://mygems.jmg.gov.my/server/rest/services/Demarcation/Litology_by_Negeri/MapServer/{0,26,27}?f=json` | 2026-12-10 |
| §E G4 rows | `/var/www/html/earth/data/wells.json` | 2026-12-10 |

Rows still marked `PENDING-RESEARCH` have **no** `fetched_from` yet, because no
page has been fetched for them. They are not VERIFIED and must not be treated as
such.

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

### B.0 Source identity — every field copied from a fetched page

| field | value | fetched from |
|---|---|---|
| title | **South China Sea carbonate build-up seismic characteristics** | PDF p.1 byline, 2026-12-10 |
| author | **Charles S. Hutchison** (sole author) | PDF p.1 byline, 2026-12-10 |
| affiliation | Department of Geology, University of Malaya, 50603 Kuala Lumpur, Malaysia | PDF p.1, 2026-12-10 |
| journal | Bulletin of the Geological Society of Malaysia | PDF p.1 running head, 2026-12-10 |
| volume / date | Volume 60, December 2014 | PDF p.1 running head, 2026-12-10 |
| pages | 19–26 | PDF p.1 running head, 2026-12-10 |
| DOI | `10.7186/bgsm60201402` | publisher page, 2026-12-10 |
| PDF | `https://gsm.org.my/wp-content/uploads/gsm_file_2/702001-101652-PDF.pdf` | HTTP 200, 806,000 B, 2026-12-10 |
| PDF sha256 | `4e88e3dbcb608a07b51c598d7bada81529918249e1d61cb455c38b7633664525` | computed locally, 2026-12-10 |
| article page | `https://gsm.org.my/articles/702001-101652/` | HTTP 200, 2026-12-10 |

**The publisher's HTML page does not render the author byline** (`author: ""` in
the fetched JSON). The author was therefore taken from **PDF page 1**, not from
the article page and not from memory.

**Correction at the claim site:** the delegation prompt this lane wrote named the
paper *"The Bornéo oil and gas province: lessons from the South China Sea"*. That
title was **my error, invented from memory**. It appears nowhere in the paper and
nowhere on the GSM site.

**And the site never needed correcting — it already had the right title.**
`carbonate-provinces/index.html` carries, verbatim:

> `Hutchison, C.S. (2014). South China Sea carbonate build-up seismic characteristics.`
> `Bulletin of the Geological Society of Malaysia` 60, 19–26.

Grep for the wrong title across all live HTML: **0 hits**. An earlier line in this
ledger said the site "gives only author, journal, volume and pages" — that was
**incomplete and is corrected here**. The site's citation is complete and correct.
The working route for the PDF was the newer `gsm.org.my` archive; the
`gsmpubl.wordpress.com` mirror tops out at Volume 59.

### B.1 The single REFUTED seed row, and its replacement wording

**REFUTED row — seed #5, "Epting categories".** The seed ledger carried
`Epting 1989`. Hutchison cites **Epting (1980)** throughout, and his reference
list (p.25) gives it in full:

> `Epting, M., 1980. Sedimentology of Miocene carbonate build-ups, Central Luconia, offshore Sarawak. Bulletin of the Geological Society of Malaysia 12, 17–30.`

This is a **secondary citation** — copied from Hutchison's reference list, not
from a fetched Epting publisher page. It is marked as such.

**Replacement wording (proposal, not applied — W3 is not authorised):**

> ~~"Epting categories"~~ → **"Epting's (1980) four reef-behaviour categories, plus
> two more that Hutchison (2014) adds himself."**

The split is load-bearing: categories 1–4 are Epting's, 5–6 are Hutchison's. A
page that attributes all six to Epting misattributes two of them.

**The split, verbatim from journal p.19** (re-fetched 2026-12-10, whitespace
normalised; the `-layout` extractor interleaves the two columns and drops item 5,
so the normalised single-column text is authoritative):

> "The categories of reef behaviour discussed by Epting (1980) are:
> **1.** Build-up ― balance between rate of reef growth and that of water deepening.
> **2.** Build-out ― the growth rate of the corals/algae exceed the rate of water deepening resulting in upwards widening of the build-up.
> **3.** Build-in ― growth rate cannot keep up with the rate of water deepening
> **4.** Reef extinction ― ultimately a build-in results in extinction of the reef. The top of the dead submerged carbonate bank will become topped by spikes of restricted coral/algal colonies, calcareous algal balls, or diverse marine fauna/flora. I refer to this extinction mechanism as drowning.
> **To be complete, two additional categories should be added:**
> **5.** Reef exposure — Tectonic uplift of a region (equivalent to falling sea-level). The living reef is raised progressively above sea level and dies off. These are commonly referred to as "raised coral reefs". **No examples have been found in the South China Sea.**
> **6.** Reef burial because of an influx of muddy sediment causing the water environment to become unsuitable. The build-ups die and become buried."

Note item 5 carries Hutchison's own negative finding — no South China Sea examples.
That is a claim a page could use; it is not currently on the site.

### B.2 Hutchison 2014 — verified claim by claim

Page = journal page (PDF page + 18). **Every row below was re-fetched and
re-read by this lane on 2026-12-10** from the PDF at the URL in §B.0, after
whitespace normalisation of each page.

| # | seed claim | verdict | verbatim | page | where |
|---|---|---|---|---|---|
| 1a | Central Luconia buried by Upper Miocene influx from Sarawak | **VERIFIED** | "Central Luconia build-ups within the continental shelf remained in shallow water and were buried by an Upper Miocene influx from nearby Sarawak, known onland as the Setap Shale." | 19 | abstract (+ body p.24) |
| 1b | DG + NW Borneo Trough buildups drowned, occasionally thinly draped | **VERIFIED** | "Build-ups within the continental rise (Dangerous Grounds) and North-West Borneo Trough were drowned by rapidly deepening water then occasionally draped over by a thin layer of deep water sediments." | 19 | abstract |
| 1c | Spratly reefs kept pace, still alive | **VERIFIED** | "Spratly Islands reef builders colonized cuesta highs and kept pace with the deepening sea. The build-ups now continued to be active and none were drowned." | 19 | abstract (+ body p.22) |
| 2 | >600 Spratly reefs | **VERIFIED** | "More than 600 active reefs in the Spratly Islands" | 19 | abstract; **also body p.22** and Conclusions p.24 |
| 3 | >200 Luconia buildups | **VERIFIED — in body text** | "There are more than 200 carbonate build-ups and Vahrenkamp (1998, 2000) has described their stratigraphic dating" | 20 | **body**. Abstract p.19 says only "200 build-ups in Central Luconia", without "more than" |
| 4 | 64 drowned buildups in the trough | **VERIFIED** | "Large sea-floor conical edifices rise above the flat ~2 km deep trough (Hutchison, 2010a) and are now analysed for the first time as 64 drowned carbonate build-ups." | 19 | body |
| 5 | Epting categories | **REFUTED on the year — Epting 1980, not 1989** | "The categories of reef behaviour discussed by Epting (1980) are:" | 19 | body — see §B.1 |
| 6 | reef depth "commonly as deep as 1.9 km"; inter-reef water ≥1.8 km | **VERIFIED — two different quantities** | see §B.4 | 22 / 19 | body / abstract |
| 7 | Sunda Shelf crust 25–30 km, locally 16 km (Holt 1998) | **VERIFIED, attribution explicit** | "Holt (1998) has shown that on average the Sunda Shelf is characteristically of crustal thickness between 25 and 30 km but may locally be as thin as 16 km beneath the deeper basins, such as the Malay Basin." | 20 | body |
| 8 | gradients 43 °C/km west, 28 °C/km east of West Baram Line | **VERIFIED** | "West of the Line the average geothermal gradient is 43°C km-1 and east of the line the average geothermal gradient is only 28°C km-1 (Hutchison, 2007)." | 21 | body |
| 9 | Taipingdao 165 m core | **VERIFIED** | "Only one reef has been drilled. A core to a depth of 165 m on the island of Taipingdao on the Zhanghe Bank (Figure 6) logged a succession of coral-algal limestone with several caliche horizons indicating frequent subaerial exposure." | 22 | body |
| 10 | hydrocarbons in Spratly buildups "very unlikely"; unpenetrated | **VERIFIED** | "However the total build-up remains unpenetrated. It seems very unlikely that any of the build-ups would have reservoired hydrocarbons because of the absence of a seal and frequent subaerial exposure." | 22 | body |
| 11 | all buildups began at the MMU (~15.97 Ma) | **VERIFIED — and internally contradicted** | see §B.3 | 24 | body (Conclusions) |

### B.3 MMU age — both statements, with page numbers

`15.97` occurs **exactly twice in the whole paper, both on journal p.24** (re-grepped
per page after whitespace normalisation, 2026-12-10). Neither is a standalone
dating of the unconformity itself; both attach the Langhian stage age to the
*onset of build-ups*.

| statement | verbatim | page |
|---|---|---|
| **Conclusions — Langhian 15.97 Ma** | "All may be concluded to have begun at the Middle Miocene Unconformity (Langhian, 15.97 Ma)." | **24** |
| **Body — Langhian 15.97 Ma (Spratly)** | "the Spratly Islands build-ups are assumed to have begun in the Middle Miocene (Langhian 15.97 Ma) persisting actively to the present day." | **24** |
| **Body — very late Lower Miocene** | "The beginning of the carbonate build-ups results from the prominent Middle Miocene Unconformity (MMU) that most likely occurred in the very late Lower Miocene (Figure 3)." | **21** |
| **Introduction — late Lower Miocene, citing others** | "It continues to be referred to as the MMU, although Krebs and Van Vliet (2009) and Robinson et al. (2009) have shown from the palaeontology of cores that the unconformity is indeed late Lower Miocene." | **19** |

Hutchison's own reference list (p.25) carries the counter-position in its title:
`Krebs, W.N. and Van Vliet, A., 2009. The Middle Miocene Unconformity (MMU):
neither Middle Miocene nor unconformity?` and
`Robinson, K., Baltensperger, P., Thomas, A. and Noon, S., 2009. The Middle
Miocene Unconformity (MMU) and globigerinid …`.

**Site wording.** The live page currently says, verbatim:

> "He also ties their start to the Middle Miocene Unconformity. That tie is his
> regional correlation, not an age measured on every mound."

It prints **no 15.97**. That is already more careful than the paper's own
Conclusions. Ordered target wording — **"dated differently across sources"** —
is recorded here as a W3 proposal and **has not been applied**.

### B.4 Water-depth numbers — each labelled with what it measures

Three different quantities travel together in this paper and are routinely
conflated. Each is labelled below with what it actually measures.

| number | what it measures | verbatim | page |
|---|---|---|---|
| **200 m – 3.5 km** | **isostatic subsidence depth of the continental rise** — not a crustal thickness | "As a result of more advanced rifting and crustal attenuation, the crust of the succeeding continental rise has subsided to an isostatic depth of between 200m and 3.5 km (Figure 1)." | 20 |
| **1.9 km** | **water depth of the reef province** (where the reefs sit) | "The reefs occur within a province of very deep water, commonly as deep as 1.9 km (Figure 6)" | 22 |
| **≥ 1.8 km** | **depth of the sea floor *between* the reefs**, where thin turbidites ponded | "Young sediment influx could only settle as thin ponded turbidites within the sea between the reefs that had deepened to at least 1.8 km." | 19 |
| **~2 km** | **depth of the flat NW Borneo Trough floor** | "Large sea-floor conical edifices rise above the flat ~2 km deep trough" | 19 |

The live site says *"Hutchison puts that water at 1.8 km or more"* — correct, and
correctly scoped to the inter-reef sea.

### B.5 Crustal thickness for DG / NW Borneo Trough — SINGLE-SOURCED

**Hutchison gives no crustal thickness for the Dangerous Grounds or the NW Borneo
Trough.** The only crustal-thickness number in the paper is the Sunda Shelf
(25–30 km, locally 16 km, Holt 1998, p.20). Everything he gives for DG and the
Trough is water depth (§B.4) or the qualitative *"the continental crust has been
completely attenuated"* (p.20).

Therefore:

- **20–30 km (brief) / 25–30 km (site) for DG + NW Borneo Trough is
  SINGLE-SOURCED to Vijayan, Foss & Stagg (2013)** and stays that way **until a
  second independent source is verified.** Hutchison cannot corroborate it.
- The site's competing 15–20 km figure is attributed to *"Ding and others, 2013,
  as cited by Liang and others, 2019, Tectonics"* — a **citation of a citation**,
  not a fetched primary source. It is not an independent second source for the
  same number; it is a different number from an unverified chain.
- The site shows both readings with no winner, which is what the brief requires.
  **Keep both. Do not resolve.**

### B.6 Terms Hutchison does not use — measured after whitespace normalisation

- **"double ocean paradox" — absent.** The word `paradox` does not occur anywhere
  in the 8 pages.
- **"fossil trench" — absent.** His vocabulary is *"extinct convergent plate
  margin (trench)"*, *"extinct accretionary prism"*, *"foredeep"* — all hedged
  (*"has been interpreted as"*, *"may be interpreted as"*, *"may then be referred
  to as"*) and all citing his own Hutchison (2010a). This supports the brief's
  rule that "fossil trench" must never be stated as fact.

### B.7 Method note (audit trail)

The researcher hit the exact wrapped-line failure class the brief warns about —
its first corpus build returned all-zero for every search — detected it with
positive controls, rebuilt from genuinely whitespace-collapsed per-page text, and
re-ran. Two independent extractors disagreed on the Epting list (`pdftotext
-layout` interleaved two columns and dropped item 5); PyMuPDF's reading order
recovered it. Every verdict above rests on the corrected corpus, with 10
positive-control phrase checks before searching.

### B.8 The remaining seed rows, against the live site

Verdicts now closed. See §8 for the full non-Hutchison source audit.

| # | seed claim | on-site? | what the site actually says | layer | scope | status |
|---|---|---|---|---|---|---|
| 12 | ~8 Ma demise at Lapan Unconformity (Jamaludin et al. 2021) | **no** | `Jamaludin` 0 | interpretation-mainstream | Luconia | not on site · **VERIFIED in source** (§8.1) |
| 13 | 18–19 Ma Sr date, Cycle II limestone, well G2-1 | **no** | — | observation | well G2-1 | not on site · **VERIFIED, secondary** (§8.1) |
| 14 | Upper Eocene–Lower Oligocene limestone on anticlines | **no** | — | observation | Luconia | not on site · **VERIFIED** (§8.1) |
| 15 | DG + NW Borneo Trough crust 20–30 km (Vijayan, Foss & Stagg 2013) | **yes, as 25–30 km** | "Vijayan, Foss and Stagg… report about **25–30 km** of total crust across the Central Luconia Platform and the Dangerous Grounds" | derivation | DG / CLP | **publisher UNREACHABLE — number NOT READ from the paper.** Site's 25–30 matches the only publisher-authored text obtainable (§8.2) |
| 16 | Sabah transect 15–20 km | **yes** | "A mean Dangerous Grounds thickness of 15–20 km is also in the literature… (Ding and others, 2013, as cited by Liang and others, 2019, Tectonics)." | derivation | DG | **brief's premise REFUTED** — 15–20 km is Dangerous Ground, not a Sabah transect. The site is right; the brief mislabels it (§8.2) |
| 17 | Sabah Trough heat flow 42 mW/m² (Madon & Jong) | **no** | page states "prints no heat-flow number" | observation | Sabah Trough | **correctly withheld** · number exists in source (§8.3) |
| 18 | 65 Tcf Luconia gas | **no** | `65 Tcf` 0 | — | — | **correctly withheld — NO SOURCE** |
| 19 | buildup thickness >1 km | **no** | — | — | — | **correctly withheld — NO SOURCE** |
| 20 | "−200 m DG peaks" | **no** | — | — | — | **correctly withheld — NO SOURCE** |
| 21 | −70 mGal free-air | **no** | `Milsom` 0 | — | — | **correctly withheld.** The printed page reads **"70 mGal", no minus sign** — checked three ways incl. a 400 dpi raster crop (§8.4) |
| 22 | Gakkel detachment | **no** | `Gakkel` 0 | — | — | not on site · **brief's wording wrong on scope AND wrong on substance** (§8.7) |
| 23 | SWIR 64°30′E detachment | **no** | `SWIR` 0, `64°30` 0 | — | — | not on site · **brief's premise REFUTED — it is OBSERVED, not thesis-interpretation** (§8.6) |
| 24 | "Magde & Sparks", "Scarani" | **no** | 0 / 0 | — | — | **not on site — correct.** Both names are real (§8.5) |

### B.9 Banned phrases — measured, all clean

`75 faults` · `carbonate means continental crust` · `steep margin proves` ·
`icehouse proved` · `bright reflector is gas` · `ridges are made of blobs` ·
`double ocean paradox` · `fossil trench`

**0 occurrences each** across all live HTML. `double-sided subduction` also 0 —
so the literature term the brief prefers is not on the site either; the site
simply makes no subduction-terminology claim.

### B.10 Two wording targets the brief asks to change are already done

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

## 6. Part F — research workstreams

| workstream | scope | state |
|---|---|---|
| **Hutchison 2014** | 12 claims against Bull. Geol. Soc. Malaysia 60:19–26, whitespace-normalised | **DONE** — 11 VERIFIED, 1 REFUTED (Epting year). See §B.0–B.7 |
| **non-Hutchison sources** | Jamaludin 2021 · Vijayan/Foss/Stagg 2013 · Madon & Jong · Milsom · "Magde" 1997 · "Scarani" · SWIR 64°30′E · Gakkel 2026 | **DONE** — see §8. Three brief premises REFUTED, one NOT-FOUND, two publisher pages unreachable |
| **external layers + links** | GEBCO edition + WMS · PB2002 · USGS feeds · Smithsonian · IRIS/WHOI/NOAA · MOR science claims | **DONE** — see §7 |

Rows in §B.8 marked `PENDING-RESEARCH` are **not** VERIFIED and must not be
treated as such. This document is not signed by an independent VERIFIER.

**All three research lanes are now closed.** The remaining `PENDING-RESEARCH`
strings in this file are the three items in §8.8 that no fetch could reach — they
are open because the source is unreachable, not because a lane is still running.

---

## 7. Part G — external layers, feeds and teaching links

Every status below came from a fetch made on **2026-12-10**. Nothing here is
assumed from a prior session.

### G.1 GEBCO — the site cites a stale edition 14 times

| field | value | fetched from |
|---|---|---|
| current edition | **GEBCO_2026 Grid** — 15 arc-second, 43,200 × 86,400, published **April 2026**, 8th Seabed 2030 grid | `https://www.gebco.net/data-products-gridded-bathymetry-data/gebco2026-grid` (200) |
| DOI | `10.5285/4f68d5c7-45eb-f999-e063-7086abc036fa` | doi.org (302 → BODC) |
| WMS | **`https://wms.gebco.net/mapserv?request=getcapabilities&service=wms&version=1.3.0`** → 200, `text/xml`, 24,420 B. GetMap → 200, `image/png`, 256×256 | live probe |
| WMS layers | `GEBCO_LATEST`, `GEBCO_LATEST_2`, `GEBCO_LATEST_3`, `GEBCO_LATEST_SUB_ICE_TOPO`, `GEBCO_LATEST_TID`. CRS EPSG:4326 / 3857 / 3395 | capabilities doc |
| licence | public domain, free of charge; **use with attribution**; must not imply IHO/IOC/GEBCO endorsement; **not for navigation** | `https://www.gebco.net/data-products/gridded-bathymetry/terms-of-use` (200) |
| WMS attribution string | *"Imagery reproduced from the GEBCO_2026 Grid, GEBCO Compilation Group (2026) GEBCO 2026 Grid (doi:10.5285/4f68d5c7-…)"* | terms page |

**Two traps.** `www.gebco.net/…/mapserv` returns **404** — only the `wms.gebco.net`
host works. And every legacy `gebco_20XX_info.html` URL is now **404**.

**Site impact.** The live tree cites **14 × `GEBCO_2019`** and **3 × `GEBCO 2026`**
(measured). Fourteen citations name a superseded edition. The WMS needs no key,
so the brief's "verify WMS availability myself" is answered: **available, keyless,
but only at `wms.gebco.net`.**

### G.2 PB2002 — the site's file cannot be coloured by boundary type

| field | value | fetched from |
|---|---|---|
| citation | Bird, P. (2003), "An updated digital model of plate boundaries", *Geochemistry, Geophysics, Geosystems* 4(3), 2001GC000252 | `https://doi.org/10.1029/2001GC000252` (302; publisher page **403**) |
| data | `http://peterbird.name/oldFTP/PB2002/PB2002_boundaries.dig.txt` (200, 188,008 B) · `PB2002_steps.dat.txt` (200, 570,262 B) | live probe |
| mirror | `https://github.com/fraxen/tectonicplates` (200) | live probe |

**HTTPS on `peterbird.name` fails entirely (curl exit 000) — plain HTTP only.**

**The load-bearing finding.** The brief asks for boundaries "colour by boundary
type". **The boundaries file carries no usable type.** I measured the file the
site already ships, `data/plates/PB2002_boundaries.geojson`:

```
features: 241
property keys: LAYER, Name, PlateA, PlateB, Source, Type
Type distribution: { '': 176, 'subduction': 65 }
```

**176 of 241 features have an empty `Type`.** The type lives in the **steps**
file (5,824 steps) under field **`STEPCLASS`**:

`OSR` 1875 · `OTF` 1147 · `SUB` 1129 · `CRB` 474 · `CTF` 457 · `CCB` 401 · `OCB` 341

Colouring by boundary type therefore requires **joining the steps file**, not
reading the boundaries file. The steps also carry `BOUNDCONT`, `STEPCONTIN`,
`OROGEN`, `VELOCITYLE/AZ/DI/RI`, `ELEVATION`, `SEAFLOORAG`, `AZIMUTHCEN`,
`STEPLENGTH`, `PLATEBOUND`, `SEQNUM`.

### G.3 Feeds

| feed | URL | status | measured |
|---|---|---|---|
| USGS quakes 24 h | `…/summary/all_day.geojson` | **200** | 259 events, 184,691 B |
| USGS quakes 7 d | `…/summary/all_week.geojson` | **200** | 2,544 events, 1,801,782 B |
| USGS quakes 30 d | `…/summary/all_month.geojson` | **200** | 10,470 events, 7,429,478 B |
| USGS volcano | `https://volcanoes.usgs.gov/hans-public/api/volcano/getElevatedVolcanoes` | **200** `application/json` | Great Sitkin (AVO, ORANGE/WATCH, 2026-12-04) · Kilauea (HVO, ORANGE/WATCH, 2026-12-08) |
| Smithsonian GVP weekly | `https://volcano.si.edu/reports_weekly.cfm` | **403 Cloudflare, every path** | **NOT FETCHABLE FROM A SERVER** |

Quake feature properties include `mag`, `magType`, `time` (epoch-ms), `place`,
`depth` via `geometry.coordinates=[lon,lat,depth_km]`. Newest event
2026-12-09T17:34Z; feed generated 2026-12-09T17:51Z.

**Two traps.** `getVolcanoes` / `getNotices` / `getNoticeTypes` return **HTTP 200
with an `{"error": …}` payload** — a 200 that is really a 404. And
`www.usgs.gov/*` is CloudFront-blocked (403), while `earthquake.usgs.gov` is fully
open. No USGS volcano RSS exists at any probed path (404).

**GVP report date: UNKNOWN.** The Cloudflare wall blocked every path, plain curl
and two independent browser-render tools. Coverage is *partial by design* — but
that was confirmed only from Wikipedia's GVP article (fetched, 200), **second-hand,
not read from GVP**. Do not design a server-side fetch against GVP.

### G.4 Learning links for step 2 — one is a trap

| item | working URL | status | note |
|---|---|---|---|
| IRIS fast-spreading ridge | `https://www.iris.edu/hq/inclass/animation/plate_boundary_divergent_fastspreading_ridge` | **200** (+ MP4 200, 215,728 B) | "Plate Boundary: Divergent (Fast-spreading Ridge)", level Novice |
| WHOI slow-spreading interactive | `https://divediscover.whoi.edu/interactives/SlowSpreading.html` | **200** | labels: Sheeted Dikes, Lavas, Rift Valley Floor, Fault Scarps, Feeder Dike, Magma Chamber |
| NOAA mid-ocean ridge fact page | `https://oceanexplorer.noaa.gov/ocean-fact/mid-ocean-ridge/` | **200** | "What is a mid-ocean ridge?" |

**Correction to this lane's own prompt.** I told the researcher that IRIS "was
merged into EarthScope in 2023" and to check whether `iris.edu` redirects. **That
premise was wrong.** `https://www.iris.edu/` → 301 → `/hq/` (200), **internal
only** — it does not redirect to earthscope.org. The site is branded NSF SAGE,
"operated by EarthScope", and `earthscope.org/education/` still links out to
`iris.edu/hq/inclass/`. The 404s the researcher first hit were its own guessed
slugs. **IRIS is live.**

**The NOAA trap.** `https://oceanservice.noaa.gov/facts/mid-ocean-ridge.html`
returns **HTTP 200 with a 404 page body**. A status-code-only link check passes it.
This is the single most dangerous item in the set — the brief's W4 "zero dead
hrefs" check must read page bodies, not just status codes. NOAA also carries a
shutdown banner: *"The U.S. government is closed. This site will not be updated."*

**WHOI licence:** digital assets are non-commercial use on request/approval —
**check before embedding.**

### G.5 Mid-ocean-ridge science claims — one fails verification

None of these four claims is on the live site (measured: `33°S` 0, `mantle Bouguer`
0, `melt migration` 0, `slab pull` 0; the `bull` hits are all the word
"Bulletin"; the `diapir` hits are shale/mud diapirs in the Kinabalu section, not
the MOR debate). They are W3f learning-path material.

| claim | verdict | source | layer |
|---|---|---|---|
| Bull's-eye mantle Bouguer lows at MAR segments | **OBSERVATION, with a caveat** | Kuo & Forsyth (1988), *Mar. Geophys. Res.* 10(3-4), 205-232 · Tolstoy, Harding & Orcutt (1993), *Science* 262(5134), 726-729 | The *pattern* is observed from shipboard gravity + bathymetry, but the reduction assumes a reference crustal density — measured-data-derived and model-dependent |
| Thicker crust at segment centres — "a 33°S refraction result" | **NOT VERIFIED AS WRITTEN — likely mis-stated** | nearest verifiable 33° MAR paper: Detrick, Needham & Renard (1995), *JGR* 100(B3), 3767-3787 — **33°N, gravity-based, not refraction** | **DERIVATION** — crustal thickness inferred from an observable, never measured. But **no 33°S MAR seismic-refraction study was found.** Correct the latitude and the method, or drop the attribution |
| Diapir vs 3D melt migration causes the bull's-eye | **CONTESTED — confirmed, two named positions** | A: Whitehead, Dick & Schouten (1984), *Nature* 312(5990), 146-148 · B: Phipps Morgan & Forsyth (1988), *JGR* 93(B4), 2955-2966 | interpretation-contested |
| Slab pull is the dominant driver of plate motion | **MAINSTREAM INTERPRETATION — confirmed, not observation** | Forsyth & Uyeda (1975), *Geophys. J. Int.* 43(1), 163-200 (empirical correlation) · Conrad & Lithgow-Bertelloni (2002), *Science* 298(5591), 207-209 (numerical model) | interpretation-mainstream |

**Do not cite `10.1038/344431a0` for Lin et al. (1990).** It was fetched and
resolves to Fraser, Keynes & Lumsden, *"Segmentation in the chick embryo hindbrain
is defined by cell lineage restrictions"* — an unrelated developmental-biology
paper. **Lin et al. (1990), *Nature* 344:431-434, DOI UNVERIFIED**; Crossref,
OpenAlex and a Nature-volume-344 sweep all failed to locate it. Cite by full
bibliographic reference only, or omit.

### G.6 Hard-dead and blocked, for the W4 link check

**Dead (404 / soft-404 / wrong host):** `gebco.net/data_and_products/…/gebco_20XX_info.html`
(all years) · `www.gebco.net/…/mapserv` · `oceanservice.noaa.gov/facts/mid-ocean-ridge.html`
(**soft 404**) · `oceanexplorer.noaa.gov/edu/learning/2_midocean_ridges/activities/midocean_ridge.html`
· `volcanoes.usgs.gov/rss/VolcanoUpdates.xml` · `earthscope.org/resources/` and
`/resources/animations`.

**Redirected but working:** `gebco.net/data_and_products/gridded_bathymetry_data/`
→ `/data-products/gridded-bathymetry-data` · `www.whoi.edu/multimedia/*` →
`/ocean-learning-hub/multimedia/*` · `oceanexplorer.noaa.gov/facts/mid-ocean-ridge.html`
→ `/ocean-fact/mid-ocean-ridge/`.

**Bot-walled:** `volcano.si.edu/*` (403 Cloudflare) · `www.usgs.gov/*` (403
CloudFront) · `agupubs.onlinelibrary.wiley.com/doi/10.1029/2001GC000252` (403 —
the DOI resolves; only the landing page is walled).

**Connection failures:** `https://peterbird.name/oldFTP/PB2002/` (exit 000, no TLS
— use plain HTTP) · `https://divediscover-vm.whoi.edu/…` (exit 000 — use
`divediscover.whoi.edu`) · `https://www.volcano.si.edu/…` (no such host).

---

## 8. Part H — non-Hutchison sources

Every field below came from a Crossref record or a publisher page fetched
**2026-12-10**. Where a publisher page could not be reached, that is stated and
the number is **not** treated as read.

### 8.1 Jamaludin et al. 2021 — citation VERIFIED, and it refutes one of the brief's premises

| field | value | fetched from |
|---|---|---|
| authors | Jamaludin, S.N.F., Sautter, B., Pubellier, M., Beg, M.A. | Crossref `10.3389/feart.2021.588629` (200) |
| year / title | 2021, *The Succession of Upper Eocene-Upper Miocene Limestone Growth and Corresponding Tectonic Events in Luconia Shelf, Sarawak, Malaysia* | Frontiers page (200) |
| journal | **Frontiers in Earth Science 9: 588629** | same |
| DOI | `10.3389/feart.2021.588629` | same |
| pages | none — online-only, article number 588629 | same |

| claim | verdict | verbatim |
|---|---|---|
| (a) ~8 Ma demise at the Lapan Unconformity | **VERIFIED** | "At the end of Cycle V, at about 8 Ma, a major event overseeing the demise of Luconia limestone, is associated with rapid uplift of onshore Sarawak and increase of sediment supply to the offshore… This event corresponds to the Lapan Unconformity" |
| (b) 18–19 Ma Sr date, Cycle II limestone, well G2-1 | **VERIFIED — but secondary** | "The age of this limestone is established in the G2-1 well core within the middle Cycle II limestone on two samples which yield 87Sr/86Sr ratio of 0.708490, that roughly indicate age of 18–19 Ma (range 17.0–19.8 Ma -Lower Miocene) (Figure 11) **(Allan et al., 2009)**." |
| (c) Upper Eocene–Lower Oligocene limestone on anticlines | **VERIFIED** | "this paper highlights the presence of an Upper Eocene- Lower Oligocene limestone on anticlines that demonstrates the occurrence of a major compressional event in the Eocene" |

**The brief's negative is REFUTED.** The brief told this lane to confirm that
*"18–19 Ma is NOT 'main expansion of all buildups'"*. The paper **does** contain a
main-expansion sentence tied to 18–19 Ma:

> "The main expansion of limestone growth in Central Luconia begins at 18–19 Ma (Cycle III) based on the Strontium isotopic dating from limestone samples of G2-1 and G10–1…"

Two caveats survive and both matter: (i) it is scoped to **Central Luconia**, not
"all buildups"; (ii) the paper is **internally inconsistent** — this sentence calls
18–19 Ma "(Cycle III)" while the dated limestone is described elsewhere as "middle
**Cycle II** limestone". Neither claim is on the site.

### 8.2 Vijayan, Foss & Stagg 2013 — the number could NOT be read from the paper

| field | value | fetched from |
|---|---|---|
| authors | Vijayan, V.R., Foss, C., Stagg, H. | Crossref `10.1016/j.jseaes.2013.06.004` (200) |
| year / title | 2013, *Crustal character and thickness over the Dangerous Grounds and beneath the Northwest Borneo Trough* | same |
| journal | **Journal of Asian Earth Sciences 76: 389–398** | same |
| DOI | `10.1016/j.jseaes.2013.06.004` | same |

**Publisher page unreachable.** `sciencedirect.com/…/S1367912013003180` → **403** on
every route tried (direct, browser render, A-FORGE `forge_fetch`, Steel headless
Chromium, `r.jina.ai` proxy). Elsevier text-mining API → **400**. ADS → 202 with 0
bytes. OpenAlex and Semantic Scholar → 200 but **no abstract**. Crossref →
`abstract_present: false`.

**Therefore the "20–30 km for DG and NW Borneo Trough" figure was NOT read from the
paper.** The only publisher-authored text obtainable is the ScienceDirect
Highlights, via a search index:

> "Crustal thickness across the Luconia Province and Dangerous Grounds is **25–30 km**."

That is **25–30 km for Luconia Province + Dangerous Grounds** — not 20–30 km for
DG + NW Borneo Trough. **The site's 25–30 km matches the obtainable text; the
brief's 20–30 km does not.** The site is not wrong here, but the number is
single-sourced and the primary source is unread from this box.

**Method: second-hand only.** Liang et al. 2019 (*Tectonics* 38(6):1863–1883, DOI
`10.1029/2018TC005418`, HAL PDF fetched, 200) says *"based on gravity modeling and
refraction seismic (Franke et al., 2008; Hinz & Schlüter, 1985; Milsom et al.,
1997; Vijayan et al., 2013)"*. That is **Liang's** attribution, not Vijayan's own
words.

**"Sabah transect 15–20 km" is NOT-FOUND — and the site is right, the brief is
wrong.** Liang et al. 2019 attributes 15–20 km to **Dangerous Ground**, not to a
Sabah transect:

> "The mean crustal thickness in Dangerous Ground is 15 to 20 km based on deep seismic, refraction, and gravity inversion (Ding et al., 2013; Gozzard et al., 2018; Peng et al., 2018; Pichot et al., 2014; Wei et al., 2015)."

The only Sabah number reachable is *"Moho thickness varies between 26 km and 33 km
across the NW Sabah Basin area"* — and that is index-sourced, not publisher-fetched.
**These are three different numbers for three different places. They are not
competing estimates of one thing.** The brief's instruction to "show both, no
winner, different methods/locations until shown otherwise" is satisfied — but the
framing that one is "the Sabah transect" should be corrected.

### 8.3 Madon & Jong 2021 — citation and number both VERIFIED

| field | value | fetched from |
|---|---|---|
| authors | **Madon, M., Jong, J.** (human authors; Crossref also lists two institutional entities) | Crossref `10.7186/bgsm71202114` (200) |
| year / title | 2021, *Geothermal gradient and heat flow maps of offshore Malaysia: Some updates and observations* | publisher page `gsm.org.my/articles/702001-101890/` (200) |
| journal | **Bulletin of the Geological Society of Malaysia 71: 159–183** | same |
| DOI | `10.7186/bgsm71202114` | same |

> "the average heat flows for the deep-water areas are as follows: Sabah deep-water fold-thrust belt (66 mW/m2), **Sabah Trough (42 mW/m2)**, Sabah Platform (63 mW/m2) and North Luconia (60 mW/m2)." — p. 159, abstract

Existence only, as ordered — no publishing advice. The abstract itself says the
data are *"compiled from PETRONAS and operator archives"*, which is why the number
stays off the public page.

**Site conflict:** the live tree cites **"Madon & Jong (2022)"** on
`kinabalu-basin/` and **"Madon (2021)"** on `malay-basin-cross-section.html`. The
verified year is **2021**. The site's 2022 is likely wrong.

### 8.4 Milsom 1997 — verified, and the "−70 mGal" has no minus sign

| field | value | fetched from |
|---|---|---|
| author | Milsom, J. — Department of Geological Sciences, University College London | PDF p. 21 |
| year / title | 1997, *The gravity field of Borneo and its region* | PDF |
| journal | **Bulletin of the Geological Society of Malaysia 40: 21–36** (July 1997) | PDF |
| DOI | **none on the article** | PDF |
| PDF | `https://gsm.org.my/wp-content/uploads/gsm_file_2/702001-100891-PDF.pdf` (200, read natively) | live probe |

| claim | verdict | verbatim | page |
|---|---|---|---|
| (a) Sabah Trough free-air among the lowest in the Borneo region | **VERIFIED** | "Some of the lowest free-air gravity fields in the Borneo region are to be found approximately 200 km off the north west coast of Sabah and are associated with a deep marine depression known as the NW Borneo or Sabah Trough." | 24 |
| (b) a **−70 mGal** figure appears | **NOT-FOUND as printed** | "Minimum values of as low as **70 mGal** are recorded over the deepest part of the trough (Fig. 3)." | 24 |
| (c) where an old trench would have to lie | **VERIFIED** | "any trench which might have been the site of past subduction beneath Sabah must have lain much closer to the coast than does the present day Sabah Trough, which is floored by extended continental crust" | 26 |

**(b) was checked three ways** — native PDF text layer, `pdftotext -layout`, and a
**400 dpi raster crop of p. 24 viewed directly**. There is **no minus sign on the
printed page**, and the string "−70 mGal" does not occur anywhere in the 16-page
PDF. The source is a ScanSnap scan + Acrobat Paper Capture OCR, so the text layer
is OCR — but the raster is the printed artefact and shows no sign. **The brief's
"−70 mGal (unverified)" is unverified because it is not what the page says.**

### 8.5 "Magde & Sparks" and "Scarani" — both names are real

**Magde** — Laura S. Magde; **Sparks** — David W. Sparks. Two confirmed 1997 works:

| citation | DOI |
|---|---|
| Magde, L.S., Sparks, D.W., Detrick, R.S. (1997). *The relationship between buoyant mantle flow, melt migration, and gravity bull's eyes at the Mid-Atlantic Ridge between 33°N and 35°N.* **Earth and Planetary Science Letters 148: 59–67.** | `10.1016/S0012-821X(97)00039-3` |
| Magde, L.S., Sparks, D.W. (1997). *Three-dimensional mantle upwelling, melt generation, and melt migration beneath segment slow spreading ridges.* **JGR: Solid Earth 102: 20571–20583.** | `10.1029/97JB01278` |

**Two hazards.** "Sparks" is ambiguous — R.S.J. Sparks (Cambridge) is far more cited
and Crossref returns him for most "Sparks" queries, so a bare "Magde & Sparks"
must name the paper. And a **"Magde & Sparks, *Geology* 1997, 'Causes of variations
in magmatic and tectonic activity at mid-ocean ridges'"** was **NOT-FOUND** in
Crossref (1996–1999 filtered). If any page cites that title, it is wrong.

**Scarani** — Sarah Scarani, University of Pavia, first author of the 2026 Gakkel
paper (§8.7). Spelling is correct. Crossref author-search for "Scarani" returns 331
hits dominated by Valerio Scarani (quantum physics) and Paolo Scarani (pathology),
**none of the top 20 in geoscience** — which is exactly how a false "not found"
happens. The direct DOI lookup confirms the geoscientist.

**Per the order, the Magde 1997 author list stays UNVERIFIED-until-publisher-page:**
the record above is from **Crossref, the publisher deposit registry**, not from a
fetched publisher landing page. It is recorded as supporting evidence, not as the
authorised author list.

### 8.6 SWIR 64°30′E — the brief's premise is REFUTED

The brief holds that a detachment at SWIR 64°30′E is *"interpretation (thesis
source), not observation"*. **It is observed.**

> Wang, Z., et al. (2021), *Seismic Velocity Structure Along and Across the Ultraslow-Spreading Southwest Indian Ridge at 64°30′E Showcases Flipping Detachment Faults*, **JGR Solid Earth 126, e2021JB022177** — fetched from GEOMAR `oceanrep.geomar.de/id/eprint/54264/8/Clean_Manuscript.pdf` (200): "One active and five abandoned detachment faults are identified on the ridge-perpendicular profile."

**OBSERVED** — mapped from shipboard bathymetry, TOBI side-scan and submersible:
breakaways B1–B6, emergences E1–E6, corrugated surface, smooth seafloor, extensive
mantle-peridotite exposure, plus the tomographic velocity structure.
**INTERPRETED** — that these are *successive flip-flop* detachment faults, and the
deep fault geometry / damage zone.

The thesis does exist — Chen, J. (2021) PhD, Université Paris Cité,
`theses.hal.science/tel-04004048v1` — but it is one contributor, not the sole basis.
The same system is in Sauter et al. 2013 (*Nature Geoscience* 6: 314–320,
`10.1038/ngeo1771`), Chen et al. 2023 (*Nature Communications* 14,
`10.1038/s41467-023-36169-w`) and Mahato & Cannat 2025 (*G3* 26,
`10.1029/2024GC011769`, *"Flip-Flop Mid-Ocean Ridge Detachment Faults: 64°35′E
Southwest Indian Ridge"*).

**Do not conflate 64°30′E with the FUJI Dome.** FUJI Dome (Searle et al. 2003, *G3*
4(8): 09105, `10.1029/2003GC000519`) is "near 64°E", ~20 km south of the axis in
segment 11 — a different feature at a different longitude.

### 8.7 Gakkel 2026 — verified, and the brief's wording is wrong twice over

| field | value | fetched from |
|---|---|---|
| authors | Scarani, S., Basch, V., Genske, F., Böhnke, M., Berndt-Gerdes, J., Zanetti, A., Stracke, A., Sanfilippo, A. | Crossref `10.1093/petrology/egag071` (200) |
| year / title | 2026, *Lower Oceanic Crust from the Ultraslow-Spreading Gakkel Ridge, Arctic Ocean* | same |
| journal | **Journal of Petrology 67(9): egag071** | same |
| DOI | `10.1093/petrology/egag071` | same |

> "Notably, only one sample (PS59/266–36) out of the **86 investigated gabbros** shows evidence of crystal-plastic deformation, which remains weak and localized… the tectonic framework of the GKR argues against an OCC-related origin. The ridge lacks the bathymetric and structural evidence for long-lived low-angle detachment faults… Consequently, the observed protomylonitic fabric is not interpreted as the result of detachment faulting."

**Access caveat:** `academic.oup.com/petrology/article/67/9/egag071/8769271` → **403**;
PDF endpoint → **403**; browser render → bot check. The verbatim text above is a
**search index of the OUP PDF, not a page this lane fetched.** Crossref
independently confirms title, all eight authors, journal, volume 67, issue 9,
article egag071, year 2026, DOI.

**Scope correction — it is not "one gabbro site".** The study investigated **86
gabbro samples** from AMORE 2001 across three tectono-magmatic segments (WVZ, SMZ,
EVZ); **only one** showed crystal-plastic deformation, and *that* fabric was not
interpreted as detachment. The accurate sentence is:

> *one 2026 study of 86 Gakkel gabbro samples found crystal-plastic deformation in only one sample, and did not interpret that fabric as detachment faulting.*

**And a second 2026 paper cuts the other way.** Yu, Z., Li, J., Ding, W., et al.
(2026), *In situ microseismicity reveals lithospheric accretion at the ultraslow-spreading
Gakkel Ridge, Arctic Ocean*, **National Science Review 13(4): nwag034**, DOI
`10.1093/nsr/nwag034` — surfaced only as a search-index excerpt plus a Chinese
institutional press release, **not publisher-fetched** — proposes *"an incipient
detachment fault or a deep shear zone"* near 88°E. So "Gakkel has no detachments"
is wrong on **two independent counts**.

**Per the order, the Petrology 2026 author list stays UNVERIFIED-until-publisher-page:**
the OUP page is 403 and the record above is the Crossref deposit.

### 8.8 Still UNKNOWN after this pass

1. **Vijayan et al. 2013 abstract and method** — paywalled and Cloudflare-gated. "20–30 km" was **not** read from the publisher.
2. **"Sabah transect 15–20 km"** — NOT-FOUND; the value belongs to Dangerous Ground.
3. **"Magde & Sparks, *Geology* 1997, 'Causes of variations in magmatic and tectonic activity at mid-ocean ridges'"** — NOT-FOUND in Crossref.
4. **Scarani 2026 page-level quotes** — from a search index, not a fetched page.
5. **Yu et al. 2026 (NSR)** — index excerpt only, not publisher-fetched.

---

## 9. Part I — corrections after W3a, and the second witness

### 9.1 CORRECTION — this lane's P0 live claim was FALSE

The W2 report and `docs/earth_upgrade_plan.md` §P0.1 stated:

> "A click on Mount Kinabalu currently tells the visitor the rock is Triassic, off
> by roughly 200 million years."

**That is false for the live site.** Re-probed 2026-12-10 against the live
service at G. Kinabalu (6.05 N, 116.56 E), `POST .../MapServer/identify` returns
**decoded labels, not codes**:

```
layerId 26 "Lithology of Sabah"
  OBJECTID = '791'      GAM = 'Pliocene'    GAX = 'Miocene'
  GLR = 'Lithodeme'     GLS = 'Intrusive'   (all str)
```

Running the shipped resolver on exactly those attributes:

```
age_basis   = string_period
age_display = Miocene – Pliocene        <-- correct
lithology_display (a.GLS) = "Intrusive" <-- correct, not the raw code 410
```

The `/query` shape is the one that carries **numeric codes** (`GAM: 222`), and
that call site already passed the domain, so it decoded correctly too. The
`numeric_ma` branch was **latent, not live**: reachable only if numeric codes
arrived with no domain, which neither call site did.

**What was actually wrong, and is now fixed** (`8a8ef88b`): the branch existed at
all; `maForPeriodName` carried invented midpoints and a `9999` sentinel; `GLR`
was never read; `GLS` could be printed as a raw code. The patch deletes the
branch (fail closed → `AGE DECODING UNVERIFIED`), removes the invented numbers,
and decodes rank and lithology. `scripts/test_earth_age_codes.mjs` pins all six
behaviours and is wired into `verify_earth.sh` as check 8b.

**The mission's interim mitigation — "output null for best_t_age/best_b_age" —
was premised on the site being wrong, and would have deleted correct decoding.
It was NOT applied.**

### 9.2 Live state changed during this lane — deploy #3 landed

| | before (W0, 01:38–01:55) | now (02:3x) |
|---|---|---|
| live earth tree | `3c31038f`, 54/54 | **`72df3554`, 54/54** |
| `carbonate-provinces/index.html` sha | `e5a6e9a842b44e2e…` | `7ab27f6e72de180f…` |
| branch-ahead-of-live | 11 earth commits | **0** |

The 11 provenance-block commits are now **deployed**. Every "live is behind"
statement in §1 of `docs/earth_sitemap.md` and in the W2 report is **superseded**.

### 9.3 New defects found by the second witness, graded

| # | witness claim | verdict | evidence |
|---|---|---|---|
| G-01 | §5 P0 premise refuted | **CONFIRMED** — matches this lane's own correction (§10.1) | live `/identify` returns labels |
| G-02 | "wrong DOI live on sabah-observatory" | **REFUTED as stated** | The page reads `Hall (2013) doi:10.1016/j.jseaes.2013.04.010 · Vijayan, Foss & Stagg (2013)`. Crossref: that DOI **is** Hall's — *Contraction and extension in northern Borneo driven by subduction rollback*, JAES 76:399–411. It is attached to Hall, not to Vijayan. **The real gap:** Vijayan/Foss/Stagg is cited **with no DOI** while every neighbour carries one. Correct DOI is `10.1016/j.jseaes.2013.06.004` |
| G-03 | Caddy `@bak_files` names only `.pre-obs-release-` / `.pre-deploy-` | **CONFIRMED** — verified at `/etc/caddy/vhosts/arif-fazil.com.conf` L63–69; `.pre-*` → 200, `.bak*` → 403; 11 vs 33 files; 0 secret matches | live probes |
| G-04 | "G6 breach in zen — one geological sentence changed without approval" | **REFUTED** | Commit `04cf4f9b` carries the sovereign's order verbatim: *"Sovereign order 2026-12-09, verbatim: in the body, 'He also ties their start to the Middle Miocene Unconformity.' becomes 'He also ties the start of the major Miocene buildups to the Middle Miocene Unconformity.'"* Attribution before and hedge after are kept word for word. The witness read the diff without reading the commit message. The reworded sentence is also exactly the brief's own wording rule ("write 'major Miocene buildups'") |
| G-05 | seed defects | partly confirmed, already in this ledger | — |

### 9.4 Three new defects this lane had not found

1. **The page claims a 61-value domain; the shipped code has 11.**
   `macrostrat-ingestion/index.html` says *"Resolves JMG 61-value coded domain"*
   and `jmg_normalize.js` carries the comment *"61-value JMG Coded Age Domain
   (GAM / GAX)"* — while `JMG_AGE_DOMAIN` holds **11** entries. The page and the
   comment both overstate the code. **Not fixed in W3a** — see §10.5.

2. **Free-air gravity figures on a public page with no ledger row.**
   `borneo-sections.html` prints *"+94 mGal over the Borneo hinterland, falls to
   −37 mGal across the trough and fold belt, then recovers to about +20 mGal over
   the Dangerous Grounds blocks"* and *"+94 to −37 to +20 mGal along B–B′"*,
   described as *"sampled from global grids"*. The brief forbids publishing
   unverified gravity figures. These are different numbers from the forbidden
   −70 mGal, but they are the same class: a number on a public page with no
   source row. **Needs a ledger row or removal.**

3. **`jmg-viewport-layers.json` was 15 of 30 layers.** Fixed in W3a by adding a
   top-level `domains` block fetched from all 30 layers (GAM 61, GAX 61, GLR 17,
   GLS 33). The 15 layer records and their bboxes are byte-identical — `outSR`
   does **not** reproject the service extent, so bboxes were deliberately not
   regenerated.

### 9.4a C-4 — ledger rows for the free-air gravity figures

`borneo-sections.html` prints three free-air gravity values with no ledger row.
The page's own Sources line names the grid; the figures had no row. Rows added
below. **No page text was changed** — the numbers stay exactly as printed.

| # | claim | layer | scope | source (as named on the page) | status |
|---|---|---|---|---|---|
| G-1 | `+94 mGal` over the Borneo hinterland | observation (of a public grid) | B–B′ dip line, 487.0 km | "Sandwell & Smith V34.1 gravity (Scripps)" — named in the page's own Sources line | **UNVERIFIED** — the grid version is named but no citation is given, and the value was not re-sampled |
| G-2 | `−37 mGal` across the trough and fold belt | observation (of a public grid) | B–B′ dip line | same | **UNVERIFIED** — same |
| G-3 | `about +20 mGal` over the Dangerous Grounds blocks | observation (of a public grid) | B–B′ dip line | same | **UNVERIFIED** — same |
| G-4 | the three values are "sampled from global grids across a 487 km dip line and 295 km strike line" | derivation (method statement) | both transects | page's Reproducibility note | **VERIFIED against the page's own text** — transect definitions and 701-point sampling are stated on the page |

`fetched_from` `/var/www/html/earth/borneo-sections.html`, 2026-12-10.

**Why these are not the forbidden −70 mGal.** The brief forbids publishing
"−70 mGal (unverified; Milsom says among the lowest free-air in the Borneo
region)". That figure is Milsom's, for the Sabah Trough, and §8.4 established
that **the printed page has no minus sign** — it reads "70 mGal". The three
values here are different numbers, from a different source, on a different
transect. They are the same *class* of defect — a number on a public page
without a row — which is why rows now exist.

**Still open:** the grid citation itself. "Sandwell & Smith V34.1" is a version
string, not a bibliographic reference. A row with a real citation would let
these three values move from UNVERIFIED.

### 9.5 Not fixed in W3a, and why

`jmg_normalize.js` still maps **11 of 61** codes with **3 label mismatches**
(100 `Recent`→`Holocene`, 220 `Tertiary`→`Cenozoic`, 224 `Palaeogene`→`Paleogene`).
Closing that needs an epoch-bound pair for every served label — Lopingian,
Guadalupian, Cisuralian, Pridoli, Ludlow, Wenlock, Llandovery, the six
Pennsylvanian/Mississippian sub-epochs, and the rest.

**Those numbers were not written from memory.** The repo ships a bundled ICS
timescale at `_shared/timescale/index.module.js` that carries them
(`{name:"Tortonian",level:5,start:11.62,end:7.246}` and so on), and that is the
source to read. Until they are extracted and cited, the honest state is: the
label is right, the bound is absent, and `age_basis` says so.

---

## 10. What this ledger does not do

- It does not rewrite any page.
- It does not re-verify the builder's 11 provenance blocks claim-by-claim. The
  brief asks for that list; it is W3b work, after the sovereign approves the
  method. What is here is the source-level audit, which is the prerequisite.
- It does not resolve the 20–30 km vs 25–30 km crustal-thickness discrepancy. Both
  readings stay on the page with no winner, which is what the brief requires.
