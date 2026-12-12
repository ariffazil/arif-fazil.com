# Earth consistency report

Read-only. 2026-12-07. No patch in this file is applied.
Proposed hunks, not applied: `docs/earth_consistency_proposed.patch`.

## Reproduced disagreements

| Topic | Where | What the files say |
|---|---|---|
| Existence-only wells vs outcome text | `public/earth/data/wells.json` lines 4 and 9 | The file says existence tier carries no results, and the same file records that `status` / `significance` still carry outcome narrative. |
| Puteri outcome on a section | `public/earth/malay-basin-cross-section.html` line 743 | “Puteri Basement-1, 2020” is named as a basement play. That is an outcome sentence next to an existence-tier register. |
| KINA Moho vs missing summit control | `public/earth/kinabalu-cross-section.html` lines 309, 317, 325 | Hero says the Moho under the peak “measures 30–35 km” and the chip says MEASURED. Line 325 says a station within ~10 km of the summit measuring Moho >45 km is not observed. |
| Same numbers, different model letters | `public/earth/sabah-observatory/evidence_chain.json` lines 134 and 177 | The chain says observatory Model A and the transect Model A are different crustal states sharing a letter. |
| DRU age | `public/earth/data/claims_ledger.json` line 129 (`CL-DRU-142`) vs `kinabalu-basin/index.html` line 437 and `kinabalu-cross-section.html` line 979 | Ledger: ~14.2 Ma (NN5). Dossier and section: 11.7–13.77 Ma (NN6–NN7), with GTS2012 14.2/14.91 Ma left unresolved on the section. |
| Sarawak Cycles I and II | `public/earth/borneo-sections.html` lines 791–800 | Cycle II is drawn as Palaeocene–Eocene Rajang clastics. Cycle I is drawn as Cretaceous–Palaeocene “basement / accretionary complex.” Published cycle charts often start Cycle I in the late Eocene–Oligocene. This page’s assignment is the disagreement. |
| Open-Meteo called SRTM | `public/earth/malay-basin-cross-section.html` lines 220 and 700 | The caption says “SRTM topography: Open-Meteo API.” Open-Meteo’s elevation docs describe Copernicus DEM GLO-90. The lineage of this drawing was not re-fetched in this pass. Do not relabel until that response is saved. |
| Cottam 2013 title vs DOI | `public/earth/kinabalu-cross-section.html` line 1165 | The list item title is “High-precision U-Pb zircon ages for the Kinabalu granite” with `doi:10.1144/jgs2011-130`. The DOI string was not opened here. If that DOI is the uplift paper, the title on the page is the wrong paper. UNKNOWN until the DOI page is read. |
| Pilia and Cornwell | `kinabalu-cross-section.html` line 1155 and the 2026-11-29 note near line 1185 | Pilia et al. 2023 is `doi:10.1038/s41561-023-01201-7`. Cornwell et al. 2025 is `doi:10.1029/2025JB031466`. They are not given one DOI on those lines. A shared-DOI defect was not reproduced at these lines. |
| MMU / DRU as a seal | `public/earth/kinabalu-basin/index.html` line 567 | “The DRU acts as a regional seal across the basin — a single horizontal line that keeps the gas down.” An unconformity is not a seal. |
| Te glossary | `public/earth/kinabalu-cross-section.html` line 1082 | The entry is headed “Flexural parameter (Te)” and then defines the distance an elastic plate bends. Te is effective elastic thickness. The flexural parameter is a different quantity. |
| Gravity sentence vs the page’s own limit | `public/earth/borneo-sections.html` lines 688–691 and 694–698 | The caption says the free-air shift “is a real gradient in crustal thickness, not noise.” The next note says the faults are sub-parallel to the line and the panel must not be restored. |
| MEASURED on a compiled product | `kinabalu-cross-section.html` line 317 | “MEASURED: KINA 30–35 km” is a published receiver-function range, plotted on a hand-drawn section (`transects.json` line 24 says the geometry is a hand-plotted schematic). The station reading and the drawing are not the same kind of measurement. |
| Chorlton year | `macrostrat-ingestion/SUBMISSION_PROPOSAL.md` line 17 | Still says “Chorlton 1998 1:25M”. The live Macrostrat record for source_id 154, fetched 2026-12-07, is Chorlton 2007 and the scale field is the word `tiny`, not `1:25,000,000`. The ingestion page no longer hardcodes the year. The proposal still does. |
| Crustal thickness, two papers | `kinabalu-cross-section.html` line 799 says Dangerous Grounds Moho 15–20 km. Vijayan, Foss and Stagg 2013 abstract says total crustal thickness about 25–30 km across Luconia and the Dangerous Grounds. Not shown to be the same measurement. |

## Not reproduced in this pass

- A single DOI shared by Pilia and Cornwell on the bibliography lines checked above.
- A wells.json field that itself prints “Puteri” or “Bunga Tasbih”. The outcome text found is on the Malay Basin cross-section, not in the well register rows inspected.

## Do not apply

The patch file next to this report is a proposal. It was not applied.
