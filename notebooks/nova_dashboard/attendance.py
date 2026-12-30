"""Official high school attendance boundaries (Section 6.8 final refinement): method only, no data.

Optional context for the LOCAL dashboard's Geographic Explorer. A school's attendance boundary is drawn on the map only
when the reader asks for it. Boundaries are not part of the analytic dataset, no model uses them, and no socioeconomic
figure is computed for an attendance area. They never enter the public candidate page.

Coverage: Fairfax County Public Schools only (24 of the 25 Fairfax study schools; the remaining one is a regional
selective magnet school with no attendance area). The Fairfax layer is the 2026-27 school year,
after the study period, so the page labels it with its own year and never presents it as a study-period boundary.

Display preparation (presentation only; no vertex is moved more than about 0.6 m and none is added): coordinates are
rounded to 5 decimal places of a degree, consecutive repeated points left by the rounding are dropped, and every ring
stays closed.
"""
import hashlib
import json
from pathlib import Path

import pandas as pd

from .tract_context import point_in_rings

SOURCE_URL = "https://services1.arcgis.com/ioennV6PpG5Xodq0/arcgis/rest/services/High_School_Attendance_Areas/FeatureServer/0"
TERMS_URL = "https://www.fairfaxcounty.gov/maps/node/203"
DECIMALS = 5


def verify_manifest(root: Path, manifest: Path):
    """Every manifest file exists and matches its SHA-256 and size. Returns {local_path: row}."""
    rows = {}
    for r in pd.read_csv(manifest, dtype=str, keep_default_na=False).to_dict("records"):
        p = root / r["local_path"]
        b = p.read_bytes()
        if len(b) != int(r["bytes"]) or hashlib.sha256(b).hexdigest() != r["sha256"]:
            raise ValueError(f"{r['local_path']} does not match its manifest entry")
        rows[r["local_path"]] = r
    return rows


def polygons(geom):
    """GeoJSON Polygon or MultiPolygon -> list of polygons, each a list of rings of (lon, lat) tuples."""
    if geom["type"] == "Polygon":
        return [[[tuple(p[:2]) for p in r] for r in geom["coordinates"]]]
    if geom["type"] == "MultiPolygon":
        return [[[tuple(p[:2]) for p in r] for r in poly] for poly in geom["coordinates"]]
    raise ValueError(f"unexpected geometry type {geom['type']}")


def compact_ring(ring, decimals=DECIMALS):
    """Round for display and drop consecutive repeats; the ring stays closed."""
    out = []
    for x, y in ring:
        q = [round(x, decimals), round(y, decimals)]
        if not out or out[-1] != q:
            out.append(q)
    if out[0] != out[-1]:
        out.append(out[0])
    return out


def load(geojson_path: Path, crosswalk_path: Path):
    """Features keyed by NCES id via the reviewed crosswalk (FCPS SCHID_3 -> NCES id), never by name matching."""
    doc = json.loads(Path(geojson_path).read_text(encoding="utf-8"))
    xw = pd.read_csv(crosswalk_path, dtype=str, keep_default_na=False).to_dict("records")
    by_schid = {int(r["fcps_schid_3"]): r for r in xw if r["fcps_schid_3"]}
    out = {}
    for feat in doc["features"]:
        p = feat["properties"]
        r = by_schid[int(p["SCHID_3"])]
        if r["nces_school_id"] in out:
            raise ValueError(f"two boundaries for {r['nces_school_id']}")
        out[r["nces_school_id"]] = {"schid": int(p["SCHID_3"]), "name": p["SCHOOL_NAME"], "year": p["SCH_YR"],
                                    "type": p.get("TYPE_DESC"), "polygons": polygons(feat["geometry"])}
    return doc, xw, out


def contains(lon, lat, polys):
    """True when the point lies inside any polygon (even-odd rule within each polygon)."""
    return any(point_in_rings(lon, lat, rings) for rings in polys)


def year_label(sch_yr):
    """'2026_27' -> '2026-27'."""
    a, b = sch_yr.split("_")
    return f"{a}-{b}"


def display_block(att, none_reasons, text):
    """The local page's attendance block: compacted rings per school id, the reason for every school without a boundary,
    and the registry text. Holds no attribute other than the school year, and no web address (the source is named in the text)."""
    schools = {}
    for sid, f in sorted(att.items()):
        rings = [compact_ring(r) for poly in f["polygons"] for r in poly]
        schools[sid] = {"year": year_label(f["year"]), "rings": rings, "points": sum(len(r) for r in rings)}
    return {"text": text, "schools": schools, "none": dict(sorted(none_reasons.items()))}     # no web address in the page
