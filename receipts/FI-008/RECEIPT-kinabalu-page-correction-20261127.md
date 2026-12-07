# RECEIPT — Kinabalu cross-section page correction
- date: 2026-11-27 (Asia/Kuala_Lumpur)
- actor: kimi-code/FI-008 (A-FORGE seat)
- authority: ARIF (F13) explicit per-action instruction this turn
- file state: DERIVED (canon/file-authority.yaml: public/**/*.html, dist/**, /var/www/html/arif/** = DERIVED)
- served docroot: /var/www/html/earth/ (Caddy arif-fazil.com.conf:2175 "files live at /earth/, not /arif/earth/")

## Changed (text-only, 4 edits + 1 marker comment)
1. Granite: "7–8 Ma ... robustly dated" -> U-Pb 7.85–7.22 Ma (Cottam 2010) + older K-Ar (~14 Ma) contested; PLAUSIBLE not settled. "Robustly" removed.
2. SRU: ~8.5–9 Ma (Morley 2023) marked CONTRADICTION (~9.4 Ma, 3 NN10 wells) — kin_clm_23.
3. DRU: 11.7–13.77 Ma marked CONTRADICTION (GTS2012 14.2/14.91 Ma).
4. Provenance comment added in <head> citing kin_clm_16 / kin_clm_23.

## Copies kept identical (sha 11dcc4b0b83a)
- /root/arif-fazil.com/sites/arif-fazil.com/public/earth/kinabalu-cross-section.html
- /root/arif-fazil.com/sites/arif-fazil.com/dist/earth/kinabalu-cross-section.html
- /var/www/html/arif/earth/kinabalu-cross-section.html
- /var/www/html/earth/kinabalu-cross-section.html  (SERVED)

## Evidence (OBS, live with cache-bust)
https://arif-fazil.com/earth/kinabalu-cross-section.html -> 200; "Robustly dated"=0, "CONTRADICTION"=4, "K-Ar"=5

## Reversible
All four files have .bak-geoxfix-<ts> siblings. Restore to revert.

## Not done / follow-up
- make verify-pages (full site gate) not run this turn; targeted page probe passed.
- Kinabalu page remaining provenance question: Cottam 2010 vs 2013 confirmed via forge_search: 2010 = U-Pb (JGS 167:49-60); 2013 = thermochronology. Page bibliography already correct.

## Addendum (same session)
5. Additional granite-age sentence: "Ascent and rapid cooling ... at ~7–8 Ma" -> "at U-Pb ~7.85–7.22 Ma (older K-Ar ages contested)".
   Live verify: K-Ar-contested notes now appear 5x on the served page.
