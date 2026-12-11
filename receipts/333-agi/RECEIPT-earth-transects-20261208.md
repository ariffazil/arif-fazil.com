# RECEIPT — /earth/ carbonates: MapLibre fix verified + DG/Luconia two-transek content landed

**Session:** opencode/333-AGI · **Lane:** 333-AGI (CTO) · **Date:** 2026-12-08 02:05–02:40 MYT
**Sovereign instruction (verbatim, 2026-12-08 ~01:40 MYT):** `fix it. zen all <Memisahkan Dangerous
Grounds (DG) dan Central Luconia kepada dua transek berasingan …>` — relayed with the agy session receipt.

## Delta (what changed)

1. **`fix it` — verified, NOT redone.** The MapLibre `line-dasharray: data expressions not supported`
   console error on `/earth/macrostrat-ingestion/` was already fixed by sibling lane **agy/FI-009**
   (commits `bdef4038`, `a14eecb8` "use a constant fault dash so the map style loads", 01:47–01:48 MYT).
   I probed instead of duplicating: repo == live sha256 `c3188099…`, and `browser_probe.mjs` on the live
   URL = **PASS 2/2, 0 console errors, 0 page errors** (the same instrument that originally caught it).
   [OBS]
2. **`zen all` — the missing half landed.** The sibling had extracted the paste's 10 claims into
   `docs/drafts/carbonate-provinces-epistemic-ledger.quarantine.json` (`a568bf82`, `reviewed:false`,
   no DOI, "not written onto the carbonate page") but the **two-transek structure itself existed nowhere
   on disk** (0 hits across repo, live docroot, /root/GEOX, /root/memory, /root/forge_work, /root/AAA).
   I landed it on `/earth/carbonate-provinces/` as a new `Two transects, not one reading` section:
   - EN frame carries the thesis; **BM body is the sovereign's paste, verbatim** (`lang="ms"` per block),
     every epistemic marker preserved: `Tafsiran (Arus Perdana)`, `Had Epistemik / Ruang Kosong`,
     3× `[Belum disahkan]`.
   - **Zero invented citations.** No number gained a source it did not have.
   - **`earth/data/claims_ledger.json` untouched** — the sibling's quarantine decision stands; prose
     and ledger are separate surfaces.
3. **One red caught before close:** first live probe = **mobile horizontal overflow 34px** (4-column
   tables). Fixed with the family's own `.table-scroll` pattern (`malay-basin` / `kinabalu-basin`),
   re-probed **2/2 green**.

## Evidence

| Check | Result |
|---|---|
| `bash scripts/verify_earth.sh` | `VERIFY_EARTH_RESULT: ALL_PASS` (both deploys) |
| `site-preflight.py --check /earth/carbonate-provinces/` | `VERDICT PASS` (split-root, orphan-assets, phantom-200) |
| `browser_probe.mjs` live (desktop+mobile) | **PASS 2/2**, HTTP 200, 0 console/page errors, overflow 0px |
| sha256 repo == docroot == origin (`--resolve 127.0.0.1`) | `ad36720dea7fdfe38ea135ac4a6023d6e9b244d70e8c2f44ffc8d637248b2dca` (all three) |
| origin markers | 1/1 each: section title, Transek A, Transek B, Prisma Akresi Sabah, Ringkasan, 3× [Belum disahkan] |
| structure balance | div 4/4 · table 3/3 · tr 15/15 · th 23/23 · td 33/33 |
| HTML validity of inline JS | `PASS: inline_js_node_check` |

## Commits & deploy

- `8c9b46aa feat(earth): read Dangerous Grounds and Central Luconia as two transects`
- `b1b48320 fix(earth): scroll the two transect tables on narrow screens`
- Deploy gate: `scripts/require-deploy-envelope.sh` → **DEPLOY ENVELOPE VALID** (sha == HEAD, approver =
  sovereign's direct instruction above), 6 negative tests declared and run; `rsync -av --update`,
  **no `--delete`**, single target `/var/www/html/earth/carbonate-provinces/`.
- Rollback: `cp -a /root/backups/earth-transects-20261208/index.html.pre-deploy /var/www/html/earth/carbonate-provinces/index.html`
- **git push still HOLD** (branch `fix/site-zen-20261208`, carried from the prior receipt).

## Still open / not touched

- 10 claims stay quarantined pending primary-source (DOI) checks — owner of that file: sibling lane agy/FI-009.
- `git push` · UW-Macrostrat submission · wells/Moho/DRU/Sarawak-cycle wording: untouched HOLDs.
- Registry (`earth/data/transects.json`) NOT updated: the paste carries no coordinates/length, and the
  registry schema requires endpoint geometry — registering without it would be a fabricated row. [OBS]

## Lesson written back

See `eureka-entries.jsonl` entry 2026-12-08: *author wide tables against the family's responsive
pattern first (grep `overflow-x`), not after the mobile probe goes red; and probe a sibling's claimed
fix with the same instrument that caught it before considering any redo.*
