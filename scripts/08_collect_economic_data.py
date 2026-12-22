"""
Step 8 (Section 2.5) - Supplementary economic data: U.S. Census Bureau SAIPE.

Source program: Small Area Income and Poverty Estimates (SAIPE), U.S. Census Bureau.
SAIPE files are public-domain U.S. Government works.

Dataset landing pages (one per estimate year; file links are DISCOVERED from these pages,
never guessed):
    https://www.census.gov/data/datasets/<YEAR>/demo/saipe/<YEAR>-state-and-county.html
    https://www.census.gov/data/datasets/<YEAR>/demo/saipe/<YEAR>-school-districts.html

Files preserved per year in data/raw/economic_sources/<YEAR>/:
    landing_state-and-county.html, landing_school-districts.html   (provenance snapshots)
    est<yy>-va.txt            Virginia state + county estimates (fixed width)   PRIMARY  (Part A)
    est<yy>all.xls            U.S./state/county estimates (Excel 97)            cross-check (A)
    <yyyy>-estimate-layout.txt  official record layout of est files
    sd<yy>-va.txt             Virginia school-district estimates (fixed width)  PRIMARY  (Part B)
    ussd<yy>.txt              all U.S. school districts (fixed width)           cross-check (B)
    ussd<yy>.xls              all U.S. school districts (Excel 97)              preserved
    <yyyy>-district-layout.txt  official record layout of sd files
    download_manifest.csv (one level up) records URL, size, SHA-256 and retrieval time.

Access rules (checked in code): www.census.gov robots.txt sets Crawl-delay: 3 and disallows
only /cgi-bin/, /libs/, /tmp/, /etc/, /search-results.html, some /quickfacts/ paths;
www2.census.gov robots.txt disallows only named crawlers. Both are honoured via
urllib.robotparser, and a delay >= 4 s is kept between requests. Files already on disk are
NOT downloaded again (and never overwritten); their hashes are re-verified instead.

Outputs (never overwritten if they already exist with different content; pass --overwrite
to replace them deliberately):
    data/raw/county_economic_indicators.csv     20 rows = 5 county-equivalents x 4 years
    data/raw/district_economic_indicators.csv   20 rows = 5 school divisions  x 4 years

Definitions (from the official layouts):
    * SAIPE publishes 90% confidence intervals, not margins of error. The *_moe columns are
      the 90% half-width, (upper - lower) / 2, which is the Census MOE convention; the
      script verifies that every interval is symmetric (|asymmetry| <= rounding) and keeps
      the published bounds in *_ci90_lower / *_ci90_upper columns.
    * poverty_rate        = estimated percent of people of all ages in poverty.
    * child_poverty_rate  = estimated percent of people age 0-17 in poverty.
    * median_household_income = nominal dollars of the estimate year (no adjustment).
    * District counts are "relevant children 5 to 17 years old in poverty related to the
      householder" (Census wording). The column name requested by the research plan,
      related_children_age_5_17_in_families_in_poverty, holds this published value.

Year mapping: estimate year Y -> school_year "Y-(Y+1)" (e.g. 2021 -> 2021-2022).

Optional: if the `xlrd` package is importable, Part A is also cross-checked against the
est<yy>all.xls national workbook. Without xlrd that single check is skipped (reported).

Usage:  python scripts/08_collect_economic_data.py [--overwrite]
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import io
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib import robotparser
from urllib.parse import urljoin, urlparse

import pandas as pd
import requests

PROJECT_ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = PROJECT_ROOT / "data" / "raw"
ECON_DIR = RAW_DIR / "economic_sources"
MANIFEST = ECON_DIR / "download_manifest.csv"
COUNTY_OUT = RAW_DIR / "county_economic_indicators.csv"
DISTRICT_OUT = RAW_DIR / "district_economic_indicators.csv"
NCES_DIRECTORY = RAW_DIR / "school_directory.xls"   # existing ELSI export (read only)

USER_AGENT = "nova-athletics-academic-research/1.0 (+non-commercial student research; python-requests)"
REQUEST_DELAY_SECONDS = 4.0      # census.gov asks for Crawl-delay: 3

YEARS = (2021, 2022, 2023, 2024)
STATE_FIPS = "51"

# county-equivalent FIPS -> (study label, name exactly as printed in the SAIPE file)
COUNTIES = {
    "51013": ("Arlington County", "Arlington County"),
    "51059": ("Fairfax County", "Fairfax County"),
    "51107": ("Loudoun County", "Loudoun County"),
    "51153": ("Prince William County", "Prince William County"),
    "51510": ("Alexandria City", "Alexandria city"),
}
# NCES LEA ID (7 digits = state FIPS + 5-digit district ID) -> (study label, NCES/Census name)
DISTRICTS = {
    "5100270": ("Arlington County", "Arlington County Public Schools"),
    "5101260": ("Fairfax County", "Fairfax County Public Schools"),
    "5102250": ("Loudoun County", "Loudoun County Public Schools"),
    "5103130": ("Prince William County", "Prince William County Public Schools"),
    "5100120": ("Alexandria City", "Alexandria City Public Schools"),
}

# ---------------------------------------------------------------------------
# Official record layouts (1-based inclusive positions). The script checks that each
# year's downloaded layout file still states these positions before using them.
# ---------------------------------------------------------------------------
COUNTY_LAYOUT = {
    "state_fips": (1, 2), "county_fips3": (4, 6),
    "pov_all": (8, 15), "pov_all_lo": (17, 24), "pov_all_hi": (26, 33),
    "pct_all": (35, 38), "pct_all_lo": (40, 43), "pct_all_hi": (45, 48),
    "pov_017": (50, 57), "pov_017_lo": (59, 66), "pov_017_hi": (68, 75),
    "pct_017": (77, 80), "pct_017_lo": (82, 85), "pct_017_hi": (87, 90),
    "pov_517": (92, 99), "pov_517_lo": (101, 108), "pov_517_hi": (110, 117),
    "pct_517": (119, 122), "pct_517_lo": (124, 127), "pct_517_hi": (129, 132),
    "mhi": (134, 139), "mhi_lo": (141, 146), "mhi_hi": (148, 153),
    "name": (194, 238), "postal": (240, 241), "tag": (243, 264),
}
COUNTY_LAYOUT_LINES = [r"1-\s*2\s+FIPS State code", r"4-\s*6\s+FIPS county code",
                       r"35-\s*38\s+Estimated percent of people of all ages in poverty",
                       r"77-\s*80\s+Estimated percent of people age 0-17 in poverty",
                       r"134-139\s+Estimate of median household income",
                       r"141-146\s+90% confidence interval lower bound",
                       r"148-153\s+90% confidence interval upper bound",
                       r"194-238\s+State or county name"]
DISTRICT_LAYOUT = {
    "state_fips": (1, 2), "district_id": (4, 8), "name": (10, 81),
    "total_population": (83, 90), "pop_5_17": (92, 99), "pov_5_17": (101, 108),
    "tag": (110, 130),
}
DISTRICT_LAYOUT_LINES = [r"1-\s*2\s+FIPS State code", r"4-\s*8\s+District ID",
                         r"10-81\s+District Name", r"83-90\s+Total Population",
                         r"92-99\s+Population of Relevant Children 5 to 17",
                         r"101-108\s+Estimated Number of Relevant Children 5 to 17"]

# ---------------------------------------------------------------------------
# Polite downloader
# ---------------------------------------------------------------------------
session = requests.Session()
session.headers["User-Agent"] = USER_AGENT
_robots: dict[str, robotparser.RobotFileParser] = {}
_last_request = 0.0


def _wait() -> None:
    global _last_request
    gap = time.monotonic() - _last_request
    if gap < REQUEST_DELAY_SECONDS:
        time.sleep(REQUEST_DELAY_SECONDS - gap)
    _last_request = time.monotonic()


def allowed(url: str) -> bool:
    host = urlparse(url).netloc
    if host not in _robots:
        rp = robotparser.RobotFileParser()
        _wait()
        r = session.get(f"https://{host}/robots.txt", timeout=60)
        r.raise_for_status()
        rp.parse(r.text.splitlines())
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
    cols = ["year", "kind", "role", "url", "local_path", "bytes", "sha256", "retrieved_utc"]
    with MANIFEST.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        for k in sorted(rows):
            w.writerow({c: rows[k][c] for c in cols})


def get_file(url: str, dest: Path, year: int, kind: str, role: str,
             manifest: dict[str, dict]) -> bytes:
    """Download url to dest unless dest already exists (never overwrite); verify hash."""
    rel = dest.relative_to(PROJECT_ROOT).as_posix()
    if dest.exists():
        data = dest.read_bytes()
        rec = manifest.get(rel)
        if rec and rec["sha256"] != sha256(data):
            raise RuntimeError(f"{rel}: SHA-256 differs from download_manifest.csv")
        if rec is None:   # file placed by hand (e.g. manual download) - register it
            manifest[rel] = dict(year=year, kind=kind, role=role, url=url, local_path=rel,
                                 bytes=len(data), sha256=sha256(data),
                                 retrieved_utc="pre-existing (not re-downloaded)")
        return data
    print(f"  downloading {url}")
    data = fetch(url)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
    manifest[rel] = dict(year=year, kind=kind, role=role, url=url, local_path=rel,
                         bytes=len(data), sha256=sha256(data),
                         retrieved_utc=datetime.now(timezone.utc).isoformat(timespec="seconds"))
    return data


def landing_url(year: int, kind: str) -> str:
    return f"https://www.census.gov/data/datasets/{year}/demo/saipe/{year}-{kind}.html"


def discover(html: str, base: str, pattern: str) -> str:
    """Return the single absolute link in html whose path ends with pattern (regex)."""
    hrefs = set(re.findall(r'href="([^"]+)"', html))
    hits = sorted({urljoin(base, h).replace("http://", "https://") for h in hrefs
                   if re.search(pattern + r"$", h, flags=re.I)})
    if len(hits) != 1:
        raise RuntimeError(f"expected exactly one link matching {pattern} on {base}, got {hits}")
    return hits[0]


# ---------------------------------------------------------------------------
# Parsing helpers
# ---------------------------------------------------------------------------
def cut(line: str, span: tuple[int, int]) -> str:
    return line[span[0] - 1: span[1]].strip()


def num(s: str) -> float | None:
    """Numeric field -> float; blank or non-numeric (e.g. '.') -> None (never 0)."""
    s = s.strip().replace(",", "")
    if s == "" or not re.fullmatch(r"-?\d+(\.\d+)?", s):
        return None
    return float(s)


def check_layout(text: str, patterns: list[str], label: str) -> None:
    missing = [p for p in patterns if not re.search(p, text)]
    if missing:
        raise RuntimeError(f"{label}: official layout changed; not found: {missing}")


def half_width(lo: float | None, hi: float | None, est: float | None, tol: float,
               label: str, problems: list[str]) -> float | None:
    if lo is None or hi is None or est is None:
        return None
    moe = (hi - lo) / 2
    asym = abs((est - lo) - (hi - est))
    if asym > tol:
        problems.append(f"{label}: asymmetric 90% CI (lo={lo}, est={est}, hi={hi})")
    return round(moe, 2)


def parse_county(text: str, year: int, url: str, problems: list[str]) -> list[dict]:
    rows = []
    for line in text.splitlines():
        if not line.strip():
            continue
        st = cut(line, COUNTY_LAYOUT["state_fips"])
        co = cut(line, COUNTY_LAYOUT["county_fips3"])
        if st != STATE_FIPS or not co.isdigit():
            continue
        fips = st + co.zfill(3)
        if fips not in COUNTIES:
            continue
        label, census_name = COUNTIES[fips]
        name = cut(line, COUNTY_LAYOUT["name"])
        if name != census_name:
            problems.append(f"{year} {fips}: name in file '{name}' != expected '{census_name}'")
        g = {k: num(cut(line, span)) for k, span in COUNTY_LAYOUT.items()
             if k not in ("state_fips", "county_fips3", "name", "postal", "tag")}
        tag = f"{year} {label}"
        rows.append({
            "county_name": label,
            "census_name": name,
            "county_fips": fips,
            "year": year,
            "school_year": f"{year}-{year + 1}",
            "median_household_income": g["mhi"],
            "median_household_income_moe": half_width(g["mhi_lo"], g["mhi_hi"], g["mhi"], 1,
                                                      tag + " income", problems),
            "poverty_rate": g["pct_all"],
            "poverty_rate_moe": half_width(g["pct_all_lo"], g["pct_all_hi"], g["pct_all"], 0.11,
                                           tag + " poverty", problems),
            "child_poverty_rate": g["pct_017"],
            "child_poverty_rate_moe": half_width(g["pct_017_lo"], g["pct_017_hi"], g["pct_017"],
                                                 0.11, tag + " child poverty", problems),
            "median_household_income_ci90_lower": g["mhi_lo"],
            "median_household_income_ci90_upper": g["mhi_hi"],
            "poverty_rate_ci90_lower": g["pct_all_lo"],
            "poverty_rate_ci90_upper": g["pct_all_hi"],
            "child_poverty_rate_ci90_lower": g["pct_017_lo"],
            "child_poverty_rate_ci90_upper": g["pct_017_hi"],
            "source_file_tag": cut(line, COUNTY_LAYOUT["tag"]),
            "source_url": url,
        })
    return rows


def parse_district_lines(text: str) -> dict[str, dict]:
    out = {}
    for line in text.splitlines():
        if len(line) < 99:
            continue
        st = cut(line, DISTRICT_LAYOUT["state_fips"])
        did = cut(line, DISTRICT_LAYOUT["district_id"])
        if not (st.isdigit() and did.isdigit()):
            continue
        out[st + did.zfill(5)] = {
            "name": cut(line, DISTRICT_LAYOUT["name"]),
            "total_population": num(cut(line, DISTRICT_LAYOUT["total_population"])),
            "pop_5_17": num(cut(line, DISTRICT_LAYOUT["pop_5_17"])),
            "pov_5_17": num(cut(line, DISTRICT_LAYOUT["pov_5_17"])),
            "tag": cut(line, DISTRICT_LAYOUT["tag"]),
        }
    return out


def nces_leaids() -> dict[str, set[str]]:
    """LEA ID (first 7 digits of NCES 12-digit school IDs) per agency name, from the
    existing ELSI export (read only)."""
    df = pd.read_excel(NCES_DIRECTORY, header=6, dtype=str)
    sid = next(c for c in df.columns if c.startswith("School ID (12-digit)"))
    agency_cols = [c for c in df.columns if c.startswith("Agency Name [Public School]")]
    out: dict[str, set[str]] = {}
    for _, r in df.iterrows():
        s = str(r[sid]).strip()
        if not re.fullmatch(r"\d{12}", s):
            continue
        for c in agency_cols:
            a = str(r[c]).strip()
            if a and a not in ("†", "nan", "–"):
                out.setdefault(a, set()).add(s[:7])
    return out


def xls_county_crosscheck(data: bytes, year: int, rows: list[dict],
                          problems: list[str]) -> str:
    try:
        import xlrd  # noqa: F401
    except ImportError:
        return "skipped (xlrd not installed)"
    raw = pd.read_excel(io.BytesIO(data), header=None, dtype=str, engine="xlrd")
    hdr = next(i for i in range(15) if "State FIPS Code" in raw.iloc[i].astype(str).tolist())
    df = raw.iloc[hdr + 1:].copy()
    df.columns = [str(c).strip() for c in raw.iloc[hdr]]
    mhi_col = "Median Household Income"
    pov_col = "Poverty Percent, All Ages"
    kid_col = "Poverty Percent, Age 0-17"
    n = 0
    for r in rows:
        st, co = r["county_fips"][:2], r["county_fips"][2:]
        m = df[(df["State FIPS Code"].str.strip().str.zfill(2) == st) &
               (df["County FIPS Code"].str.strip().str.zfill(3) == co)]
        if len(m) != 1:
            problems.append(f"{year} {r['county_fips']}: {len(m)} rows in national xls")
            continue
        m = m.iloc[0]
        for col, key in ((mhi_col, "median_household_income"), (pov_col, "poverty_rate"),
                         (kid_col, "child_poverty_rate")):
            if num(str(m[col])) != r[key]:
                problems.append(f"{year} {r['county_fips']} {key}: txt={r[key]} xls={m[col]}")
            n += 1
    return f"ok ({n} values compared)"


# ---------------------------------------------------------------------------
def write_csv(df: pd.DataFrame, path: Path, overwrite: bool) -> str:
    new = df.to_csv(index=False, lineterminator="\n")
    if path.exists():
        if path.read_text(encoding="utf-8") == new:
            return "unchanged"
        if not overwrite:
            raise SystemExit(f"REFUSING to overwrite existing {path} (content differs). "
                             f"Re-run with --overwrite if that is intended.")
    path.write_text(new, encoding="utf-8")
    return "written"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[1])
    ap.add_argument("--overwrite", action="store_true",
                    help="replace existing output CSVs whose content differs")
    args = ap.parse_args()

    ECON_DIR.mkdir(parents=True, exist_ok=True)
    manifest = load_manifest()
    problems: list[str] = []
    county_rows: list[dict] = []
    district_rows: list[dict] = []
    xls_notes: dict[int, str] = {}
    national_checks = 0

    for year in YEARS:
        yy = str(year)[2:]
        ydir = ECON_DIR / str(year)
        print(f"== {year}")

        # ---------------- Part A: county ----------------
        lu = landing_url(year, "state-and-county")
        html = get_file(lu, ydir / "landing_state-and-county.html", year, "county",
                        "landing page", manifest).decode("utf-8", "replace")
        va_url = discover(html, lu, rf"/{year}-state-and-county/est{yy}-va\.txt")
        all_url = discover(html, lu, rf"/{year}-state-and-county/est{yy}all\.xls")
        lay_url = discover(html, lu, rf"/state-county/{year}-estimate-layout\.txt")
        va = get_file(va_url, ydir / f"est{yy}-va.txt", year, "county", "primary",
                      manifest).decode("latin-1")
        xls = get_file(all_url, ydir / f"est{yy}all.xls", year, "county", "cross-check",
                       manifest)
        lay = get_file(lay_url, ydir / f"{year}-estimate-layout.txt", year, "county",
                       "record layout", manifest).decode("latin-1")
        check_layout(lay, COUNTY_LAYOUT_LINES, f"{year} county layout")
        rows = parse_county(va, year, va_url, problems)
        xls_notes[year] = xls_county_crosscheck(xls, year, rows, problems)
        county_rows += rows

        # ---------------- Part B: school districts ----------------
        lu = landing_url(year, "school-districts")
        html = get_file(lu, ydir / "landing_school-districts.html", year, "district",
                        "landing page", manifest).decode("utf-8", "replace")
        sd_url = discover(html, lu, rf"/{year}-school-districts/sd{yy}-va\.txt")
        us_url = discover(html, lu, rf"/{year}-school-districts/ussd{yy}\.txt")
        usx_url = discover(html, lu, rf"/{year}-school-districts/ussd{yy}\.xls")
        dlay_url = discover(html, lu, rf"/school-district/{year}-district-layout\.txt")
        sd = get_file(sd_url, ydir / f"sd{yy}-va.txt", year, "district", "primary",
                      manifest).decode("latin-1")
        us = get_file(us_url, ydir / f"ussd{yy}.txt", year, "district", "cross-check",
                      manifest).decode("latin-1")
        get_file(usx_url, ydir / f"ussd{yy}.xls", year, "district", "preserved", manifest)
        dlay = get_file(dlay_url, ydir / f"{year}-district-layout.txt", year, "district",
                        "record layout", manifest).decode("latin-1")
        check_layout(dlay, DISTRICT_LAYOUT_LINES, f"{year} district layout")
        sd_recs, us_recs = parse_district_lines(sd), parse_district_lines(us)
        for leaid, (label, nces_name) in DISTRICTS.items():
            rec = sd_recs.get(leaid)
            if rec is None:
                problems.append(f"{year} district {leaid} not found in sd{yy}-va.txt")
                continue
            if rec["name"] != nces_name:
                problems.append(f"{year} {leaid}: name '{rec['name']}' != '{nces_name}'")
            nat = us_recs.get(leaid)
            for k in ("name", "total_population", "pop_5_17", "pov_5_17"):
                if nat is None or nat[k] != rec[k]:
                    problems.append(f"{year} {leaid} {k}: state file {rec[k]} vs "
                                    f"national file {None if nat is None else nat[k]}")
                national_checks += 1
            district_rows.append({
                "school_division": label,
                "census_district_name": rec["name"],
                "nces_district_id": leaid,
                "year": year,
                "school_year": f"{year}-{year + 1}",
                "total_population": rec["total_population"],
                "population_age_5_17": rec["pop_5_17"],
                "related_children_age_5_17_in_families_in_poverty": rec["pov_5_17"],
                "source_file_tag": rec["tag"],
                "source_url": sd_url,
            })
    save_manifest(manifest)

    county = pd.DataFrame(county_rows)
    district = pd.DataFrame(district_rows)
    int_cols_c = ["median_household_income", "median_household_income_moe",
                  "median_household_income_ci90_lower", "median_household_income_ci90_upper"]
    int_cols_d = ["total_population", "population_age_5_17",
                  "related_children_age_5_17_in_families_in_poverty"]
    for df, cols in ((county, int_cols_c), (district, int_cols_d)):
        for c in cols:
            df[c] = df[c].astype("Int64")   # nullable: missing stays missing, never 0

    # ---------------- NCES identifier verification ----------------
    leaids = nces_leaids()
    for leaid, (label, nces_name) in DISTRICTS.items():
        found = leaids.get(nces_name, set())
        if found != {leaid}:
            problems.append(f"NCES directory: '{nces_name}' -> {sorted(found)}, expected {leaid}")

    # ---------------- Validation ----------------
    checks: list[tuple[str, bool]] = []
    for name, df, key, n_geo in (("county", county, "county_fips", 5),
                                 ("district", district, "nces_district_id", 5)):
        checks += [
            (f"{name}: 20 rows", len(df) == 20),
            (f"{name}: 5 geographies", df[key].nunique() == n_geo),
            (f"{name}: 4 years", sorted(df["year"].unique().tolist()) == list(YEARS)),
            (f"{name}: no duplicate geography-year", not df.duplicated([key, "year"]).any()),
        ]
    checks += [
        ("county: income > 0 and CI brackets estimate",
         bool(((county["median_household_income"] > 0) &
               (county["median_household_income_ci90_lower"] <= county["median_household_income"]) &
               (county["median_household_income"] <= county["median_household_income_ci90_upper"])
               ).all())),
        ("county: rates within [0, 100]",
         bool(county[["poverty_rate", "child_poverty_rate"]].stack().between(0, 100).all())),
        ("district: 0 <= poor children <= children 5-17 <= total population",
         bool(((district["related_children_age_5_17_in_families_in_poverty"] >= 0) &
               (district["related_children_age_5_17_in_families_in_poverty"]
                <= district["population_age_5_17"]) &
               (district["population_age_5_17"] <= district["total_population"])).all())),
        ("no estimate/identifier problems found", not problems),
    ]

    order_c = ["county_name", "county_fips", "year", "school_year",
               "median_household_income", "median_household_income_moe",
               "poverty_rate", "poverty_rate_moe", "child_poverty_rate",
               "child_poverty_rate_moe", "source_url", "census_name",
               "median_household_income_ci90_lower", "median_household_income_ci90_upper",
               "poverty_rate_ci90_lower", "poverty_rate_ci90_upper",
               "child_poverty_rate_ci90_lower", "child_poverty_rate_ci90_upper",
               "source_file_tag"]
    order_d = ["school_division", "nces_district_id", "year", "school_year",
               "total_population", "population_age_5_17",
               "related_children_age_5_17_in_families_in_poverty", "source_url",
               "census_district_name", "source_file_tag"]
    county = county[order_c].sort_values(["county_fips", "year"])
    district = district[order_d].sort_values(["nces_district_id", "year"])

    print("\nValidation")
    for label, ok in checks:
        print(f"  [{'PASS' if ok else 'FAIL'}] {label}")
    print(f"  district state-vs-national file comparisons: {national_checks}")
    for y, note in xls_notes.items():
        print(f"  {y} county txt-vs-xls cross-check: {note}")
    for p in problems:
        print(f"  PROBLEM: {p}")
    print(f"\n  missing values: county {int(county.isna().sum().sum())}, "
          f"district {int(district.isna().sum().sum())}")
    if not all(ok for _, ok in checks):
        print("Validation failed - outputs NOT written.")
        return 1

    print(f"\n{COUNTY_OUT.relative_to(PROJECT_ROOT)}: {write_csv(county, COUNTY_OUT, args.overwrite)}")
    print(f"{DISTRICT_OUT.relative_to(PROJECT_ROOT)}: "
          f"{write_csv(district, DISTRICT_OUT, args.overwrite)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
