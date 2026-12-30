"""
Step 10 (Sections 6.7-6.8) - Open the integrated research dashboard on this computer.

The dashboard is a single offline HTML page written by notebooks/04_data_visualization.ipynb (Section 6.7, refined in 6.8) to

    data/processed/visualization/dashboard/research_dashboard_local.html            (restricted, git-ignored)
    data/processed/visualization/dashboard/research_dashboard_public_candidate.html (public-source candidate, NOT approved)

This script starts no server and makes no network request. It
    1. checks that the page exists and that its SHA-256 matches the dashboard's output_hashes.csv
       (so the page you open is the one the notebook validated),
    2. prints the local file path and its file:// address (and, under WSL, the Windows address), and
    3. opens the page in a browser (skip with --no-browser):
         - on Windows Subsystem for Linux (WSL), in the Windows default browser: wslview if installed, otherwise
           cmd.exe "start", explorer.exe or PowerShell, using the Windows form of the path (Linux has no default
           browser for text/html in a plain WSL installation);
         - elsewhere, with Python's webbrowser module (the operating system's default browser).
       If nothing opens, it prints the address and the steps to open it by hand.

The local page embeds restricted VDOE and athletic data: keep it on this computer; do not upload, e-mail or share it.
The public candidate holds public NCES/Census data only but is NOT approved for release.

Usage:
    python scripts/10_open_dashboard.py                    # the local research dashboard
    python scripts/10_open_dashboard.py --public-candidate # the publication-safe candidate (review only)
    python scripts/10_open_dashboard.py --no-browser       # check and print the addresses only
    python scripts/10_open_dashboard.py --dry-run          # check, and print how the page would be opened
    python scripts/10_open_dashboard.py --method explorer  # force one opening method (see --help)
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import os
import platform
import shutil
import subprocess
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DASH = ROOT / "data" / "processed" / "visualization" / "dashboard"
PAGES = {"local": "research_dashboard_local.html", "public": "research_dashboard_public_candidate.html"}
WSL_METHODS = ("wslview", "cmd", "explorer", "powershell")
WINDOWS_C = Path("/mnt/c")          # a Windows working folder for cmd.exe (it warns when started in a WSL folder)


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def is_wsl() -> bool:
    """True under Windows Subsystem for Linux (WSL 1 or 2)."""
    if os.environ.get("WSL_DISTRO_NAME") or "microsoft" in platform.release().lower():
        return True
    try:
        return "microsoft" in Path("/proc/version").read_text(encoding="utf-8", errors="replace").lower()
    except OSError:
        return False


def windows_path(page: Path) -> str | None:
    """The Windows form of a WSL path (for example \\\\wsl.localhost\\Ubuntu\\home\\...), or None if wslpath is unavailable."""
    try:
        return subprocess.run(["wslpath", "-w", str(page)], capture_output=True, text=True, check=True).stdout.strip() or None
    except (OSError, subprocess.CalledProcessError):
        return None


def windows_url(win: str) -> str:
    """file: address that Windows browsers accept for a Windows or UNC path."""
    return "file:" + ("" if win.startswith("\\\\") else "///") + win.replace("\\", "/")


def wsl_command(method: str, page: Path, win: str) -> tuple[list[str], dict] | None:
    """The command for one WSL opening method, or None if that method's program is not available."""
    if method == "wslview":
        exe = shutil.which("wslview")
        return ([exe, str(page)], {}) if exe else None
    if method == "cmd":
        exe = shutil.which("cmd.exe")
        # start's first quoted argument is the window title (an empty argument reaches cmd.exe as ""); the page path follows
        return ([exe, "/c", "start", "", win], {"cwd": str(WINDOWS_C)} if WINDOWS_C.is_dir() else {}) if exe else None
    if method == "explorer":
        exe = shutil.which("explorer.exe")
        return ([exe, win], {}) if exe else None
    if method == "powershell":
        exe = shutil.which("powershell.exe")
        return ([exe, "-NoProfile", "-NonInteractive", "-Command", "Start-Process", "-FilePath", "'" + win.replace("'", "''") + "'"], {}) if exe else None
    raise ValueError(method)


def open_in_wsl(page: Path, win: str, methods: tuple[str, ...], dry_run: bool) -> str | None:
    """Try each method in turn; returns the method used (or that would be used), or None."""
    for m in methods:
        cmd = wsl_command(m, page, win)
        if cmd is None:
            continue
        args, kw = cmd
        if dry_run:
            print(f"Would open with {m}: {' '.join(args)}" + (f"  (working folder {kw['cwd']})" if kw.get("cwd") else ""))
            return m
        try:
            res = subprocess.run(args, capture_output=True, text=True, timeout=30, **kw)
        except (OSError, subprocess.TimeoutExpired) as e:
            print(f"  {m} could not be started ({e.__class__.__name__}); trying the next method.")
            continue
        # explorer.exe returns 1 even when it has opened the file, so its exit status is not used
        if res.returncode == 0 or m == "explorer":
            return m
        print(f"  {m} returned {res.returncode}; trying the next method.")
    return None


def main() -> int:
    ap = argparse.ArgumentParser(description="Open the research dashboard (local file, no server, no network).")
    ap.add_argument("--public-candidate", action="store_true", help="open the publication-safe candidate instead (NOT approved for release)")
    ap.add_argument("--no-browser", action="store_true", help="only verify the page and print its addresses")
    ap.add_argument("--dry-run", action="store_true", help="verify the page and print how it would be opened, without opening it")
    ap.add_argument("--method", choices=("auto", "webbrowser") + WSL_METHODS, default="auto",
                    help="how to open the page: auto (default; WSL: wslview, cmd, explorer, powershell in turn; elsewhere: webbrowser) or one method")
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
    print(f"Address (Linux browsers): {page.as_uri()}")
    wsl = is_wsl()
    win = windows_path(page) if wsl else None
    if win:
        print(f"Address (Windows browsers): {windows_url(win)}")
        print(f"Windows path: {win}")
    if args.no_browser:
        return 0

    used = None
    if wsl and win and args.method != "webbrowser":
        methods = WSL_METHODS if args.method == "auto" else (args.method,)
        used = open_in_wsl(page, win, methods, args.dry_run)
    elif args.method in ("auto", "webbrowser"):
        if args.dry_run:
            print("Would open with webbrowser: the operating system's default browser")
            used = "webbrowser"
        elif webbrowser.open(page.as_uri()):
            used = "webbrowser"
    if used and not args.dry_run:
        print(f"Opened with {used}. If no browser window appeared, use the address above.")
    if not used:
        print("\nNo browser could be started automatically. Open the dashboard by hand:")
        if win:
            print(f"  1. In Windows, open Chrome, Edge or Firefox.\n  2. Paste this address into the address bar: {windows_url(win)}\n"
                  f"  (or paste {win} into File Explorer's address bar and double-click the file).")
        else:
            print(f"  Paste this address into a browser's address bar: {page.as_uri()}")
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
