"""Reading the validated Section 6.1-6.6 outputs.

Every table is read as text-safe CSV (keep_default_na=False, na_values=[""]) so that identifiers keep their
leading zeros and the word "None" is never turned into a missing value. Before anything is read, each
section folder is checked against its own output_hashes.csv: the dashboard only uses files that are
byte-identical to what the section validated.
"""
import hashlib
import json
from pathlib import Path

import pandas as pd

ID_COLUMNS = {"nces_school_id": str, "registry_id": str, "fit_id": str, "sample_id": str}


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def verify_section(folder):
    """Compare every file listed in a section's output_hashes.csv with the file on disk. Returns (ok, n_files, mismatches)."""
    folder = Path(folder)
    hashes = pd.read_csv(folder / "output_hashes.csv", dtype=str)
    bad = [f for f, h in zip(hashes["file"], hashes["sha256"]) if not (folder / f).is_file() or sha256(folder / f) != h]
    return len(bad) == 0, len(hashes), bad


def read_table(path, **kw):
    """Text-safe CSV read with identifier columns kept as strings."""
    head = pd.read_csv(path, nrows=0).columns
    dtype = {c: t for c, t in ID_COLUMNS.items() if c in head}
    return pd.read_csv(path, keep_default_na=False, na_values=[""], dtype=dtype, **kw)


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def figure_paths(manifest, vis_root, dashboard_dir):
    """Figure id -> paths of the PNG/SVG/PDF relative to the dashboard file (the figures are referenced in place, never copied)."""
    vis_root, dashboard_dir = Path(vis_root), Path(dashboard_dir)
    out = {}
    for r in manifest.itertuples():
        rel = {}
        for kind in ("png", "svg", "pdf"):
            p = Path(getattr(r, kind))
            p = p if p.is_absolute() else vis_root.parents[2] / p          # manifests store repository-relative paths
            rel[kind] = Path("..", p.relative_to(vis_root)).as_posix() if p.is_relative_to(vis_root) else None
            rel[kind + "_exists"] = p.is_file()
            rel[kind + "_abs"] = p
        out[r.figure_id] = rel
    return out
