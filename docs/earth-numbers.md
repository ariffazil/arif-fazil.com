# earth-numbers.md — one number, one source, every Earth page
Generated 2026-11-30 · branch site/earth-clarity · read-only audit artifact.
Rule: the spine is a POINTER, not the authority. Each row names the PRIMARY PAPER.
Rows with no primary paper = UNLOCATED → do not publish until sourced.
Pages: KB=kinabalu-basin · XS=kinabalu-cross-section · OBS=sabah-observatory · BS=borneo-sections · MB=malay-basin

| value | unit | primary paper | pages:lines | MATCH / MISMATCH |
|---|---|---|---|---|
| Moho 32.8 ± 2.5 | km | Sidek et al. 2016, Bull. Geol. Soc. Malaysia 62:55–63 (doi:10.7186/bgsm62201607) | XS:293,350,546,777 · OBS:308 | MATCH |
| Moho 30–35 (KINA) | km | Gilligan et al. 2026 (doi:10.1029/2025JB031499) | XS:289,293,345,547,777 | MATCH |
| Moho ~60 (MTM, ≈km 528) | km | Gilligan et al. 2026, Suppl. Table 1 | XS:293,315,462,474,752,777 · OBS:329 +footnote | MATCH (now station-labelled; was "beneath Crocker") |
| Moho central Sabah SBC5 25 / SBC6 24 | km | Gilligan et al. 2026 | XS:548,777 · OBS:331,533 | MATCH — but tagged "contested" vs Cornwell 30–40 |
| Moho gravity inversion 32.8–52.5 | km | Madon, Linang & Pilia 2025, Tectonophysics 914:230916 | XS:390 · OBS:332 | MATCH |
| Moho surface-wave 25–55 · LAB ≈100 | km | — (external cross-check 2026-10-26) | OBS:308,333 | **UNLOCATED** — no primary paper attached |
| DRU 11.7–13.77 (NN6–NN7) | Ma | Lunt 2022, Bull. Geol. Soc. Malaysia 74; Morley et al. 2023 Geosphere 19(1):291 | KB:437,616,626 · XS:717,857,1050 | MATCH |
| BMU / TCU 23–24 | Ma | Lunt 2022, J. Asian Earth Sci. 230 | KB:430,616,626 · XS:857,1051 | MATCH (KB row fixed this session 22–20→23–24) |
| SRU 8.5–9 | Ma | Morley et al. 2023 | KB:442,616 · XS:702,1031 | MATCH (alt ~9.4 Ma NN10 wells noted) |
| UIU 10.5 | Ma | Morley et al. 2023 | KB:616 · XS:702,1031 | MATCH |
| MMU ~16 (Sarawak surface) | Ma | Lunt 2022 | KB:437,626 · XS:857 | MATCH as Sarawak surface — but KB strat column reuses "MMU" for a Sabah seal (see MISMATCH M1) |
| 15.5 (superseded bracket) | Ma | Balaguru & Hall 2009 | KB:437,626 · XS:1063 | MATCH (labelled superseded) |
| GTS2012 14.2 / 14.91 | Ma | Gradstein et al. (GTS2012) | XS:717,857 | MATCH (as contradiction note) |
| Sabah Trough depth −3,016 (floor −3,015.7 @ km 241.7) | m | GEBCO_2019 | XS:359,419,658,692,787,914 | MATCH (single value + single precise station value) |
| Kinabalu crystallisation 7.85–7.22 | Ma | Cottam et al. 2010, J. Geol. Soc. 167:49–60 | KB:442,539,616 · XS:867 | MATCH |
| Kinabalu height 4,095 (DEM grid 3,969) | m | geodetic | KB:331,411,442 · XS:285,288 | MATCH |
| Slab / uppermost-mantle discontinuity 45–55 | km | Cornwell et al. 2025, JGR Solid Earth 130(11) e2025JB031466 (doi:10.1029/2025JB031466) | KB:659 · XS:294,356,771 | MATCH (downwelling ≠ this; downwelling = Pilia 2023 — fixed this session) |
| Mantle downwelling (eastern Sabah / Dent–Semporna) | — | Pilia et al. 2023, Nature Geoscience 16:646–652 (doi:10.1038/s41561-023-01201-7) | XS:767,1053 | MATCH after fix (was mis-labelled Nature Geoscience + 10.1029 DOI) |
| Dangerous Grounds Moho 15–30 · crust 10–25 | km | — (INTERPRETED) | BS:209,731 | **UNLOCATED / MISMATCH M2** — XS marks offshore Moho (0–425 km) unconstrained |

## MISMATCHES (to fix in this branch)
- **M1 · kinabalu-basin strat column uses "MMU" for a Sabah seal** (KB:561 reservoir "Post-MMU", 566 seal "shales + MMU", 567 "MMU acts as a regional seal", 685 "post-MMU fold belt"). The same page (KB:437,626) states DRU ≠ Sarawak MMU (~16 Ma). A Sabah seal should read DRU / local seal, not MMU. → relabel.
- **M2 · borneo-sections carries "DG Moho 15–30 km, crust 10–25 km" (INTERPRETED)** while kinabalu-cross-section marks offshore Moho (0–425 km) as unconstrained (no RF). → reconcile or label UNCONSTRAINED.
- **M3 · "central Sabah Moho 24 km"** (XS:548,777 · OBS:331,533) is tagged "contested" against Cornwell 2025 (Moho 30–40 km; mid-crustal 22–25 km). The 24 km may be Cornwell's mid-crustal level, not Moho. → cite both levels explicitly.

## UNLOCATED (no primary paper — do not publish)
- surface-wave Moho 25–55 km / LAB ≈100 km (OBS:308,333)
- Dangerous Grounds Moho 15–30 km (BS:209,731)
