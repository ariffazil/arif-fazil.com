#!/usr/bin/env python3
"""render_gate_strip.py — render the WEALTH gate state into /gold.

WHY (2026-11-25, FI-008)
    /gold tells the reader "Evidence-gated, human-decided" and then never shows
    the gate's value. The value already lives on disk:
        /var/lib/arifos/trading/{VERDICT,MODE,EDGE_GATE}
        /root/WEALTH/trading/journal/paper_journal.json
    This renders it — and REFUSES to publish a timestamp it cannot trust.

INVARIANT (B-02 / Test #7, applied to a public surface)
    OBSERVE_FAILED != OBSERVED_EMPTY.
    An unreadable or malformed source renders "unavailable" / "unknown".
    It never renders zero, empty, or a blank strip.

SCOPE
    Emits one <script id="wealth-gate-state" type="application/ld+json"> block.
    It does not touch <script id="wealth-reality-packet">, which
    update_market_jsonld.sh owns. Separate block = no write collision.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import datetime, timedelta, timezone

MAX_FUTURE_SKEW_S = 120          # a stamp this far ahead is not "ours"
STALE_AFTER_S = 6 * 3600         # gate state older than this is labelled
BLOCK_ID = "wealth-gate-state"
BLOCK_RE = re.compile(
    r'<script\s+id="' + BLOCK_ID + r'"\s+type="application/ld\+json">.*?</script>\s*',
    re.DOTALL,
)


# ── primitives ────────────────────────────────────────────────────────────
def _read(path: str):
    """Return (text, None) or (None, reason). Never raises."""
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as fh:
            return fh.read(), None
    except FileNotFoundError:
        return None, "missing"
    except PermissionError:
        return None, "permission_denied"
    except OSError as exc:
        return None, f"unreadable:{exc.__class__.__name__}"


def _sha12(path: str):
    try:
        with open(path, "rb") as fh:
            return hashlib.sha256(fh.read()).hexdigest()[:12]
    except OSError:
        return None


def parse_iso_z(text: str):
    """Parse 'YYYY-MM-DDTHH:MM:SSZ'. Return datetime or None."""
    if not text:
        return None
    s = text.strip().replace(" ", "T")
    if s.endswith("Z"):
        s = s[:-1] + "+00:00"
    try:
        dt = datetime.fromisoformat(s)
    except ValueError:
        return None
    if dt.tzinfo is None:
        return None          # a naive stamp is not a UTC stamp
    return dt.astimezone(timezone.utc)


def parse_edge_gate(text: str):
    """'<ts> | 1358 obs | correlation -0.0116 | p=0.68 | ...' -> dict."""
    parts = [p.strip() for p in text.strip().split("|")]
    out = {"raw_parts": len(parts)}
    if not parts or not parts[0]:
        return out
    out["as_of_raw"] = parts[0]
    out["as_of"] = parse_iso_z(parts[0])
    for part in parts[1:]:
        m = re.match(r"([\d,]+)\s+obs", part)
        if m:
            out["observations"] = int(m.group(1).replace(",", ""))
            continue
        m = re.match(r"correlation\s+([-\d.]+)", part)
        if m:
            out["correlation"] = float(m.group(1))
            continue
        m = re.match(r"p\s*=\s*([-\d.]+)", part)
        if m:
            out["p_value"] = float(m.group(1))
            continue
        m = re.match(r"OOS\s+([-\d.]+)", part)
        if m:
            out["oos"] = float(m.group(1))
            continue
        m = re.match(r"cost\s+([-\d.]+)%", part)
        if m:
            out["cost_pct"] = float(m.group(1))
            continue
        if part.startswith("status "):
            out["status_word"] = part.split(" ", 1)[1].strip()
        elif part:
            out.setdefault("classification", part)
    return out


def parse_paper(text: str):
    """Paper journal -> disclosure dict. Absent fields stay None, never 0."""
    try:
        j = json.loads(text)
    except (ValueError, TypeError):
        return {"status": "unparsable"}
    closed = j.get("closed_trades") or []
    last = closed[-1] if closed else {}
    return {
        "status": "ok",
        "kind": j.get("kind"),
        "balance": j.get("balance"),
        "starting_balance": j.get("starting_balance"),
        "open_positions": len(j.get("open_positions") or []),
        "closed_trades": len(closed),
        "last_result": last.get("result"),
        "last_pnl": last.get("pnl"),
        "intent_id_present": bool(last.get("intent_id")) if last else None,
        # PE-01 (confirmed 2026-11-25): engine charges no spread, commission,
        # swap or slippage. Published so no reader mistakes paper PnL for net.
        "friction_model": "NONE — spread, commission, swap, slippage not modelled",
    }


# ── payload ───────────────────────────────────────────────────────────────
def build_payload(verdict_text, mode_text, edge_text, paper_text,
                  edge_path=None, paper_path=None, now=None):
    now = now or datetime.now(timezone.utc)
    payload = {
        "@context": "https://schema.org",
        "@type": "Observation",
        "@id": "https://arif-fazil.com/gold/#gate-state",
        "name": "WEALTH gate state",
        "generated_at_utc": now.isoformat().replace("+00:00", "Z"),
        "provenance": {"generator": "render_gate_strip.py"},
    }

    gate = {}
    if verdict_text is not None:
        gate["verdict"] = verdict_text.strip().upper() or None
    else:
        gate["verdict"] = None
    gate["mode"] = (mode_text or "").strip().lower() or None
    payload["gate"] = gate

    payload["edge"] = None
    payload["paper"] = None
    payload["status"] = "EMITTED"
    payload["withheld_reason"] = None
    payload["freshness"] = None
    payload["age_seconds"] = None
    payload["clock_skew_seconds"] = None

    # ── edge gate: the only field that can withhold publication ──────────
    if edge_text is None:
        payload["status"] = "UNKNOWN"
        payload["withheld_reason"] = "edge_gate_unavailable"
    else:
        edge = parse_edge_gate(edge_text)
        payload["edge"] = {k: v for k, v in edge.items()
                           if k in ("observations", "correlation", "p_value",
                                    "oos", "cost_pct", "classification",
                                    "status_word")}
        if edge.get("as_of") is None:
            payload["status"] = "UNKNOWN"
            payload["withheld_reason"] = "edge_gate_timestamp_unparsable"
        else:
            skew = (edge["as_of"] - now).total_seconds()
            age = (now - edge["as_of"]).total_seconds()
            payload["clock_skew_seconds"] = round(skew, 1)
            payload["age_seconds"] = round(age, 1)
            if skew > MAX_FUTURE_SKEW_S:
                # B-01: the producer stamps local time with a Z suffix.
                payload["status"] = "WITHHELD"
                payload["withheld_reason"] = "timestamp_in_future"
            elif age > STALE_AFTER_S:
                payload["freshness"] = "STALE"
            else:
                payload["freshness"] = "LIVE"
        payload["provenance"]["edge_gate"] = {
            "path": edge_path or "/var/lib/arifos/trading/EDGE_GATE",
            "sha256_12": _sha12(edge_path) if edge_path else None,
            "as_of_raw": edge.get("as_of_raw"),
        }

    # ── paper: disclosure only, never an implied performance claim ───────
    if paper_text is None:
        payload["paper"] = {"status": "unavailable"}
    else:
        payload["paper"] = parse_paper(paper_text)
        payload["provenance"]["paper_journal"] = {
            "path": paper_path or "/root/WEALTH/trading/journal/paper_journal.json",
            "sha256_12": _sha12(paper_path) if paper_path else None,
        }

    if payload["status"] == "EMITTED" and gate.get("verdict") is None:
        payload["status"] = "UNKNOWN"
        payload["withheld_reason"] = "verdict_unavailable"
    return payload


# ── rendering ─────────────────────────────────────────────────────────────
def render_block(payload) -> str:
    body = json.dumps(payload, ensure_ascii=False, indent=2, sort_keys=True)
    return (f'<script id="{BLOCK_ID}" type="application/ld+json">\n'
            f'{body}\n</script>\n')


def apply_to_html(html: str, block: str) -> str:
    """Replace an existing block, else insert before </body>. Idempotent."""
    if BLOCK_RE.search(html):
        return BLOCK_RE.sub(lambda _m: block, html, count=1)
    marker = "</body>"
    if marker in html:
        return html.replace(marker, block + marker, 1)
    return html + "\n" + block


def human_line(payload) -> str:
    """One line for logs — the same truth the page will carry."""
    if payload["status"] == "WITHHELD":
        return (f"WITHHELD ({payload['withheld_reason']}, "
                f"skew {payload['clock_skew_seconds']}s) — nothing published")
    if payload["status"] == "UNKNOWN":
        return f"UNKNOWN ({payload['withheld_reason']}) — nothing published"
    g = payload["gate"]
    e = payload.get("edge") or {}
    return (f"{g['verdict']} · {g['mode']} · "
            f"{e.get('observations')} obs · p={e.get('p_value')} · "
            f"{e.get('classification')} · {payload['freshness']}")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--verdict", default="/var/lib/arifos/trading/VERDICT")
    ap.add_argument("--mode", default="/var/lib/arifos/trading/MODE")
    ap.add_argument("--edge-gate", default="/var/lib/arifos/trading/EDGE_GATE")
    ap.add_argument("--paper", default="/root/WEALTH/trading/journal/paper_journal.json")
    ap.add_argument("--write", help="HTML file to patch with the block")
    ap.add_argument("--json", action="store_true", help="print payload JSON")
    args = ap.parse_args(argv)

    verdict_text, _ = _read(args.verdict)
    mode_text, _ = _read(args.mode)
    edge_text, _ = _read(args.edge_gate)
    paper_text, _ = _read(args.paper)

    payload = build_payload(
        verdict_text, mode_text, edge_text, paper_text,
        edge_path=args.edge_gate, paper_path=args.paper,
    )
    print(human_line(payload), file=sys.stderr)

    if args.json:
        print(json.dumps(payload, indent=2, sort_keys=True))

    if args.write:
        if payload["status"] == "WITHHELD":
            print("refusing to write: withheld", file=sys.stderr)
            return 3
        html, err = _read(args.write)
        if html is None:
            print(f"write target unreadable: {err}", file=sys.stderr)
            return 4
        with open(args.write, "w", encoding="utf-8") as fh:
            fh.write(apply_to_html(html, render_block(payload)))
        print(f"patched {args.write}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
