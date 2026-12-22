"""
Step 6 - Download VHSL football reports archived on matthewhatfield.com (Hatfield Sports).

Source: https://matthewhatfield.com/Football/  (public directory listing)
Publisher: Matthew Hatfield, publisher of VirginiaPreps.com (Rivals); the rating reports are
exports of the VHSL weekly football ratings ("Virginia High School League Weekly Ratings").

Permission check (performed in code before every request):
    * robots.txt (https://matthewhatfield.com/robots.txt) contains only a Sitemap line - no
      Disallow rules for any agent.
    * The site has no terms of use. Its footer reads "Copyright 2017 Hatfield Sports. All
      rights reserved." We therefore (a) extract only facts (win/loss counts, classification,
      game results), which are not protected by copyright, (b) keep the PDFs only as local
      provenance snapshots and do NOT redistribute them (see reports/athletic_data_sources.md
      - add data/raw/athletic_sources/hatfield/pdf/ to .gitignore before publishing), and
      (c) cite the exact URL of every file used. A courtesy permission request to the
      publisher (contact listed on the site) is recommended before publication.

Files selected (discovered from the directory listing, never guessed), for the fall seasons
2021-2024:
    <year>-Weekly-Ratings.pdf            all VHSL teams: W-L-T, district W-L-T, game-by-game
    <year>-Weekly-Top-20-Rankings.pdf    per region: W-L-T, district W-L-T, group/region/district
    <year>_VHSL_Football_Playoffs.pdf    region and state playoff brackets
    <year> master schedule, 2022 weekly scores, 2021 game status list (context only)

Outputs: data/raw/athletic_sources/hatfield/pdf/*.pdf and download_manifest.csv
"""

from __future__ import annotations

import csv
import hashlib
import re
import time
from datetime import datetime, timezone
from urllib import robotparser
from urllib.parse import unquote

import requests

from athletics_common import REQUEST_DELAY_SECONDS, SOURCES_DIR, USER_AGENT

BASE = "https://matthewhatfield.com"
LISTING = f"{BASE}/Football/"
OUT = SOURCES_DIR / "hatfield"
YEARS = ("2021", "2022", "2023", "2024")
WANTED = re.compile(
    r"^(?P<y>2021|2022|2023|2024)("
    r"-Weekly-Ratings\.pdf|-Weekly-Top-20-Rankings\.pdf|_VHSL_Football_Playoffs\.pdf|"
    r"-Master-Football-Schedule\.pdf|-Football-Master-Schedule\.pdf|"
    r"-Weekly-Football-Scores\.pdf|-Football-Games-Status-List\.pdf)$")

session = requests.Session()
session.headers["User-Agent"] = USER_AGENT
robots = robotparser.RobotFileParser()
_rb = session.get(f"{BASE}/robots.txt", timeout=30)
_rb.raise_for_status()
robots.parse(_rb.text.splitlines())
_last = 0.0


def polite_get(url: str) -> requests.Response:
    global _last
    if not robots.can_fetch(USER_AGENT, url):
        raise PermissionError(f"robots.txt disallows {url}")
    wait = REQUEST_DELAY_SECONDS - (time.time() - _last)
    if wait > 0:
        time.sleep(wait)
    r = session.get(url, timeout=120)
    _last = time.time()
    r.raise_for_status()
    return r


def main() -> None:
    (OUT / "pdf").mkdir(parents=True, exist_ok=True)
    listing = polite_get(LISTING).text
    (OUT / "football_directory_listing.html").write_text(listing)
    names = sorted({unquote(h.rsplit("/", 1)[-1]) for h in re.findall(r'href="(/Football/[^"]+)"', listing)})
    chosen = [n for n in names if WANTED.match(n)]
    manifest = []
    for name in chosen:
        url = f"{LISTING}{name}"
        path = OUT / "pdf" / name
        if path.exists():
            data = path.read_bytes()
            when = datetime.fromtimestamp(path.stat().st_mtime, timezone.utc).isoformat(timespec="seconds")
            last_mod = ""
        else:
            r = polite_get(url)
            if "pdf" not in r.headers.get("content-type", ""):
                raise ValueError(f"{url} is not a PDF")
            data = r.content
            path.write_bytes(data)
            when = datetime.now(timezone.utc).isoformat(timespec="seconds")
            last_mod = r.headers.get("last-modified", "")
            print("  downloaded", name)
        manifest.append({"url": url, "local_path": str(path.relative_to(SOURCES_DIR.parents[2])),
                         "sha256": hashlib.sha256(data).hexdigest(), "bytes": len(data),
                         "server_last_modified": last_mod, "retrieved_utc": when})
    mpath = OUT / "download_manifest.csv"
    old = {}
    if mpath.exists():  # keep Last-Modified values recorded on first download
        with mpath.open() as fh:
            old = {r["url"]: r for r in csv.DictReader(fh)}
    for m in manifest:
        if not m["server_last_modified"] and m["url"] in old:
            m["server_last_modified"] = old[m["url"]]["server_last_modified"]
            m["retrieved_utc"] = old[m["url"]]["retrieved_utc"]
    with mpath.open("w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(manifest[0]))
        w.writeheader()
        w.writerows(manifest)
    print(f"{len(manifest)} files recorded in {mpath}")


if __name__ == "__main__":
    main()
