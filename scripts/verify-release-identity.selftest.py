#!/usr/bin/env python3
"""Prove the release-identity check can pass, and prove it can fail.

Each case builds a throwaway dist/, stamps it with the real stamp script, serves
it on loopback, and runs the real check against it. A check that cannot fail is
not a check, so most cases here assert a non-zero exit.

  python3 scripts/verify-release-identity.selftest.py   → exit 0 iff every case holds
"""
from __future__ import annotations

import functools
import http.server
import importlib.util
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile
import threading

REPO = pathlib.Path(__file__).resolve().parent.parent
STAMP = REPO / "sites" / "arif-fazil.com" / "scripts" / "stamp-release-identity.mjs"
COMMIT = "7e68365f6f4d0b7a2c1e9f8a7b6c5d4e3f2a1b90"
OTHER = "0" * 39 + "1"
SHELL = (
    "<!doctype html>\n<html><head><title>t</title></head><body>"
    '<script type="module" src="/assets/index-AAAA1111.js"></script>'
    '<link rel="stylesheet" href="/assets/index-BBBB2222.css">'
    "</body></html>\n"
)

spec = importlib.util.spec_from_file_location("vri", REPO / "scripts" / "verify-release-identity.py")
vri = importlib.util.module_from_spec(spec)
assert spec.loader
spec.loader.exec_module(vri)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):  # noqa: D102
        pass


def stamp(dist: pathlib.Path, commit: str | None, dirty: str | None,
          script: pathlib.Path = STAMP) -> subprocess.CompletedProcess:
    env = dict(os.environ, ARIF_BUILD_DIST=str(dist))
    for k in ("ARIF_BUILD_COMMIT", "ARIF_BUILD_DIRTY"):
        env.pop(k, None)
    cmd = ["node", str(script), "--dist", str(dist)]
    if commit is not None:
        cmd += ["--commit", commit]
    if dirty is not None:
        cmd += ["--dirty", dirty]
    return subprocess.run(cmd, capture_output=True, text=True, env=env)


def serve(root: pathlib.Path) -> http.server.ThreadingHTTPServer:
    handler = functools.partial(Quiet, directory=str(root))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


results: list[tuple[str, bool, str]] = []


def case(name: str, held: bool, detail: str) -> None:
    results.append((name, held, detail))


def fresh(tmp: pathlib.Path) -> pathlib.Path:
    dist = tmp / "dist"
    shutil.rmtree(dist, ignore_errors=True)
    (dist / "assets").mkdir(parents=True)
    (dist / "index.html").write_text(SHELL)
    (dist / "assets" / "index-AAAA1111.js").write_text("console.log('entry')\n")
    (dist / "assets" / "index-BBBB2222.css").write_text("body{color:#111}\n")
    return dist


def publish(dist: pathlib.Path, tmp: pathlib.Path) -> None:
    """Swap a built dist into the directory the loopback server serves."""
    shutil.rmtree(tmp / "dist")
    shutil.copytree(dist, tmp / "dist")


def expect(name: str, code: int, want: int, res: dict) -> None:
    case(name, code == want, f"exit {code} ({res.get('reason', '')[:90]}) — wanted {want}")


def main() -> int:
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="release-identity-selftest-"))
    httpd = serve(tmp / "dist")  # the dist dir is the site root the marker paths are absolute to
    try:
        url = f"http://127.0.0.1:{httpd.server_port}/"

        # 1. clean commit → MATCH
        dist = fresh(tmp)
        r = stamp(dist, COMMIT, "false")
        case("stamp exits 0 on a clean commit", r.returncode == 0, f"rc={r.returncode} {r.stderr[:80]}")
        html = (dist / "index.html").read_text()
        meta = html.split('content="')[1].split('"')[0]
        case("marker is commit + dirty + scope only", meta == f"commit={COMMIT};dirty=false;scope=shell", meta)
        case("marker leaks no path or host", tmp.name not in html and "/root" not in html and "http" not in meta, "checked")
        code, res = vri.check(url)
        expect("clean stamp → MATCH", code, vri.EXIT_MATCH, res)
        case("MATCH names the commit", res.get("commit") == COMMIT, str(res.get("commit")))
        case("both assets compared", len(res.get("assets", [])) == 2 and all(a["equal"] for a in res["assets"]), "2 assets")

        # 2. idempotent
        before = (dist / "index.html").read_bytes()
        stamp(dist, COMMIT, "false")
        case("second stamp leaves bytes identical", (dist / "index.html").read_bytes() == before, "byte-compare")

        # 3. served bytes ≠ stamped bytes → FAIL
        (dist / "assets" / "index-AAAA1111.js").write_text("console.log('tampered')\n")
        code, res = vri.check(url)
        expect("corrupted asset → FAIL", code, vri.EXIT_FAIL, res)

        # 4. no marker → UNKNOWN
        fresh(tmp)
        code, res = vri.check(url)
        expect("unstamped shell → UNKNOWN", code, vri.EXIT_UNKNOWN, res)

        # 5. dirty tree → UNKNOWN
        dist = fresh(tmp)
        stamp(dist, COMMIT, "true")
        code, res = vri.check(url)
        expect("dirty build → UNKNOWN", code, vri.EXIT_UNKNOWN, res)
        case("dirty verdict names the cause", "dirty" in res.get("reason", ""), res.get("reason", "")[:80])

        # 6. no commit → UNKNOWN
        dist = fresh(tmp)
        stamp(dist, "not-a-sha", None)
        code, res = vri.check(url)
        expect("unresolvable commit → UNKNOWN", code, vri.EXIT_UNKNOWN, res)
        case("unknown-commit verdict names the cause", "no resolvable" in res.get("reason", ""), res.get("reason", "")[:80])

        # 7. expected commit differs → FAIL
        dist = fresh(tmp)
        stamp(dist, COMMIT, "false")
        code, res = vri.check(url, expect_commit=OTHER)
        expect("lagging release → FAIL", code, vri.EXIT_FAIL, res)
        code, res = vri.check(url, expect_commit=COMMIT)
        expect("expected commit equal → MATCH", code, vri.EXIT_MATCH, res)

        # 8. listed asset missing from the server → FAIL
        dist = fresh(tmp)
        stamp(dist, COMMIT, "false")
        (dist / "assets" / "index-BBBB2222.css").unlink()
        code, res = vri.check(url)
        expect("listed asset not served → FAIL", code, vri.EXIT_FAIL, res)

        # 9. stamp refuses a shell whose entry is missing from dist
        dist = fresh(tmp)
        (dist / "assets" / "index-AAAA1111.js").unlink()
        r = stamp(dist, COMMIT, "false")
        case("stamp refuses when the entry script is missing", r.returncode == 1 and "arif-release" not in (dist / "index.html").read_text(), f"rc={r.returncode}")

        # 10. shell swaps assets after stamping → FAIL
        dist = fresh(tmp)
        stamp(dist, COMMIT, "false")
        h = (dist / "index.html").read_text().replace("index-AAAA1111.js", "index-CCCC3333.js")
        (dist / "index.html").write_text(h)
        (dist / "assets" / "index-CCCC3333.js").write_text("console.log('other')\n")
        code, res = vri.check(url)
        expect("marker stale vs shell → FAIL", code, vri.EXIT_FAIL, res)

        # 11-15. git-backed: the stamp asks a real repository, no overrides.
        # The stamp script derives its repo from its own path, so it is copied
        # into a throwaway repository laid out like the real one.
        repo = tmp / "repo"
        site = repo / "sites" / "arif-fazil.com"
        (site / "src").mkdir(parents=True)
        (site / "scripts").mkdir()
        shutil.copy(STAMP, site / "scripts" / STAMP.name)
        (site / "index.html").write_text("source shell\n")
        (site / "src" / "App.tsx").write_text("export default 1\n")
        (site / "package.json").write_text('{"name":"t"}\n')
        (site / "public").mkdir()
        (site / "public" / "data.json").write_text('{"n":1}\n')
        (site / ".gitignore").write_text("dist/\n")
        fg = ["git", "-C", str(repo), "-c", "user.email=selftest@example.invalid", "-c", "user.name=selftest"]
        subprocess.run(fg + ["init", "-q"], check=True)
        subprocess.run(fg + ["add", "-A"], check=True)
        subprocess.run(fg + ["commit", "-q", "-m", "fixture"], check=True)
        head_sha = subprocess.run(fg + ["rev-parse", "HEAD"], check=True, capture_output=True, text=True).stdout.strip()
        git_stamp = site / "scripts" / STAMP.name

        fresh(site)
        r = stamp(site / "dist", None, None, script=git_stamp)
        html = (site / "dist" / "index.html").read_text()
        meta = html.split('content="')[1].split('"')[0]
        case("git: clean repo stamps its own HEAD", r.returncode == 0 and meta == f"commit={head_sha};dirty=false;scope=shell;tree_dirty=0", meta)

        (site / "src" / "App.tsx").write_text("export default 2\n")
        fresh(site)
        stamp(site / "dist", None, None, script=git_stamp)
        html = (site / "dist" / "index.html").read_text()
        meta = html.split('content="')[1].split('"')[0]
        case("git: edited shell input is dirty", meta == f"commit={head_sha};dirty=true;scope=shell;dirty_count=1;tree_dirty=1", meta)
        publish(site / "dist", tmp)
        code, res = vri.check(url)
        expect("git: edited shell input → UNKNOWN", code, vri.EXIT_UNKNOWN, res)

        subprocess.run(fg + ["checkout", "-q", "--", "sites/arif-fazil.com/src/App.tsx"], check=True)
        (site / "public" / "data.json").write_text('{"n":2}\n')
        fresh(site)
        stamp(site / "dist", None, None, script=git_stamp)
        html = (site / "dist" / "index.html").read_text()
        meta = html.split('content="')[1].split('"')[0]
        case("git: change outside the shell inputs is counted, not hidden",
             meta == f"commit={head_sha};dirty=false;scope=shell;tree_dirty=1", meta)
        publish(site / "dist", tmp)
        code, res = vri.check(url)
        expect("git: dirty public/ only → MATCH", code, vri.EXIT_MATCH, res)

        (site / "scripts" / "scratch.mjs").write_text("// untracked build input\n")
        fresh(site)
        stamp(site / "dist", None, None, script=git_stamp)
        html = (site / "dist" / "index.html").read_text()
        meta = html.split('content="')[1].split('"')[0]
        case("git: untracked build script is dirty", "dirty=true;scope=shell;dirty_count=1;tree_dirty=2" in meta, meta)

        loose = tmp / "loose"
        fresh(loose)
        (loose / "scripts").mkdir()
        shutil.copy(STAMP, loose / "scripts" / STAMP.name)  # outside any repository
        stamp(loose / "dist", None, None, script=loose / "scripts" / STAMP.name)
        html = (loose / "dist" / "index.html").read_text()
        meta = html.split('content="')[1].split('"')[0]
        publish(loose / "dist", tmp)
        code, res = vri.check(url)
        case("no git and no override → commit=unknown", meta == "commit=unknown;dirty=unknown;scope=shell", meta)
        expect("no git and no override → UNKNOWN", code, vri.EXIT_UNKNOWN, res)
    finally:
        httpd.server_close()
        shutil.rmtree(tmp, ignore_errors=True)

    held = sum(1 for _, ok, _ in results if ok)
    for name, ok, detail in results:
        print(f"{'PASS' if ok else 'FAIL'}  {name}  —  {detail}")
    print(json.dumps({"cases": len(results), "held": held, "failed": len(results) - held}))
    return 0 if held == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
