"""
Step 11 (Section 6.8 refinement) - Census tract neighborhood context: boundaries and ACS 2020-2024 5-year tables.

Supplementary context only. The files support a description of the census tract that CONTAINS each school's
NCES 2024-25 location. They are not characteristics of the school's students or of its attendance area, they
are not part of the analytic dataset, and no Phase 5 model uses them.

Sources (all U.S. Census Bureau, public-domain U.S. Government works):
    * TIGER/Line Shapefiles, vintage 2024, census tracts, Virginia (tl_2024_51_tract.zip): full-resolution
      boundaries of the 2020 census tracts, the tract geography of the 2024 ACS 5-year estimates.
      https://www2.census.gov/geo/tiger/TIGER2024/TRACT/
    * American Community Survey 2020-2024 5-year estimates, table-based Summary File (bulk, every geography):
          B19013  Median household income in the past 12 months (in 2024 inflation-adjusted dollars)
          B17020  Poverty status in the past 12 months by age
      https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/
    * ACS20245YR_Table_Shells.txt: the official line labels, used by the notebook to verify the columns it reads.
      https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/documentation/

Why the bulk files: the Census Data API now refuses requests without a registered key (checked 29 Dec 2026),
and no key is available to the project. The table-based Summary File is the official keyless bulk product.

Every file link is DISCOVERED from its Census directory listing, never guessed. Access rules (checked in code):
www2.census.gov robots.txt disallows only named crawlers; it is honoured via urllib.robotparser, and a delay of
at least 4 s is kept between requests. A file already on disk is NOT downloaded again and never overwritten;
its hash is re-verified against the manifest.

Files:
    data/raw/tract_context_sources/2024/*                   (git-ignored, like the other Census downloads)
    data/raw/tract_context_sources/download_manifest.csv    (tracked: URL, bytes, SHA-256, time)

The Section 6.6 boundary manifest (data/raw/geographic_sources/download_manifest.csv) is deliberately left
unchanged: its validation requires exactly one file. The notebook (Section 6.8) makes no network request: it
verifies these files against this manifest and parses them with the standard library.

Usage:  python scripts/11_collect_tract_context.py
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
SRC_DIR = PROJECT_ROOT / "data" / "raw" / "tract_context_sources"
MANIFEST = SRC_DIR / "download_manifest.csv"
VINTAGE = "2024"
ACS_BASE = f"https://www2.census.gov/programs-surveys/acs/summary_file/{VINTAGE}/table-based-SF/"
TARGETS = [
    # (listing URL, file name, kind)
    (f"https://www2.census.gov/geo/tiger/TIGER{VINTAGE}/TRACT/", f"tl_{VINTAGE}_51_tract.zip",
     "census tract boundaries (TIGER/Line, 2020 tracts), Virginia"),
    (ACS_BASE + "data/5YRData/", f"acsdt5y{VINTAGE}-b19013.dat",
     "ACS 2020-2024 5-year table B19013 (median household income), all geographies"),
    (ACS_BASE + "data/5YRData/", f"acsdt5y{VINTAGE}-b17020.dat",
     "ACS 2020-2024 5-year table B17020 (poverty status by age), all geographies"),
    (ACS_BASE + "documentation/", f"ACS{VINTAGE}5YR_Table_Shells.txt",
     "ACS 2020-2024 5-year table shells (official line labels)"),
]
EXPECTED_ZIP_MEMBERS = {".shp", ".shx", ".dbf", ".prj"}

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
    r = session.get(url, timeout=600)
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
    out_dir = SRC_DIR / VINTAGE
    out_dir.mkdir(parents=True, exist_ok=True)
    manifest = load_manifest()
    listings: dict[str, set[str]] = {}
    for listing_url, name, kind in TARGETS:
        local = out_dir / name
        rel = local.relative_to(PROJECT_ROOT).as_posix()
        if local.exists():
            digest = sha256(local.read_bytes())
            if rel in manifest and manifest[rel]["sha256"] != digest:
                print(f"ERROR: {rel} differs from its manifest hash; not touching it.")
                return 1
            if rel not in manifest:
                print(f"ERROR: {rel} exists but is not in the manifest; move it away and rerun.")
                return 1
            print(f"{rel} already present (SHA-256 {digest[:12]}...); not downloaded again.")
            continue
        if listing_url not in listings:
            page = fetch(listing_url).decode("utf-8", "replace")
            listings[listing_url] = set(re.findall(r'href="([^"?/][^"]*)"', page))
        if name not in listings[listing_url]:
            print(f"ERROR: {name} is not listed at {listing_url}; nothing downloaded.")
            return 1
        url = urljoin(listing_url, name)
        data = fetch(url)
        local.write_bytes(data)
        manifest[rel] = {"vintage": VINTAGE, "kind": kind, "role": "supplementary context", "url": url, "local_path": rel,
                         "bytes": len(data), "sha256": sha256(data),
                         "retrieved_utc": datetime.now(timezone.utc).replace(microsecond=0).isoformat()}
        save_manifest(manifest)
        print(f"downloaded {url} -> {rel} ({len(data)} bytes)")

    with zipfile.ZipFile(out_dir / TARGETS[0][1]) as z:
        suffixes = {Path(n).suffix.lower() for n in z.namelist()}
    missing = EXPECTED_ZIP_MEMBERS - suffixes
    if missing:
        print(f"ERROR: the boundary archive lacks {sorted(missing)}")
        return 1
    print("boundary archive members verified:", ", ".join(sorted(suffixes)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
