#!/usr/bin/env python3
"""verify-release-identity.py — external post-deploy check of the site's release.

Answers one question from OUTSIDE the host: does the shell the public site
serves name a source commit, and are the bytes it serves the bytes that commit
stamped? It needs no shell access, no receipt and no path on the VPS.

  0  MATCH    marker names a clean commit, every listed asset is served byte-equal
  1  FAIL     served bytes differ from the stamped build, a listed asset is not
              served, the marker does not describe the shell, or --expect-commit
              differs from the served commit (lag or drift — the caller decides)
  2  UNKNOWN  no marker, unknown/dirty build, malformed marker, fetch failed
              (never a pass)

The marker is written by sites/arif-fazil.com/scripts/stamp-release-identity.mjs.
It binds shell + asset bytes to a commit the build pipeline claims; it does not
prove the pipeline told the truth — the deploy receipt does that.

--connect IP reaches the origin directly (TLS SNI kept) — an origin vantage,
not a public one. --offline skips the network and only judges a saved shell.
"""
from __future__ import annotations

import argparse
import hashlib
import http.client
import json
import re
import socket
import ssl
import sys
import time
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit

EXIT_MATCH, EXIT_FAIL, EXIT_UNKNOWN = 0, 1, 2
COMMIT_RE = re.compile(r"^[0-9a-f]{40}$")
ASSET_RE = re.compile(r"^/assets/[A-Za-z0-9._/-]+\.(?:js|css)$")
REFERENCED_RE = re.compile(r'(?:src|href)="(/assets/[^"]+\.(?:js|css))"')
LOOPBACK = ("127.0.0.1", "localhost", "::1")


class Metas(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.found: dict[str, str] = {}

    def handle_starttag(self, tag, attrs):
        if tag == "meta":
            a = dict(attrs)
            if a.get("name") in ("arif-release", "arif-assets") and a.get("content"):
                self.found[a["name"]] = a["content"]


def fetch(url: str, connect_ip: str | None = None, timeout: float = 25.0):
    """GET with identity encoding, so a digest is of the stored bytes upstream."""
    for _ in range(4):
        u = urlsplit(url)
        headers = {
            "User-Agent": "arif-release-identity/1",
            "Cache-Control": "no-cache",
            "Accept-Encoding": "identity",
        }
        if u.scheme == "https":
            conn = http.client.HTTPSConnection(
                u.hostname, u.port or 443, timeout=timeout, context=ssl.create_default_context()
            )
            if connect_ip:
                port = u.port or 443
                conn._create_connection = lambda address, t, *a, **k: socket.create_connection(
                    (connect_ip, port), t
                )
        elif u.scheme == "http" and u.hostname in LOOPBACK:
            conn = http.client.HTTPConnection(u.hostname, u.port or 80, timeout=timeout)
        else:
            raise ValueError("refusing non-https URL outside loopback")
        path = (u.path or "/") + (f"?{u.query}" if u.query else "")
        conn.request("GET", path, headers=headers)
        r = conn.getresponse()
        data = r.read()
        hdrs = {k.lower(): v for k, v in r.getheaders()}
        status = r.status
        conn.close()
        if status in (301, 302, 303, 307, 308) and hdrs.get("location"):
            url = urljoin(url, hdrs["location"])
            continue
        return status, data, hdrs
    raise RuntimeError("too many redirects")


def check(url: str, expect_commit: str | None = None, connect_ip: str | None = None,
          offline_html: bytes | None = None):
    res: dict = {
        "url": url,
        "utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "vantage": "offline" if offline_html is not None else ("origin" if connect_ip else "public"),
    }

    def done(code: int, verdict: str, reason: str):
        res.update(verdict=verdict, reason=reason)
        return code, res

    if offline_html is not None:
        status, data, h = 200, offline_html, {}
    else:
        try:
            status, data, h = fetch(url, connect_ip)
        except Exception as e:  # noqa: BLE001 — any failure is UNKNOWN, never a pass
            return done(EXIT_UNKNOWN, "UNKNOWN", f"homepage fetch failed: {e}")
    text = data.decode("utf-8", "replace")
    res.update(
        homepage_status=status,
        cache=h.get("cf-cache-status"),
        age=h.get("age"),
        last_modified=h.get("last-modified"),
    )
    if status != 200:
        return done(EXIT_UNKNOWN, "UNKNOWN", f"homepage answered {status}, not 200")

    p = Metas()
    p.feed(text)
    marker = p.found.get("arif-release")
    if marker is None:
        return done(
            EXIT_UNKNOWN,
            "UNKNOWN",
            "served shell carries no arif-release marker (built before the marker existed, "
            "or by a path that does not run postbuild)",
        )
    fields = {}
    for part in marker.split(";"):
        k, sep, v = part.partition("=")
        if sep:
            fields[k] = v
    commit, dirty = fields.get("commit", "unknown"), fields.get("dirty", "unknown")
    scope = fields.get("scope")
    res.update(commit=None if commit == "unknown" else commit, dirty=dirty, scope=scope,
               dirty_count=fields.get("dirty_count"), tree_dirty=fields.get("tree_dirty"))
    if commit == "unknown":
        return done(EXIT_UNKNOWN, "UNKNOWN", "marker present but the build had no resolvable source commit")
    if not COMMIT_RE.match(commit):
        return done(EXIT_UNKNOWN, "UNKNOWN", "marker commit is malformed")
    if scope != "shell":
        return done(EXIT_UNKNOWN, "UNKNOWN", "marker does not state scope=shell — cannot say what it vouches for")
    if dirty != "false":
        extra = f", dirty_count={fields['dirty_count']}" if fields.get("dirty_count") else ""
        return done(
            EXIT_UNKNOWN,
            "UNKNOWN",
            f"served shell is not commit {commit[:9]}: its inputs were dirty or unverified (dirty={dirty}{extra})",
        )
    if expect_commit:
        want = expect_commit.strip().lower()
        if not COMMIT_RE.match(want):
            return done(EXIT_UNKNOWN, "UNKNOWN", "--expect-commit is not a full 40-hex sha")
        if want != commit:
            return done(
                EXIT_FAIL,
                "FAIL",
                f"served release {commit[:9]} is not the expected {want[:9]} — lag or drift, decide which",
            )
        res["expected_commit"] = want

    assets = p.found.get("arif-assets")
    if not assets:
        return done(EXIT_UNKNOWN, "UNKNOWN", "marker names a commit but lists no assets")
    referenced = set(REFERENCED_RE.findall(text))
    rows, bad = [], False
    for token in assets.split():
        path, sep, digest = token.partition("=")
        if not sep or not ASSET_RE.match(path) or not re.match(r"^sha256:[0-9a-f]{64}$", digest):
            return done(EXIT_UNKNOWN, "UNKNOWN", f"malformed asset entry in marker: {token[:60]!r}")
        row = {"path": path, "stamped": digest}
        if path not in referenced:
            row.update(observed=None, equal=False, note="marker lists an asset the shell does not load")
            bad = True
        else:
            try:
                s, body, ah = fetch(urljoin(url, path), connect_ip)
            except Exception as e:  # noqa: BLE001
                row.update(observed=None, equal=False, note=f"fetch failed: {e}")
                bad = True
                rows.append(row)
                continue
            got = "sha256:" + hashlib.sha256(body).hexdigest()
            row.update(status=s, bytes=len(body), observed=got, equal=(s == 200 and got == digest),
                       cache=ah.get("cf-cache-status"))
            bad = bad or not row["equal"]
        rows.append(row)
    res["assets"] = rows
    if bad:
        return done(EXIT_FAIL, "FAIL", "served bytes differ from the build that stamped the shell")
    res["verdict_detail"] = f"{len(rows)}/{len(rows)} assets byte-equal"

    if offline_html is None:
        try:
            ms, mb, _ = fetch(urljoin(url, "/build-info.json"), connect_ip)
            if ms == 200:
                mcommit = str(json.loads(mb.decode("utf-8")).get("source_commit", "")).lower()
                res["manifest_commit"] = mcommit or None
                res["manifest"] = "agrees" if mcommit == commit else "disagrees"
            else:
                res["manifest"] = "absent" if ms == 404 else f"http_{ms}"
        except Exception as e:  # noqa: BLE001
            res["manifest"] = f"unreadable: {e}"[:120]
        if res["manifest"] == "disagrees":
            return done(EXIT_FAIL, "FAIL", "/build-info.json names a different release than the shell")
    return done(EXIT_MATCH, "MATCH", f"served shell + assets are commit {commit[:9]}, all listed assets byte-equal")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--url", default="https://arif-fazil.com/")
    ap.add_argument("--expect-commit", help="full sha the site must serve (fail on lag/drift)")
    ap.add_argument("--connect", help="reach this IP directly, keeping Host/SNI (origin vantage)")
    ap.add_argument("--offline", help="judge a saved shell file instead of fetching")
    ap.add_argument("--json", action="store_true", help="machine output only")
    a = ap.parse_args()
    offline = open(a.offline, "rb").read() if a.offline else None
    code, res = check(a.url, a.expect_commit, a.connect, offline)
    if a.json:
        print(json.dumps(res, indent=2))
    else:
        tail = f" · manifest={res['manifest']}" if res.get("manifest") else ""
        assets = f" · {res['verdict_detail']}" if res.get("verdict_detail") else ""
        print(f"[verify-release-identity] {res['verdict']} · {res['reason']}{assets}{tail} · {res['utc']} · vantage={res['vantage']}")
    return code


if __name__ == "__main__":
    sys.exit(main())
