#!/usr/bin/env python3
"""add-spa-routes.py — add named SPA route globs to the arif-fazil.com vhost.

Why: /facts and /orchestration are React SPA routes. Caddy's @spa_routes matcher
enumerates route globs explicitly; a route absent from the list falls to the
catch-all `try_files {path} =404` and hard-404s. No content change is made here —
only route coverage.

Safety contract (fail-closed):
  1. Refuse to run without a pre-existing timestamped backup of the vhost.
  2. Refuse if the anchor line is absent (config shape changed).
  3. Refuse if the routes are already present (idempotent, no rewrite).
  4. Print before/after sha256 + the exact line diff. Never reload Caddy here.

Usage: python3 scripts/add-spa-routes.py --vhost /etc/caddy/vhosts/arif-fazil.com.conf \
         --backup /root/_backups/caddy-vhost-arif-fazil.com.conf.bak-20261129T1755 \
         --routes /facts* /orchestration*
"""

from __future__ import annotations

import argparse
import hashlib
import pathlib
import sys

ANCHOR_PREFIX = "@spa_routes path "
DEFAULT_ANCHOR_FIRST = "/makcikgpt*"


def sha256(path: pathlib.Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--vhost", required=True)
    ap.add_argument("--backup", required=True)
    ap.add_argument("--routes", nargs="+", required=True)
    args = ap.parse_args()

    vhost = pathlib.Path(args.vhost)
    backup = pathlib.Path(args.backup)

    if not vhost.is_file():
        print(f"FAIL: vhost missing: {vhost}")
        return 1
    if not backup.is_file():
        print(f"FAIL: no pre-mutation backup at {backup} — refusing to write")
        return 1
    if sha256(vhost) != sha256(backup):
        print(
            "FAIL: vhost content differs from the named backup — refusing "
            "(something else changed it since the backup)"
        )
        return 1

    text = vhost.read_text()
    anchor_line = next(
        (
            ln
            for ln in text.splitlines()
            if ln.strip().startswith(ANCHOR_PREFIX) and DEFAULT_ANCHOR_FIRST in ln
        ),
        None,
    )
    if anchor_line is None:
        print("FAIL: @spa_routes anchor line not found — inspect config shape")
        return 1

    missing = [r for r in args.routes if r not in anchor_line.split()]
    if not missing:
        print(f"NOOP: routes already present: {' '.join(args.routes)}")
        return 0

    tokens = anchor_line.split()
    # tokens[0] == "@spa_routes" ; tokens[1] == "path" ; rest are globs
    head, globs = tokens[:2], tokens[2:]
    new_line = " ".join(head + missing + globs)
    new_text = text.replace(anchor_line, new_line, 1)

    vhost.write_text(new_text)

    print(f"OK: added {missing}")
    print(f"  before_sha256 {sha256(backup)}")
    print(f"  after_sha256  {sha256(vhost)}")
    print("  diff:")
    print(f"    - {anchor_line.strip()}")
    print(f"    + {new_line.strip()}")
    print("  Caddy NOT reloaded by this script — validate + reload is a separate step.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
