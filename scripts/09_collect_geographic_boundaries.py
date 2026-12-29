"""
Step 9 (Section 6.6) - School-division boundaries: U.S. Census Bureau cartographic boundary file.

Source: Cartographic Boundary Files, U.S. Census Bureau, vintage 2024, "School Districts - Unified",
Virginia, 1:500,000 (cb_2024_51_unsd_500k). Census cartographic boundary files are public-domain
U.S. Government works.

Why this file:
    * In Virginia every school division is a unified school district, and the Census GEOID of a
      unified district is the NCES LEA identifier, so the study's `nces_district_id` joins to the
      boundary GEOID directly (no name matching).
    * These are DIVISION boundaries. They are not school attendance boundaries; no attendance
      boundaries are used anywhere in the project.
    * The 1:500,000 cartographic file is generalized and clipped to the shoreline, which suits an
      overview map. It is not a legal or survey boundary.

The file link is DISCOVERED from the Census directory listing, never guessed:
    https://www2.census.gov/geo/tiger/GENZ2024/shp/

Access rules (checked in code): www2.census.gov robots.txt disallows only named crawlers; it is
honoured via urllib.robotparser, and a delay >= 4 s is kept between requests. A file already on
disk is NOT downloaded again and never overwritten; its hash is re-verified against the manifest.

Files:
    data/raw/geographic_sources/2024/cb_2024_51_unsd_500k.zip   (git-ignored, like the SAIPE files)
    data/raw/geographic_sources/download_manifest.csv           (tracked: URL, bytes, SHA-256, time)

The notebook (notebooks/04_data_visualization.ipynb, Section 6.6) makes no network request: it
reads the zip, verifies it against this manifest and parses the shapefile with the standard library.

Usage:  python scripts/09_collect_geographic_boundaries.py
"""

from __future__ import annotations

import csv
import hashlib
import re
import sys
import time
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from urllib import robotparser
from urllib.parse import urljoin, urlparse

import requests

PROJECT_ROOT = Path(__file__).resolve().parents[1]
GEO_DIR = PROJECT_ROOT / "data" / "raw" / "geographic_sources"
MANIFEST = GEO_DIR / "download_manifest.csv"
VINTAGE = "2024"
LISTING_URL = f"https://www2.census.gov/geo/tiger/GENZ{VINTAGE}/shp/"
TARGET_NAME = f"cb_{VINTAGE}_51_unsd_500k.zip"          # Virginia (state FIPS 51), unified school districts
EXPECTED_MEMBERS = {".shp", ".shx", ".dbf", ".prj"}

USER_AGENT = "nova-athletics-academic-research/1.0 (+non-commercial student research; python-requests)"
REQUEST_DELAY_SECONDS = 4.0

session = requests.Session()
session.headers["User-Agent"] = USER_AGENT
_robots: dict[str, robotparser.RobotFileParser] = {}
_last = [0.0]


def _wait() -> None:
    gap = time.monotonic() - _last[0]
    if gap < REQUEST_DELAY_SECONDS:
        time.sleep(REQUEST_DELAY_SECONDS - gap)
    _last[0] = time.monotonic()


def allowed(url: str) -> bool:
    host = urlparse(url).netloc
    if host not in _robots:
        rp = robotparser.RobotFileParser()
        _wait()
        r = session.get(f"https://{host}/robots.txt", timeout=60)
        rp.parse(r.text.splitlines() if r.ok else [])
        _robots[host] = rp
    return _robots[host].can_fetch(USER_AGENT, url)


def fetch(url: str) -> bytes:
    if not allowed(url):
        raise PermissionError(f"robots.txt disallows {url}")
    _wait()
    r = session.get(url, timeout=120)
    r.raise_for_status()
    return r.content


def sha256(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def load_manifest() -> dict[str, dict]:
    if not MANIFEST.exists():
        return {}
    with MANIFEST.open(newline="", encoding="utf-8") as f:
        return {row["local_path"]: row for row in csv.DictReader(f)}


def save_manifest(rows: dict[str, dict]) -> None:
    cols = ["vintage", "kind", "role", "url", "local_path", "bytes", "sha256", "retrieved_utc"]
    with MANIFEST.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=cols, lineterminator="\n")
        w.writeheader()
        for k in sorted(rows):
            w.writerow(rows[k])


def main() -> int:
    out_dir = GEO_DIR / VINTAGE
    out_dir.mkdir(parents=True, exist_ok=True)
    local = out_dir / TARGET_NAME
    rel = local.relative_to(PROJECT_ROOT).as_posix()
    manifest = load_manifest()

    if local.exists():
        digest = sha256(local.read_bytes())
        if rel in manifest and manifest[rel]["sha256"] != digest:
            print(f"ERROR: {rel} differs from its manifest hash; not touching it.")
            return 1
        print(f"{rel} already present (SHA-256 {digest[:12]}...); not downloaded again.")
    else:
        listing = fetch(LISTING_URL).decode("utf-8", "replace")
        links = set(re.findall(r'href="([^"]+\.zip)"', listing))
        if TARGET_NAME not in links:
            print(f"ERROR: {TARGET_NAME} is not listed at {LISTING_URL}; nothing downloaded.")
            return 1
        url = urljoin(LISTING_URL, TARGET_NAME)
        data = fetch(url)
        local.write_bytes(data)
        manifest[rel] = {"vintage": VINTAGE, "kind": "school district boundaries (unified), Virginia",
                         "role": "primary", "url": url, "local_path": rel, "bytes": len(data), "sha256": sha256(data),
                         "retrieved_utc": datetime.now(timezone.utc).replace(microsecond=0).isoformat()}
        save_manifest(manifest)
        print(f"downloaded {url} -> {rel} ({len(data)} bytes)")

    with zipfile.ZipFile(local) as z:
        suffixes = {Path(n).suffix.lower() for n in z.namelist()}
    missing = EXPECTED_MEMBERS - suffixes
    if missing:
        print(f"ERROR: the archive lacks {sorted(missing)}")
        return 1
    print("archive members verified:", ", ".join(sorted(suffixes)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
