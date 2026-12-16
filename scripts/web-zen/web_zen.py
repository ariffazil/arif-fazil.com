#!/usr/bin/env python3
"""web_zen.py — Agentic web zen control surface (A-FORGE workshop modes).

NOT a new permanent MCP inventory tool. One CLI for future agents so they
do not re-discover 2026-07-23 deploy scars.

Modes (GREEN unless noted):
  sense              Map source/live, commodity APIs, SPA routes, missions
  verify             Content-truth crawl (HTTP + body markers)
  parity             Origin --resolve SHA-256 parity + split-root + organ contracts
  browser            Headless Chrome (/usr/bin/google-chrome) desktop+mobile UI check
  orphan             Dry-run rsync --delete preview (YELLOW read)
  ephemeral          Generate → test → destroy disposable script (GREEN sandbox)
  doctor             sense + verify + ephemeral smoke (--full adds parity + browser)
  caddy-reload-hint  Print safe reload path (does NOT mutate; Caddy reload = T3 HOLD)

Doctrine:
  Agent may create capability. Agent may NOT create authority.
  Tool Explorer = engine room. Humans use /missions.

DITEMPA BUKAN DIBERI — 2026-07-30
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
REPO = Path(os.environ.get("ARIF_SITES_REPO", "/root/arif-fazil.com"))
SITE_PUBLIC = REPO / "sites" / "arif-fazil.com" / "public"
SITE_DIST = REPO / "sites" / "arif-fazil.com" / "dist"
LIVE_ROOT = Path(os.environ.get("ARIF_SITES_HTML_ARIF", "/var/www/html/arif"))
CADDYFILE = Path(os.environ.get("ARIF_SITES_CADDYFILE", "/etc/caddy/Caddyfile"))
URLS_CORE = Path(os.environ.get("ARIF_SITES_URLS_FILE", str(SCRIPT_DIR / "urls.core.txt")))
WEBZEN_BASE_URL = os.environ.get("ARIF_SITES_WEBZEN_BASE_URL", "").rstrip("/")
FORGE_WORK = Path("/root/forge_work")
EPHEMERAL_ROOT = FORGE_WORK / "ephemeral"
DEFAULT_TIMEOUT = 12


def _writable_ephemeral_root() -> Path:
    """A-FORGE MCP often has /root/forge_work as EROFS. Doctor must not crash."""
    candidates = [
        EPHEMERAL_ROOT,
        Path(tempfile.gettempdir()) / "arif-web-zen-ephemeral",
    ]
    last_err: OSError | None = None
    for cand in candidates:
        try:
            cand.mkdir(parents=True, exist_ok=True)
            probe = cand / ".write-probe"
            probe.write_text("ok", encoding="utf-8")
            probe.unlink(missing_ok=True)
            return cand
        except OSError as e:
            last_err = e
            continue
    raise OSError(f"no writable ephemeral root ({last_err})")


# Content-truth markers: 200 alone is a soft-404 lie (F2)
# SPA routes: shell HTML will not contain React text — markers checked in JS bundle.
TRUTH_MARKERS: dict[str, list[str]] = {
    "https://arif-fazil.com/missions": ["Mission", "Investigate", "cockpit"],
    "https://arif-fazil.com/missions.json": ['"schema"', "investigate", "Six missions"],
    "https://arif-fazil.com/": [
        "uncertain Earth data",
        # 2026-12-16 ORTHOGONAL ZEN homepage (F13 order; deployed zen-home.html)
        "Reality above",
        "Civilization Clock",
    ],
    "https://arif-fazil.com/human": [
        "does not grant authority",
        "Public A2A",
    ],
    "https://arif-fazil.com/human/": [
        "does not grant authority",
        "Public A2A",
    ],
    "https://arif-fazil.com/institution/": [
        "Work together, inspect first",
        "No confidential PETRONAS",
    ],
    "https://arif-fazil.com/llms.txt": [
        "Start Here",
        "Ditempa Bukan Diberi",
        "Does not adjudicate",
    ],
    # 2026-09-07 FI-008: /propa → /vitals canonical redirect (_redirects Patch 4, 2026-08-26).
    # Markers follow the live vitals page.
    "https://arif-fazil.com/vitals/": [
        "PETRONAS",
        "NexG",
    ],
    "https://mcp.arif-fazil.com/": ["mcp", "arifOS"],
    "https://arif-fazil.com/000/": ["000", "genesis"],
    "https://arif-fazil.com/999/": ["999", "proof", "seal"],
    "https://arif-fazil.com/gold/api/proxies": ["brent", "timestamp"],
    # 2026-11-15: EconomicsArrow.tsx renders 'incentive' ('Everything is an incentive.'),
    # 'PETRONAS', 'Brent', 'KLCI', and 'WEALTH' (not standalone 'capital').
    "https://arif-fazil.com/economics": [
        "WEALTH",
        "incentive",
        "KLCI",
        "Ringgit",
    ],
    "https://arif-fazil.com/writing": [
        "essay",
        "writing",
        "SERIES",
        "collection",
    ],
    "https://geox.arif-fazil.com/": [
        "GEOX",
        "Earth",
    ],
    "https://geox.arif-fazil.com/observe/": [
        "Earth Witness",
        "Tanya Bumi",
    ],
    "https://well.arif-fazil.com/": [
        "Sovereign Homeostasis",
        "OBSERVE",
    ],
}

# Paths served as SPA shell (try_files → index.html). Markers live in assets.
SPA_SHELL_URLS = {
    "https://arif-fazil.com/missions",
    "https://arif-fazil.com/",
    "https://arif-fazil.com/doctrine",
}


@dataclass
class Check:
    name: str
    ok: bool
    detail: str
    band: str = "GREEN"  # GREEN | YELLOW | ORANGE | RED


@dataclass
class Report:
    mode: str
    ts: str
    ok: bool
    checks: list[Check] = field(default_factory=list)
    meta: dict[str, Any] = field(default_factory=dict)

    def add(self, name: str, ok: bool, detail: str, band: str = "GREEN") -> None:
        self.checks.append(Check(name, ok, detail, band))
        if not ok:
            self.ok = False

    def to_dict(self) -> dict[str, Any]:
        return {
            "mode": self.mode,
            "ts": self.ts,
            "ok": self.ok,
            "checks": [asdict(c) for c in self.checks],
            "meta": self.meta,
            "doctrine": "capability≠authority · ephemeral first · missions not tool menus",
        }


def utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def fetch(
    url: str, timeout: int = DEFAULT_TIMEOUT, max_bytes: int = 200_000
) -> tuple[int, str, str]:
    """Return (status, body, error). max_bytes caps body (SPA assets need larger)."""
    # Prefer local asset when probing own site or configured base URL (faster + full file for F2)
    parsed = urllib.parse.urlsplit(url)
    base_host = urllib.parse.urlsplit(WEBZEN_BASE_URL).netloc if WEBZEN_BASE_URL else ""
    if parsed.path.startswith("/assets/") and parsed.netloc in {
        "arif-fazil.com",
        "www.arif-fazil.com",
        base_host,
    }:
        local = LIVE_ROOT / parsed.path.lstrip("/")
        if local.is_file():
            try:
                return 200, local.read_text(errors="replace"), ""
            except Exception as e:
                return 0, "", str(e)
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "web-zen/1.0 (+arif-fazil.com; content-truth)"},
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read(max_bytes)
            body = raw.decode("utf-8", errors="replace")
            return int(resp.status), body, ""
    except urllib.error.HTTPError as e:
        try:
            body = e.read(50_000).decode("utf-8", errors="replace")
        except Exception:
            body = ""
        return int(e.code), body, str(e)
    except Exception as e:
        return 0, "", str(e)


def load_urls(path: Path | None = None) -> list[str]:
    p = path or URLS_CORE
    urls: list[str] = []
    if not p.exists():
        return urls
    for line in p.read_text().splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        urls.append(line)
    return urls


def cmd_sense(args: argparse.Namespace) -> Report:
    r = Report(mode="sense", ts=utc_now(), ok=True)
    r.meta["paths"] = {
        "repo": str(REPO),
        "public": str(SITE_PUBLIC),
        "dist": str(SITE_DIST),
        "live": str(LIVE_ROOT),
        "caddy": str(CADDYFILE),
    }

    # Source / live presence
    for label, path in [
        ("source.missions.ts", REPO / "sites/arif-fazil.com/src/data/missions.ts"),
        ("source.missions.json", SITE_PUBLIC / "missions.json"),
        ("live.missions.json", LIVE_ROOT / "missions.json"),
        ("live.index.html", LIVE_ROOT / "index.html"),
        ("script.web_zen", SCRIPT_DIR / "web_zen.py"),
    ]:
        exists = path.exists()
        r.add(label, exists, str(path) if exists else f"MISSING {path}")

    # Caddy SPA + static registration (chaos killer for /missions 404)
    # Phase 7 fix (2026-09-17): scan the per-vhost conf files where the actual
    # route handlers live. The master Caddyfile imports /etc/caddy/vhosts/*.conf
    # via `import /etc/caddy/vhosts/*.conf` (line 53 of master). Reading only the
    # master produced false-positive YELLOW warnings even though /missions* IS wired
    # in 4 layers (@agent_shells, @static_dirs, @spa_routes, explicit handle).
    caddy_target = Path("/etc/caddy/vhosts/arif-fazil.com.conf")
    vhosts_dir = Path("/etc/caddy/vhosts")
    master_caddy = CADDYFILE
    sources = []
    if caddy_target.exists():
        sources.append(caddy_target)
    if vhosts_dir.exists():
        sources.extend(sorted(vhosts_dir.glob("*.conf")))
    if master_caddy.exists() and master_caddy not in sources:
        sources.append(master_caddy)
    if sources:
        # Concatenate all config bodies for scanning. The Caddy import statement
        # at master:53 includes everything in /etc/caddy/vhosts/*.conf; we
        # emulate that for the heuristic.
        caddy = "\n".join(s.read_text(errors="replace") for s in sources if s.exists())
        r.add(
            "caddy.spa_routes.missions",
            "/missions*" in caddy or re.search(r"missions\*", caddy) is not None,
            "missions* must be in @spa_routes (else catch-all 404)",
            "GREEN",
        )
        r.add(
            "caddy.root_static.missions_json",
            "/missions.json" in caddy,
            "missions.json must be in @root_static (per-vhost file scan)",
            "GREEN",
        )
        # Track what we scanned for auditability
        r.add(
            "caddy.sources_scanned",
            True,
            f"{len(sources)} files: "
            + ", ".join(s.name for s in sources[:5])
            + ("..." if len(sources) > 5 else ""),
        )
    else:
        r.add("caddyfile", False, f"missing {CADDYFILE}", "ORANGE")

    # Commodity APIs: unit-up ≠ compute. Inventory 2026-09-13: oil/gas
    # systemd active, /health 200, /api/{name}/apex spawn ENOENT /root/venv/bin/python3.
    # Do not recommend systemctl start when the unit is already up.
    for port, name in [(3456, "gold"), (3457, "oil"), (3458, "gas")]:
        h_code, h_body, _ = fetch(f"http://127.0.0.1:{port}/health", timeout=5)
        a_code, a_body, err = fetch(
            f"http://127.0.0.1:{port}/api/{name}/apex", timeout=5
        )
        unit_up = h_code == 200
        compute_ok = a_code == 200 and "ENOENT" not in (a_body or "")
        if compute_ok:
            r.add(f"commodity.{name}:{port}", True, f"unit UP compute HTTP {a_code}")
        elif unit_up:
            snippet = (a_body or err or str(a_code)).replace("\n", " ")[:90]
            r.add(
                f"commodity.{name}:{port}",
                False,
                f"unit UP, compute HTTP {a_code} ({snippet}) — not systemctl start; PYTHON_PATH",
                "YELLOW",
            )
        else:
            r.add(
                f"commodity.{name}:{port}",
                False,
                f"unit DOWN health={h_code} — systemctl start {name}-api",
                "YELLOW",
            )

    # Mission contract
    mj = LIVE_ROOT / "missions.json"
    if mj.exists():
        try:
            data = json.loads(mj.read_text())
            verbs = [m.get("verb") for m in data.get("missions", [])]
            r.add(
                "missions.count",
                len(verbs) == 6,
                f"verbs={verbs}",
            )
            r.add(
                "missions.doctrine",
                "Six missions" in json.dumps(data.get("doctrine", {})),
                "doctrine.title present",
            )
        except Exception as e:
            r.add("missions.json.parse", False, str(e), "YELLOW")

    # Engine room demotion
    exp = Path("/var/www/html/mcp/explorer.html")
    if exp.exists():
        txt = exp.read_text(errors="replace")
        r.add(
            "explorer.engine_room_banner",
            "engine-room-banner" in txt or "Engine room" in txt,
            "Tool Explorer must declare engine room ≠ cockpit",
        )

    return r


def _resolve_route_lazy_chunks(route_path: str, index_js: str) -> list[str]:
    """Map an SPA route path to lazy-loaded Vite/Rollup chunk paths relative to /assets/."""
    clean = route_path.rstrip("/") or "/"
    candidates = [clean]
    if clean != "/":
        candidates.append(clean + "/")

    lazy_bindings = dict(
        re.findall(
            r"([A-Za-z0-9_$]+)\s*=\s*(?:\([^)]+\.lazy\)|[A-Za-z0-9_$.]*lazy)"
            r"\([^;]{0,220}?import\(\s*[\"'`]([^\"'`]+)[\"'`]",
            index_js,
        )
    )
    if not lazy_bindings:
        return []

    chunk_paths: list[str] = []
    seen: set[str] = set()
    for cand in candidates:
        route_pat = re.compile(
            r"path\s*:\s*[\"'`]"
            + re.escape(cand)
            + r"[\"'`]\s*,\s*element\s*:\s*([^}]{0,140})",
        )
        for m in route_pat.finditer(index_js):
            for sym in re.findall(r"\(\s*([A-Za-z0-9_$]+)\s*,", m.group(1)):
                target = lazy_bindings.get(sym)
                if target and target not in seen:
                    seen.add(target)
                    chunk_paths.append(target)
    return chunk_paths


def _extract_jsx_prose(js_text: str) -> str:
    """Extract rendered string literals from minified JSX while ignoring className props and void linebreaks."""
    cleaned = re.sub(
        r"\bclassName\s*:\s*(?:`[^`]*`|\"[^\"]*\"|'[^']*')",
        " ",
        js_text,
    )
    cleaned = re.sub(
        r"\(\s*0\s*,\s*[A-Za-z0-9_$]+\.jsxs?\s*\)\(\s*[\"'`](?:br|hr|wbr)[\"'`]\s*,\s*\{\s*\}\s*\)",
        " ",
        cleaned,
    )
    parts = [m.group(2) for m in re.finditer(r"([\"'`])((?:\\.|(?!\1).)*)\1", cleaned)]
    return re.sub(r"\s+", " ", " ".join(parts))


def _marker_present(marker: str, html_body: str, js_prose: str) -> bool:
    """Check whether marker appears in HTML text/DOM or extracted SPA JS prose without CSS class spoofing."""
    mk_norm = re.sub(r"\s+", " ", marker).strip()
    mk_lower = mk_norm.lower()
    if mk_lower in html_body.lower():
        return True
    stripped_html = re.sub(r"<[^>]+>", " ", html_body)
    plain_html = re.sub(r"\s+", " ", stripped_html).lower()
    if mk_lower in plain_html:
        return True
    if not js_prose:
        return False
    # Guard pure-alpha single-word markers inside JS against Tailwind utility substrings (e.g. 'capitalize' != 'capital')
    if re.fullmatch(r"[A-Za-z]+", mk_norm):
        return bool(
            re.search(
                r"(?<![A-Za-z])" + re.escape(mk_norm) + r"(?![A-Za-z])",
                js_prose,
                re.IGNORECASE,
            )
        )
    return mk_lower in js_prose.lower()


def cmd_verify(args: argparse.Namespace) -> Report:
    r = Report(mode="verify", ts=utc_now(), ok=True)
    urls = load_urls(Path(args.urls) if args.urls else None)
    if args.url:
        urls = [args.url]
    if not urls:
        r.add("urls", False, "no URLs loaded", "YELLOW")
        return r

    results = []
    for canonical_url in urls:
        probe_url = canonical_url
        if WEBZEN_BASE_URL and canonical_url.startswith("https://arif-fazil.com"):
            probe_url = WEBZEN_BASE_URL + canonical_url[len("https://arif-fazil.com") :]

        code, body, err = fetch(probe_url, timeout=args.timeout)
        markers = TRUTH_MARKERS.get(canonical_url, []) or TRUTH_MARKERS.get(probe_url, [])
        js_chunks_text: list[str] = []
        spa_note = ""

        # SPA shell: pull linked index-*.js + route-bound lazy chunks and search markers cleanly (F2 honesty)
        if canonical_url.rstrip("/") in {u.rstrip("/") for u in SPA_SHELL_URLS} or (
            code == 200 and "assets/index-" in body and markers
        ):
            m = re.search(r"(/assets/index-[A-Za-z0-9_-]+\.js)", body)
            if m:
                parsed = urllib.parse.urlsplit(probe_url)
                origin = f"{parsed.scheme}://{parsed.netloc}"
                asset_url = origin + m.group(1)
                ac, ab, _ = fetch(asset_url, timeout=args.timeout, max_bytes=3_000_000)
                if ac == 200 and ab:
                    js_chunks_text.append(ab)
                    spa_note = f" spa_bundle={m.group(1)} asset_bytes={len(ab)}"
                    chunk_rels = _resolve_route_lazy_chunks(parsed.path, ab)
                    fetched_chunks: list[str] = []
                    for rel in chunk_rels:
                        resolved_asset = urllib.parse.urljoin("/assets/", rel)
                        cc, cb, _ = fetch(origin + resolved_asset, timeout=args.timeout, max_bytes=3_000_000)
                        if cc == 200 and cb:
                            js_chunks_text.append(cb)
                            fetched_chunks.append(Path(resolved_asset).name)
                    if fetched_chunks:
                        spa_note += f" lazy_chunks={','.join(fetched_chunks)}"

        js_prose = _extract_jsx_prose("\n".join(js_chunks_text)) if js_chunks_text else ""
        missing = [mk for mk in markers if not _marker_present(mk, body, js_prose)]
        # Soft-404 patterns
        soft = code == 200 and (
            "404 — Not Found" in body
            or body.strip() in ("", "404")
            or (len(body) < 80 and "not found" in body.lower())
        )
        ok = code == 200 and not soft and not missing
        detail = f"HTTP {code} bytes={len(body)}{spa_note}"
        if err:
            detail += f" err={err}"
        if soft:
            detail += " SOFT404"
        if missing:
            detail += f" missing_markers={missing}"
        r.add(f"url.{canonical_url}", ok, detail, "GREEN" if ok else "YELLOW")
        results.append({"url": canonical_url, "code": code, "ok": ok, "missing": missing})
    r.meta["results"] = results
    r.meta["pass"] = sum(1 for x in results if x["ok"])
    r.meta["fail"] = sum(1 for x in results if not x["ok"])
    return r


def cmd_orphan(args: argparse.Namespace) -> Report:
    """YELLOW — dry-run only. Never applies rsync --delete."""
    r = Report(
        mode="orphan", ts=utc_now(), ok=True, meta={"band": "YELLOW", "mutates": False}
    )
    src = Path(args.src)
    dest = Path(args.dest)
    if not src.is_dir() or not dest.is_dir():
        r.add("paths", False, f"src={src} dest={dest} must be directories", "ORANGE")
        return r

    # rsync dry-run delete list
    cmd = ["rsync", "-avzn", "--delete", f"{src}/", f"{dest}/"]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
        out = (proc.stdout or "") + (proc.stderr or "")
    except Exception as e:
        r.add("rsync", False, str(e), "ORANGE")
        return r

    deleting = [ln for ln in out.splitlines() if ln.startswith("deleting ")]
    r.meta["delete_count"] = len(deleting)
    r.meta["delete_sample"] = deleting[:40]
    # 2026-10-19 (333-AGI): senarai PENUH untuk pengelas rujukan pengguna
    # (site-audit-metabolism). delete_sample truncate pada 40 — pengelas perlu
    # semua calon untuk kiraan tepat. Additive; tiada perubahan kelakuan alat.
    r.meta["delete_all"] = deleting
    # Heuristic: any delete of non-trivial paths → HOLD signal
    hold = len(deleting) > 0
    r.add(
        "orphan.preview",
        True,  # command succeeded
        f"{len(deleting)} would be deleted (HOLD if unexpected)",
        "YELLOW" if hold else "GREEN",
    )
    if hold and not args.allow_deletes:
        r.add(
            "orphan.policy",
            False,
            "deletes listed — review before any rsync --delete; re-run with --allow-deletes only after human review",
            "ORANGE",
        )
        r.ok = False  # fail closed for automation
    return r


def cmd_ephemeral(args: argparse.Namespace) -> Report:
    """GREEN sandbox: write temp script, run, destroy. No secrets, no production paths."""
    r = Report(
        mode="ephemeral",
        ts=utc_now(),
        ok=True,
        meta={"band": "GREEN", "authority": "NONE"},
    )
    root = _writable_ephemeral_root()
    eid = hashlib.sha256(f"{time.time()}:{args.task}".encode()).hexdigest()[:12]
    work = root / f"ephem-{eid}"
    work.mkdir(parents=True, exist_ok=False)
    r.meta["work"] = str(work)
    r.meta["task"] = args.task

    # Deny list — ephemeral must not claim authority
    deny = [
        r"kunci-mas",
        r"vault\.flat",
        r"/\.secrets/",
        r"systemctl\s+(restart|stop|disable)",
        r"caddy\s+reload",
        r"git\s+push",
        r"DROP\s+TABLE",
        r"rm\s+-rf\s+/",
        r"chmod\s+777",
    ]

    code = args.code
    if args.code_file:
        code = Path(args.code_file).read_text()
    if not code:
        # Default safe probe generator for the stated task
        code = f'''#!/usr/bin/env python3
"""Ephemeral tool — auto-generated. Task: {args.task!r}
Destroys with parent CLI. No authority. GREEN only.
"""
import json, sys, urllib.request
task = {args.task!r}
# minimal: fetch missions.json and print mission verbs
url = "https://arif-fazil.com/missions.json"
try:
    with urllib.request.urlopen(url, timeout=10) as r:
        data = json.loads(r.read().decode())
    verbs = [m.get("verb") for m in data.get("missions", [])]
    print(json.dumps({{"task": task, "verbs": verbs, "ok": len(verbs) == 6}}))
    sys.exit(0 if len(verbs) == 6 else 2)
except Exception as e:
    print(json.dumps({{"task": task, "ok": False, "error": str(e)}}))
    sys.exit(1)
'''

    for pat in deny:
        if re.search(pat, code, re.I):
            r.add("ephemeral.deny", False, f"code matches deny pattern: {pat}", "RED")
            if not args.keep:
                shutil.rmtree(work, ignore_errors=True)
            return r

    script = work / "tool.py"
    script.write_text(code)
    script.chmod(0o700)
    r.add("ephemeral.write", True, str(script))

    # Test
    try:
        proc = subprocess.run(
            [sys.executable, str(script)],
            capture_output=True,
            text=True,
            timeout=args.timeout,
            cwd=str(work),
            env={
                **{
                    k: v
                    for k, v in os.environ.items()
                    if not re.search(
                        r"(API_KEY|SECRET|PASSWORD|PRIVATE_KEY|KUNCI|Bearer)", k, re.I
                    )
                },
                "HOME": str(work),
                "PYTHONDONTWRITEBYTECODE": "1",
            },
        )
        out = (proc.stdout or "")[-4000:]
        err = (proc.stderr or "")[-2000:]
        r.add(
            "ephemeral.test",
            proc.returncode == 0,
            f"exit={proc.returncode} stdout={out[:500]!r} stderr={err[:200]!r}",
        )
        r.meta["stdout"] = out
        r.meta["returncode"] = proc.returncode
    except subprocess.TimeoutExpired:
        r.add("ephemeral.test", False, f"timeout {args.timeout}s", "YELLOW")
    except Exception as e:
        r.add("ephemeral.test", False, str(e), "YELLOW")

    # Destroy
    if args.keep:
        r.add("ephemeral.destroy", True, f"KEPT {work} (--keep)", "YELLOW")
        r.meta["destroyed"] = False
    else:
        shutil.rmtree(work, ignore_errors=True)
        gone = not work.exists()
        r.add(
            "ephemeral.destroy",
            gone,
            "destroyed" if gone else f"FAILED to remove {work}",
        )
        r.meta["destroyed"] = gone

    r.meta["promotion"] = (
        "NOT_PROPOSED — run repeatedly + human approve before permanent skill"
    )
    return r


def cmd_doctor(args: argparse.Namespace) -> Report:
    r = Report(mode="doctor", ts=utc_now(), ok=True)
    for sub in (cmd_sense, cmd_verify):
        if sub is cmd_verify:
            ns = argparse.Namespace(urls=None, url=None, timeout=args.timeout)
        else:
            ns = args
        part = sub(ns)
        for c in part.checks:
            r.checks.append(c)
            if not c.ok:
                r.ok = False
        r.meta[part.mode] = part.meta

    if args.full:
        for sub in (cmd_parity, cmd_browser):
            ns = argparse.Namespace(
                timeout=max(args.timeout, 15),
                url=None,
                settle_ms=1200,
            )
            part = sub(ns)
            for c in part.checks:
                r.checks.append(c)
                if not c.ok:
                    r.ok = False
            r.meta[part.mode] = part.meta

    # Ephemeral self-smoke (safe default task)
    eargs = argparse.Namespace(
        task="doctor-smoke: fetch missions verbs",
        code=None,
        code_file=None,
        keep=False,
        timeout=min(args.timeout, 20),
    )
    try:
        ep = cmd_ephemeral(eargs)
        for c in ep.checks:
            r.checks.append(Check(f"doctor.{c.name}", c.ok, c.detail, c.band))
            if not c.ok:
                r.ok = False
        r.meta["ephemeral"] = ep.meta
    except OSError as e:
        r.add(
            "doctor.ephemeral",
            True,
            f"sandbox skipped (unwritable: {e}) — not a site failure",
            "YELLOW",
        )
        r.meta["ephemeral"] = {"skipped": True, "reason": str(e)}

    # One-line agent instruction
    r.meta["agent_next"] = (
        "If doctor OK: use web_zen.py parity + web_zen.py browser (or doctor --full) after edits. "
        "If oil/gas compute ENOENT: PYTHON_PATH (/root/venv missing); units may already be active — do not systemctl start. "
        "Never reload Caddy without F13 approval (T3 HOLD). "
        "Never rsync --delete without: python3 scripts/web-zen/web_zen.py orphan --src ... --dest ..."
    )
    return r


_CF_CHALLENGE_RE = re.compile(
    rb"<script[^>]*>(?:(?!</script>).)*?(?:__CF\$cv\$params|cdn-cgi/challenge-platform)(?:(?!</script>).)*?</script>",
    re.DOTALL | re.IGNORECASE,
)


def _fetch_origin_bytes(host: str, url: str, timeout: int = DEFAULT_TIMEOUT) -> tuple[int, bytes, str]:
    """Fetch raw response bytes directly from local Caddy via curl --resolve <host>:443:127.0.0.1."""
    marker = b"\n__HTTP_CODE__:"
    cmd = [
        "curl",
        "-sS",
        "-L",
        "--max-time",
        str(timeout),
        "--resolve",
        f"{host}:443:127.0.0.1",
        "-H",
        "User-Agent: Mozilla/5.0 (X11; Linux x86_64) Chrome/131.0.0.0 Safari/537.36",
        "-w",
        "\n__HTTP_CODE__:%{http_code}",
        url,
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, timeout=timeout + 5)
    except Exception as e:
        return 0, b"", str(e)
    raw = proc.stdout or b""
    idx = raw.rfind(marker)
    if proc.returncode != 0 or idx == -1:
        err = (proc.stderr or b"").decode("utf-8", errors="replace").strip()
        return 0, b"", err or f"curl rc={proc.returncode}"
    body = raw[:idx]
    code_str = raw[idx + len(marker) :].decode("ascii", errors="replace").strip()
    try:
        code = int(code_str)
    except ValueError:
        code = 0
    return code, body, ""


def _normalized_sha256(data: bytes) -> str:
    cleaned = _CF_CHALLENGE_RE.sub(b"", data)
    return hashlib.sha256(cleaned).hexdigest()


def _home_disk_path() -> Path:
    """Resolve the file Caddy actually serves for `/`.

    2026-12-16: /etc/caddy/vhosts/arif-fazil.com.conf rewrites `/` -> /zen-home.html
    (F13 order 2026-12-16). Comparing origin `/` against index.html then fails on a
    correct deploy. Read the Caddy rewrite rather than assuming index.html.
    """
    zen = Path("/var/www/html/arif/zen-home.html")
    caddy = Path("/etc/caddy/vhosts/arif-fazil.com.conf")
    if zen.is_file() and caddy.is_file():
        try:
            if "rewrite * /zen-home.html" in caddy.read_text(errors="ignore"):
                return zen
        except OSError:
            pass
    return Path("/var/www/html/arif/index.html")


def cmd_parity(args: argparse.Namespace) -> Report:
    """Origin SHA-256 parity (--resolve 127.0.0.1), split-root mirror parity, and organ contracts."""
    r = Report(mode="parity", ts=utc_now(), ok=True)
    origin_targets = [
        ("arif-fazil.com", "https://arif-fazil.com/", _home_disk_path()),
        ("arif-fazil.com", "https://arif-fazil.com/human/", Path("/var/www/html/human/index.html")),
        ("arif-fazil.com", "https://arif-fazil.com/institution/", Path("/var/www/html/institution/index.html")),
        ("arif-fazil.com", "https://arif-fazil.com/llms.txt", Path("/var/www/html/llms.txt")),
        ("arif-fazil.com", "https://arif-fazil.com/999/", Path("/var/www/html/arif/999/index.html")),
        (
            "arif-fazil.com",
            "https://arif-fazil.com/earth/kinabalu-cross-section.html",
            Path("/var/www/html/earth/kinabalu-cross-section.html"),
        ),
        ("geox.arif-fazil.com", "https://geox.arif-fazil.com/", Path("/var/www/html/geox/index.html")),
        ("well.arif-fazil.com", "https://well.arif-fazil.com/", Path("/var/www/html/well/index.html")),
        ("well.arif-fazil.com", "https://well.arif-fazil.com/llms.txt", Path("/var/www/html/well/llms.txt")),
    ]
    for host, url, disk_path in origin_targets:
        if not disk_path.is_file():
            r.add(f"origin.{url}", False, f"MISSING disk file {disk_path}", "RED")
            continue
        code, body, err = _fetch_origin_bytes(host, url, timeout=args.timeout)
        disk_sha = _normalized_sha256(disk_path.read_bytes())
        orig_sha = _normalized_sha256(body) if body else ""
        match = code == 200 and bool(orig_sha) and orig_sha == disk_sha
        detail = f"HTTP {code} origin={orig_sha[:12]} disk={disk_sha[:12]} ({disk_path})"
        if err:
            detail += f" err={err}"
        r.add(f"origin.{url}", match, detail, "GREEN" if match else "RED")

    # Disk-to-disk source/mirror invariants that must stay aligned
    mirror_pairs = [
        ("mirror.well_repo_vs_webroot", Path("/root/WELL/index.html"), Path("/var/www/html/well/index.html"), True),
        (
            "mirror.split.institution",
            Path("/var/www/html/institution/index.html"),
            Path("/var/www/html/arif/institution/index.html"),
            True,
        ),
        (
            "mirror.split.llms_txt",
            Path("/var/www/html/llms.txt"),
            Path("/var/www/html/arif/llms.txt"),
            True,
        ),
        (
            "mirror.split.kinabalu_section",
            Path("/var/www/html/earth/kinabalu-cross-section.html"),
            Path("/var/www/html/arif/earth/kinabalu-cross-section.html"),
            True,
        ),
        (
            "mirror.split.human_note",
            Path("/var/www/html/human/index.html"),
            Path("/var/www/html/arif/human/index.html"),
            False,
        ),
    ]
    for name, a, b, strict in mirror_pairs:
        if not a.is_file() or not b.is_file():
            r.add(name, not strict, f"missing copy a={a.exists()} b={b.exists()}", "ORANGE" if strict else "YELLOW")
            continue
        sa = hashlib.sha256(a.read_bytes()).hexdigest()[:12]
        sb = hashlib.sha256(b.read_bytes()).hexdigest()[:12]
        same = sa == sb
        if strict:
            r.add(name, same, f"{sa} vs {sb} ({a.name})", "GREEN" if same else "RED")
        else:
            r.add(
                name,
                True,
                f"Caddy serves /var/www/html/human/ ({sa}); arif/human/={sb} ({'MATCH' if same else 'INTENTIONAL_RICH_ROOT'})",
                "GREEN" if same else "YELLOW",
            )

    # Live organ contracts via origin
    organ_endpoints = [
        ("well.arif-fazil.com", "https://well.arif-fazil.com/health", None),
        ("well.arif-fazil.com", "https://well.arif-fazil.com/mcp", "WELL"),
        ("geox.arif-fazil.com", "https://geox.arif-fazil.com/health", None),
    ]
    for host, url, expected_text in organ_endpoints:
        code, body, err = _fetch_origin_bytes(host, url, timeout=args.timeout)
        txt = body.decode("utf-8", errors="replace")
        json_ok = False
        try:
            json.loads(txt)
            json_ok = True
        except Exception:
            json_ok = False
        has_marker = (expected_text in txt) if expected_text else True
        ok = code == 200 and json_ok and has_marker
        detail = f"HTTP {code} json={json_ok} bytes={len(body)}"
        if err:
            detail += f" err={err}"
        r.add(f"organ.{url}", ok, detail, "GREEN" if ok else "YELLOW")

    return r


def cmd_browser(args: argparse.Namespace) -> Report:
    """Run headless /usr/bin/google-chrome Playwright verification via browser_probe.mjs."""
    r = Report(mode="browser", ts=utc_now(), ok=True)
    probe = SCRIPT_DIR / "browser_probe.mjs"
    if not probe.is_file():
        r.add("browser.probe_script", False, f"missing {probe}", "RED")
        return r
    cmd = ["node", str(probe), "--json", f"--settle-ms={args.settle_ms}"]
    for u in args.url or []:
        cmd.append(f"--url={u}")
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
    except Exception as e:
        r.add("browser.exec", False, str(e), "RED")
        return r

    try:
        data = json.loads(proc.stdout or "{}")
    except Exception as e:
        r.add("browser.parse", False, f"rc={proc.returncode} parse={e} stderr={proc.stderr[:300]}", "RED")
        return r

    if data.get("error"):
        r.add("browser.runtime", False, str(data["error"]), "RED")
        return r

    results = data.get("results", [])
    r.meta["total"] = len(results)
    r.meta["passed"] = data.get("passed", 0)
    r.meta["failed"] = data.get("failed", 0)
    for item in results:
        ok = bool(item.get("ok"))
        label = f"browser.{item.get('viewport')}.{item.get('url')}"
        if ok:
            detail = f"HTTP {item.get('status')} text={item.get('textLen')} overflow={item.get('overflowPx')}px"
            if item.get("wellChecks"):
                detail += f" well={item['wellChecks']}"
        else:
            detail = f"FAIL {item.get('failures')} pageErrors={item.get('pageErrors')} consoleErrors={item.get('consoleErrors')}"
        r.add(label, ok, detail, "GREEN" if ok else "RED")

    if not results:
        r.add("browser.results", False, "no results returned from browser_probe.mjs", "RED")
    return r


def cmd_preflight(_args: argparse.Namespace) -> Report:
    """Agentic-web pre-deploy gate (EUREKA-4 hardcode, 2026-09-07). Engine-level, not prompt-level.

    FATAL: AGENTIC_WEB_VIOLATION when any sovereign machine-discovery surface is
    missing from the SOURCE tree, or the integrity binding (sha256(world-state.json)
    ↔ /world/ footer) diverges. deploy-vps.sh calls this BEFORE any webroot
    mutation or Caddy reload. Fix source — never bypass the gate.
    """
    r = Report(
        mode="preflight",
        ts=datetime.now(timezone.utc).isoformat(timespec="seconds"),
        ok=True,
    )
    P = SITE_PUBLIC

    def need(rel: str, markers: list[str]) -> None:
        p = P / rel
        if not p.is_file():
            r.add(
                f"preflight.{rel}",
                False,
                "FATAL: AGENTIC_WEB_VIOLATION — missing in source tree",
                "RED",
            )
            return
        body = p.read_text(encoding="utf-8", errors="replace")
        missing = [m for m in markers if m not in body]
        if missing:
            r.add(
                f"preflight.{rel}",
                False,
                f"FATAL: AGENTIC_WEB_VIOLATION — missing markers {missing}",
                "RED",
            )
        else:
            r.add(f"preflight.{rel}", True, f"present ({len(body)}B)")

    # a) Canonical machine-discovery surfaces at root (agents read these first)
    need("llms.txt", ["arifOS", "Ditempa"])
    need("robots.txt", ["User-agent", "Allow: /"])
    need("missions.json", ["Investigate"])
    need("rsl.xml", ["<resource>", "sha256"])  # ledger required, license-only fails
    # b) Machine state + semantic anchors + integrity binding
    need("world-state.json", ["provenance_witness", "brent_crude_usd", "seal_status"])
    need("world/index.html", ["integrity", "sha256:", "<data value"])
    ws, idx = P / "world-state.json", P / "world" / "index.html"
    if ws.is_file() and idx.is_file():
        sha = hashlib.sha256(ws.read_bytes()).hexdigest()
        bound = sha in idx.read_text(encoding="utf-8", errors="replace")
        r.add(
            "preflight.integrity-binding",
            bound,
            (
                f"sha256(world-state.json) [{sha[:12]}…] bound in /world/ footer"
                if bound
                else "FATAL: AGENTIC_WEB_VIOLATION — /world/ footer hash does not bind world-state.json"
            ),
            "GREEN" if bound else "RED",
        )

    r.meta["agent_next"] = (
        "Deploy allowed only when preflight OK. Any RED = "
        "FATAL: AGENTIC_WEB_VIOLATION — fix source, never bypass."
    )
    return r


def cmd_caddy_hint(_args: argparse.Namespace) -> Report:
    r = Report(mode="caddy-reload-hint", ts=utc_now(), ok=True)
    r.add(
        "systemd_reload",
        False,
        "systemctl reload caddy often fails NAMESPACE (/tmp mount) on this host — do not assume it applied",
        "ORANGE",
    )
    r.add(
        "safe_path",
        True,
        "1) edit Caddyfile 2) caddy validate --config /etc/caddy/Caddyfile "
        "3) /usr/bin/caddy reload --config /etc/caddy/Caddyfile --force "
        "4) verify URLs with web_zen.py verify",
        "YELLOW",
    )
    r.meta["mutates"] = False
    r.meta["authority"] = (
        "Caddy reload is authority-adjacent — T3 if production blast radius unclear"
    )
    return r


def write_receipt(report: Report, out_dir: Path | None) -> Path | None:
    if out_dir is None:
        return None
    try:
        out_dir.mkdir(parents=True, exist_ok=True)
        path = out_dir / f"web-zen-{report.mode}-{report.ts.replace(':', '')}.json"
        path.write_text(json.dumps(report.to_dict(), indent=2))
        return path
    except OSError:
        fallback = Path("/tmp")
        fallback.mkdir(parents=True, exist_ok=True)
        path = fallback / f"web-zen-{report.mode}-{report.ts.replace(':', '')}.json"
        try:
            path.write_text(json.dumps(report.to_dict(), indent=2))
            return path
        except Exception:
            return None


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(
        prog="web_zen",
        description="Agentic web zen modes — sense · verify · orphan · ephemeral · doctor",
    )
    # Parent flags also on subparsers so `doctor --json` works (agents will).
    common = argparse.ArgumentParser(add_help=False)
    common.add_argument("--json", action="store_true", help="machine output only")
    common.add_argument(
        "--receipt-dir",
        default=str(
            FORGE_WORK / datetime.now(timezone.utc).strftime("%Y-%m-%d") / "web-zen"
        ),
        help="write JSON receipt",
    )
    common.add_argument("--no-receipt", action="store_true")
    p.add_argument("--json", action="store_true", help="machine output only")
    p.add_argument(
        "--receipt-dir",
        default=str(
            FORGE_WORK / datetime.now(timezone.utc).strftime("%Y-%m-%d") / "web-zen"
        ),
        help="write JSON receipt",
    )
    p.add_argument("--no-receipt", action="store_true")
    sub = p.add_subparsers(dest="cmd", required=True)

    s = sub.add_parser(
        "sense", parents=[common], help="Map substrate + APIs + missions contract"
    )
    s.set_defaults(func=cmd_sense)

    v = sub.add_parser("verify", parents=[common], help="Content-truth crawl")
    v.add_argument("--urls", help="URL list file")
    v.add_argument("--url", help="single URL")
    v.add_argument("--timeout", type=int, default=DEFAULT_TIMEOUT)
    v.set_defaults(func=cmd_verify)

    o = sub.add_parser(
        "orphan",
        parents=[common],
        help="Dry-run rsync --delete preview (fail closed if deletes)",
    )
    o.add_argument("--src", required=True)
    o.add_argument("--dest", required=True)
    o.add_argument(
        "--allow-deletes",
        action="store_true",
        help="do not fail when deletes listed (still dry-run)",
    )
    o.set_defaults(func=cmd_orphan)

    e = sub.add_parser(
        "ephemeral", parents=[common], help="Generate → test → destroy disposable tool"
    )
    e.add_argument(
        "--task", required=True, help="why this tool is needed (mission gap)"
    )
    e.add_argument("--code-file", help="path to python tool source")
    e.add_argument("--code", help="inline python (avoid secrets)")
    e.add_argument("--keep", action="store_true", help="do not destroy workdir (debug)")
    e.add_argument("--timeout", type=int, default=30)
    e.set_defaults(func=cmd_ephemeral)

    d = sub.add_parser(
        "doctor", parents=[common], help="sense + verify + ephemeral smoke (--full adds parity + browser)"
    )
    d.add_argument("--timeout", type=int, default=DEFAULT_TIMEOUT)
    d.add_argument("--full", action="store_true", help="also run origin parity and headless browser checks")
    d.set_defaults(func=cmd_doctor)

    pr = sub.add_parser(
        "parity",
        parents=[common],
        help="Origin --resolve SHA-256 parity + split-root mirrors + organ contracts",
    )
    pr.add_argument("--timeout", type=int, default=DEFAULT_TIMEOUT)
    pr.set_defaults(func=cmd_parity)

    br = sub.add_parser(
        "browser",
        parents=[common],
        help="Headless /usr/bin/google-chrome desktop+mobile check via browser_probe.mjs",
    )
    br.add_argument("--url", action="append", help="URL to check (repeatable; defaults to constellation suite)")
    br.add_argument("--settle-ms", type=int, default=1200)
    br.set_defaults(func=cmd_browser)

    c = sub.add_parser(
        "caddy-reload-hint", parents=[common], help="safe reload path (no mutation)"
    )
    c.set_defaults(func=cmd_caddy_hint)

    pf = sub.add_parser(
        "preflight",
        parents=[common],
        help="agentic-web pre-deploy gate (FATAL on missing discovery surfaces)",
    )
    pf.set_defaults(func=cmd_preflight)

    args = p.parse_args(argv)
    report: Report = args.func(args)

    receipt = None
    if not args.no_receipt:
        receipt = write_receipt(report, Path(args.receipt_dir))
        report.meta["receipt"] = str(receipt) if receipt else None

    if args.json:
        print(json.dumps(report.to_dict(), indent=2))
    else:
        status = "OK" if report.ok else "FAIL"
        print(f"web_zen · {report.mode} · {status} · {report.ts}")
        for c in report.checks:
            mark = "✓" if c.ok else "✗"
            print(f"  {mark} [{c.band}] {c.name}: {c.detail}")
        if receipt:
            print(f"receipt: {receipt}")
        if report.meta.get("agent_next"):
            print(f"\nagent_next: {report.meta['agent_next']}")

    return 0 if report.ok else 1


if __name__ == "__main__":
    sys.exit(main())
