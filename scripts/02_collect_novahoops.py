"""
Step 2 - Download NOVA Hoops boys' basketball season archives (2021-22 .. 2024-25).

Source: https://novahoops.com/boys-past-seasons/
Permission check (performed in code before every request):
    * robots.txt (https://novahoops.com/robots.txt) only disallows /wp-admin/ for all
      user agents; the season archive pages and /wp-content/uploads/ images are allowed.
    * The site publishes no terms of use restricting reuse; scores and records are
      facts. We store raw snapshots only for provenance/reproducibility and credit
      NOVA Hoops as the source of every derived record.
Politeness: one request every REQUEST_DELAY_SECONDS, generic research User-Agent,
cached files are never re-downloaded unless --refresh is given.

Outputs (data/raw/athletic_sources/novahoops/):
    html/final-<year>-boys-results.html     game-by-game results (text)
    html/final-<year>-boys-standings.html   standings page (links to images)
    images/<year>/<file>.jpg                standings tables (images)
    download_manifest.csv                   url, local path, sha256, bytes, retrieved_utc
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import re
import sys
import time
from datetime import datetime, timezone
from urllib import robotparser

import requests

from athletics_common import NOVAHOOPS_DIR, REQUEST_DELAY_SECONDS, SCHOOL_YEARS, USER_AGENT

BASE = "https://novahoops.com"
ARCHIVE_INDEX = f"{BASE}/boys-past-seasons/"

session = requests.Session()
session.headers["User-Agent"] = USER_AGENT

# Fetch robots.txt with our own User-Agent (the site's firewall returns 403 to
# urllib's default agent, which RobotFileParser.read() would misread as "disallow all").
robots = robotparser.RobotFileParser()
_rb = session.get(f"{BASE}/robots.txt", timeout=30)
_rb.raise_for_status()
robots.parse(_rb.text.splitlines())

_last_request = 0.0


def polite_get(url: str) -> bytes:
    """GET a URL only if robots.txt allows it, rate-limited."""
    global _last_request
    if not robots.can_fetch(USER_AGENT, url):
        raise PermissionError(f"robots.txt disallows {url}")
    wait = REQUEST_DELAY_SECONDS - (time.time() - _last_request)
    if wait > 0:
        time.sleep(wait)
    resp = session.get(url, timeout=60)
    _last_request = time.time()
    resp.raise_for_status()
    return resp.content


def fetch_to(url: str, path, manifest: list, refresh: bool) -> bytes:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists() and not refresh:
        data = path.read_bytes()
        retrieved = datetime.fromtimestamp(path.stat().st_mtime, timezone.utc).isoformat(timespec="seconds")
    else:
        data = polite_get(url)
        path.write_bytes(data)
        retrieved = datetime.now(timezone.utc).isoformat(timespec="seconds")
        print(f"  downloaded {url}")
    manifest.append({
        "url": url,
        "local_path": str(path.relative_to(NOVAHOOPS_DIR.parents[3])),
        "sha256": hashlib.sha256(data).hexdigest(),
        "bytes": len(data),
        "retrieved_utc": retrieved,
    })
    return data


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--refresh", action="store_true", help="re-download even if cached")
    args = ap.parse_args()

    manifest: list[dict] = []
    index_html = fetch_to(ARCHIVE_INDEX, NOVAHOOPS_DIR / "html" / "boys-past-seasons.html",
                          manifest, args.refresh).decode("utf-8", "replace")

    for year in SCHOOL_YEARS:
        print(year)
        # Discover the results/standings URLs from the archive index rather than guessing.
        results_url = re.search(rf'href="({BASE}/final-{year}-boys-results/)"', index_html)
        standings_url = re.search(rf'href="({BASE}/final-{year}-boys-standings/)"', index_html)
        if not (results_url and standings_url):
            sys.exit(f"Archive index has no links for {year}; site layout changed?")
        fetch_to(results_url.group(1), NOVAHOOPS_DIR / "html" / f"final-{year}-boys-results.html",
                 manifest, args.refresh)
        st_html = fetch_to(standings_url.group(1), NOVAHOOPS_DIR / "html" / f"final-{year}-boys-standings.html",
                           manifest, args.refresh).decode("utf-8", "replace")
        # Full-size standings images are the <a href> targets inside the post body.
        body = st_html[st_html.find("entry-content"):st_html.find("Post navigation")]
        imgs = list(dict.fromkeys(re.findall(r'href="(https://novahoops\.com/wp-content/uploads/[^"]+\.(?:jpe?g|png))"', body)))
        for u in imgs:
            fetch_to(u, NOVAHOOPS_DIR / "images" / year / u.rsplit("/", 1)[-1], manifest, args.refresh)

    out = NOVAHOOPS_DIR / "download_manifest.csv"
    with out.open("w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(manifest[0]))
        w.writeheader()
        w.writerows(manifest)
    print(f"{len(manifest)} files recorded in {out}")


if __name__ == "__main__":
    main()
