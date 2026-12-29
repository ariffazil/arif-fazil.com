#!/usr/bin/env bash
# live-drift-check.sh — silent on pass, prints only failures. Exit 1 on any drift.
# Checks: sitemap URLs 200, agent endpoints valid, subdomains reach 200,
# live /.well-known/*.json == repo main, live CSP == deploy/Caddyfile CSP.
# Usage: scripts/live-drift-check.sh [repo_root]   (cron-safe, read-only)
set -uo pipefail
ROOT="${1:-$(cd "$(dirname "$0")/.." && pwd)}"
SITE=https://arif-fazil.com
WK="$ROOT/sites/arif-fazil.com/public/.well-known"
fail=0; say(){ echo "DRIFT: $*"; fail=1; }

code(){ curl -s -o /dev/null -w '%{http_code}' -L --max-time 15 "$1"; }

# 1. sitemap
while read -r u; do c=$(code "$u"); [ "$c" = 200 ] || say "sitemap $u -> $c"; done \
  < <(curl -s --max-time 15 "$SITE/sitemap.xml" | grep -o '<loc>[^<]*' | sed 's/<loc>//')

# 2. agent endpoints parse + match repo
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
for f in agent-card.json ai-catalog.json ard.json mcp.json webmcp.json a2ui.json did.json; do
  curl -s --max-time 10 "$SITE/.well-known/$f" -o "$T/$f"
  python3 -m json.tool "$T/$f" >/dev/null 2>&1 || { say "$f invalid JSON live"; continue; }
  [ -f "$WK/$f" ] && ! python3 -c 'import json,sys;sys.exit(json.load(open(sys.argv[1]))!=json.load(open(sys.argv[2])))' "$T/$f" "$WK/$f" \
    && say "$f live != repo (deploy gap)"
done

# 3. subdomains (follow redirects)
for s in arifos mcp geox wealth well aaa forge; do
  c=$(code "https://$s.arif-fazil.com"); [ "$c" = 200 ] || say "$s.arif-fazil.com -> $c"
done

# 4. CSP live vs repo Caddyfile
live_csp=$(curl -sI --max-time 10 "$SITE" | tr -d '\r' | sed -n 's/^content-security-policy: //Ip' | head -1)
repo_csp=$(grep -o 'Content-Security-Policy "[^"]*"' "$ROOT/deploy/Caddyfile" | tail -1 | sed 's/^Content-Security-Policy "//;s/"$//')
[ "$live_csp" = "$repo_csp" ] || say "CSP live != deploy/Caddyfile (live config not from repo)"

exit $fail
