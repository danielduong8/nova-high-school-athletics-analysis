"""
Step 10 (Section 6.7) - Open the integrated research dashboard on this computer.

The dashboard is a single offline HTML page written by notebooks/04_data_visualization.ipynb (Section 6.7) to

    data/processed/visualization/dashboard/research_dashboard_local.html            (restricted, git-ignored)
    data/processed/visualization/dashboard/research_dashboard_public_candidate.html (public-source candidate, NOT approved)

This script starts no server and makes no network request. It
    1. checks that the page exists and that its SHA-256 matches the dashboard's output_hashes.csv
       (so the page you open is the one the notebook validated),
    2. prints the local file path and its file:// address, and
    3. asks the operating system's default browser to open that file (skip with --no-browser).

The local page embeds restricted VDOE and athletic data: keep it on this computer; do not upload, e-mail or share it.
The public candidate holds public NCES/Census data only but is NOT approved for release.

Usage:
    python scripts/10_open_dashboard.py                    # the local research dashboard
    python scripts/10_open_dashboard.py --public-candidate # the publication-safe candidate (review only)
    python scripts/10_open_dashboard.py --no-browser       # check and print the address only
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import platform
import subprocess
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DASH = ROOT / "data" / "processed" / "visualization" / "dashboard"
PAGES = {"local": "research_dashboard_local.html", "public": "research_dashboard_public_candidate.html"}


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser(description="Open the Section 6.7 dashboard (local file, no server, no network).")
    ap.add_argument("--public-candidate", action="store_true", help="open the publication-safe candidate instead (NOT approved for release)")
    ap.add_argument("--no-browser", action="store_true", help="only verify the page and print its address")
    args = ap.parse_args()

    name = PAGES["public" if args.public_candidate else "local"]
    page = DASH / name
    if not page.is_file():
        print(f"Not found: {page}\nRun notebooks/04_data_visualization.ipynb through Section 6.7 first.", file=sys.stderr)
        return 1
    hashes = DASH / "output_hashes.csv"
    if not hashes.is_file():
        print(f"Not found: {hashes}\nThe notebook did not finish Section 6.7; rerun it.", file=sys.stderr)
        return 1
    with hashes.open(newline="", encoding="utf-8") as f:
        expected = {row["file"]: row["sha256"] for row in csv.DictReader(f)}
    if expected.get(name) != sha256(page):
        print(f"{name} does not match output_hashes.csv: it changed after validation. Rerun Section 6.7.", file=sys.stderr)
        return 1
    if args.public_candidate:
        print("Publication-safe CANDIDATE (public NCES and Census data only). It is NOT approved for release.")
    else:
        print("Local research dashboard: contains restricted VDOE and athletic data. Keep it on this computer; do not share it.")
    print(f"Verified against output_hashes.csv: {page}")
    print(f"Address: {page.as_uri()}")
    if "microsoft" in platform.release().lower():
        # under WSL a Windows browser needs the Windows form of the path
        try:
            win = subprocess.run(["wslpath", "-w", str(page)], capture_output=True, text=True, check=True).stdout.strip()
            print(f"Windows address (WSL): file:{win.replace(chr(92), '/')}")
        except (OSError, subprocess.CalledProcessError):
            pass
    if not args.no_browser:
        if not webbrowser.open(page.as_uri()):
            print("No default browser could be started; open the address above in Chrome, Edge or Firefox.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
