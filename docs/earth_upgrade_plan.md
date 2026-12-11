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

---

## W3d — globe legend and layer labels (executed 2026-12-10)

### W3d.1 What the brief asked for and what already existed

Measured against the live hub before touching anything. **Most of W3d was
already built** — the deck labels every toggle inline with its type, prints the
fetch time, and already carries the brief's own rule verbatim.

| brief ask | state before | action |
|---|---|---|
| layer legend with type + date per layer | deck labels each toggle inline, but the deck needs JS | **W3d-2 added a native disclosure legend that opens with JS off** — 9 layers × type / date / source / evidence tag |
| the five evidence tags | already defined on the hub | legend uses the same five |
| PB2002 labelled "plate boundaries, 2003 model" | **already done** — deck reads "Plate boundaries · 2003 model"; footer reads "PB2002 (Bird, 2003), subduction or type unset in this file" | none needed |
| quake window 24 h / 7 d / 30 d + magnitude + fetch time | **already done** — a `<select>` with the three windows, magnitude bands in the labels, and a `quakeFetched` stamp | none needed |
| "a quake dot is an observation; do not draw a fault from it" | **already done verbatim** — "A dot is one earthquake. It is not a fault." | none needed |
| volcano disclosure | **already done** — "A volcano dot is a catalog year, not this week's eruption report, and not a fault." | none needed |
| lite mode for slow phones | **did not exist** — the 15 "lite" hits were all `aria-live="polite"` | **W3d-3 built it** |
| static fallback image | **already done** — `earth-night.jpg`, 629 KB, with a caption | none needed |
| no-JS text version of the Sabah demo | **already done** — the `<noscript>` block points at it | none needed |
| counters never show 0 on failure | **partly** — the USGS counter already reads `UNVERIFIED`; the JMG legend counter read `0` | **W3d-1 fixed it** |

### W3d.2 PB2002 colour by boundary type — HELD, and here is why

The brief asks to "colour by boundary type". The shipped
`data/plates/PB2002_boundaries.geojson` cannot do it, and the reason is not the
empty `Type` field alone.

Measured 2026-12-10 against `PB2002_steps.dat.txt` (570,262 B, plain HTTP only —
HTTPS on `peterbird.name` fails with curl exit 000):

```
steps parsed                     5,819
STEPCLASS distribution           OSR 1712 · OTF 1059 · SUB 844 · CTF 339 ·
                                 CRB 331 · OCB 275 · CCB 237 · SUB* 283 · CCB* 164 ·
                                 OSR* 163 · CRB* 143 · CTF* 117 · OTF* 86 · OCB* 66
distinct plate boundaries        182
boundaries with MORE THAN ONE
  step class                     137 of 182  (75%)
```

**137 of 182 boundaries carry more than one class.** A boundary between two
plates is part ridge, part transform, part subduction. **A single colour per
boundary would misrepresent the data.** The correct unit is the *step*, not the
boundary — which means rendering 5,819 segments instead of 241 lines.

A minimal steps geojson (geometry + class only) measures **774,300 bytes**. That
is a real payload cost for a visual improvement on a layer the footer already
describes honestly.

**Held for a ruling.** The brief also requires every proposed layer to be
browser-tested before approval, which has not been done.

### W3d.3 Proposed layers — status

| layer | status | evidence |
|---|---|---|
| quake window 24 h / 7 d / 30 d | **already live** | deck `<select>` + `quakeFetched` stamp |
| weekly volcano report | **not buildable server-side** | `volcano.si.edu` returns **403 Cloudflare on every path**, plain curl and two browser-render tools. Report date UNKNOWN. The hub already uses a GVP *catalog* extract and says so |
| GEBCO bathymetry | **available, not added** | GEBCO_2026 WMS is live and keyless at `wms.gebco.net` (200; GetMap 200). `www.gebco.net/…/mapserv` is 404. Attribution required; not for navigation |
| strain-rate model | **not added** | optional in the brief; no source verified |

**No layer was added.** The brief gates every proposed layer on a browser test
before approval, and none has been run.

### W3d.4 Not changed

No layer was added, removed or re-coloured. The legend describes what is already
drawn. The PB2002 label was already correct and was left alone.

---

## W3e — plain-language rewrites (executed 2026-12-10)

### W3e.1 What the brief asked for, and what already existed

| brief ask | state before | action |
|---|---|---|
| order above the fold: one sentence → globe + one instruction → three doors → rest | hero already had globe + sentence + instruction; **but two sections stood between the hero and the doors** | **W3e-1 moved `#what` above `#pages` and `#example`**; TOC reordered to match |
| retitle "Why this is the real Earth" → "What this map is made of" | **already done** — 0 occurrences of the old title | none |
| move the Sagan quote below the globe | **already done** — globe line 399, quote line 785 | none |
| replace the "4% unverified" figure | **nothing to replace** — 0 occurrences | none |
| internal labels (Ω₀, A2UI, MCP) to a technical footer | **nothing to move** — all three are 0 occurrences | none |
| "for the extra curious" folds for jargon | **1 exists**, on the hub; other pages have `<details>` folds not labelled that way | not changed |
| short paragraphs | 43 prose paragraphs over 400 chars across 11 pages | **W3e-2 split 40 of them** |
| Malay one-line gloss on the three doors | — | **NOT DONE — the brief says "optional, ask me"** |

### W3e.2 The splits — and the guarantee

Split at sentence boundaries only, at inline-tag depth 0. **Not one word
changed.** The tool asserts the full file's text is identical after whitespace
normalisation and refuses to write if it is not, and the committed pages were
re-verified by **verbatim script-block comparison** against HEAD.

| page | paragraphs split |
|---|---|
| `kinabalu-cross-section.html` | 13 |
| `index.html` | 7 |
| `kinabalu-basin/index.html` | 10 |
| `macrostrat-ingestion/index.html` | 3 |
| `borneo-sections.html` | 3 |
| `malay-basin/index.html` | 4 |

### W3e.3 A hole in this lane's own instrument — and the page it held

The first version of the splitter compared text with `<script>` blocks
**stripped**, so it could not see damage done inside a script. That check passed
while the tool was rewriting `<p>` tags inside a JavaScript string.

The hardened version masks `<script>`/`<style>` before splitting and compares the
**full** file. Re-run against `sabah-observatory/index.html` it **aborts** — so
that page is **held, not forced**.

Separately, `sabah-observatory/index.html` carries a **pre-existing** `<p>`
imbalance: 27 open, 26 close, at the branch base `72df3554` **and** on the live
tree. It is not this lane's defect and was not introduced by any edit here.

### W3e.4 Two things deliberately not done

- **`carbonate-provinces/` was not split.** G6 protects every sentence on that
  page by name. It has three paragraphs over 400 chars; splitting them is
  possible and safe, but the page is protected and untouched.
- **The Malay gloss on the three doors was not added.** The brief marks it
  "optional, ask me".

### W3e.4a CORRECTION — the split count was wrong

The W3e report and this document said **46 paragraphs split**. That number was
never derived from anything; the measured count is **40**.

Re-derived 2026-12-10 by counting `<p>` elements before and after each commit:

| page | before | after | splits |
|---|---|---|---|
| `kinabalu-cross-section.html` | 65 | 78 | 13 |
| `index.html` | 76 | 83 | 7 |
| `kinabalu-basin/index.html` | 53 | 63 | 10 |
| `macrostrat-ingestion/index.html` | 50 | 53 | 3 |
| `borneo-sections.html` | 39 | 42 | 3 |
| `malay-basin/index.html` | 41 | 45 | 4 |
| **total** | | | **40** |

The tool's own per-page output was 13 + 7 + 10 + 3 + 3 + 4 = 40, which matches
the element count exactly. The "46" was an error in the prose, not in the work.
A witness independently counted 42 by a different method; that is also not 40.

### W3e.5 Receipt correction

Three commit messages in this wave name `index.html` but touched a different
page — a shell expansion collapsed the directory pages. The commits are correct;
the messages are not. Mapping:

| commit | message says | actually touched |
|---|---|---|
| `956a4eb5` | `index.html` | `index.html` — correct |
| `07bfcff2` | `index.html` | `kinabalu-basin/index.html` |
| `94d357c3` | `index.html` | `macrostrat-ingestion/index.html` |
| `b97dbba7` | `borneo-sections.html` | `borneo-sections.html` — correct |
| `02556109` | `malay-basin/index.html` | `malay-basin/index.html` — corrected by amend |

---

## W3f — the learning path (executed 2026-12-10)

`5277b21e` · `/earth/learn/` · static, no JavaScript.

### W3f.1 What shipped

Seven steps, each with a one-line "so what", five sentences of body, jargon
glossed on first use, one question the visitor can answer, the answer on a
`<details>` fold, a source line and a status tag.

| step | topic | tags | key VERIFIED source |
|---|---|---|---|
| 1 | What is under your feet | Live | the hub's click path — proved to return "Miocene – Pliocene" at Kinabalu |
| 2 | How an ocean opens | Published · Interpreted | Kuo & Forsyth 1988 · Tolstoy et al. 1993 · Whitehead et al. 1984 · Phipps Morgan & Forsyth 1988 · Forsyth & Uyeda 1975 · Conrad & Lithgow-Bertelloni 2002 |
| 3 | Why crust thins | Published | Hutchison 2014 p. 20 |
| 4 | What carbonates record | Published · Interpreted | Hutchison 2014 |
| 5 | Three endings | Published | Hutchison 2014, doi:10.7186/bgsm60201402 |
| 6 | What we do not know | Published · Interpreted | Hutchison 2014 (self-contradicting) · Milsom 1997 · Scarani et al. 2026 · Yu et al. 2026 |
| 7 | How to read an evidence label | Teaching | the brief's five tags + four epistemic layers |

### W3f.2 The static guarantee is measured, not asserted

```
<script> elements          0
on* event handlers         0
javascript: URLs           0
```

The one `<script` string in the file is inside an HTML comment saying there are
none — a grep hit that would read as a failure.

### W3f.3 Diagrams carry the label on the image

Three inline SVGs. Each renders **SCHEMATIC · NOT TO SCALE · NOT DATA** as SVG
`<text>`, so the label travels with the image if it is copied, linked or
screenshotted. It is not a caption beside the image.

### W3f.4 The video links — and the trap that was rejected

All three were probed live **before** inclusion:

| link | status |
|---|---|
| IRIS fast-spreading ridge | 200 |
| WHOI slow-spreading interactive | 200 |
| NOAA `oceanexplorer.noaa.gov/ocean-fact/mid-ocean-ridge/` | 200 |
| ~~NOAA `oceanservice.noaa.gov/facts/mid-ocean-ridge.html`~~ | **rejected** — HTTP 200 with a 404 body |

The oceanservice URL is the soft-404 the W1 research found. A status-only link
check would have passed it into a teaching page.

### W3f.5 Deliberately not included

The brief's rule: *"Mixed claims never enter a step without a ledger row marked
VERIFIED."* Two things the brief's own step 6 proposed are therefore absent:

- **The spreading-age numbers** ("32→20.5 Ma vs ~23→15–16 Ma"). No verified row.
- **Any crustal-thickness figure for the Dangerous Grounds.** The primary source
  (Vijayan, Foss & Stagg 2013) is paywalled and Cloudflare-gated from this box;
  the number was never read from the paper.

Step 6 instead teaches what *is* verified about the same uncertainties: the MMU
age dispute inside Hutchison's own paper, the contested Sabah Trough origin, the
single-sourced crustal thickness, and the two 2026 Gakkel papers that point
opposite ways.

### W3f.6 Wiring

- Linked from the hub footer, so the page is not an orphan.
- Added to `scripts/generate-discovery.cjs`, so it enters the XML sitemap.
- The three external links carry `target="_blank" rel="noreferrer"`, the
  convention W3c-3 established.
