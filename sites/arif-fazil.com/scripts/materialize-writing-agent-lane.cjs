#!/usr/bin/env node
/**
 * materialize-writing-agent-lane.cjs — make /words/writing/<slug>/ ingestible.
 *
 * Failure class (probed 2026-12-01): the full static essay shells under
 * public/words/writing/<slug>/index.html baked an old /assets/index-*.css hash.
 * vite copies public/ into dist/, then postbuild restamp-shell-assets.cjs sees a
 * css ref that no longer resolves and replaces the WHOLE shell with a minimal SPA
 * stub (<div id="root"></div>). Live serve then returns HTTP 200 with the React
 * shell and no essay text — a 200 that carries no content (F2: that is a lie).
 * The .md URL also falls through to the same SPA shell. Result: text-only crawlers
 * read UNKNOWN for the whole essay.
 *
 * Fix (durable, build-order-proof):
 *   1. Inline the current built CSS into the shell and drop every /assets/index-*.css
 *      ref. restamp-shell-assets.cjs leaves shells with no /assets refs untouched.
 *   2. Emit index.md (markdown mirror) from the same article body so the agent lane
 *      has a machine-readable copy at /words/writing/<slug>/index.md.
 *
 * Usage: node scripts/materialize-writing-agent-lane.cjs [slug ...]
 *        (no slugs = every public/words/writing/<slug>/index.html)
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PUB = path.join(ROOT, "public/words/writing");
const DIST = path.join(ROOT, "dist");
const ESSAY_SRC = path.join(ROOT, "src/data/essays");

function latestCss() {
  const dir = path.join(DIST, "assets");
  const files = fs.readdirSync(dir).filter((f) => /^index-.*\.css$/.test(f)).sort();
  if (!files.length) throw new Error("no dist/assets/index-*.css — run npm run build first");
  return path.join(dir, files[files.length - 1]);
}

function decode(s) {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&hellip;/g, "…")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d));
}

function inline(html) {
  return html
    .replace(/<sub>(.*?)<\/sub>/g, "<sub>$1</sub>")
    .replace(/\s*class="[^"]*"/g, "")
    .trim();
}

function htmlToMd(html) {
  let s = html;
  s = s.replace(/<script[\s\S]*?<\/script>/g, "");
  s = s.replace(/<style[\s\S]*?<\/style>/g, "");
  s = s.replace(/<table[\s\S]*?<\/table>/g, (t) => {
    const rows = [...t.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) =>
      [...m[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) =>
        inline(c[1]).replace(/\s+/g, " ").replace(/\|/g, "\\|").trim()
      )
    );
    if (!rows.length) return "";
    const w = Math.max(...rows.map((r) => r.length));
    const pad = (r) => [...r, ...Array(w - r.length).fill("")];
    const head = pad(rows[0]);
    const body = rows.slice(1).map(pad);
    return (
      "\n" +
      `| ${head.join(" | ")} |\n` +
      `| ${head.map(() => "---").join(" | ")} |\n` +
      body.map((r) => `| ${r.join(" | ")} |\n`).join("") +
      "\n"
    );
  });
  s = s.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/g, (_, x) => `\n# ${inline(x)}\n`);
  s = s.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, (_, x) => `\n## ${inline(x)}\n`);
  s = s.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/g, (_, x) => `\n### ${inline(x)}\n`);
  s = s.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/g, (_, x) => `\n#### ${inline(x)}\n`);
  s = s.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/g, (_, x) =>
    "\n" + inline(x).replace(/\s+/g, " ").replace(/^/, "> ") + "\n"
  );
  s = s.replace(/<li[^>]*>([\s\S]*?)<\/li>/g, (_, x) => `\n- ${inline(x).replace(/\s+/g, " ")}`);
  s = s.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/g, (_, x) => `\n\`\`\`\n${inline(x)}\n\`\`\`\n`);
  s = s.replace(/<p[^>]*>([\s\S]*?)<\/p>/g, (_, x) => `\n${inline(x).replace(/\s+/g, " ")}\n`);
  s = s.replace(/<div[^>]*>/g, "\n");
  s = s.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/g, "**$1**");
  s = s.replace(/<b[^>]*>([\s\S]*?)<\/b>/g, "**$1**");
  s = s.replace(/<em[^>]*>([\s\S]*?)<\/em>/g, "*$1*");
  s = s.replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, "[$2]($1)");
  s = s.replace(/<br\s*\/?>/g, "\n");
  s = s.replace(/<hr\s*\/?>/g, "\n---\n");
  s = s.replace(/<[^>]+>/g, "");
  s = decode(s);
  s = s.replace(/\n{3,}/g, "\n\n").replace(/[ \t]+\n/g, "\n");
  return s.trim();
}

function essayMeta(slug) {
  const re = new RegExp(`<title>[^<]+</title>`);
  const files = fs.readdirSync(ESSAY_SRC).filter((f) => f.endsWith(`-${slug}.ts`) || f === `${slug}.ts`);
  const out = { tags: [], date: "", title: "" };
  if (!files.length) return out;
  const src = fs.readFileSync(path.join(ESSAY_SRC, files[0]), "utf8");
  const t = src.match(/title:\s*`([^`]+)`/);
  const d = src.match(/date:\s*'([^']+)'/);
  const tg = src.match(/tags:\s*\[([^\]]+)\]/);
  if (t) out.title = t[1];
  if (d) out.date = d[1];
  if (tg) out.tags = tg[1].split(",").map((x) => x.trim().replace(/^[`"']|[`"']$/g, "")).filter(Boolean);
  return out;
}

function main() {
  const css = fs.readFileSync(latestCss(), "utf8");
  const wanted = process.argv.slice(2);
  const slugs = wanted.length
    ? wanted
    : fs.readdirSync(PUB).filter((d) => fs.existsSync(path.join(PUB, d, "index.html")));
  let inlined = 0, mirrors = 0;
  for (const slug of slugs) {
    const file = path.join(PUB, slug, "index.html");
    if (!fs.existsSync(file)) { console.log(`skip ${slug}: no shell`); continue; }
    let html = fs.readFileSync(file, "utf8");
    const art = html.match(/<article[^>]*>([\s\S]*?)<\/article>/);
    // 1) self-contain the shell — only when its asset ref is DEAD (mirror of
    //    restamp-shell-assets.cjs). Healthy shells keep the shared cached CSS.
    const cssRef = (html.match(/\/assets\/(index-[A-Za-z0-9_-]+\.css)/) || [])[1];
    const cssDead = cssRef && !fs.existsSync(path.join(DIST, "assets", cssRef));
    if (cssRef && cssDead && !/data-selfcontained/.test(html)) {
      html = html.replace(/\s*<link[^>]*href="\/assets\/index-[^"]+\.css"[^>]*\/?>/, "");
      html = html.replace("</head>", `<style data-selfcontained="latest-build">\n${css}\n</style>\n</head>`);
      html = html.replace(/(\/words\/writing\/[^/"']+)\/\/#/g, "$1/#").replace(/(\/words\/writing\/[^/"']+)\/\/"/g, '$1/"');
      fs.writeFileSync(file, html);
      inlined++;
    }
    // 1b) mobile: tables overflow the 390px viewport on the static shell.
    //     Wrap each table in a horizontal scroll container (presentational only).
    if (art && !/table-scroll/.test(html)) {
      html = html.replace(/<table([\s\S]*?)<\/table>/g, (m, inner) =>
        `<div class="table-scroll" style="overflow-x:auto;-webkit-overflow-scrolling:touch;margin:1.5rem 0"><table${inner}</table></div>`
      );
      fs.writeFileSync(file, html);
    }
    // 2) markdown mirror
    if (art) {
      const meta = essayMeta(slug);
      const title = meta.title || (html.match(/<title>([^<]+)<\/title>/) || [])[1] || slug;
      const md = [
        "---",
        `title: "${title.replace(/"/g, "'")}"`,
        `date: ${meta.date || ""}`,
        `slug: ${slug}`,
        `tags: [${meta.tags.join(", ")}]`,
        "epistemic: CLAIM",
        "author: Muhammad Arif bin Fazil",
        "seal: 999",
        "---",
        "",
        `# ${title}`,
        "",
        htmlToMd(art[1]).replace(/^# .*\n/, ""),
        "",
        "---",
        "",
        `Published directly on arif-fazil.com · /words/writing/${slug}/ · DITEMPA BUKAN DIBERI`,
        "",
      ].join("\n");
      fs.writeFileSync(path.join(PUB, slug, "index.md"), md);
      mirrors++;
    }
  }
  console.log(`materialize: ${inlined} shell(s) self-contained, ${mirrors} markdown mirror(s)`);
}

main();