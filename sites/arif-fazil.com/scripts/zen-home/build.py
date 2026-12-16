"""Write the homepage from template.html.

The seal-core bake (random strata, hash, staleness gap) was removed on
2026-12-16. The front page is the words and the doors. Proof stays at /999/verify.
Passing a verify.json is accepted and ignored so older callers do not crash.
"""
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
html = (root / "template.html").read_text()
slot = (root / "jsonld.html").read_text()
if "<!--JSONLD-->" not in html:
    raise SystemExit("template.html is missing <!--JSONLD-->")
html = html.replace("<!--JSONLD-->", slot, 1)
if len(sys.argv) < 2:
    raise SystemExit("usage: build.py [verify.json] <out.html>")
out = Path(sys.argv[-1])
out.write_text(html)
print("wrote", out, len(html), "bytes")
