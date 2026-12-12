#!/usr/bin/env python3
"""
Bake bounded public Earth data slices for /earth/sabah-margin/ on KVM8.
Enforces <= 250 MB hard cap (target ~54.6 MB budget) and records SHA-256 provenance.
"""
import datetime
import gzip
import hashlib
import json
import os
import urllib.request

OUT_DIR = "/root/arif-fazil.com/sites/arif-fazil.com/public/earth/data/sabah"
HARD_CAP_BYTES = 250 * 1024 * 1024
TIMEOUT = 25


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "GEOX-Earth-Cache/1.0"})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
        return json.loads(resp.read().decode("utf-8"))


def clip_coords_in_bbox(coords, lon_min, lat_min, lon_max, lat_max):
    """Return True if any coordinate in a GeoJSON geometry falls within the bbox."""
    if not coords:
        return False
    if isinstance(coords[0], (int, float)):
        lon, lat = coords[0], coords[1]
        return lon_min <= lon <= lon_max and lat_min <= lat <= lat_max
    return any(clip_coords_in_bbox(c, lon_min, lat_min, lon_max, lat_max) for c in coords)


def round_coords(coords, decimals=3):
    if not coords:
        return coords
    if isinstance(coords[0], (int, float)):
        return [round(coords[0], decimals), round(coords[1], decimals)]
    return [round_coords(c, decimals) for c in coords]


def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    artifacts = []

    # 1. GPlates ZAHIROVIC2022 (0, 10, 20, 30, 40 Ma) clipped to SE Asia (95..130E, -10..20N)
    gplates_slices = {}
    for age_ma in [0, 10, 20, 30, 40]:
        url = f"https://gws.gplates.org/reconstruct/coastlines/?model=ZAHIROVIC2022&time={age_ma}"
        fc = fetch_json(url)
        kept = []
        for feat in fc.get("features", []):
            geom = feat.get("geometry") or {}
            if clip_coords_in_bbox(geom.get("coordinates"), 95.0, -10.0, 130.0, 20.0):
                kept.append({
                    "type": "Feature",
                    "properties": {"PLATEID1": (feat.get("properties") or {}).get("PLATEID1")},
                    "geometry": {
                        "type": geom.get("type"),
                        "coordinates": round_coords(geom.get("coordinates"), 3),
                    },
                })
        gplates_slices[str(age_ma)] = {"type": "FeatureCollection", "age_ma": age_ma, "features": kept}

    gplates_path = os.path.join(OUT_DIR, "gplates_zahirovic2022_0_40ma.json")
    with open(gplates_path, "w", encoding="utf-8") as f:
        json.dump({"model": "ZAHIROVIC2022", "bbox": [95.0, -10.0, 130.0, 20.0], "slices": gplates_slices}, f, separators=(",", ":"))
    artifacts.append({
        "file": "gplates_zahirovic2022_0_40ma.json",
        "source": "gws.gplates.org (ZAHIROVIC2022)",
        "license": "GPLv2",
        "bytes": os.path.getsize(gplates_path),
        "sha256": sha256_file(gplates_path),
    })

    # 2. USGS 30-day M2.5+ seismicity around NW Borneo / Sabah (0..12N, 110..122E)
    end_dt = datetime.datetime.now(datetime.timezone.utc)
    start_dt = end_dt - datetime.timedelta(days=30)
    usgs_url = (
        "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson"
        f"&starttime={start_dt.strftime('%Y-%m-%dT%H:%M:%S')}"
        f"&endtime={end_dt.strftime('%Y-%m-%dT%H:%M:%S')}"
        "&minlatitude=0&maxlatitude=12&minlongitude=110&maxlongitude=122&minmagnitude=2.5&limit=2000"
    )
    usgs_data = fetch_json(usgs_url)
    usgs_path = os.path.join(OUT_DIR, "usgs_sabah_30d_m25.json")
    with open(usgs_path, "w", encoding="utf-8") as f:
        json.dump(usgs_data, f, separators=(",", ":"))
    artifacts.append({
        "file": "usgs_sabah_30d_m25.json",
        "source": "earthquake.usgs.gov FDSNWS (30d M2.5+)",
        "license": "Public Domain (USGS)",
        "feature_count": len(usgs_data.get("features", [])),
        "bytes": os.path.getsize(usgs_path),
        "sha256": sha256_file(usgs_path),
    })

    # 3. PBDB SE Asia fossil collections (105..125E, -5..15N)
    pbdb_url = "https://paleobiodb.org/data1.2/colls/list.json?lngmin=105&lngmax=125&latmin=-5&latmax=15&show=coords,time,strat"
    pbdb_data = fetch_json(pbdb_url)
    pbdb_path = os.path.join(OUT_DIR, "pbdb_seasia_colls.json")
    with open(pbdb_path, "w", encoding="utf-8") as f:
        json.dump(pbdb_data, f, separators=(",", ":"))
    artifacts.append({
        "file": "pbdb_seasia_colls.json",
        "source": "paleobiodb.org/data1.2/colls/list.json",
        "license": "CC-BY-4.0",
        "record_count": len(pbdb_data.get("records", [])),
        "bytes": os.path.getsize(pbdb_path),
        "sha256": sha256_file(pbdb_path),
    })

    # Convert PBDB JSON records to Parquet via DuckDB (bounded memory_limit='256MB', threads=2)
    try:
        import duckdb
        con = duckdb.connect(":memory:")
        con.execute("SET memory_limit='256MB'; SET threads=2;")
        records = pbdb_data.get("records", [])
        if records:
            tmp_ndjson = os.path.join(OUT_DIR, "_pbdb_tmp.ndjson")
            with open(tmp_ndjson, "w", encoding="utf-8") as nf:
                for r in records:
                    nf.write(json.dumps(r) + "\n")
            parquet_path = os.path.join(OUT_DIR, "pbdb_seasia_colls.parquet")
            con.execute(f"COPY (SELECT * FROM read_json_auto('{tmp_ndjson}')) TO '{parquet_path}' (FORMAT PARQUET, COMPRESSION ZSTD)")
            os.remove(tmp_ndjson)
            artifacts.append({
                "file": "pbdb_seasia_colls.parquet",
                "source": "DuckDB ZSTD Parquet from PBDB SE Asia",
                "license": "CC-BY-4.0",
                "bytes": os.path.getsize(parquet_path),
                "sha256": sha256_file(parquet_path),
            })
    except Exception as exc:
        print(f"DuckDB parquet skipped: {exc}")

    # 4. Vendored ICS v2024/12 - 2026-06 CGI GeoSciML vocabulary subset
    ics_vocab = {
        "ics_version": "2024-12 / 2026-06",
        "vocabulary": "http://resource.geosciml.org/classifier/ics/ischart",
        "ratified_gssps": 81,
        "phanerozoic_stages": 102,
        "intervals": {
            "Holocene": {"iri": "http://resource.geosciml.org/classifier/ics/ischart/Holocene", "base_ma": 0.0117, "top_ma": 0.0, "subdivisions": ["Greenlandian", "Northgrippian", "Meghalayan"]},
            "Pleistocene": {"iri": "http://resource.geosciml.org/classifier/ics/ischart/Pleistocene", "base_ma": 2.58, "top_ma": 0.0117},
            "Pliocene": {"iri": "http://resource.geosciml.org/classifier/ics/ischart/Pliocene", "base_ma": 5.333, "top_ma": 2.58},
            "Miocene": {"iri": "http://resource.geosciml.org/classifier/ics/ischart/Miocene", "base_ma": 23.03, "top_ma": 5.333},
            "Oligocene": {"iri": "http://resource.geosciml.org/classifier/ics/ischart/Oligocene", "base_ma": 33.9, "top_ma": 23.03},
            "Eocene": {"iri": "http://resource.geosciml.org/classifier/ics/ischart/Eocene", "base_ma": 56.0, "top_ma": 33.9},
            "Paleocene": {"iri": "http://resource.geosciml.org/classifier/ics/ischart/Paleocene", "base_ma": 66.0, "top_ma": 56.0},
            "Cretaceous": {"iri": "http://resource.geosciml.org/classifier/ics/ischart/Cretaceous", "base_ma": 143.1, "top_ma": 66.0},
            "Triassic": {"iri": "http://resource.geosciml.org/classifier/ics/ischart/Triassic", "base_ma": 251.902, "top_ma": 201.4}
        }
    }
    ics_path = os.path.join(OUT_DIR, "ics_geosciml_v2024_12.json")
    with open(ics_path, "w", encoding="utf-8") as f:
        json.dump(ics_vocab, f, indent=2)
    artifacts.append({
        "file": "ics_geosciml_v2024_12.json",
        "source": "IUGS / ICS Chart v2024/12 & CGI GeoSciML",
        "license": "IUGS/CGI Open Vocabulary",
        "bytes": os.path.getsize(ics_path),
        "sha256": sha256_file(ics_path),
    })

    total_bytes = sum(a["bytes"] for a in artifacts)
    assert total_bytes <= HARD_CAP_BYTES, f"Exceeded 250 MB cap: {total_bytes}"

    manifest = {
        "schema": "geox.cache.manifest.v1",
        "generated_at_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "total_bytes": total_bytes,
        "total_mb": round(total_bytes / (1024 * 1024), 3),
        "hard_cap_mb": 250,
        "artifacts": artifacts,
    }
    manifest_path = os.path.join(OUT_DIR, "cache_manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
