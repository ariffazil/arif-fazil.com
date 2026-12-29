#!/usr/bin/env python3
"""wire_gate_strip.py — wire render_gate_strip into the market JSON-LD cron.

WHY
    /gold is rewritten every 15 minutes by /root/scripts/update_market_jsonld.sh.
    A hand edit to the HTML is lost on the next tick. The gate strip therefore has
    to be emitted by the same job, in the same pass, or it will not survive.

DELIVERY RULE (from the 2026-11-25 work order)
    This installer is PREPARED, not applied. P2 (B-01) must land first, because
    until the EDGE_GATE stamp is honest the renderer withholds — and a withholding
    job that runs every 15 minutes is noise, not governance.

USAGE
    python3 scripts/wire_gate_strip.py --check     # is it wired?
    python3 scripts/wire_gate_strip.py --apply     # idempotent, with .bak
"""

from __future__ import annotations

import argparse
import shutil
import sys
from datetime import datetime, timezone

TARGET = "/root/scripts/update_market_jsonld.sh"
MARKER = "# >>> WEALTH gate strip (FI-008 2026-11-25)"
ANCHOR = 'echo "JSON-LD update complete."'

BLOCK = f"""{MARKER}
# Rendered from /var/lib/arifos/trading + paper_journal.json.
# Withholds publication when the edge-gate stamp is untrustworthy (B-01).
GATE_STRIP="/root/arif-fazil.com/scripts/render_gate_strip.py"
if [ -f "$GATE_STRIP" ]; then
    for f in \\
        /var/www/html/arif/gold/index.html \\
        /root/arif-fazil.com/sites/arif-fazil.com/public/gold/index.html
    do
        python3 "$GATE_STRIP" --write "$f" \\
            || echo "GATE STRIP: withheld/not written for $f (rc=$?)"
    done
fi
# <<< WEALTH gate strip

"""


def read(path):
    with open(path, "r", encoding="utf-8") as fh:
        return fh.read()


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--apply", action="store_true")
    ap.add_argument("--target", default=TARGET)
    args = ap.parse_args(argv)

    try:
        text = read(args.target)
    except OSError as exc:
        print(f"UNREADABLE {args.target}: {exc}", file=sys.stderr)
        return 2

    wired = MARKER in text
    if args.check or not args.apply:
        print("WIRED" if wired else "NOT_WIRED", args.target)
        if not wired and ANCHOR not in text:
            print(f"WARN: anchor not found: {ANCHOR!r}", file=sys.stderr)
            return 5
        return 0 if wired else 1

    if wired:
        print("already wired (no change)")
        return 0
    if ANCHOR not in text:
        print(f"REFUSED: anchor not found: {ANCHOR!r}", file=sys.stderr)
        return 5

    ts = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    backup = f"{args.target}.bak-{ts}"
    shutil.copy2(args.target, backup)
    with open(args.target, "w", encoding="utf-8") as fh:
        fh.write(text.replace(ANCHOR, BLOCK + ANCHOR, 1))
    print(f"wired {args.target}\nbackup {backup}")
    print("NOTE: the next cron tick will publish ONLY if the gate stamp is honest.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
