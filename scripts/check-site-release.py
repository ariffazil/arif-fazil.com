#!/usr/bin/env python3
"""Compare a site-release/v1 marker with the asset it names.

Exit 0 MATCH, 1 DRIFT, 2 UNKNOWN.
The marker carries a source commit and one asset digest. This check does not
infer a release from a git checkout. A missing marker stays UNKNOWN.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
import tempfile
import urllib.request
from pathlib import Path


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def load_marker(raw: bytes) -> dict | None:
    try:
        doc = json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None
    if not isinstance(doc, dict):
        return None
    if doc.get("schema") != "site-release/v1":
        return None
    source = doc.get("source")
    asset = doc.get("asset")
    digest = doc.get("asset_sha256")
    if not isinstance(source, str) or not isinstance(asset, str) or not isinstance(digest, str):
        return None
    if asset.startswith("/") or ".." in asset.split("/"):
        return None
    if not digest or not all(c in "0123456789abcdef" for c in digest):
        return None
    return {"source": source, "asset": asset, "asset_sha256": digest}


def fetch(url: str, timeout: int) -> tuple[int, bytes]:
    req = urllib.request.Request(url, headers={"User-Agent": "site-release-check/1"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read()
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read()


def judge(marker: dict | None, asset_bytes: bytes | None, asset_status: int) -> tuple[str, int]:
    if marker is None or marker["source"] == "UNKNOWN" or asset_bytes is None or asset_status != 200:
        return "UNKNOWN", 2
    observed = sha256(asset_bytes)
    if observed == marker["asset_sha256"]:
        return "MATCH", 0
    return "DRIFT", 1


def from_dist(dist: Path) -> tuple[str, int, dict]:
    marker_path = dist / "release.json"
    if not marker_path.is_file():
        return "UNKNOWN", 2, {"reason": "marker_absent"}
    marker = load_marker(marker_path.read_bytes())
    if marker is None:
        return "UNKNOWN", 2, {"reason": "marker_invalid"}
    asset_path = dist / marker["asset"]
    if not asset_path.is_file():
        return "UNKNOWN", 2, {"reason": "asset_absent", "source": marker["source"], "asset": marker["asset"]}
    verdict, code = judge(marker, asset_path.read_bytes(), 200)
    return verdict, code, {
        "source": marker["source"],
        "asset": marker["asset"],
        "asset_sha256": marker["asset_sha256"],
        "verdict": verdict,
    }


def from_origin(origin: str, timeout: int) -> tuple[str, int, dict]:
    base = origin.rstrip("/")
    status, body = fetch(f"{base}/release.json", timeout)
    if status != 200:
        return "UNKNOWN", 2, {"reason": "marker_absent", "marker_status": status}
    marker = load_marker(body)
    if marker is None:
        return "UNKNOWN", 2, {"reason": "marker_invalid", "marker_status": status}
    asset_status, asset = fetch(f"{base}/{marker['asset']}", timeout)
    verdict, code = judge(marker, asset if asset_status == 200 else None, asset_status)
    return verdict, code, {
        "source": marker["source"],
        "asset": marker["asset"],
        "asset_sha256": marker["asset_sha256"],
        "observed_sha256": sha256(asset) if asset_status == 200 else None,
        "asset_status": asset_status,
        "verdict": verdict,
    }


def self_test() -> int:
    with tempfile.TemporaryDirectory() as tmp:
        dist = Path(tmp)
        asset = dist / "assets"
        asset.mkdir()
        blob = b"release-identity-fixture"
        (asset / "index-TEST.js").write_bytes(blob)
        digest = sha256(blob)
        good = {
            "schema": "site-release/v1",
            "source": "a" * 40,
            "asset": "assets/index-TEST.js",
            "asset_sha256": digest,
        }
        (dist / "release.json").write_text(json.dumps(good) + "\n", encoding="utf-8")
        verdict, code, _ = from_dist(dist)
        if verdict != "MATCH" or code != 0:
            print("self-test expected MATCH")
            return 1
        good["asset_sha256"] = "b" * 64
        (dist / "release.json").write_text(json.dumps(good) + "\n", encoding="utf-8")
        verdict, code, _ = from_dist(dist)
        if verdict != "DRIFT" or code != 1:
            print("self-test expected DRIFT")
            return 1
        (dist / "release.json").unlink()
        verdict, code, _ = from_dist(dist)
        if verdict != "UNKNOWN" or code != 2:
            print("self-test expected UNKNOWN")
            return 1
    print("self-test ok")
    return 0


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description="Check a site-release/v1 marker")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--dist", type=Path)
    group.add_argument("--origin")
    group.add_argument("--self-test", action="store_true")
    parser.add_argument("--timeout", type=int, default=20)
    args = parser.parse_args(argv)
    if args.self_test:
        return self_test()
    if args.dist is not None:
        verdict, code, detail = from_dist(args.dist)
    else:
        verdict, code, detail = from_origin(args.origin, args.timeout)
    print(json.dumps(detail, sort_keys=True))
    print(verdict)
    return code


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
