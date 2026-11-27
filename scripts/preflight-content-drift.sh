#!/usr/bin/env bash
# preflight-content-drift.sh — refuse a deploy that would drop live content
#
# Failure class (measured 2026-11-27): 207 hand-published files exist on the live
# web root with no counterpart in the tree being deployed — e.g. the makcikgpt-md
# mirror, per-slug article HTML, and hub index.html files. deploy-site.sh replaces
# the webroot with a staged tree; any tree that does not carry those files makes
# them vanish. Nothing errors. The site keeps returning 200 on the pages the
# sitemap knows about, so verify-pages PASSes while 207 URLs 404.
#
# Contract: exit 0 only when every live CONTENT file exists in the incoming tree.
# Build output (assets/, *.js, *.css, *.map) is exempt — it is regenerated.
#
# Usage:
#   scripts/preflight-content-drift.sh <incoming-tree> [live-root]
#   LIVE_ROOT=/var/www/html/arif scripts/preflight-content-drift.sh ./stage
#   ALLOW_CONTENT_DROP=1 ...   # explicit, logged bypass — never the default
#
# Exit: 0 clean · 1 drift (deploy must stop) · 2 usage/IO error (fail closed)

set -euo pipefail

INCOMING="${1:-}"
LIVE="${2:-${LIVE_ROOT:-/var/www/html/arif}}"
REGISTRY="${OVERLAY_REGISTRY:-/root/arif-fazil.com/infra/runtime-overlays.json}"

[[ -n "$INCOMING" ]] || { echo "usage: $0 <incoming-tree> [live-root]" >&2; exit 2; }
[[ -d "$INCOMING" ]] || { echo "preflight: incoming tree missing: $INCOMING" >&2; exit 2; }
[[ -d "$LIVE" ]]     || { echo "preflight: live root missing: $LIVE" >&2; exit 2; }

# Paths the overlay registry re-copies from live AFTER the swap (preserve-live /
# merge-source-wins). Their absence from the incoming tree is expected, not drift.
# Without this subtraction the guard fires on ~181 healthy files and gets ignored.
overlays_json='[]'
if [[ -r "$REGISTRY" ]] && command -v jq >/dev/null 2>&1; then
  overlays_json="$(jq -c '[.sites[] | select(.webroot == "'"$(basename "$LIVE")"'") | .overlays[]?.path] | unique' "$REGISTRY" 2>/dev/null || echo '[]')"
fi

is_overlay() {
  local rel="$1" p
  while IFS= read -r p; do
    [[ -n "$p" ]] || continue
    [[ "$rel" == "$p" || "$rel" == "$p"/* ]] && return 0
  done < <(jq -r '.[]' <<<"$overlays_json" 2>/dev/null)
  return 1
}

is_build_output() {
  case "$1" in
    assets/*|*.js|*.css|*.map|*.woff|*.woff2|*.ttf|*.png|*.jpg|*.jpeg|*.svg|*.webp|*.ico) return 0 ;;
    *) return 1 ;;
  esac
}

missing=0
preserved=0
list="$(mktemp)"
trap 'rm -f "$list"' EXIT

while IFS= read -r rel; do
  is_build_output "$rel" && continue
  [[ -e "$INCOMING/$rel" ]] && continue
  if is_overlay "$rel"; then
    preserved=$((preserved + 1))
    continue
  fi
  printf '%s\n' "$rel" >>"$list"
  missing=$((missing + 1))
done < <(cd "$LIVE" && find . -type f -printf '%P\n' | sort)

if [[ "$missing" -eq 0 ]]; then
  echo "preflight: OK — every live content file is either present in $INCOMING or restored by the overlay registry"
  [[ "$preserved" -gt 0 ]] && echo "preflight: ($preserved file(s) exempt as overlay-preserved)"
  exit 0
fi

echo "preflight: DRIFT — $missing live content file(s) absent from $INCOMING" >&2
echo "preflight: deploying this tree would delete them from $LIVE" >&2
sed -n '1,25p' "$list" >&2
[[ "$missing" -gt 25 ]] && echo "preflight: … $((missing - 25)) more in full list" >&2

if [[ "${ALLOW_CONTENT_DROP:-0}" == "1" ]]; then
  echo "preflight: BYPASSED by ALLOW_CONTENT_DROP=1 — this decision is on the record" >&2
  exit 0
fi
exit 1