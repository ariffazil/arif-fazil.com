#!/usr/bin/env python3
"""sync-shell-nav.py — render ONE nav (D1) across static shells + registry breadcrumbs.

Source: /root/web-canon/canon/route-registry.yaml (nav_slot=primary, nav_order 1-5;
breadcrumbs from record parent chains).
Pass 1 — primary nav: normalize the inner links of ANY
    <nav ... aria-label="Primary"> ... </nav>
block to the D1 five; insert the canonical block where a static shell has none
(after </header>, else after <body...>).
Pass 2 — breadcrumbs: nested extensionless routes (registry parent chain) get a
    <div class="breadcrumb" aria-label="Breadcrumb"> trail if missing.
    NOT a <nav> — deliberately outside G03's union and inside G04's detector.
Idempotent. F13 "jalan C D" (C7) + "jalan G03 G04 G06" — 2026-12-16, FI-003.
"""
import re
import sys
from pathlib import Path

import yaml

LAW_REG = Path("/root/web-canon/canon/route-registry.yaml")
SITE = Path(__file__).resolve().parents[1]
PUBLIC = SITE / "public"
PRIMARY_BLOCK = re.compile(r'(<nav\b[^>]*aria-label="Primary"[^>]*>)(.*?)(</nav>)', re.S | re.I)
LINK = re.compile(r'<a href="([^"]*)"')
CRUMB_DETECT = re.compile(r'(aria-label=["\']?[^"\']*breadcrumb|class=["\'][^"\']*breadcrumb|rel=["\']?breadcrumb)', re.I)


def load_registry():
    reg = yaml.safe_load(LAW_REG.read_text())
    return reg["records"]


def d1_links(records):
    rows = [r for r in records if r.get("nav_slot") == "primary" and r.get("nav_order")]
    rows.sort(key=lambda r: r["nav_order"])
    return [(r["label"], r["canonical_path"]) for r in rows if r["nav_order"] > 0]


def render_primary(links, current_href):
    out = []
    for label, href in links:
        cur = ' aria-current="page"' if href.rstrip("/") == current_href.rstrip("/") else ""
        out.append(f'      <a href="{href}"{cur}>{label}</a>')
    return "\n" + "\n".join(out) + "\n    "


def render_block(links, current_href):
    inner = render_primary(links, current_href)
    return f'<nav class="nav-links" aria-label="Primary">{inner}</nav>'


def page_path(f: Path):
    rel = str(f.relative_to(PUBLIC))
    p = "/" + rel.replace("index.html", "")
    return p if p.endswith("/") or "." in p.rsplit("/", 1)[-1] else p


def breadcrumb_trail(records_by_path, p):
    chain = []
    cur = next((r for r in records_by_path.values() if r["canonical_path"] == p), None)
    if not cur:
        return None
    guard = 0
    while cur and guard < 8:
        guard += 1
        parent = cur.get("parent")
        if not parent:
            break
        prec = records_by_path.get(parent.rstrip("/") or "/") or records_by_path.get(parent)
        if not prec:
            break
        chain.append((prec.get("label") or parent, prec["canonical_path"]))
        cur = prec
    if not chain:
        return None
    chain.reverse()
    parts = ['      <a href="/">Home</a>']
    for label, href in chain:
        parts.append(f'      <a href="{href}">{label}</a>')
    parts.append(f"      <span aria-current=\"page\">{cur_label(p, records_by_path)}</span>")
    inner = "\n      <span class=\"sep\" aria-hidden=\"true\">›</span>\n".join(parts)
    return f'<div class="breadcrumb" aria-label="Breadcrumb">\n{inner}\n    </div>'


def cur_label(p, records_by_path):
    r = next((r for r in records_by_path.values() if r["canonical_path"] == p), None)
    return (r.get("label") if r else p) or p


def main():
    records = load_registry()
    links = d1_links(records)
    if len(links) != 5:
        sys.exit(f"expected 5 primary links, got {links}")
    by_path = {r["canonical_path"]: r for r in records}
    nav_changed = nav_inserted = crumb_added = skipped = 0
    for f in sorted(PUBLIC.rglob("*.html")):
        p = page_path(f)
        rec = by_path.get(p) or by_path.get(p.rstrip("/") or "/")
        text = f.read_text()
        orig = text
        # pass 1 — primary nav
        m = PRIMARY_BLOCK.search(text)
        if m:
            text = text[: m.start(2)] + render_primary(links, p) + text[m.end(2) :]
        elif rec is not None:
            block = render_block(links, p)
            if "</header>" in text:
                text = text.replace("</header>", "</header>\n    " + block, 1)
            elif re.search(r"<body[^>]*>", text):
                text = re.sub(r"(<body[^>]*>)", r"\1\n    " + block, text, count=1)
            else:
                skipped += 1
        # pass 2 — breadcrumb for nested extensionless routes
        if rec is not None and not CRUMB_DETECT.search(text):
            segs = [s for s in p.split("/") if s]
            has_ext = bool(re.search(r"\.[a-z0-9]+$", segs[-1] if segs else ""))
            if len(segs) >= 2 and not has_ext:
                crumb = breadcrumb_trail(by_path, rec["canonical_path"])
                if crumb:
                    anchor = PRIMARY_BLOCK.search(text)
                    if anchor:
                        text = text[: anchor.end()] + "\n    " + crumb + text[anchor.end() :]
                    elif "</header>" in text:
                        text = text.replace("</header>", "</header>\n    " + crumb, 1)
                    else:
                        text = re.sub(r"(<body[^>]*>)", r"\1\n    " + crumb, text, count=1)
                    crumb_added += 1
        if text != orig:
            f.write_text(text)
            if PRIMARY_BLOCK.search(orig):
                nav_changed += 1
            else:
                nav_inserted += 1
    print(f"primary nav: {nav_changed} normalized, {nav_inserted} inserted | breadcrumbs: {crumb_added} added | skipped: {skipped}")


if __name__ == "__main__":
    main()
