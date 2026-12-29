# Northwest Sabah Margin — Public-Data Flagship Investigation

> Schema: `geox.evidence.v2` · Region: `4.5°N–8.5°N, 113.5°E–117.5°E` (`OGC:CRS84`) · `preferred_hypothesis: null` · Zero proprietary seismic or confidential well data.
> Machine twin: [index.json](https://arif-fazil.com/earth/sabah-margin/index.json) · HTML: [/earth/sabah-margin/](https://arif-fazil.com/earth/sabah-margin/)

## Along-Strike Structural Dichotomy (SW vs. NE DWFTB)
| Parameter | Southwestern (SW) Domain | Northeastern (NE) Domain |
|---|---|---|
| **Fold Strike** | NE–SW | NNE–SSW |
| **Propagation** | In-sequence seaward | Out-of-sequence |
| **Detachment Depth** | 6.0–9.0 km (landward-dipping) | 5.5–7.5 km (flat to seaward-dipping) |
| **Taper / Wavelength** | 3°–5.4° taper | 4–10 km tighter fold wavelength |
| **Stress & Timing** | NW–SE stress; active to present | Rotated N–S stress; peaked 9–7.3 Ma, ended 7.3–3 Ma |

## Kill Matrix (`K-SAB-01` – `K-SAB-05`)
| ID | Rival Hypothesis | Quantitative Falsifier | GEOX State |
|---|---|---|---|
| **K-SAB-01** | **H1:** Pure Gravity-Driven Deltaic Collapse | Deepwater shortening (8–13 km; >14.7 km imbalance) exceeds shelf extension; strike aligns with West Sabah shoreline | **FAIL** (retains hybrid gravity + basement) |
| **K-SAB-02** | **H2:** Ongoing Oceanic Subduction beneath Sabah Trough | Lower plate is Dangerous Grounds thinned continental crust without Wadati–Benioff seismicity | **FAIL** (PLAUSIBLE continental underthrusting) |
| **K-SAB-03** | **H3:** Mobile Shale Diapirism Required | Asymmetric folds (1.8 km forelimb vs 3.5 km backlimb) explained by internal shear & multiple detachments | **INDETERMINATE** (`UNMEASURED: 3D_seismic_cube_proprietary`) |
| **K-SAB-04** | **H4:** Crestal Extension & Mud Volcanism Preserve Oil Traps | Seafloor-breaching thrusts, slump scarps & mud canopies correlate with NE gas dominance | **PLAUSIBLE_BREACH** (`UNMEASURED: direct_pore_pressure, fault_SGR`) |
| **K-SAB-05** | **Bathymetric Provenance Gate (GEBCO_2026 TID)** | Direct echo-sounder/lidar (`TID 10–17`) = `OBS`; satellite-gravity (`TID 40`) = `ESTIMATE` | **PASS** (automated downgrade) |

## Explicit `UNMEASURED` Bounds
- `3D_seismic_cube_proprietary`
- `direct_pore_pressure`
- `well_biostrat_proprietary`
- `fault_SGR`
