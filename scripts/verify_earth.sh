#!/usr/bin/env bash
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
EARTH="$REPO/sites/arif-fazil.com/public/earth"
FAIL=0

pass() { echo "PASS: $1"; }
fail() { echo "FAIL: $1"; FAIL=1; }

echo "=== 1. JSON lint (earth/data/*.json and macrostrat-ingestion/*.json) ==="
for f in "$EARTH"/data/*.json "$EARTH"/macrostrat-ingestion/*.json; do
  if python3 -m json.tool "$f" >/dev/null 2>&1; then
    pass "json.tool $(basename "$f")"
  else
    fail "json.tool $(basename "$f")"
  fi
done

echo "=== 2. validate_fault_resources.py ==="
if python3 "$REPO/scripts/validate_fault_resources.py"; then
  pass "validate_fault_resources.py"
else
  fail "validate_fault_resources.py"
fi

echo "=== 3. HTML sanity & local href resolution ==="
if python3 - "$EARTH" "$EARTH/index.html" "$EARTH/macrostrat-ingestion/index.html" "$EARTH/carbonate-provinces/index.html" <<'PYEOF'
import re, sys
from pathlib import Path

earth_root = Path(sys.argv[1])
errs = []
for p_str in sys.argv[2:]:
    p = Path(p_str)
    txt = p.read_text(encoding="utf-8")
    for tag in ("html", "head", "body", "main", "footer", "script"):
        opens = len(re.findall(rf"<{tag}\b", txt, re.I))
        closes = len(re.findall(rf"</{tag}>", txt, re.I))
        if opens != closes:
            errs.append(f"{p.name}: <{tag}> opens={opens} closes={closes}")
    for href in re.findall(r'href="(/earth/[^"#?]+)"', txt):
        rel = href.removeprefix("/earth/")
        if not rel:
            continue
        tgt = earth_root / rel
        if not (tgt.exists() or (tgt / "index.html").exists()):
            errs.append(f"{p.name}: unresolved local href {href}")
if errs:
    for e in errs:
        print(" ", e)
    sys.exit(1)
PYEOF
then
  pass "html_sanity_and_local_hrefs"
else
  fail "html_sanity_and_local_hrefs"
fi

echo "=== 4. Grep guards on edited public files ==="
EDITED_FILES=(
  "$EARTH/data/fault_resources.json"
  "$EARTH/macrostrat-ingestion/index.html"
  "$EARTH/macrostrat-ingestion/macrostrat_ingestion_manifest.json"
  "$EARTH/macrostrat-ingestion/SUBMISSION_PROPOSAL.md"
  "$EARTH/macrostrat-ingestion/export_jmg_macrostrat.py"
  "$EARTH/index.html"
)

if grep -inE "75[[:space:]]*(fault|trace|feature|polyline)s?" "${EDITED_FILES[@]}" >/dev/null 2>&1; then
  grep -inE "75[[:space:]]*(fault|trace|feature|polyline)s?" "${EDITED_FILES[@]}" || true
  fail "grep_no_75_faults_assertion"
else
  pass "grep_no_75_faults_assertion"
fi

if grep -inE "50[×x][[:space:]]*resolution" "${EDITED_FILES[@]}" >/dev/null 2>&1; then
  grep -inE "50[×x][[:space:]]*resolution" "${EDITED_FILES[@]}" || true
  fail "grep_no_50x_resolution"
else
  pass "grep_no_50x_resolution"
fi

if grep -nE "/root/|BEGIN PRIVATE|sk-[A-Za-z0-9]{16}|ghp_[A-Za-z0-9]{16}" "${EDITED_FILES[@]}" >/dev/null 2>&1; then
  grep -nE "/root/|BEGIN PRIVATE|sk-[A-Za-z0-9]{16}|ghp_[A-Za-z0-9]{16}" "${EDITED_FILES[@]}" || true
  fail "grep_no_secrets_or_internal_paths"
else
  pass "grep_no_secrets_or_internal_paths"
fi

if git -C "$REPO" diff -- "$EARTH/index.html" | grep -E "^\+" | grep -iE "wellCount|wells\.json|discovery" >/dev/null 2>&1; then
  fail "grep_no_well_changes_in_earth_index"
else
  pass "grep_no_well_changes_in_earth_index"
fi

echo "=== 5. Perlis bbox regression check ==="
if grep -q '"xmin": 11138416.74' "$EARTH/macrostrat-ingestion/jmg_malaysia_states_summary.json" \
   && grep -q '100.06°E, 6.25°N → 100.37°E, 6.73°N' "$EARTH/macrostrat-ingestion/index.html"; then
  pass "perlis_bbox_preserved"
else
  fail "perlis_bbox_preserved"
fi

echo "=== 6. Python exporter py_compile + --dry-run ==="
if python3 -m py_compile "$EARTH/macrostrat-ingestion/export_jmg_macrostrat.py" \
   && python3 "$EARTH/macrostrat-ingestion/export_jmg_macrostrat.py" --dry-run >/dev/null; then
  pass "exporter_py_compile_and_dry_run"
else
  fail "exporter_py_compile_and_dry_run"
fi

echo "=== 7. Node --check on inline JS blocks ==="
if python3 - "$EARTH/index.html" "$EARTH/macrostrat-ingestion/index.html" <<'PYEOF'
import os, re, subprocess, sys, tempfile
for p in sys.argv[1:]:
    txt = open(p, encoding="utf-8").read()
    scripts = re.findall(r"<script(?![^>]*type=[\"']application/ld\+json[\"'])([^>]*)>(.*?)</script>", txt, re.S | re.I)
    for attrs, body in scripts:
        if not body.strip():
            continue
        ext = ".mjs" if "module" in attrs else ".js"
        with tempfile.NamedTemporaryFile("w", suffix=ext, delete=False) as tf:
            tf.write(body)
            tmp = tf.name
        try:
            r = subprocess.run(["node", "--check", tmp], capture_output=True, text=True)
            if r.returncode != 0:
                print(p, r.stderr)
                sys.exit(1)
        finally:
            os.unlink(tmp)
PYEOF
then
  pass "inline_js_node_check"
else
  fail "inline_js_node_check"
fi

echo "=== 8. Normalizer unit tests ==="
if node "$REPO/scripts/test_jmg_normalizer.mjs"; then
  pass "jmg_normalizer_unit_tests"
else
  fail "jmg_normalizer_unit_tests"
fi

echo "=== 8b. Age-code integrity (JMG legend codes are never millions of years) ==="
if node "$REPO/scripts/test_earth_age_codes.mjs"; then
  pass "earth_age_code_integrity"
else
  fail "earth_age_code_integrity"
fi

echo "=== 8c. Globe lite-mode detection ==="
if node "$REPO/scripts/test_earth_lite_mode.mjs"; then
  pass "earth_lite_mode_detection"
else
  fail "earth_lite_mode_detection"
fi

echo "=== 9. Extent audit (online, non-blocking) ==="
if python3 "$REPO/scripts/audit_jmg_extents.py"; then
  pass "bbox_vs_extent_online_nonblocking"
else
  fail "bbox_vs_extent_online_nonblocking"
fi

echo "=== 10. Extra grep guards ==="
if grep -inE "NW Sabah Trench|NW Borneo Trench" "${EDITED_FILES[@]}" >/dev/null 2>&1; then
  fail "grep_no_nw_sabah_trench_label"
else
  pass "grep_no_nw_sabah_trench_label"
fi
if grep -nF "No direct URL (http" "${EDITED_FILES[@]}" >/dev/null 2>&1; then
  fail "grep_no_direct_url_string"
else
  pass "grep_no_direct_url_string"
fi

if [ "$FAIL" -ne 0 ]; then
  echo "VERIFY_EARTH_RESULT: FAIL"
  exit 1
fi
echo "VERIFY_EARTH_RESULT: ALL_PASS"
