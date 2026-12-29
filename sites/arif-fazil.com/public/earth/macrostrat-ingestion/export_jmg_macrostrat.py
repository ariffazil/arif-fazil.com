#!/usr/bin/env python3
"""
export_jmg_macrostrat.py
Read-only metadata & dry-run query auditor for JMG Malaysia MyGEMS ArcGIS REST
(Litology_by_Negeri MapServer + GeologiAsas/Major_Fault FeatureServer/5).

Default mode is --dry-run (no vector export, never writes to any web docroot).
If --write-scratch is requested, output goes only to a local scratch directory.

Author: Arif Fazil (arifOS Federation / GEOX)
"""

import argparse
import json
import os
import ssl
import time
import urllib.error
import urllib.request

DEFAULT_SCRATCH_DIR = "/tmp/geox_jmg_macrostrat_scratch"
REQUEST_TIMEOUT_S = 15
MAX_RETRIES = 3

JMG_LITHOLOGY_BASE = "https://mygems.jmg.gov.my/server/rest/services/Demarcation/Litology_by_Negeri/MapServer"
JMG_FAULTS_BASE = "https://mygems.jmg.gov.my/server/rest/services/GeologiAsas/Major_Fault/FeatureServer/5"

STATES_LAYERS = [
    {"id": 0, "state": "Perlis", "name": "Lithology of Perlis"},
    {"id": 2, "state": "Kedah", "name": "Lithology of Kedah"},
    {"id": 4, "state": "Pulau Pinang", "name": "Lithology of Pulau_Pinang"},
    {"id": 6, "state": "Perak", "name": "Lithology of Perak"},
    {"id": 8, "state": "Kelantan", "name": "Lithology of Kelantan"},
    {"id": 10, "state": "Terengganu", "name": "Lithology of Terengganu"},
    {"id": 12, "state": "Pahang", "name": "Lithology of Pahang"},
    {"id": 14, "state": "Selangor", "name": "Lithology of Selangor"},
    {"id": 16, "state": "Putrajaya", "name": "Lithology of Putrajaya"},
    {"id": 18, "state": "Kuala Lumpur", "name": "Lithology of Kuala Lumpur"},
    {"id": 20, "state": "Negeri Sembilan", "name": "Lithology of Negeri Sembilan"},
    {"id": 22, "state": "Melaka", "name": "Lithology of Melaka"},
    {"id": 24, "state": "Johor", "name": "Lithology of Johor"},
    {"id": 26, "state": "Sabah", "name": "Lithology of Sabah"},
    {"id": 28, "state": "Sarawak", "name": "Lithology of Sarawak"},
]


def make_ctx():
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    return ctx


def fetch_json(url, timeout=REQUEST_TIMEOUT_S, retries=MAX_RETRIES):
    """Fetch JSON with timeout and exponential backoff retries."""
    last_err = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(
                url, headers={"User-Agent": "Mozilla/5.0 (GEOX Macrostrat Audit; read-only)"}
            )
            with urllib.request.urlopen(req, context=make_ctx(), timeout=timeout) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                if isinstance(data, dict) and data.get("error"):
                    err = data["error"]
                    raise RuntimeError(f"ArcGIS error {err.get('code')}: {err.get('message')}")
                return data
        except Exception as exc:
            last_err = exc
            if attempt < retries - 1:
                time.sleep(1.5 * (2 ** attempt))
    raise RuntimeError(f"UNAVAILABLE ({last_err})")


def query_faults_paginated(dry_run=True):
    """
    Read-only paginated GeoJSON query path against Major_Fault/FeatureServer/5.
    Respects maxRecordCount from layer metadata. Never writes to docroot.
    """
    try:
        meta = fetch_json(f"{JMG_FAULTS_BASE}?f=pjson")
    except Exception as exc:
        return {"status": "UNAVAILABLE", "error": str(exc), "features": None}

    max_rec = int(meta.get("maxRecordCount") or 1000)
    page_size = min(max_rec, 2000)

    if dry_run:
        try:
            cnt = fetch_json(f"{JMG_FAULTS_BASE}/query?where=1%3D1&returnCountOnly=true&f=json")
            n = cnt.get("count")
            if not isinstance(n, int):
                return {"status": "UNAVAILABLE", "error": "Missing integer count", "features": None}
            return {
                "status": "READY",
                "feature_count": n,
                "max_record_count": max_rec,
                "source_crs": (meta.get("sourceSpatialReference") or {}).get("wkid"),
                "served_crs": ((meta.get("extent") or {}).get("spatialReference") or {}).get("latestWkid"),
                "source_scale": "UNKNOWN",
                "licence": "UNKNOWN",
            }
        except Exception as exc:
            return {"status": "UNAVAILABLE", "error": str(exc), "features": None}

    features = []
    offset = 0
    while True:
        url = (
            f"{JMG_FAULTS_BASE}/query?where=1%3D1&outFields=*&outSR=4326"
            f"&resultOffset={offset}&resultRecordCount={page_size}&f=geojson"
        )
        try:
            page = fetch_json(url)
        except Exception as exc:
            return {
                "status": "PARTIAL" if features else "UNAVAILABLE",
                "error": str(exc),
                "feature_count": len(features) if features else None,
                "features": features or None,
            }
        batch = page.get("features") if isinstance(page, dict) else None
        if not isinstance(batch, list):
            return {"status": "UNAVAILABLE", "error": "Invalid GeoJSON batch", "features": None}
        features.extend(batch)
        if len(batch) < page_size:
            break
        offset += len(batch)

    return {
        "status": "READY",
        "feature_count": len(features),
        "max_record_count": max_rec,
        "source_scale": "UNKNOWN",
        "licence": "UNKNOWN",
        "geojson": {"type": "FeatureCollection", "features": features},
    }


def main():
    parser = argparse.ArgumentParser(
        description="JMG Malaysia -> Macrostrat read-only metadata & fault dry-run auditor"
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        default=True,
        help="Read-only metadata/count check only (default; writes nothing).",
    )
    parser.add_argument(
        "--write-scratch",
        action="store_true",
        help="Write local scratch output (NEVER web docroot) for inspection.",
    )
    parser.add_argument(
        "--scratch-dir",
        default=DEFAULT_SCRATCH_DIR,
        help=f"Scratch directory when --write-scratch is set (default: {DEFAULT_SCRATCH_DIR}).",
    )
    args = parser.parse_args()

    print("=" * 68)
    print("WARNING: JMG LICENCE IS UNKNOWN — NO REDISTRIBUTION OR UPSTREAM INGESTION")
    print("         NO DATA IS RE-HOSTED TO ANY PUBLIC DOCROOT BY THIS SCRIPT.")
    print("=" * 68)

    dry_run = not args.write_scratch
    fault_res = query_faults_paginated(dry_run=dry_run)
    if fault_res["status"] == "READY":
        print(
            f"[Major_Fault/FeatureServer/5] STATUS=READY | "
            f"features={fault_res['feature_count']} | maxRecordCount={fault_res['max_record_count']} | "
            f"scale={fault_res['source_scale']} | licence={fault_res['licence']}"
        )
    else:
        # Never report 0 on failure
        print(f"[Major_Fault/FeatureServer/5] STATUS=UNAVAILABLE | detail={fault_res.get('error')}")

    state_summary = []
    for s in STATES_LAYERS:
        try:
            meta = fetch_json(f"{JMG_LITHOLOGY_BASE}/{s['id']}?f=json")
            state_summary.append(
                {
                    "state": s["state"],
                    "layer_id": s["id"],
                    "status": "READY",
                    "extent": meta.get("extent"),
                }
            )
        except Exception as exc:
            state_summary.append({"state": s["state"], "layer_id": s["id"], "status": "UNAVAILABLE", "error": str(exc)})

    ready_states = sum(1 for x in state_summary if x["status"] == "READY")
    print(f"[Litology_by_Negeri] states_reachable={ready_states}/{len(STATES_LAYERS)} (Labuan absent in source)")

    if args.write_scratch:
        abs_scratch = os.path.abspath(args.scratch_dir)
        if "/var/www" in abs_scratch or "public/earth" in abs_scratch:
            raise SystemExit("REFUSED: scratch output must NEVER target a web docroot or public repo path.")
        os.makedirs(abs_scratch, exist_ok=True)
        out_meta = os.path.join(abs_scratch, "jmg_dryrun_audit.json")
        with open(out_meta, "w", encoding="utf-8") as f:
            json.dump({"faults": {k: v for k, v in fault_res.items() if k != "geojson"}, "states": state_summary}, f, indent=2)
        print(f"[✓] Scratch audit written to {out_meta} (local scratch only).")
    else:
        print("[✓] Dry-run complete. No files written.")


if __name__ == "__main__":
    main()
