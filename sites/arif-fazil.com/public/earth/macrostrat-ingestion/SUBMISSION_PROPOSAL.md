# Draft note, not sent: Geological Map of Malaysia (JMG 1:500,000)

> **DRAFT — not for distribution. Content unverified. Do not cite.**
> **Licensing:** UNKNOWN — no written JMG clearance on this page. **Not sent.**

**To:** Prof. Shanan Peters, Dr. Daven Quinn & The Macrostrat Team (University of Wisconsin–Madison)  
**From:** Muhammad Arif bin Fazil (Exploration Geoscientist & arifOS Federation Architect)  
**Date:** 2026-08-26  
**Last Updated:** 2026-12-07 (v1.3 — `Major_Fault/FeatureServer/5` audit, bedrock vs fault scale separation, 11-zone cross-check, and Macrostrat `maps.lines` mapping)  
**Target Repository:** `https://github.com/UW-Macrostrat/macrostrat` (Macrostrat Ingestion Track)  
**Subject:** Draft, not sent. National Geological Map of Malaysia (JMG 1:500k bedrock and major faults)

---

## 1. Executive Summary & Geoscientific Rationale

Currently, Macrostrat's global coverage over Southeast Asia and Malaysia is largely derived from Macrostrat's global baseline (`source_id=154`; live record returns Chorlton 2007, `scale='tiny'`) and localized memoirs.

This draft describes a public national dataset, and it has not been sent. The source is the **Department of Mineral and Geoscience Malaysia (Jabatan Mineral dan Geosains Malaysia - JMG)** under the **MyGEMS** National Geospatial Framework:
* **Nominal Scale (Bedrock):** 1:500,000 (Medium/Regional Scale — `Litology_by_Negeri`).
* **Structural Fault Layer Scale:** **UNKNOWN** (`GeologiAsas/Major_Fault/FeatureServer/5` — metadata does not establish 1:500,000; its `RuleID` domain string `GF1100_Faulting_Mal_L_1M_20_Rep_Rules` is a provenance clue, not proof of scale).
* **Coverage:** 13 states (Perlis, Kedah, Pulau Pinang, Perak, Kelantan, Terengganu, Pahang, Selangor, Negeri Sembilan, Melaka, Johor, Sabah, Sarawak) and 3 Federal Territories (Kuala Lumpur, Putrajaya, Labuan*). *Labuan coverage pending — not present in the source layers.
* **Structural Lineaments & Evidence Classes:** Mapped geological faults (`Major_Fault/FeatureServer/5` across Malaysia and SE Asia margins), active/potentially active fault studies, remote-sensing lineaments, and offshore seismic interpretations must remain **separate evidence classes** rather than being merged into one undifferentiated layer.
* **Spatial Reference:** Bedrock served in EPSG:4326 / EPSG:3857; `Major_Fault/FeatureServer/5` source WKID 3375 (GDM2000 MRSO), served WKID 3857 (GeoJSON/JSON/PBF).

---

## 2. Source Metadata & Open Access Provenance

* **Source Name:** Geological Map of Malaysia (1:500k JMG National Series)
* **Publishing Agency:** Jabatan Mineral dan Geosains Malaysia (JMG)
* **Primary Web Portal:** `https://mygems.jmg.gov.my/portal/apps/webappviewer/index.html?id=90702a483ab6489bbaab210e038c2ed9`
* **GIS Service Endpoint (Bedrock):** `https://mygems.jmg.gov.my/server/rest/services/Demarcation/Litology_by_Negeri/MapServer`
* **Structural Fault Service (`maps.lines` candidate):** `https://mygems.jmg.gov.my/server/rest/services/GeologiAsas/Major_Fault/FeatureServer/5` (advertises JSON, GeoJSON, PBF; `STR`/`DIP` nullable; `NAM` = fault name, NOT state)
* **Licensing:** UNKNOWN — no written JMG clearance on this page.
* **Bounding Box:** `[99.5, 0.8, 119.5, 7.5]` (WGS84 Lat/Lng).

---

## 2.5 Faults

* **Service & Layer:** `GeologiAsas/Major_Fault/FeatureServer/5` (`esriGeometryPolyline`, served WKID 3857, source WKID 3375, `maxRecordCount: 2000`, formats JSON / GeoJSON / PBF).
* **Field Schema:** `OBJECTID`, `FCD`, `FNM`, `FTY` (1 Normal, 2 Reverse, 3 Strike-slip, 4 Thrust, 5 Transcurrent, 0 Unknown), `GAC` (1 Observed, 2 Defined, 3 Approximate, 4 Inferred, 0 Unknown), `STR`, `DIP` (nullable — store `null`, never `0`), `NAM`, `GFD`, `Id`, `Type`, `Line_code` (100 Fault, 120 Uncertain, 200 Thrust, 300 Strike-slip, 400 Subduction), `Name`, `descr`, `LABEL`, `LABEL2`, `RuleID`. Note: `NAM` is aliased `"Name"` (fault name), NOT state/negeri.
* **Unverified Status:** Fault **source scale, licence, and national completeness are UNVERIFIED**. No claim is made regarding total fault count or redistribution rights; public query access does not authorize re-hosting or upstream submission without written JMG clearance.
* **Active-Fault Acquisition Checklist:** The 11 active-fault zones reported in Nov 2025 (`Bukit Tinggi`, `Bokbak`, `Terengganu`, `Banding`, `Kuala Pilah`, `Mersing`, `Tubau`, `Lobou Lobou`, `Mensaban`, `Lahad Datu`, `Tabin`) are tracked in `/earth/data/fault_resources.json` as an unverified request checklist for underlying JMG 2016–2020 reports, not as a complete inventory.

---

## 3. Stratigraphic Architecture & Lexicon Concordance

The dataset is subdivided into key geotectonic domains:

1. **Western Peninsular Belt (Sibumasu Terrane / Gondwana-derived):**
   - *Machinchang Formation* (Cambrian quartzites & sandstones)
   - *Setul / Singa Formations* (Ordovician-Permian diamictites & limestones)
   - *Main Range Granite* (Late Triassic S-type peraluminous tin granites)
2. **Central Belt & Suture Zone (Paleo-Tethys Closure):**
   - *Bentong-Raub Suture Ophiolites* (Devonian-Carboniferous serpentinite, chert, melange)
   - *Semantan Formation* (Triassic flysch turbidites)
3. **Eastern Peninsular Belt (East Malaya / Indochina Affinity):**
   - *Kenyir & Kapal Granites* (Permian-Triassic I-type calc-alkaline magmatism)
   - *Kuantan Basalts* (Quaternary intraplate volcanism)
4. **Northwest Borneo & Sabah Orogeny:**
   - *Crocker & Trusmadi Formations* (Eocene-Oligocene deepwater turbidite prism)
   - *Kinabalu Pluton* (~7–8 Ma U-Pb; older K-Ar ages contested)
5. **Sarawak & Rajang Flysch:**
   - *Belaga Formation* (Cretaceous-Eocene Rajang accretionary wedge)
   - *Lupar Melange* (Miocene)

---

## 4. Integration Artifacts & Manifest

1. `macrostrat_ingestion_manifest.json`: Standardized Macrostrat Source & Layer mapping specification (`maps.polygons` + `maps.lines`).
2. `jmg_malaysia_states_summary.json`: Detailed 13-state + 3 FT layer catalog with verified ArcGIS Server endpoints and bounding extents.
3. `/earth/data/fault_resources.json`: Source-preserving fault-resource register covering Malaysia onshore/offshore and neighbouring SE Asia (JMG `FeatureServer/5` schema audit, 11-zone reconciliation, JMG Koha memoirs, GEM/DMR/PHIVOLCS/PuSGeN, USGS/Sentinel/DEM validation, and offshore seismic track).
4. `export_jmg_macrostrat.py`: Automated GIS vector metadata & `Major_Fault/FeatureServer/5` audit exporter.

---

## 5. Contact & Coordination

* **Submitter:** Muhammad Arif bin Fazil
* **Email:** `arif@arif-fazil.com`
* **Canonical Web Surface:** `https://arif-fazil.com/earth/macrostrat-ingestion/`
* **Upstream Submission:** Intended for submission as an Issue on [UW-Macrostrat/macrostrat](https://github.com/UW-Macrostrat/macrostrat/issues).

---

## 6. Schema & Pipeline Coordination Questions for Maintainers

1. **Target Ingestion Specification**: What is the Macrostrat team's preferred table structure / GeoPackage schema for contributor-submitted national vector datasets (`maps.polygons` for `jmg_bedrock_lithology` and `maps.lines` for `jmg_major_faults` with `orig_id`, `name`, `type`, `new_type`, `direction`, `descrip`, `source_id`)?
2. **Lithology Dictionary Alignment**: Are there specific lithological vocabularies or strat name IDs in the Macrostrat dictionary you would like us to pre-match against before merging?
3. **Delivery Mechanism**: We can provide either a direct PostGIS dump, merged GeoPackage (.gpkg), or automated REST harvesting scripts against JMG MyGEMS endpoints.
