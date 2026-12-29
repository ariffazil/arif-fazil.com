# MWG_AUDIT.md — arif-fazil.com web surface

**Date:** 2026-12-01 · **Actor:** kimi-code/FI-008 · **Phase:** audit only
**Verdict labels used:** `OBSERVED` · `INTERPRET` · `UNKNOWN` · `PROPOSED`
**No `VERIFIED` claim is made — no post-change browser evidence exists.**

> Scope: user-facing browser code in `sites/arif-fazil.com` (primary) and
> `sites/syedos.arif-fazil.com` (same stack, not Lighthouse-audited this phase).
> Excluded: backend, MCP, infrastructure, DNS/Caddy mutation, deployment,
> databases, governance documents except where they constrain the frontend.

---

## 0. Method and stop condition

- Read the current implementation before measuring.
- Served the existing built app locally: `python3 -m http.server 4180 --directory dist`
  (no compression/HTTP2 — local numbers are a build baseline, not production).
- Lighthouse 13.6.0, mobile + desktop, four categories, raw JSON preserved.
- Also audited the live origin as a production reference because the live build
  hash differs from the checkout build (see §5, F-00).
- Queried the installed MWG CLI (`modern-web-guidance@latest`, corpus pinned
  `2026_10_16-6654652b`) only with evidence-backed problems.
- No application code edited. No MWG install/upgrade. No deploy. No new canon.
- Measurement tooling note: Lighthouse was invoked via `npx` (cached under
  `~/.npm/_npx`). No application dependency was installed or changed.

Artifacts:

```
/root/forge_work/mwg-audit-20261201/lighthouse/
  mobile.json  desktop.json  live-mobile.json  live-desktop.json
/root/forge_work/mwg-audit-20261201/mwg-queries/     (search evidence)
/root/forge_work/mwg-audit-20261201/mwg-guides/      (retrieved guides)
```

---

## 1. Current architecture (`OBSERVED`)

| Layer | Implementation |
|---|---|
| Framework | React 19.2, React Router 7, TypeScript 7 |
| Build | Vite 8.3.5, `tsc -b && vite build`; `vite-plugin-ssg` present in devDeps but not wired in `vite.config.ts` |
| Styling | Tailwind 3.4 config + `@tailwindcss/vite` 4.3 (dual pipeline), `src/index.css` 15 KB + `/_shared/design-system/tokens.css` 26 KB |
| UI primitives | Radix UI suite, `cmdk`, `embla`, `lucide-react` |
| Motion | `framer-motion` 13 imported by `ArrowNavbar` (entry), GSAP used in selected pages |
| Maps | Leaflet 1.9 + `@types/leaflet` |
| Routing | `BrowserRouter`; every page is `React.lazy`; ATLAS shell routes own their chrome (web-canon `shell-mandate.json`) |
| Entry | `src/main.tsx` → `App.tsx`; global `ArrowNavbar`/`ArrowFooter` outside ATLAS routes |
| Rendering | **Client-side render**: `dist/index.html` ships `<div id="root"></div>`; a `<noscript>` fallback exists for non-JS agents only |
| Fonts | Google Fonts (Fraunces, Newsreader, IBM Plex Sans, IBM Plex Mono) + Fontshare (Cabinet Grotesk, Satoshi) + JetBrains Mono, all via third-party CSS, `display=swap` |
| Images | 347 PNG, 156 JPG, 19 WebP in `dist`; largest 3.2 MB / 2.4 MB / 2.1 MB textures |
| Security headers | Caddy CSP (`unsafe-inline`, `unsafe-eval`, third-party allowlist), `X-Frame-Options SAMEORIGIN`, `Referrer-Policy strict-origin-when-cross-origin` |
| Deploy gates | `make verify`, `verify-pages`, `verify-content`, `caddy validate`; `web_zen doctor/orphan`; no Lighthouse/CWV budget |

Head asset chain (`index.html`): Google Fonts CSS is render-blocking; a synchronous
`/_shared/webmcp/arifos-webmcp-adapter.js` (line 104) blocks parsing; no font file
is preloaded; `preconnect` exists for Google only, not Fontshare.

---

## 2. Existing governance (`OBSERVED`)

| Source | Constraint relevant to this audit |
|---|---|
| `SITE_CONSTITUTION.md` | Human understanding > protocol; ≤3-click navigation; one visual language; agent surfaces secondary; every page answers What/Why/Care |
| `AGENTIC_WEB_MASTER.md` | 7 automation loops; dual human/machine surfaces; `make verify` fail-closed; 53-surface audit |
| `/root/web-canon` | Nav/design-token SOT; single-nav shell mandate; no shared UI packages invented |
| `sites/arif-fazil.com/AGENTS.md` | Start with `web_zen doctor`; no whole `make deploy`; no destructive `rsync`; release evidence; no self-SEAL |
| This audit | SITE_CONSTITUTION / web-canon > product intent > MWG > framework defaults |

MWG is advisory only here. No MWG recommendation below overrides a site rule,
token, route, or deploy gate.

---

## 3. Baseline / browser-support state

| Item | State | Evidence |
|---|---|---|
| Declared target — `sites/arif-fazil.com` | `browserslist`: `> 0.5%`, `last 2 versions`, `Firefox ESR`, `not dead` | `package.json` (`OBSERVED`) |
| Declared target — `sites/syedos.arif-fazil.com` | same public set | `package.json` (`OBSERVED`) |
| Declared target — GEOX MCP panels | `last 2 Chrome versions`, `last 2 Edge versions` | GEOX package files (`OBSERVED`) |
| Explicit Baseline date | **UNKNOWN** — none declared | `OBSERVED` absence |
| Build-target enforcement | **UNKNOWN** — `vite.config.ts` sets no `build.target`; no `@vitejs/plugin-legacy`; Browserslist is not automatically consumed by Vite | `OBSERVED` config |
| MWG fallback generation | **UNKNOWN** — requires a wired target; no Baseline data file or fallback generation observed | `OBSERVED` absence |

**Interpretation:** the Browserslist declaration exists but is declarative only;
the emitted syntax is whatever Vite's default target produces. Do not claim
Baseline compliance until `build.target`/legacy policy is wired and tested.

**Recommendation (separate from code):** adopt the policy name *Baseline Widely
Available* at build time, and record the concrete Baseline date only when the
release is pinned — do not invent a date now.

---

## 4. Lighthouse baseline

Commands (reproducible):

```bash
# local built app (no compression)
cd /root/arif-fazil.com/sites/arif-fazil.com
python3 -m http.server 4180 --bind 127.0.0.1 --directory dist
npx -y lighthouse@13.6.0 http://127.0.0.1:4180/ \
  --output=json --output-path=/root/forge_work/mwg-audit-20261201/lighthouse/mobile.json \
  --only-categories=performance,accessibility,best-practices,seo \
  --chrome-flags="--headless --no-sandbox --disable-gpu --disable-dev-shm-usage"
# desktop: add --preset=desktop
# live:    https://arif-fazil.com/  → live-mobile.json / live-desktop.json
```

| Run | Perf | A11y | BP | SEO | FCP | LCP | CLS | TBT | SI |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| local mobile | **67** | **86** | 100 | 92 | 2.6 s | **6.5 s** | 0 | 290 ms | 2.6 s |
| local desktop | **77** | **85** | 100 | 92 | 0.6 s | 1.3 s | **0.456** | 0 ms | 0.6 s |
| live mobile | 76 | 92 | 81 | 92 | 2.4 s | 3.8 s | 0 | 390 ms | 2.4 s |
| live desktop | 78 | 92 | 81 | 92 | 0.7 s | 0.9 s | **0.473** | 0 ms | 0.7 s |

Raw: `mobile.json`, `desktop.json`, `live-mobile.json`, `live-desktop.json`
(paths above). Local server has no compression/HTTP2; live is Cloudflare-served.

---

## 5. Evidence-backed bottlenecks

### F-00 — Build/deploy drift (P0 evidence integrity)

`OBSERVED`: local `dist` is `index-CLt9OGw0.js` / `index-DfDRVDoN.css`
(built 2026-12-01 02:05); live is `index-DXHzwNTN.js` / `index-CS1G7qLF.css`.
Local CSS 203 KB vs live 34 KB; local a11y includes `definition-list`/`dlitem`
failures that live does not. The checkout build is **not** the production build.
Any code-level claim from the local artifact must be re-checked against live.

### F-01 — CLS 0.456–0.473 desktop (P1 performance)

`OBSERVED`: `layout-shifts` culprits are the footer (0.394) and the CTA row
(0.061). `Home.tsx` `NowStrip()` calls `fetch('/data/now.json')` in `useEffect`
and returns `null` until data arrives, then inserts a block above both culprits.
Mobile CLS is 0 because the throttled run did not observe the insertion window.

`INTERPRET`: the conditional `null → block` insertion is the primary cause;
font swap may add secondary shift. Exact split requires an A/B probe.

### F-02 — Mobile LCP 6.5 s (local) / 3.8 s (live) — CSR hero (P1)

`OBSERVED`: LCP element is the hero paragraph
`section.border-b > div.mx-auto > div.mt-10 > p.mt-6`. `dist/index.html` has an
empty `#root`; the hero is inside a lazy `Home` chunk. LCP breakdown reports
low TTFB (6–13 ms) and element render delay (593–779 ms in the insight; overall
LCP is larger under mobile throttling).

`INTERPRET`: the LCP text is client-rendered and waits on HTML → JS → execute →
font/CSS. MWG performance guide: *“DON'T implement complex JavaScript loaders
for the hero section — Client-side rendering of the LCP element introduces
substantial request chains.”*

### F-03 — Render-blocking third-party CSS + fonts (P1)

`OBSERVED` `render-blocking-insight` (~360–380 ms estimated savings):
- `api.fontshare.com` CSS (Cabinet Grotesk, Satoshi)
- `fonts.googleapis.com` CSS × 2 (Fraunces/Newsreader/IBM Plex; JetBrains Mono/IBM Plex Mono)
- `assets/index-*.css` + `_shared/design-system/tokens.css`
- `_shared/webmcp/arifos-webmcp-adapter.js` (synchronous)

No font file is preloaded. Fontshare is not preconnected.

### F-04 — Unused CSS / JS (P1 local, P2 live)

| Artifact | Local | Live |
|---|---|---|
| Entry JS | 379 KB, 54% unused (201 KiB savings) | 121 KB, 54% unused (64 KiB) |
| Main CSS | 203 KB, 94% unused (192 KiB) | 34 KB, 93% unused (31 KiB) |
| Tokens CSS | 26 KB, 65% unused (16.8 KiB) | 8 KB served |

`OBSERVED`: `ArrowNavbar` imports `framer-motion` (`motion`, `AnimatePresence`)
into the entry bundle. Local CSS size is inflated by the stale build (F-00).

### F-05 — Accessibility defects (P0)

| Audit | Local | Live | Node evidence |
|---|---|---|---|
| `color-contrast` | fail | fail | `text-[#9AA0A8]/60` = **3.31:1**, `/70` = **4.13:1** on `#0A0B0D` (need 4.5:1); full `#9AA0A8` = 7.47:1 |
| `link-in-text-block` | fail | fail | gold `#D4A853` link vs ink `#EDEAE2` = **1.83:1**, hover-underline only |
| `definition-list` / `dlitem` | fail | pass | `<dl>` direct child is `<Link>` wrapping `<dt>/<dd>` (`Home.tsx:285–297`); invalid child order |
| Skip link | absent | **UNKNOWN** (source absent) | `App.tsx` has `<main id="main-content" tabIndex={-1}>` but no skip link; MWG accessibility requires one before repeated nav (WCAG 2.4.1 A) |

### F-06 — robots.txt (P2 SEO, not MWG)

`OBSERVED`: `Agentmap:` directives on lines 75–76 are unknown to the robots
parser; Lighthouse SEO 92. This is an agent-discovery extension, not a web
platform issue.

### F-07 — Live BP 81 is external

`OBSERVED`: live best-practices failures are deprecations inside Cloudflare's
`/cdn-cgi/challenge-platform/scripts/jsd/main.js` (`StorageType.persistent`,
Protected Audience). Not our code; not MWG-fixable. Do not chase.

---

## 6. MWG recommendations — classified

| # | OBSERVED | MWG | FIT | RISK | PROPOSED CHANGE | VERIFY |
|---|---|---|---|---|---|---|
| A | No skip link before nav (`App.tsx`) | `accessibility` §Skip links: provide one before repeated nav; target `tabindex="-1"` | Yes | None material; focus-only visual | Add skip link to `#main-content` (already `tabIndex={-1}`) | Tab from load; focus lands on main; keyboard-only pass |
| B | Muted text 3.31–4.13:1 | `color`: 4.5:1 normal text; `contrast-color` | Yes | Visual tone shift | Use full `#9AA0A8` for small text; opacity only for decorative | Lighthouse `color-contrast` absent; manual contrast check |
| C | Gold links rely on color (1.83:1 vs ink) | `color`: don't use color alone (WCAG 1.4.1) | Yes | Minor visual change | Default `underline` + `text-underline-offset` on inline links | Lighthouse `link-in-text-block` absent; keyboard/screen-reader pass |
| D | CLS 0.456–0.473; `NowStrip` null→block | `visually-stable-font-fallbacks` (`font-size-adjust: from-font`); performance `content-visibility` + `contain-intrinsic-size` for deferred blocks | Partial — no direct “reserve async block” guide; font guide applies if font swap contributes | Low visual; blank reserved space on failure | Reserve `min-height`/skeleton for `NowStrip`; embed build-time snapshot if possible | Lighthouse CLS <0.1 desktop+mobile; `layout-shifts` empty |
| E | LCP hero is CSR (`#root` empty) | `performance`: don't client-render the LCP hero; prefer HTML discoverable in raw response | Partial — MWG does not mandate SSR, but names the failure | Medium: prerender/hydration changes; visual parity | Prerender hero into initial HTML (or static LCP shell) | LCP mobile ≤2.5 s; view-source contains hero text |
| F | 3 render-blocking font CSS requests; 6 families | `performance`: preload critical fonts, subset, don't preload all; `optimize-preload-priority`; `typography` | Yes | Visual/typographic change; CSP/font hosting | Consolidate to used families/weights; self-host/subset; preload only LCP font | `render-blocking-insight` savings ↓; LCP/CLS re-measured |
| G | Entry JS 379 KB local / 121 KB live, 54% unused; framer-motion in nav | `motion`: prefer CSS transitions/animations; compositor properties; reduced motion | Partial — nav motion is simple; CSS can replace | Visual regression in menu open/close | Replace nav `AnimatePresence/motion` with CSS transitions; keep reduced-motion | Unused JS ↓; TBT ≤200 ms; visual screenshot diff |
| H | Synchronous WebMCP adapter (10 KB) | `optimize-script-priority`: defer non-essential scripts | Yes — agent surface is secondary per Site Constitution | Agent door delayed; acceptable | `defer` or load after idle | `render-blocking-insight` clears; WebMCP still registers |
| I | 203 KB local CSS; 34 KB live, 93% unused | `performance` (containment), `defer-rendering-heavy-content` (`content-visibility` + `contain-intrinsic-size`) | Partial — affects style/layout cost, not bytes | CLS/scrollbar if misapplied | First reconcile drift; then route-level CSS/Tailwind purge; only then consider `content-visibility` on below-fold sections | Unused CSS ↓; CLS stable; mobile style/layout time ↓ |
| J | `Agentmap:` robots directives | *(none — not a web-platform guide)* | No | Agent discovery may break | Comment out or move metadata to `.well-known`; verify agent machines | Lighthouse SEO 100; robots parses; agent map still discoverable |

Rejected MWG items are listed in §9.

---

## 7. Proposed changes ranked

### P0 — correctness / accessibility

| ID | Change | Files | Blast radius |
|---|---|---|---|
| P0-A | **Skip link** to `#main-content` | `src/App.tsx`, `src/index.css` | Focus-only; no visual change until focused |
| P0-B | Muted-text contrast: `/60` and `/70` → full `#9AA0A8` for small text | components flagged by Lighthouse (header MYT, cards, footer) | Visual tone; no layout |
| P0-C | Inline links: default underline + offset (keep gold color) | body links in `Home`/sections | Minor visual |
| P0-D | Invalid `<dl>` (local only): wrap each `<dt>/<dd>` pair in a `<div>` inside `<dl>`, or switch to a linked list | `src/pages/Home.tsx:285–297` | Semantic only; production may already differ (F-00) |
| P0-E | Reconcile build/deploy drift before trusting any local metric | build/deploy pipeline, no app code | Process |

### P1 — measured user-facing performance

| ID | Change | Trigger |
|---|---|---|
| P1-A | Reserve space for `NowStrip` (or embed build-time snapshot) | CLS 0.456–0.473 |
| P1-B | Prerender the LCP hero into initial HTML | LCP 6.5 s local / 3.8 s live |
| P1-C | Defer WebMCP adapter; consolidate/subset fonts; preload only LCP font | render-blocking ~360–380 ms |
| P1-D | Replace nav framer-motion with CSS; lazy-load non-critical motion | unused JS 54% |

### P2 — maintainability with measurable benefit

| ID | Change | Trigger |
|---|---|---|
| P2-A | Route-level CSS split / Tailwind purge after drift fix | 93% CSS unused on home |
| P2-B | `content-visibility: auto` + `contain-intrinsic-size` on confirmed below-fold blocks | mobile style/layout 949 ms |
| P2-C | Fix robots `Agentmap:` directive handling | SEO 92 |
| P2-D | Add Lighthouse/CWV budget to `make verify` | no CWV gate exists |

### P3 — cosmetic / syntax

| ID | Change | Status |
|---|---|---|
| P3-A | Repo-wide image format migration (AVIF/WebP/srcset) | Not observed on the audited home route (`image-delivery-insight` = 1); defer until a route-level audit shows it |
| P3-B | Replace Radix primitives with native dialog/popover | No measured defect; reject for now |
| P3-C | View Transitions / container queries / anchor positioning | No measured problem; reject for now |

---

## 8. Verification method (after any change)

1. Rebuild from the same commit; confirm asset hash matches what is served.
2. Serve the built app; rerun the exact Lighthouse commands above, mobile + desktop.
3. Pass thresholds:
   - CLS ≤ 0.1 (desktop and mobile)
   - LCP ≤ 2.5 s mobile (field target; lab may differ)
   - TBT ≤ 200 ms
   - Accessibility 100 (or documented exceptions)
   - SEO 100 (or documented agent-directive exception)
   - Best Practices 100 local; live 81 is external until Cloudflare is excluded
4. Inspect the named audits directly, not the score alone:
   `cumulative-layout-shift`, `layout-shifts`, `largest-contentful-paint`,
   `render-blocking-insight`, `unused-javascript`, `unused-css-rules`,
   `color-contrast`, `link-in-text-block`.
5. Manual: keyboard Tab order, skip-link focus, screen-reader pass,
   `prefers-reduced-motion`, 200% zoom.
6. Browser-target check: run `npx browserslist` in the app directory; confirm
   the built output matches the declared target before claiming Baseline.

No change is `VERIFIED` until these pass and the raw JSON is stored.

---

## 9. Explicitly rejected as unnecessary modernization

| Proposal | Why rejected |
|---|---|
| Reinstall/upgrade MWG | Already installed and enabled; prohibited by the decision and this task |
| Replace Radix UI with native `<dialog>`/popover purely for “modern” | No measured defect; a11y/visual regression risk |
| Add View Transitions | No observed navigation/LCP problem |
| Convert to container queries | No observed layout failure |
| Add Passkeys / Web AI APIs | Out of scope; no user-facing need measured |
| Repo-wide image conversion | Not observed on the audited home route; defer |
| Blanket `content-visibility` | CLS/scrollbar risk; only below-fold with `contain-intrinsic-size`, after P1-A |
| New design tokens/canon | Prohibited; web-canon owns tokens |
| Chasing live BP 81 | Cloudflare-injected script; not our code |

---

## 10. Proposed first change (smallest reversible P0)

**P0-A — Skip link.** No visual change until keyboard focus; one element + one CSS rule.

```tsx
// src/App.tsx — before <ArrowNavbar />
<a href="#main-content" className="skip-link">Skip to main content</a>
```

```css
/* src/index.css */
.skip-link {
  position: absolute; left: -9999px; top: 0; z-index: 100;
  background: #0A0B0D; color: #EDEAE2;
  padding: 0.75rem 1rem; border: 1px solid #C9A227;
}
.skip-link:focus { left: 1rem; top: 1rem; }
```

`<main id="main-content" tabIndex={-1}>` already exists (`App.tsx:93`), so the
target is focusable without entering the tab order.

**Verify:** load page → press Tab once → skip link visible → Enter → focus moves
to main content; repeat with screen reader; confirm Lighthouse accessibility
score does not regress (skip links are not an automated Lighthouse audit).

**Risk:** none material. **Status:** `PROPOSED` — not applied.

---

## 11. Limitations / UNKNOWN

- Local build is stale vs live (F-00); local metrics are a build baseline, not
  production truth.
- Live audit is one run per form factor; field data (CrUX) was not queried.
- Only the home route was Lighthouse-audited. Image-heavy routes (`/makcikgpt`,
  `/essays`, `/world/2027`) may have different LCP/CLS/image findings — `UNKNOWN`.
- Exact split between NowStrip insertion and font swap in CLS is `INTERPRET`;
  needs an A/B probe.
- Production skip-link presence is `UNKNOWN`; the checkout source has none.
- Browserslist enforcement / Baseline date is `UNKNOWN`; no fallback generation
  was observed.
- No post-change evidence exists. Every proposed change remains `PROPOSED`.
