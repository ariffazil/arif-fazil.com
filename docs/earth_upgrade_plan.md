# /earth — upgrade plan (W2 proposal)

Branch `earth-agentic-20261210`, cut from `zen/site-20261209` @ `72df3554`.
Nothing here has been executed. Every item below is a proposal awaiting the
sovereign's yes. W0 and W1 were read-only; W2 wrote three new files under `docs/`
and touched no earth byte.

---

## P0 — age-code integrity. This ships first, before anything else.

### P0.0 What is actually wrong (measured, reproducible)

The JMG MyGEMS age fields `GAM` / `GAX` are **coded-value legend codes**, not
millions of years. The live MapServer proves it — layer 0 exposes
`GAM: type=codedValue n=61`, `GAX: type=codedValue n=61`, and the same
service's `/identify` returns the *labels* while `/query` returns the *codes*.

`_shared/earth-geology-resolver.js` knows this. Its own comment says so:

> `// Coded-value path: JMG's /query emits codes (100 = RECENT, 212 = Pleistocene),`
> `// NOT millions of years. Measured 2026-11-27: reading them as Ma rendered a`
> `// Quaternary unit as "~100 Ma (Cretaceous)". Domains win over arithmetic.`

The guard was added to **one of the two call sites**.

| call site | line | passes domains? | result |
|---|---|---|---|
| viewport `/query` path | 560 | **yes** — `{ GAM: layer.gam_domain, GAX: layer.gax_domain }` | `age_basis=coded_period` |
| click-a-point `/identify` path | **449** | **no** — `normalizeJmgFeature(a, hit.layerId)` | `age_basis=numeric_ma` |

Line 449 is the **"Click land. Get the rock under your finger."** interaction —
the one sentence the whole hub is built around.

### P0.1 The reproduction (live data, this session)

Feature `OBJECTID=1221`, layer 26 `Lithology of Sabah`, fetched live from
`mygems.jmg.gov.my`:

```
GAM=222  GAX=223  GLR=305  GLS=410  GLL=LMiPi
GLN="Unknown lithodeme"
GFD="Adamellite and granodiorite at G. Kinabalu, Poring and Paranchangan"
```

Served codedValues: `222 = Pliocene`, `223 = Miocene`, `305 = Lithodeme`,
`410 = Intrusive`. **This is a Miocene–Pliocene intrusive at Mount Kinabalu.**

Running the shipped function on those exact attributes:

```
A) identify path (line 449, no domains)
   age_basis=numeric_ma   age_display="223–222 Ma (Triassic)"   period=TRIASSIC
B) viewport path (line 560, with domains)
   age_basis=coded_period  age_display="MIOCENE – Pliocene"     period=MIOCENE
```

**A click on Mount Kinabalu currently tells the visitor the rock is Triassic,
off by roughly 200 million years**, and the interval is printed non-monotonically
(`223–222`). The viewport panel on the same page says Miocene–Pliocene. The same
page contradicts itself.

### P0.2 Second live defect on the same path

Line 479: `lithology_display: a.GLS || "UNKNOWN"`. `GLS` is a code. The visitor
is shown the string **`410`** where the served label is `Intrusive`.

### P0.3 The Macrostrat ingestion normaliser is a different, smaller table

`macrostrat-ingestion/jmg_normalize.js` does not use the served domain at all. It
carries a hand-built `JMG_AGE_DOMAIN` with **11 entries** against **61 served
codes**.

- **50 of 61 served codes are unmapped** → `ageEntry()` returns `null` →
  `best_t_age` / `best_b_age` are `null` and the name falls back to `"UNKNOWN"`.
  Silent, not loud.
- **3 label mismatches** on codes that *are* mapped:

  | code | served label | normaliser label | normaliser ages |
  |---|---|---|---|
  | 100 | `Recent` | `Holocene` | b 0.0117, t 0.0 |
  | 220 | `Tertiary` | `Cenozoic` | b 66.0, t 2.58 |
  | 224 | `Palaeogene` | `Paleogene` | b 66.0, t 23.03 |

  `Cenozoic` appears **nowhere** in the served domain. `ageEntry()`'s
  name-matching fallback lowercases both sides, so the served spelling
  `Palaeogene` can never match the normaliser's `Paleogene`.

- `JMG_GLS_DOMAIN` has **2 entries** against **33 served GLS codes**. Entry `410`
  is written as `"intrusive igneous (granite/granodiorite)"`; the served label is
  just `Intrusive`. The parenthetical is invented.
- `GLR` (17 served codes — Supergroup / Group / Formation / Member / Bed / Flow /
  Lithodeme / …) is **never read at all**.

The mission's example reproduces exactly: running `jmg_normalize.js` on OID 1221
yields `best_t_age = 2.58`, `best_b_age = 23.03`. That pair is *right* — but only
because codes 222 and 223 happen to be two of the eleven. It is correct by
accident, not by construction.

### P0.4 Invented numbers in the display path

`maForPeriodName()` carries an alias table that is not ICS and is not sourced:

```
RECENT: 0.01, HOLOCENE: 0.005, QUATERNARY: 0.5, NEOGENE: 14.0, PALEOGENE: 45.0, TERTIARY: 30.0
```

`QUATERNARY: 0.5` is a fabricated midpoint of a 2.58–0 Ma interval. These feed
`sort_ma`, which orders the viewport unit list. The function also returns the
sentinel **`9999`** for any name it does not know, which then sorts as the oldest
thing on the page.

### P0.5 Half the service has no domain cached

The live MapServer has **30 layers**. `_shared/jmg-viewport-layers.json` caches
**15** — every even id (`Lithology of X`). The odd ids (`Rock age of X`, layers
1, 3, 5 … 29) have no cached `gam_domain` / `gax_domain`. For those, the
`numeric_ma` fallback at line 197 is reachable *even on the guarded path*.

The cached 15 do match live exactly for layer 0: 61 codes, 0 drift, 0 label
mismatches, re-probed 2026-12-10. The cache is not stale. It is **incomplete**.

### P0.6 Proposed patch (not applied)

1. **Line 449** — pass the domain. Load the viewport-layers cache (or fetch
   `/{id}?f=json`) and call `normalizeJmgFeature(a, hit.layerId, { GAM, GAX })`.
   Fail closed: if the domain cannot be resolved, return
   `age_basis: "unmapped"`, `age_display: "AGE DECODING UNVERIFIED"`, and no Ma.
2. **Delete the `numeric_ma` branch's ability to read GAM/GAX as Ma.** It may
   stay only for a field that is *documented* as Ma. Today none is.
3. **Line 479** — map `GLS` through the served `GLS` codedValues; raw code only
   as a last resort, labelled as a code.
4. **Read `GLR`** and surface the stratigraphic rank.
5. **`jmg_normalize.js`** — replace the 11-entry table with the served codedValues
   fetched at ingest time and stored with a `fetched_utc` + `legend_sha256`
   (the legend file already carries that shape). Drop the `Cenozoic` /
   `Holocene`-for-`Recent` / `Paleogene` relabels.
6. **`maForPeriodName`** — delete the alias midpoints. Use ICS bounds or nothing.
   Never return `9999`; return `null` and sort unknowns last, labelled.
7. **Cache all 30 layers**, or refuse to render a layer whose domain is absent.

### P0.7 Interim mitigation, if the patch waits

Per the brief: label the table and the normalised fields
**`AGE DECODING UNVERIFIED`** and emit `null` for `best_t_age` / `best_b_age`.
This is a display change on a live page and therefore also needs a yes.

### P0.8 Two things that must stay visible

- **Macrostrat returned empty at Kinabalu.** Do not let any surface imply a
  Macrostrat result exists there.
- **JMG reuse licence is UNKNOWN.** The resolver currently prints
  `license: "(c) JMG Malaysia - attribution required; no redistribution"`.
  That string is an assertion the lane made, not a licence JMG published. It is
  unsourced text on a public page. JMG layers are not contributed anywhere.

---

## W3 — the rest, in the order the brief fixes

### W3a — age-code integrity
P0 above. Blocks everything after it.

### W3b — provenance blocks
Only rows the VERIFIER has marked VERIFIED. The builder already landed
`Data sources & verification` on **11 of 11 pages** (commits `011b5601` →
`f1eb1144`), un-deployed. **Do not rewrite them.** List each claim inside each
block against the ledger, propose corrections, wait.

### W3c — IA and navigation
Target shape: 7 top-level items, ≤2 words each
(Start · Places · Sections · Evidence · Learn · Method · Tools), one shared nav
component, `aria-current`, breadcrumb, "Back to Earth", prev/next within group,
skip link, focus-visible, mobile menu, ≥44 px tap targets, works with JS off.

Measured today: 11 of 12 pages already carry the family shell
(`earth-family-coat.css`). The gaps are not "no nav" — they are:

- `_legacy-globe/` is a served orphan with the hub's duplicate `<title>`.
- No `/earth/sitemap.xml` and no human `/earth/sitemap/`.
- `jmg-reference.html` is out of the rail **by instruction** — a "zero orphans"
  sweep must not add it.
- No `/earth/learn/` yet, so "Learn" has no destination.

### W3d — globe legend and layer labels
Add a legend carrying type + date per layer (observed / modelled / schematic)
and the five evidence tags. Label PB2002 as **"plate boundaries, 2003 model"**
and colour by boundary type. Proposed layers — each browser-tested before
approval, each showing source and date: quake window (24 h / 7 d / 30 d +
magnitude filter + fetch time), weekly volcano report (Smithsonian/USGS, report
date shown, partial coverage noted), GEBCO bathymetry (edition + WMS
availability to be verified by the researcher, not assumed), optional
strain-rate model labelled as a model.

Lite mode for slow phones; static fallback image; a no-JS text version of the
Sabah click demo; counters must never render `0` on failure.

**Standing rule on the globe: a quake dot is an observation. Do not draw a fault
from it.**

### W3e — plain-language rewrites, one page per commit
Order above the fold: one sentence on what this is → globe + one instruction
("Click land. Get the rock under your finger.") → three doors → rest. Move the
Sagan quote below the globe. Retitle "Why this is the real Earth" to "What this
map is made of". Replace the "4% unverified" figure unless it is computed from
the register — otherwise say some content is schematic and labelled. Short
paragraphs, one "so what" per section, "for the extra curious" folds for jargon,
internal labels (Ω₀, A2UI, MCP) moved to a technical footer.

Malay one-line gloss on the three doors: **ask first**, per the brief.

### W3f — learning path `/earth/learn/`
Static, no JS. Seven steps, one idea per step, intuition first, then one
question the visitor can answer, then the answer on a fold. Each step: one-line
"so what", ≤5 sentences, jargon glossed on first use, source link, status tag.
Teaching diagrams labelled **"schematic" on the image itself**.

Steps: 1 what is under your feet · 2 how an ocean opens · 3 why crust thins ·
4 what carbonates record · 5 three endings (buried / drowned / alive) ·
6 what we do not know · 7 how to read an evidence label.

Mixed claims never enter a step without a VERIFIED ledger row. The three video
links for step 2 must be verified live before inclusion.

---

## W4 — verify

Zero dead local hrefs · orphan / click-depth / shared-nav checks · 1440 px and
375 px screenshots (home, one dossier, one section, learn) · keyboard-only
walkthrough with trap report · `scripts/verify_earth.sh` · banned-phrase grep ·
`node --check` on inline scripts · protected-sentence sha256 before/after ·
repo-vs-live sha256 table · independent VERIFIER signs the ledger before W4
closes.

## W5 — sync / push / deploy
Only on a separate explicit yes, per item. **Not in this lane's authority.**

---

## Writer conflict — must be resolved before W3

The earth paths are currently held by the builder on `zen/site-20261209`
(`/root/worktrees/opencode/arif-fazil.com-site-zen`).

- Last earth commit: `72df3554`, **2026-12-10 01:06:30 +0800**.
- Earth tree in that worktree: **clean** (0 modified, 0 untracked).
- The worktree is dirty on **28 non-earth files** (`llms.json`, `page.json`,
  `makcikgpt-md/*`, `economics/index.html`, …) — not this lane's, not touched.
- No process has a cwd inside that worktree.

This lane's branch is cut from `72df3554`, so there is no divergence yet. But two
branches writing the same paths is the collision the one-writer rule exists to
prevent. **Before W3 starts, confirm the builder is finished, or hand the earth
paths over explicitly.** Until then this lane writes `docs/` only.

---

## Rollback

```
bash /root/backups/earth-agentic-20261210/rollback.sh
```

Baseline: `/root/backups/earth-agentic-20261210/baseline-earth-tree.sha256`,
54 entries, self-checked clean at creation.
