# /earth — site inventory (W1)

Measured 2026-12-10 01:38–01:55 MYT by FI-003 (qwen, lane 333-AGI) on branch
`earth-agentic-20261210` cut from `zen/site-20261209` @ `72df3554`.
Read-only. Nothing in this wave was written to the served tree.

## 0. The two trees, and which one is live

| | path | git |
|---|---|---|
| repo source | `/root/arif-fazil.com/sites/arif-fazil.com/public/earth` | 54 tracked files |
| served | `/var/www/html/earth` | not a git repo; 99 files |
| mirror | `/var/www/html/arif/earth` | **symlink → `../earth`** (one tree, not two) |

`/var/www/html/arif/earth` is a symlink. There is no second served copy to
drift. `scripts/earth_deploy.sh` refuses to run if it is not.

## 1. Which commit is live

**Live earth tree == `3c31038f` exactly, 54 of 54 files byte-identical.**

`3c31038f` is `zen(earth): the JMG viewport-layers table that is live but in no
branch — the live file, unchanged (source drift)`, 2026-12-09 22:10:07 +0800.

- The deploy receipt on disk is `333-agi-earth-deploy-6e5655f0-20261209`
  (deploy of `6e5655f0`, 21:37:37 — matches every live mtime).
- `6e5655f0` matches live 53/54. `3c31038f` matches 54/54. The one-file delta is
  `_shared/jmg-viewport-layers.json`, which the builder then committed *unchanged
  from live* — the commit message says so. So the deploy carried an uncommitted
  working-tree byte, and the branch caught up to live afterwards.
- **Branch head `72df3554` is 11 commits ahead of live.** The provenance-block
  work the mission describes as "3/11 done" is in fact **11 of 11 pages done and
  committed, and not deployed.** Commits `011b5601` (23:12) → `f1eb1144` (23:46)
  → `72df3554` (01:06).

Authority for the last deploy, verbatim from the receipt:
`"deploy la" · "ok next sambung bagi live elok" · "finish all remaining task and do final seal"`.

## 2. The 11 `.pre-*` files — state is HALF-DONE, not untouched

`333-agi-earth-webroot-pre-quarantine-20261209` (333-AGI, 2026-12-09 23:45):

| step | state |
|---|---|
| secret scan | **DONE** — 0 matches |
| copy to `/root/backups/arif-sites/earth-webroot-pre-quarantine-20261209/` | **DONE** |
| `manifest.sha256` | **DONE** — 11 entries |
| removal from docroot | **NOT DONE** — blocked 3× by a review-gate reviewer timeout |
| curl old URLs | **11 of 11 still return 200** |

I re-derived both halves this session rather than inheriting them:

- My own secret scan of the 11 files: **0 high-confidence matches**
  (`sk-`, `ghp_`, `AKIA`, `xox[bp]-`, `BEGIN … PRIVATE KEY`, JWT triple-segment).
  The only keyword hits are the literal word `tokens`/`TOKENS`. A pattern scan
  proves absence of *those* classes only.
- `sha256sum -c manifest.sha256` in the backup dir: **11 of 11 OK**.
- `curl https://arif-fazil.com/earth/index.html.pre-zen-1795790448` → **200**.

The 11 files are still world-readable (`-rw-r--r-- root:root`) in the served
docroot and still publicly reachable. The removal is an **888 HOLD** in this
report, not something this lane executes.

## 3. Page inventory

12 HTML documents. `sha` is the first 16 hex of the live file's sha256.
"repo≠live" means the file at branch head `72df3554` differs from the served
byte — i.e. the page is one of the 11 un-deployed commits behind.

| # | URL | title (live `<title>`) | live | in repo | in family rail | inbound (live html) | depth | prose JS-only? | sha | repo≠live |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `/earth/` | EARTH — The Dynamic Planet | 200 | yes | yes (hub) | 10 | 0 | no | `413d3a85fd1be0f4` | **yes** |
| 2 | `/earth/borneo-sections.html` | Deepwater NW Borneo — Strike & Dip Transects | 200 | yes | yes | 11 | 1 | no | `e9e452a95bc5294d` | **yes** |
| 3 | `/earth/carbonate-provinces/` | Two carbonate provinces, three endings | 200 | yes | yes | 11 | 1 | no | `e5a6e9a842b44e2e` | **yes** |
| 4 | `/earth/jmg-reference.html` | JMG MyGEMS bedrock of Malaysia, 1:500,000 — reference map | 200 | yes | **no** | **1** | 1 | no | `12e85b9abd1d59c4` | **yes** |
| 5 | `/earth/kinabalu-basin/` | Kinabalu Basin — Geological Dossier | 200 | yes | yes | 11 | 1 | no | `760f8ddd9d17034c` | **yes** |
| 6 | `/earth/kinabalu-cross-section.html` | Sabah Trough & Northwest Borneo Margin: Structural Cross-Section & Geodynamic Models | 200 | yes | yes | 11 | 1 | no | `139012e2fe191cba` | **yes** |
| 7 | `/earth/lifecycle/` | What GEOX covers — from exploration to abandonment | 200 | yes | yes | 11 | 1 | no | `87ad044646eb1511` | **yes** |
| 8 | `/earth/macrostrat-ingestion/` | Geological & Fault Map of Malaysia — beside Macrostrat's baseline | 200 | yes | yes | 11 | 1 | no | `80ba54fec84d281a` | **yes** |
| 9 | `/earth/malay-basin/` | Malay Basin — Geological Dossier & Interactive GIS Map | 200 | yes | yes | 11 | 1 | no | `521a1b7a4e94d83e` | **yes** |
| 10 | `/earth/malay-basin-cross-section.html` | Malay Basin — Regional Cross-Section | 200 | yes | yes | 11 | 1 | no | `33ad6902e4542bd4` | **yes** |
| 11 | `/earth/sabah-observatory/` | NW Sabah — Multi-Model Crustal Observatory | 200 | yes | yes | 11 | 1 | no | `ac887db1961ff931` | **yes** |
| 12 | `/earth/_legacy-globe/` | EARTH — The Dynamic Planet (duplicate title) | 200 | yes | **no** | **0** | **∞** | no | `6d5cc59e8f474bfb` | no |

**Orphan: `_legacy-globe/`.** Zero inbound `href` from any other live page. The
only mentions of the string `_legacy-globe` anywhere in the tree are inside its
own JSON-LD. It is served, it is in the repo, it duplicates the hub's `<title>`,
and nothing links to it. It is not a `.bak`/`.pre-` file, so it is outside the
quarantine the sovereign already ordered.

**`jmg-reference.html` is deliberately out of the rail** (1 inbound, from the hub
only) — this matches the standing instruction "jmg-reference stays out of nav".
It is not an orphan.

**Prose is not JS-only.** Sentences were extracted from `carbonate-provinces/`
and `sabah-observatory/` by stripping tags from the served HTML with no script
execution; 87 sentences (>40 chars) recovered from the former, 12 Moho-bearing
sentences from the latter. The interactive parts (globe, JMG lookup, maps) are
JS; the reading path is not.

## 4. Non-page assets (all 200 unless noted)

- `_shared/` — `earth-coat.css`, `earth-shell.css`, `earth.css`, `fidelity.css`,
  `earth-geology-resolver.js`, `globe.gl.min.js`, `timescale/*`,
  `img/earth-night.jpg`
- `_shared/jmg-legend-map.json` — 37,453 B, mtime **2026-11-27 22:03:56**.
  **LIVE-ONLY. In no branch.** The only non-backup file in the docroot that the
  repo does not carry. Commit `3c31038f` fixed the sibling
  `jmg-viewport-layers.json` the same way; this one was never fixed.
- `data/` — `claims_ledger.json` (29 claims, `last_updated` 2026-12-07),
  `fault_resources.json`, `gvp_recent_volcanoes.json`, `studies.json`
  (**`studies: []`** — "Zero entries is an honest state"), `transects.json`,
  `wells.json`, `plates/PB2002_boundaries.geojson`, `plates/PB2002_plates.geojson`
- `macrostrat-ingestion/` — `index.html`, `SUBMISSION_PROPOSAL.md`,
  `export_jmg_macrostrat.py`, `jmg_extent_audit.json`,
  `jmg_malaysia_states_summary.json`, `jmg_normalize.js`,
  `macrostrat_ingestion_manifest.json`
- `sabah-observatory/evidence_chain.json`
- `kinabalu-basin.pdf` (1,095,251 B) — 200
- `images/` — 13 files, 6 of them hashed `.de2553a8`-style duplicates of an
  unhashed twin

## 5. URLs that do not exist yet

| URL | status | note |
|---|---|---|
| `/earth/sitemap.xml` | **404** | no XML sitemap under `/earth/` |
| `/earth/learn/` | **404** | W3f has not been built |
| `/earth/sitemap/` | not probed | human sitemap page, W3c |

## 6. External links present in the live tree

`arif-fazil.com` (self) · `doi.org/10.1190/INT-2023-0014.1` · `earthquake.usgs.gov`
· `fonts.googleapis.com` / `fonts.gstatic.com` · `geox.arif-fazil.com` (`/`,
`/apps/evidence-v1/`, `/basins/kinabalu/`, `/mcp`, `/viewer/`) ·
`github.com/UW-Macrostrat/macrostrat/issues` · `gws.gplates.org` ·
`macrostrat.org`, `macrostrat.org/map` · `mygems.jmg.gov.my/portal/apps/webappviewer/…`

**Drift against the mission brief:** the brief names
`geox.arif-fazil.com/observe/` as the external link to label. **No live page
links to `/observe/`.** The GEOX links actually present are the five above. Either
the brief is stale or the link was never added — flagged, not resolved.

## 7. Discoverability gaps found

1. `_legacy-globe/` is a served orphan with a duplicate `<title>`.
2. `_shared/jmg-legend-map.json` is live-only, in no branch.
3. There is no `/earth/sitemap.xml`.
4. `jmg-reference.html` is reachable but not in the rail — intended, recorded
   here so a later "zero orphans" check does not "fix" it by adding it.
5. `data/studies.json` carries `studies: []` — a declared register with no
   entries. Any page that implies a studies register is populated would be
   overstating it.
