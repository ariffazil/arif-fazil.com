#!/usr/bin/env python3
"""Validate sites/arif-fazil.com/public/earth/data/fault_resources.json against Forge rules."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

TARGET = Path(__file__).resolve().parents[1] / "sites/arif-fazil.com/public/earth/data/fault_resources.json"

REQUIRED_TOP = {
    "schema",
    "generated_at",
    "scope_note",
    "epistemic_classes",
    "resources",
    "jmg_active_fault_zones_reported",
    "fault_feature_schema",
}

SCOPE_RANK = {"exists": 1, "accessible": 2, "content_read": 3, "licence_confirmed": 4}

REQUIRED_RESOURCE = {
    "id",
    "title",
    "publisher",
    "kind",
    "epistemic_class",
    "region",
    "url",
    "access",
    "licence",
    "formats",
    "scale",
    "edition_or_vintage",
    "verified",
    "verified_on",
    "limitations",
    "notes",
    "source_ref",
}

FORBIDDEN_GEO_KEYS = {"lat", "lon", "lng", "latitude", "longitude", "focus", "coordinates"}


def walk_forbidden_keys(obj, path="root"):
    errs = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k.lower() in FORBIDDEN_GEO_KEYS:
                errs.append(f"Forbidden coordinate/geo key {k!r} at {path}")
            errs.extend(walk_forbidden_keys(v, f"{path}.{k}"))
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            errs.extend(walk_forbidden_keys(item, f"{path}[{i}]"))
    return errs


def main() -> int:
    if not TARGET.exists():
        print(f"FAIL: missing {TARGET}")
        return 1

    raw = TARGET.read_text(encoding="utf-8")
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        print(f"FAIL: invalid JSON: {exc}")
        return 1

    errors: list[str] = []
    missing_top = REQUIRED_TOP - set(data.keys())
    if missing_top:
        errors.append(f"Missing top-level keys: {sorted(missing_top)}")

    allowed_classes = set(data.get("epistemic_classes") or [])
    resources = data.get("resources") or []
    if not isinstance(resources, list) or not resources:
        errors.append("'resources' must be a non-empty list")

    seen_ids = set()
    for idx, res in enumerate(resources):
        if not isinstance(res, dict):
            errors.append(f"resources[{idx}] is not an object")
            continue
        rid = res.get("id")
        if not rid or not isinstance(rid, str):
            errors.append(f"resources[{idx}] missing string id")
        elif rid in seen_ids:
            errors.append(f"Duplicate resource id: {rid}")
        else:
            seen_ids.add(rid)

        miss = REQUIRED_RESOURCE - set(res.keys())
        if miss:
            errors.append(f"Resource {rid or idx} missing fields: {sorted(miss)}")

        if res.get("epistemic_class") not in allowed_classes:
            errors.append(f"Resource {rid} has invalid epistemic_class={res.get('epistemic_class')!r}")

        scope = res.get("verification_scope")
        if "verification_scope" not in res:
            errors.append(f"Resource {rid} missing verification_scope")
        elif scope is not None and scope not in SCOPE_RANK:
            errors.append(f"Resource {rid} has invalid verification_scope={scope!r}")
        if res.get("verified") is True and SCOPE_RANK.get(scope, 0) < 1:
            errors.append(f"Resource {rid} verified=true requires verification_scope >= exists")
        publisher = f"{rid} {res.get('publisher') or ''}"
        if scope == "licence_confirmed" and ("jmg-" in rid or "JMG" in publisher or "Jabatan Mineral" in publisher):
            errors.append(f"JMG resource {rid} must not use verification_scope licence_confirmed")
        if res.get("verified") is True and not (isinstance(res.get("url"), str) and res.get("url").strip()):
            if scope != "exists" or not (res.get("catalogue_url") or res.get("source_ref")):
                errors.append(f"Resource {rid} has verified=true with null/blank url")

        lic = res.get("licence")
        if not isinstance(lic, str) or not lic.strip():
            errors.append(f"Resource {rid} has blank/non-string licence")

        if res.get("access") == "licensed":
            lim = res.get("limitations")
            if not isinstance(lim, str) or not lim.strip():
                errors.append(f"Licensed resource {rid} must have non-empty limitations text")

    zones = data.get("jmg_active_fault_zones_reported") or []
    if len(zones) != 11:
        errors.append(f"Expected 11 entries in jmg_active_fault_zones_reported, got {len(zones)}")
    for z in zones:
        if z.get("verified") is not False:
            errors.append(f"Checklist zone {z.get('zone')!r} must have verified=false")

    errors.extend(walk_forbidden_keys(data))

    if re.search(r"75\s*(fault|trace|feature|polyline)s?", raw, re.I):
        errors.append("Forbidden '75 faults/traces/features/polylines' assertion found")

    if errors:
        print("FAIL:")
        for e in errors:
            print("  -", e)
        return 1

    print(
        f"PASS: valid JSON, {len(resources)} resources (unique ids), "
        f"{len(zones)} unverified checklist zones, 0 geo keys, 0 forbidden assertions"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
