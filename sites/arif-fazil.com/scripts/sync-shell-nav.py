#!/usr/bin/env python3
"""sync-shell-nav.py — render ONE nav (D1) across static shells.

Source: /root/web-canon/canon/route-registry.yaml (nav_slot=primary, nav_order 1-5).
Target: every public/**/*.html block matching
    <nav class="nav-links" aria-label="Primary"> ... </nav>
Idempotent; preserves the 6-space indent and per-page aria-current.
F13 "jalan C D" item C7 — 2026-12-16, FI-003. Run after generate-nav-view.py.
"""
import re
import sys
from pathlib import Path

import yaml

LAW_REG = Path("/root/web-canon/canon/route-registry.yaml")
SITE = Path(__file__).resolve().parents[1]
PUBLIC = SITE / "public"
MARKER = '<nav class="nav-links" aria-label="Primary">'
BLOCK = re.compile(
    r'(<nav class="nav-links" aria-label="Primary">)(.*?)(</nav>)', re.S
)


def primary_links():
    reg = yaml.safe_load(LAW_REG.read_text())
    rows = [r for r in reg["records"] if r.get("nav_slot") == "primary" and r.get("nav_order")]
    rows.sort(key=lambda r: r["nav_order"])
    return [(r["label"], r["canonical_path"]) for r in rows if r["nav_order"] > 0]


def render(links, current_href):
    out = []
    for label, href in links:
        cur = ' aria-current="page"' if href.rstrip("/") == current_href.rstrip("/") else ""
        out.append(f'      <a href="{href}"{cur}>{label}</a>')
    return "\n" + "\n".join(out) + "\n    "


def main():
    links = primary_links()
    if len(links) != 5:
        sys.exit(f"expected 5 primary links, got {links}")
    changed = skipped = 0
    for f in sorted(PUBLIC.rglob("*.html")):
        text = f.read_text()
        if MARKER not in text:
            continue
        rel = "/" + str(f.relative_to(PUBLIC)).replace("index.html", "")
        current = rel if rel != "/" else "/"
        new_text, n = BLOCK.subn(lambda m: m.group(1) + render(links, current) + m.group(3), text)
        if n and new_text != text:
            f.write_text(new_text)
            changed += 1
        else:
            skipped += 1
    print(f"shell nav synced: {changed} pages rewritten, {skipped} already current")
    print("signature:", [h for _, h in links])


if __name__ == "__main__":
    main()
