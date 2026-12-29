// Turn the /words/ hub shell into a shell for one direct-publication essay that lives as a
// React route (e.g. /words/amodei-flight-recorder). Same pattern as the hub: the essay text sits
// inside <div id="root">, React replaces it for humans, agents read the real essay.
// 2026-12-16 FI-002: that route served the homepage <title> and no essay text to non-JS readers.
const fs = require("fs");
const path = require("path");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function readEssay(tsFile) {
  const s = fs.readFileSync(tsFile, "utf8");
  const bt = (k) => { const m = s.match(new RegExp("\\b" + k + ":\\s*`([\\s\\S]*?)`\\s*,")); return m ? m[1] : null; };
  const q = (k) => { const m = s.match(new RegExp("\\b" + k + ":\\s*'([^']*)'")); return m ? m[1] : null; };
  return { title: bt("title"), excerpt: bt("excerpt"), html: bt("html"), date: q("date"), slug: q("slug"),
           direct: /isDirectPublication:\s*true/.test(s) };
}

function essayShell(hubHtml, e, urlPath) {
  const url = "https://arif-fazil.com" + urlPath;
  const desc = esc((e.excerpt || "").replace(/\s+/g, " ").trim().slice(0, 300));
  const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: e.title, datePublished: e.date,
    url, author: { "@type": "Person", name: "Arif Fazil", url: "https://arif-fazil.com/" } });
  let out = hubHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(e.title)} — Arif Fazil</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${desc}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${ld}</script>`)
    .replace(/<main class="words-static">[\s\S]*?<\/main>/,
      `<main class="words-static">\n<nav class="crumb" aria-label="Primary"><a href="/earth/">Earth</a> · <a href="/world/">World</a> · <a href="/words/" aria-current="page">Words</a> · <a href="/work/">Work</a> · <a href="/about">About</a></nav>\n<nav class="fed-subnav" aria-label="Secondary"><a href="/world/makcikgpt/">MakcikGPT</a> · <a href="/999/">Evidence</a> · <a href="/institution/">Institution</a> · <a href="/map/">Site Map</a> · <a href="/engage/">Engage</a></nav>\n${e.html}\n</main>`);
  for (const must of ["<title>", 'rel="canonical"', "application/ld+json", '<main class="words-static">'])
    if (!out.includes(must)) throw new Error("hub template lost anchor: " + must);
  return out;
}

module.exports = { readEssay, essayShell };
