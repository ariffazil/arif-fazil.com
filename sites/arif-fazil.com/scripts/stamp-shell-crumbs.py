#!/usr/bin/env python3
"""stamp-shell-crumbs.py — registry breadcrumbs into materialized SPA-route shells.

The React SPA renders chrome client-side; its materialized route shells
(dist/<route>/index.html from copy-static-html.js) carry no static breadcrumb,
which serves no-JS readers and crawlers nothing. This stamps a registry-derived
<div class="breadcrumb" aria-label="Breadcrumb"> trail after <body> in every
dist shell whose route is a nested registry record. Not a <nav> — deliberately
outside G03's union, inside G04's detector.

Run in postbuild after copy-static-html.js. F13 "jalan G03 G04 G06" — 2026-12-16, FI-003.
"""
import json
import re
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
DIST = SITE / "dist"
VIEW = SITE.parent.parent / "canon" / "route-registry.view.json"
BODY = re.compile(r"(<body[^>]*>)", re.I)
CRUMB_DETECT = re.compile(r'(aria-label=["\']?[^"\']*breadcrumb|class=["\'][^"\']*breadcrumb)', re.I)


def trail(records, rec):
    chain = []
    cur = rec
    guard = 0
    while cur and guard < 8:
        guard += 1
        parent = cur.get("parent")
        if not parent:
            break
        prec = records.get(parent.rstrip("/") or "/") or records.get(parent)
        if not prec:
            break
        chain.append((prec.get("label") or parent, prec["canonical_path"]))
        cur = prec
    if not chain:
        return None
    chain.reverse()
    parts = ['      <a href="/">Home</a>']
    parts += [f'      <a href="{h}">{l}</a>' for l, h in chain]
    parts.append(f'      <span aria-current="page">{rec.get("label") or rec["canonical_path"]}</span>')
    inner = '\n      <span class="sep" aria-hidden="true">›</span>\n'.join(parts)
    return f'<div class="breadcrumb" aria-label="Breadcrumb">\n{inner}\n    </div>'


def main():
    if not VIEW.exists():
        print("no route-registry.view.json — skipping")
        return 0
    records = {r["canonical_path"]: r for r in json.loads(VIEW.read_text())["records"]}
    stamped = 0
    for rec in records.values():
        p = rec["canonical_path"]
        segs = [s for s in p.split("/") if s]
        if len(segs) < 2 or re.search(r"\.[a-z0-9]+$", segs[-1]):
            continue
        f = DIST / p.strip("/") / "index.html"
        if not f.exists():
            continue
        text = f.read_text()
        if CRUMB_DETECT.search(text):
            continue
        crumb = trail(records, rec)
        if not crumb:
            continue
        new = BODY.sub(lambda m: m.group(1) + "\n    " + crumb, text, count=1)
        if new != text:
            f.write_text(new)
            stamped += 1
    print(f"shell crumbs stamped: {stamped}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
