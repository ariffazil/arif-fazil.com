#!/usr/bin/env python3
"""Generate live arif-fazil.com/status.json from localhost KVM8 organ /health probes.

Stdlib-only, atomic write (tmp + os.replace), preserves audited static sections
(vault, discovery_files, receipts_surfaces, floors) from the existing live baseline.
"""
from __future__ import annotations

import argparse
import datetime
import json
import os
import urllib.request
from pathlib import Path
from typing import Any

DEFAULT_TARGETS = [
    "/var/www/html/status.json",
    "/var/www/html/arif/status.json",
]

ORGANS = [
    ("arifos", "http://127.0.0.1:8088/health", "constitutional kernel", {
        "endpoint": "https://mcp.arif-fazil.com/mcp",
    }),
    ("aaa", "http://127.0.0.1:3001/health", "control plane", {}),
    ("aforge", "http://127.0.0.1:7072/health", "execution shell", {}),
    ("arifflow", "http://127.0.0.1:7073/health", "metabolic nerve", {}),
    ("geox", "http://127.0.0.1:8081/health", "earth intelligence", {
        "url": "https://arif-fazil.com/geox/",
    }),
    ("wealth", "http://127.0.0.1:18082/health", "capital intelligence", {}),
    ("well", "http://127.0.0.1:18083/health", "vitality mirror", {}),
    ("frame", "http://127.0.0.1:18085/health", "independent observer", {}),
    ("chron", "http://127.0.0.1:18102/health", "temporal ledger", {}),
]


def utc_now() -> str:
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def fetch_json(url: str, timeout: float = 3.0) -> tuple[int | None, dict[str, Any]]:
    try:
        req = urllib.request.Request(url, method="GET")
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            data = json.loads(raw)
            return resp.status, data if isinstance(data, dict) else {}
    except Exception:
        return None, {}


def build_organ_entry(key: str, url: str, role: str, extras: dict[str, Any], ts: str) -> dict[str, Any]:
    http_code, d = fetch_json(url)
    entry: dict[str, Any] = {
        "role": role,
        **extras,
        "local_health": url,
        "measured_at_utc": ts,
    }
    if http_code != 200 or not d:
        entry["status"] = "down"
        entry["http_code"] = http_code
        entry["degraded_reason"] = "health probe failed or returned non-200"
        return entry

    if key == "arifos":
        raw_st = str(d.get("status") or "unknown").lower()
        entry["status"] = raw_st
        reasons = d.get("degraded_reasons")
        if isinstance(reasons, list) and reasons:
            entry["degraded_reason"] = "; ".join(
                str(r.get("explanation") or r.get("field") or "") for r in reasons if isinstance(r, dict)
            )[:400]
        unm = []
        if isinstance(reasons, list):
            for r in reasons:
                exp = str(r.get("explanation") or "") if isinstance(r, dict) else ""
                if "F6" in exp and "F6" not in unm:
                    unm.append("F6")
        if unm:
            entry["floors_unmeasured"] = unm
            entry["floors"] = f"{13 - len(unm)}/13 measured; {', '.join(unm)} UNMEASURED — not passed, not violated"
    elif key == "aaa":
        entry["status"] = str(d.get("status") or "healthy").lower()
        for k in ("deployed_commit", "source_commit", "deployment_drift"):
            if k in d:
                entry[k] = d[k]
    elif key == "aforge":
        entry["status"] = str(d.get("status") or "healthy").lower()
        for k in ("version", "commit", "tools_listed"):
            if k in d:
                entry[k] = d[k]
    elif key == "arifflow":
        entry["status"] = "flowing"
        if "diagnosis" in d:
            entry["diagnosis"] = d["diagnosis"]
        fq = d.get("fq") if isinstance(d.get("fq"), dict) else {}
        q = fq.get("raw_pool_quotient")
        if isinstance(q, (int, float)):
            entry["quotient"] = round(float(q), 4)
        for k in ("execute_count", "verify_count"):
            if k in fq:
                entry[k] = fq[k]
    elif key == "geox":
        entry["status"] = str(d.get("status") or "unknown").lower()
        for k in ("kernel_state", "kernel_verdict", "cause", "kernel_floors_unmeasured"):
            if k in d:
                entry[k] = d[k]
        if entry["status"] == "degraded":
            entry["degradation_note"] = f"kernel_verdict {d.get('kernel_verdict', '?')} — truth state; service is live."
    elif key == "wealth":
        entry["status"] = str(d.get("status") or "healthy").lower()
        for k in ("git_commit", "code_drift"):
            if k in d:
                entry[k] = d[k]
    elif key == "well":
        entry["status"] = str(d.get("status") or "healthy").lower()
        for k in ("deployed_commit", "drift", "tool_count"):
            if k in d:
                entry[k] = d[k]
    elif key == "frame":
        entry["status"] = str(d.get("status") or "ok").lower()
        for k in ("version", "baseline_organs"):
            if k in d:
                entry[k] = d[k]
    elif key == "chron":
        entry["status"] = str(d.get("status") or "ok").lower()
        if "episodes" in d:
            entry["episodes"] = d["episodes"]
    else:
        entry["status"] = str(d.get("status") or "ok").lower()

    return entry


def atomic_write_json(path: str, data: dict[str, Any]) -> None:
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_name(f".{p.name}.tmp.{os.getpid()}")
    tmp.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    os.chmod(tmp, 0o644)
    os.replace(tmp, p)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", action="append", help="Target path(s); default updates both KVM8 webroots")
    args = parser.parse_args()
    targets = args.out if args.out else DEFAULT_TARGETS

    baseline: dict[str, Any] = {}
    base_path = Path("/var/www/html/status.json")
    if base_path.exists():
        try:
            baseline = json.loads(base_path.read_text(encoding="utf-8"))
        except Exception:
            baseline = {}

    ts = utc_now()
    prior_ts = baseline.get("generated_at_utc")
    fed = {key: build_organ_entry(key, url, role, extras, ts) for key, url, role, extras in ORGANS}

    doc: dict[str, Any] = {
        "service": "arif-fazil.com",
        "purpose": "Live runtime state, organ endpoints & floor compliance (per AGENTS.md discovery contract)",
        "generated_at_utc": ts,
        "build": {
            "commit": None,
            "branch": None,
            "deployed_by": "arif-status-refresh.timer (KVM8 localhost organ probes)",
            "generator": "scripts/gen-status.py (systemd timer arif-status-refresh.timer, every 15m; live localhost organ probes)",
            "prior_generated_at_utc": prior_ts,
        },
        "federation": fed,
        "vault": baseline.get("vault", {"of_record": "UNDECLARED"}),
        "discovery_files": baseline.get("discovery_files", {
            "llms_txt": "/llms.txt",
            "agent_card": "/.well-known/agent.json",
            "webmcp": "/.well-known/webmcp.json",
            "floors": "/floors.json",
            "sitemap": "/sitemap.xml",
            "robots": "/robots.txt",
        }),
        "receipts_surfaces": baseline.get("receipts_surfaces", [
            {"path": "/receipts/", "what": "receipt hub index"},
            {"path": "/world/2027/receipts/", "what": "AI Agents 2027 — 19 graded receipts + musyawarah audit trail"},
            {"path": "/geox/", "what": "earth intelligence evidence surfaces"},
        ]),
        "floors": baseline.get("floors", {
            "constitution": "F1-F13",
            "canonical": "/floors.json",
            "compliance_note": "Floors enforced by arifOS kernel; this file reports, never adjudicates.",
        }),
        "truth_class": "OBSERVED — federation block auto-probed from live KVM8 localhost /health endpoints every 15m; vault block preserves prior audited snapshot timestamp.",
    }

    for t in targets:
        atomic_write_json(t, doc)
        print(f"WROTE {t} generated_at_utc={ts} organs={len(fed)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
