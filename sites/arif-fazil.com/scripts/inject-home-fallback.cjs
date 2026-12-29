// inject-home-fallback.cjs — SSR-lite for non-JS agents (HERMES audit P0, 2026-11-14; synced to public-identity.json 2026-12-12)
// Injects a <noscript> block with the real homepage content (mirror of index.md)
// into dist/index.html. React replaces #root on mount; noscript is inert for JS clients.
const fs = require('fs')
const path = require('path')
const file = path.join(__dirname, '..', 'dist', 'index.html')
const identity = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'public-identity.json'), 'utf8')
)
const nowPath = path.join(__dirname, '..', 'public', 'data', 'now.json')
const nowSnap = fs.existsSync(nowPath) ? JSON.parse(fs.readFileSync(nowPath, 'utf8')) : null
const verifyLine = nowSnap
  ? `Live verification record (observed ${nowSnap.generated_at ? nowSnap.generated_at.slice(0, 10) : 'build-time'}): ${
      nowSnap.receipts?.ledger_entries != null ? `${nowSnap.receipts.ledger_entries} ledger entries, ` : ''
    }chain ${nowSnap.receipts?.seal_verified ? 'verified' : 'unverified'}, last seal ${
      nowSnap.receipts?.last_seal ? nowSnap.receipts.last_seal.slice(0, 10) : 'unknown'
    }${
      nowSnap.receipts?.chain_staleness_hours != null
        ? ` (${Number(nowSnap.receipts.chain_staleness_hours).toFixed(1)}h stale, labelled honestly)`
        : ''
    }; ${nowSnap.kernel?.floors_measured ?? '?'}/${nowSnap.kernel?.floors_total ?? '?'} governance rules instrumented (${
      nowSnap.kernel?.floors_unmeasured ?? '?'
    } unmeasured, kernel=${nowSnap.kernel?.status ?? 'unknown'}).`
  : 'Live verification record: see /999/verify and /data/now.json.'
let html = fs.readFileSync(file, 'utf8')
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

const linkedin = (identity.same_as || []).find((u) => u.includes('linkedin.com')) || 'https://www.linkedin.com/in/ariffazil'

const block = `<!-- SSR-FALLBACK -->
<noscript>
<main>
<h1>${esc(identity.display_name)} — ${esc(identity.headline)}, Kuala Lumpur</h1>
<p>${esc(identity.entity_definition)}</p>
<p>${esc(identity.supporting_narrative)}</p>
<p>${esc(identity.proof_line)}</p>
<h2>Capability lanes</h2>
<ul>
${(identity.engagement_lanes || [])
  .map((l) => `<li><strong>${esc(l.title)}</strong>: ${esc(l.summary)}</li>`)
  .join('\n')}
</ul>
<h2>Selected proof — four flagship outcomes</h2>
<p>BEKANTAN-1 (2024, Central Malay Basin) — shallowest flowing oil discovery recorded in the Malay Basin. PUTERI BASEMENT-1 (2017, Malay Basin) — fractured granite basement play test; commercial hydrocarbons in overlying K-5 sands, charge/seal risk calibrated (<a href="/earth/malay-basin/">Malay Basin map</a>). LEBAH EMAS-1 (2025, Malay Basin margin, offshore Peninsular Malaysia) — wildcat discovery, Block PM6/12, new play near Duyong (PETRONAS Activity Outlook 2026-2028, p.35). Role, Western Hinge margin framing, and interval count are a personal record. BUNGA TASBIH-1 (2020) — commercial oil in post-rift sands, syn-rift risk recalibrated across the margin. Decision, role, uncertainty, evidence and withheld boundaries: <a href="/work">/work</a>. Personal professional contribution, not on behalf of PETRONAS.</p>
<h2>How a decision moves</h2>
<p>Question → ground the evidence → independent policy check approves or stops the action → execution confined to the granted scope → tamper-evident audit receipt. Mechanism and authority boundaries: <a href="/orchestration">/orchestration</a>. Verification: <a href="/999/">/999/</a>.</p>
<p>${esc(verifyLine)}</p>
<h2>Doors</h2>
<p><a href="/about">About</a> · <a href="/earth/">Earth</a> · <a href="/work/">Work</a> · <a href="/orchestration">Orchestration</a> · <a href="/engage/">Engage</a> · <a href="/pilot/">Pilot</a> · <a href="/institution/">Briefing</a> · <a href="/words/">Words</a> · <a href="/world/">World</a> · <a href="/facts">Facts</a></p>
<h2>Connect</h2>
<p>Capability lanes &amp; enquiries: <a href="/engage/">/engage/</a> · Commercial briefing: <a href="/institution/">/institution/</a> · 4-week pilot: <a href="/pilot/">/pilot/</a> · Telegram: <a href="${esc(identity.contact.telegram)}">@ariffazil</a> · LinkedIn: <a href="${esc(linkedin)}">ariffazil</a> · GitHub: <a href="https://github.com/ariffazil">ariffazil</a></p>
<p>For machines: <a href="/llms.txt">/llms.txt</a> · <a href="/index.md">/index.md</a> · <a href="/human/">/human/</a> · <a href="/.well-known/public-capabilities.json">public-capabilities.json</a>. Public POST /a2a is not offered on arif-fazil.com.</p>
</main>
</noscript>`
const existing = /<noscript>[\s\S]*?<\/noscript>/
if (existing.test(html)) {
  html = html.replace(existing, block.replace('<!-- SSR-FALLBACK -->\n', ''))
} else {
  html = html.replace('</body>', block + '\n</body>')
}
fs.writeFileSync(file, html)
console.log('ssr-fallback: rewritten from public-identity.json, dist index.html now', html.length, 'bytes')
