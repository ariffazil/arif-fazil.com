// No-JS fallback bodies for SPA routes, built ONLY from already-published data files
// (src/data/public-identity.json, src/data/siteContent.ts, the Work.tsx institutional notice).
// 2026-12-16 FI-002: /about, /work/, /engage/ served 9–32 words to non-JS readers.
// Sits inside <div id="root">; React replaces it for humans.
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const id = () => JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/public-identity.json"), "utf8"));

function wells() {
  const s = fs.readFileSync(path.join(ROOT, "src/data/siteContent.ts"), "utf8");
  const out = [];
  for (const m of s.matchAll(/name:\s*'([A-Z][A-Z \-0-9]+-\d)',([\s\S]*?)\n\s*\},/g)) {
    const f = (k) => ((m[2].match(new RegExp(k + ":\\s*'((?:[^'\\\\]|\\\\.)*)'")) || [])[1] || "").replace(/\\'/g, "'");
    out.push({ name: m[1], basin: f("basin"), role: f("role"), impact: f("impact") });
  }
  return out.filter((w) => w.basin && w.impact);
}
const NOTICE = "Work reflects personal professional contributions and publicly reported outcomes — never institutional claims on behalf of PETRONAS. Internal technical packs, seismic coordinates, and commercial evaluations are withheld under strict custody boundaries.";
const nav = `<p><a href="/">Home</a> · <a href="/about">About</a> · <a href="/work/">Work</a> · <a href="/words/">Words</a> · <a href="/earth/">Earth</a> · <a href="/999/">Verify</a> · <a href="/engage/">Engage</a></p>`;
const wrap = (inner) => `<main style="padding:2rem;max-width:48rem;margin:0 auto;font-family:sans-serif;line-height:1.6">${inner}${nav}</main>`;

function body(route, meta) {
  const d = id();
  if (route === "about") return wrap(
    `<h1>${esc(meta.h1)}</h1><p>${esc(d.entity_definition)}</p><p>${esc(d.supporting_narrative)}</p>` +
    `<p>${esc(d.proof_line)}</p><p>Based in ${esc(d.location)}.</p>` +
    `<p><a href="/federation/">Federation</a> · <a href="/arifos/">arifOS Observatory</a></p>`);
  if (route === "work") {
    const ws = wells();
    if (ws.length < 4) throw new Error("route-fallback: expected 4 wells in siteContent.ts, got " + ws.length);
    return wrap(`<h1>${esc(meta.h1)}</h1><p>${esc(meta.description)}</p><h2>Four Malay Basin discoveries</h2><ul>` +
      ws.map((w) => `<li><strong>${esc(w.name)}</strong> — ${esc(w.basin)}. Role: ${esc(w.role)} ${esc(w.impact)}</li>`).join("") +
      `</ul><p><em>${esc(NOTICE)}</em></p><p><a href="/work/exploration-2013-2026/">Exploration 2013–2026</a> · <a href="/work/exploration-2013-2026/evidence/">Evidence ledger</a> · <a href="/work/missions/">Missions</a></p>`);
  }
  if (route === "engage") {
    const c = d.contact || {};
    return wrap(`<h1>${esc(meta.h1)}</h1><p>${esc(meta.description)}</p><h2>Capability lanes</h2><ul>` +
      (d.engagement_lanes || []).map((l) => `<li><strong>${esc(l.title)}</strong>: ${esc(l.summary)}</li>`).join("") +
      `</ul><h2>Contact</h2><ul><li>Briefing: <a href="${esc(c.briefing_path)}">${esc(c.briefing_path)}</a></li>` +
      `<li>Telegram: <a href="${esc(c.telegram)}">${esc(c.telegram)}</a></li><li>Email: ${esc(c.primary_email)}</li></ul>` +
      `<h2>Boundaries</h2><ul>${(d.boundaries || []).slice(0, 2).map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`);
  }
  return null;
}
module.exports = { body };
