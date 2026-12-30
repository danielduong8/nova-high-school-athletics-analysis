"""
Step 12 (Section 6.8 final refinement) - official high school attendance boundaries, private local research use only.

Optional geographic context for the LOCAL research dashboard. The boundaries are not part of the analytic dataset,
no model uses them, no socioeconomic estimate is computed for an attendance area, and they never enter the public
candidate page. The downloaded geometry is git-ignored; only this script, the manifest and the school crosswalk
(public identifiers only) are tracked.

Collected (checked 29 Dec 2026):
    Fairfax County Public Schools, "High_School_Attendance_Areas" feature layer published by Fairfax County GIS.
        https://services1.arcgis.com/ioennV6PpG5Xodq0/arcgis/rest/services/High_School_Attendance_Areas/FeatureServer/0
        Vintage: SCH_YR = "2026_27" on every feature (the 2026-27 school year, AFTER the study period). It is shown
        only as present-day context, labelled with its own school year, never as a 2021-22 to 2024-25 boundary.
        Terms: the item's license points to the Fairfax County GIS disclaimer
        (https://www.fairfaxcounty.gov/maps/node/203), which says: "Authorization to reproduce material for
        internal or personal use by any user of this information is granted by Fairfax County, the copyright
        owner." and "Except as provided herein, all rights are reserved." The item also says "Attendance areas
        depicted on this map are for illustrative purposes only." Private research use: permitted (personal or
        internal use). Redistribution: not granted, so the files are never published or committed.

Not collected (see reports/dashboard_testing_usability_validation.md, "Attendance boundaries"):
    Prince William County (QuickInfo layer 10 says 2024-2025, but its features were created in August 2025 and
        edited as late as June 2026, so the vintage cannot be confirmed; the terms disclaim liability but grant no
        use), Loudoun County (2026-27 layer, no terms of use published with it), Arlington and Alexandria (not
        investigated within the time limit).

Access: one ArcGIS REST query per file (public, no key, no login), at least 4 s apart. A file already on disk is
not downloaded again; its hash is re-verified against the manifest.

Files:
    data/raw/attendance_boundary_sources/2026_27/*            (git-ignored)
    data/raw/attendance_boundary_sources/download_manifest.csv (tracked: URL, bytes, SHA-256, time)
    data/raw/attendance_boundary_sources/school_crosswalk.csv  (tracked: NCES id <-> FCPS SCHID_3, both public)

Usage:  python scripts/12_collect_attendance_boundaries.py
"""

from __future__ import annotations

import csv
import hashlib
import json
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import requests

PROJECT_ROOT = Path(__file__).resolve().parents[1]
SRC_DIR = PROJECT_ROOT / "data" / "raw" / "attendance_boundary_sources"
MANIFEST = SRC_DIR / "download_manifest.csv"
VINTAGE = "2026_27"
FFX = "https://services1.arcgis.com/ioennV6PpG5Xodq0/arcgis/rest/services/High_School_Attendance_Areas/FeatureServer"
TARGETS = [
    # (kind, url, local file name)
    ("Fairfax County high school attendance areas, GeoJSON in WGS 84 longitude/latitude (server-side projection)",
     FFX + "/0/query?where=1%3D1&outFields=SCHOOL_NAME,SCHID_3,SCH_YR,TYPE_DESC&returnGeometry=true&outSR=4326&f=geojson",
     "fairfax_hs_attendance_areas.geojson"),
    ("Fairfax County item metadata (license and access text)", FFX + "/info/iteminfo?f=json", "fairfax_hs_attendance_areas_iteminfo.json"),
]
HEADER = ["vintage", "division", "kind", "url", "local_path", "bytes", "sha256", "retrieved_utc"]


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main() -> int:
    out_dir = SRC_DIR / VINTAGE
    out_dir.mkdir(parents=True, exist_ok=True)
    rows = {}
    if MANIFEST.exists():
        with MANIFEST.open(encoding="utf-8", newline="") as f:
            rows = {r["local_path"]: r for r in csv.DictReader(f)}
    for i, (kind, url, name) in enumerate(TARGETS):
        local = out_dir / name
        rel = local.relative_to(PROJECT_ROOT).as_posix()
        if local.exists():
            if rel not in rows or rows[rel]["sha256"] != sha256(local):
                print(f"ERROR: {rel} exists but does not match the manifest; not overwritten", file=sys.stderr)
                return 1
            print("kept (hash verified):", rel)
            continue
        if i:
            time.sleep(4)
        r = requests.get(url, timeout=60, headers={"User-Agent": "research-data-collection (private, offline use)"})
        r.raise_for_status()
        body = r.content
        doc = json.loads(body)
        if "error" in doc:
            print(f"ERROR: the service answered with an error for {url}: {doc['error']}", file=sys.stderr)
            return 1
        if name.endswith(".geojson"):
            feats = doc.get("features", [])
            years = {f["properties"].get("SCH_YR") for f in feats}
            if not feats or years != {VINTAGE}:
                print(f"ERROR: expected features of school year {VINTAGE}, got {len(feats)} features, years {years}", file=sys.stderr)
                return 1
            if doc.get("properties", {}).get("exceededTransferLimit"):
                print("ERROR: the query hit the transfer limit", file=sys.stderr)
                return 1
        local.write_bytes(body)
        rows[rel] = {"vintage": VINTAGE, "division": "Fairfax County", "kind": kind, "url": url, "local_path": rel, "bytes": str(len(body)),
                     "sha256": hashlib.sha256(body).hexdigest(), "retrieved_utc": datetime.now(timezone.utc).replace(microsecond=0).isoformat()}
        print("downloaded:", rel, len(body), "bytes")
    with MANIFEST.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, HEADER, lineterminator="\n")
        w.writeheader()
        for k in sorted(rows):
            w.writerow(rows[k])
    return 0


if __name__ == "__main__":
    sys.exit(main())
