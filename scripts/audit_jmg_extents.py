#!/usr/bin/env python3
"""Online-only extent check. Never fails the suite when JMG is unreachable."""
import json
import urllib.request
from pathlib import Path

CATALOG = {
    0: ("Perlis", (100.06, 6.25, 100.37, 6.73)),
    2: ("Kedah", (98.93, 5.07, 101.13, 6.55)),
    4: ("Pulau Pinang", (100.17, 5.12, 100.55, 5.59)),
    6: ("Perak", (100.36, 3.66, 101.76, 5.94)),
    8: ("Kelantan", (101.33, 4.55, 102.67, 6.24)),
    10: ("Terengganu", (102.38, 3.88, 103.69, 5.97)),
    12: ("Pahang", (101.33, 2.46, 104.23, 4.78)),
    14: ("Selangor", (100.81, 2.59, 101.97, 3.87)),
    16: ("Putrajaya", (101.66, 2.88, 101.73, 2.98)),
    18: ("Kuala Lumpur", (101.62, 3.03, 101.76, 3.24)),
    20: ("Negeri Sembilan", (101.70, 2.39, 102.70, 3.29)),
    22: ("Melaka", (101.97, 2.05, 102.60, 2.50)),
    24: ("Johor", (102.47, 1.26, 104.55, 2.83)),
    26: ("Sabah", (115.12, 4.11, 119.26, 7.36)),
    28: ("Sarawak", (109.54, 0.86, 115.67, 4.99)),
}
BASE = "https://mygems.jmg.gov.my/server/rest/services/Demarcation/Litology_by_Negeri/MapServer"
OUT = Path("/root/arif-fazil.com/sites/arif-fazil.com/public/earth/macrostrat-ingestion/jmg_extent_audit.json")


def main() -> int:
    rows = []
    offline = False
    for lid, (name, display) in CATALOG.items():
        url = f"{BASE}/{lid}/query?where=1%3D1&returnExtentOnly=true&outSR=4326&f=json"
        try:
            with urllib.request.urlopen(url, timeout=20) as resp:
                data = json.loads(resp.read().decode())
            ext = data.get("extent") or {}
            live = (ext.get("xmin"), ext.get("ymin"), ext.get("xmax"), ext.get("ymax"))
            if None in live:
                raise ValueError("no extent")
            delta = [round(a - b, 3) for a, b in zip(live, display)]
            rows.append({
                "id": lid, "state": name,
                "feature_extent": [round(x, 3) for x in live],
                "display_bounds": list(display),
                "abs_delta_deg": [abs(x) for x in delta],
                "over_0_05": any(abs(x) > 0.05 for x in delta),
                "note": "Kedah west edge is the live service extent. Island-versus-stray-vertex check is UNKNOWN." if name == "Kedah" else None,
            })
        except Exception as exc:
            offline = True
            print(f"SKIP {name}: {type(exc).__name__}")
    if offline and not rows:
        print("SKIP extent audit: JMG unreachable. Page is not failed.")
        return 0
    if rows:
        OUT.write_text(json.dumps({"retrieved_at": "probe", "layers": rows}, indent=2) + "\n")
        flagged = [r["state"] for r in rows if r["over_0_05"]]
        print("EXTENT_DIFF" if flagged else "EXTENT_OK", flagged or "none > 0.05 deg")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
