"""Confidentiality scans.

Tracked files (this package, the web assets, the report, the README and the notebook source) must hold no
school name, no school identifier and no result. The notebook passes in the sensitive tokens it knows
(names, identifiers and rounded result values) and this module reports every file and token that matches.
Short numeric identifiers are matched only as quoted tokens, because they collide with ordinary numbers
such as pixel sizes (the Section 6.6 lesson).
"""
import re
from pathlib import Path


def scan_text(text, names=(), long_ids=(), short_ids=(), numbers=()):
    """Return a list of (kind, token) found in one text."""
    hits = []
    low = text.lower()
    hits += [("school name", n) for n in names if n and n.lower() in low]
    hits += [("identifier", i) for i in long_ids if i and re.search(r"(?<!\d)" + re.escape(i) + r"(?!\d)", text)]
    hits += [("identifier", i) for i in short_ids if i and re.search(r"[\"']" + re.escape(i) + r"[\"']", text)]
    hits += [("result value", x) for x in numbers if x and re.search(r"(?<![\d.])" + re.escape(x) + r"(?![\d])", text)]
    return hits


def scan_files(paths, **tokens):
    out = {}
    for p in paths:
        p = Path(p)
        hits = scan_text(p.read_text(encoding="utf-8", errors="replace"), **tokens)
        if hits:
            out[str(p)] = hits
    return out


def network_references(text):
    """http(s) URLs and remote-loading constructs in a page or script (the dashboard must have none that load anything)."""
    pats = [r"https?://[^\s\"'<>)]+", r"\bfetch\s*\(", r"XMLHttpRequest", r"navigator\.sendBeacon", r"new\s+WebSocket", r"\bimportScripts\s*\("]
    return {p: sorted(set(re.findall(p, text)))[:20] for p in pats if re.search(p, text)}
