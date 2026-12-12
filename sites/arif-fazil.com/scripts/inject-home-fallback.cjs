// inject-home-fallback.cjs — SSR-lite for non-JS agents (HERMES audit P0, 2026-11-14)
// Injects a <noscript> block with the real homepage content (mirror of index.md)
// into dist/index.html. React replaces #root on mount; noscript is inert for JS clients.
const fs = require('fs')
const path = require('path')
const file = path.join(__dirname, '..', 'dist', 'index.html')
let html = fs.readFileSync(file, 'utf8')
// Replace, never append. A second noscript block that disagrees with the first is the
// identity-ambiguity defect we are removing — one shell, one definition, rewritten on every build.
// Static content — kept in sync with homepage: hero, wells record, evidence, connect.
// The first paragraph is the entity definition. It must appear verbatim in three places:
// the homepage hero, /about, and /llms.txt. Consistency is what lets a machine resolve
// one person across surfaces instead of three competing identities.
const block = `<!-- SSR-FALLBACK -->
<noscript>
<main>
<h1>Arif Fazil — Exploration Geoscientist &amp; AI Governance Architect, Kuala Lumpur</h1>
<p>Arif Fazil is an exploration geoscientist (13 years, offshore Malaysia) and the builder of arifOS, a governed federation of AI agents with judges, verifiers and sealed receipts.</p>
<p>Thirteen years reading incomplete Earth data. Four Malay Basin exploration discoveries. Seven AI systems with a judge that is allowed to say no.</p>
<h2>Built, and countable</h2>
<p>Twelve of thirteen governance floors are instrumented; one is not, and the system reports degraded rather than claiming a pass it cannot prove. The public verifier at <a href="/999/verify">/999/verify</a> reads the seal chain and publishes its own staleness. Numbers and their instruments: <a href="/facts">/facts</a>.</p>
<h2>Selected proof — four flagship outcomes</h2>
<p>BEKANTAN-1 (2024, Central Malay Basin) — shallowest flowing oil discovery recorded in the Malay Basin. PUTERI BASEMENT-1 (2017, Malay Basin) — fractured granite basement play test; commercial hydrocarbons in overlying K-5 sands, charge/seal risk calibrated (<a href="/earth/malay-basin/">Malay Basin map</a>). LEBAH EMAS-1 (2025) — 11 hydrocarbon-bearing intervals, new hinge play fairway. BUNGA TASBIH-1 (2020) — commercial oil in post-rift sands, syn-rift risk recalibrated across the margin. Decision, role, uncertainty, evidence and withheld boundaries: <a href="/work">/work</a>. Personal professional contribution, not on behalf of PETRONAS. Verified at publication and re-verified quarterly; claims and evidence live on the full work record.</p>
<h2>How a decision moves</h2>
<p>Question → ground the evidence → judge rules admissible or HOLD → execution confined to the granted scope → sealed receipt. The mechanism is documented at <a href="/orchestration">/orchestration</a>; what each of the seven systems refuses to do is listed there too.</p>
<h2>Evidence over assertion</h2>
<p>Material claims link to evidence, or are marked as interpretation. Where evidence is incomplete, the system returns UNKNOWN or HOLD — it does not invent an answer. Verification: <a href="/999/">/999/</a>.</p>
<h2>Doors</h2>
<p><a href="/about">About</a> · <a href="/earth">Earth</a> · <a href="/work">Work</a> · <a href="/words">Words</a> · <a href="/world">World</a> · <a href="/orchestration">Orchestration</a> · <a href="/facts">Facts</a></p>
<h2>Connect</h2>
<p>Briefing: <a href="/institution/">/institution/</a> · Contact: <a href="/contact/">/contact/</a> · Telegram: <a href="https://t.me/ariffazil">@ariffazil</a> · LinkedIn: <a href="https://linkedin.com/in/ariffazil">ariffazil</a> · GitHub: <a href="https://github.com/ariffazil">ariffazil</a></p>
<p>For machines: <a href="/llms.txt">/llms.txt</a> · <a href="/human">/human</a> · <a href="/map">/map</a> · <a href="/agents.json">/agents.json</a>. Automated clients should not POST to /a2a.</p>
</main>
</noscript>`
const existing = /<noscript>[\s\S]*?<\/noscript>/
if (existing.test(html)) {
  html = html.replace(existing, block.replace('<!-- SSR-FALLBACK -->\n', ''))
} else {
  html = html.replace('</body>', block + '\n</body>')
}
fs.writeFileSync(file, html)
console.log('ssr-fallback: rewritten, dist index.html now', html.length, 'bytes')
