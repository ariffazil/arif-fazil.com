# ZEN TACTILITY — homepage release integration (333-AGI / OpenCode, 2026-12-17)

Integration + release of the tactile homepage (`grok-build` commit `0f0aa953`, 2026-12-16 13:11 +08)
onto the canonical `main` line. This closes the revert risk named in
`/root/forge_work/receipts/zen-tactility-deploy-20261216.md`: the page was live from
`grok/zen-tactility-20261216` but `main` still carried the pre-tactile `zen-home.html` (sha256
`14bafa74…`), so the next routine deploy from `/root/arif-fazil.com` would have rolled it back.

## Change

| | |
|---|---|
| base | `b27e7db4` (`origin/main`, 2026-12-16) |
| source commit | `0f0aa953` on `grok/zen-tactility-20261216` (worktree `/root/worktrees/grok/arif-fazil.com-zen`) |
| integrated commit | `5a3a7ce3` on `opencode/zen-tactility-release-20261217` (cherry-pick `-x`, author preserved) |
| files | `sites/arif-fazil.com/public/zen-home.html`, `sites/arif-fazil.com/scripts/zen-home/template.html` |
| live file | `/var/www/html/arif/zen-home.html` — sha256 `6608969135243d5ed312d162de804087bb8b59557edd1f9c7e64a7cb225433a6` |

Live == built artifact: `python3 scripts/zen-home/build.py` on `5a3a7ce3` reproduces
`public/zen-home.html` byte-identically (`660896913524…`), equal to the deployed file.

## Verification (this session, LAB)

`verify_tactile.mjs` → `verify-tactile.json` — **16/16 PASS** against the built artifact served
in-process, `/api/public-state` stubbed.

- render 320 / 390 / 768 / 1440: overflow 0, h1 `I read the ground before anyone drills.`,
  nav 5+5, doors 4 with hrefs `/earth/ /world/ /words/ /work/`, door columns 1 / 2 / 2 / 4,
  body 16px, nav 15px, zero visible control under 44px tall, JSON-LD 1, zero page errors.
- focus-visible: Tab lands on the skip link with `2px solid` outline.
- hover: Earth door border → `rgb(230, 57, 70)`, bg → `rgb(22, 26, 34)`; active → `translate: 0px 1px`.
- clock: pause freezes `#myt-time` and switches label/class (`is-paused`); resume ticks; ring
  `stroke-dashoffset` advances ~9px/s.
- states: fresh `OBS`; stale (3h) `STALE`; malformed → `UNKNOWN`; missing ts → `UNKNOWN`;
  future-dated → `UNKNOWN`; offline → `UNKNOWN` + Retry visible.
- reduced-motion: ring dashoffset absent (no animation), digits tick.
- no-JS: h1 + 4 doors + `UNKNOWN — no observation loaded`.

Before/after screenshots: `screens/before-{320,390,768,1440}.png` (pre-tactile
`/root/backups/zen-home-pre-tactile-20261216.html`, sha256 `14bafa74…`) vs
`screens/tactile-{320,390,768,1440}.png` (built `5a3a7ce3`).

## Scope note

This PR carries the homepage tactile integration only. The constellation pages
(`/earth/ /world/ /words/ /work/ /arifos/ /mcp/`, AAA, Observatory) were not edited here —
their worktrees are held by other lanes and their interaction grammar is the next slice
(Grok Build visual / Kimi Code token+nav / OpenCode release).
