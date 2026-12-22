"""
Shared constants and helpers for Section 2.4 (Athletic Performance Data Collection).

Every collection / build / validation script in scripts/ imports from here so that
the study scope (divisions, school years, sports) and the school-name crosswalk are
defined in exactly one place.
"""

from __future__ import annotations

import re
from pathlib import Path

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
PROJECT_ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = PROJECT_ROOT / "data" / "raw"
SOURCES_DIR = RAW_DIR / "athletic_sources"          # raw snapshots + intermediate files
NOVAHOOPS_DIR = SOURCES_DIR / "novahoops"
MANUAL_DIR = SOURCES_DIR / "manual"                  # human-entered records (templates)
REPORTS_DIR = PROJECT_ROOT / "reports"

NCES_DIRECTORY = RAW_DIR / "school_directory.xls"     # ELSI export (actually .xlsx bytes)
VDOE_ENROLLMENT = RAW_DIR / "school_total_enrollment.csv"

ELIGIBLE_SCHOOLS_CSV = SOURCES_DIR / "eligible_schools.csv"
ATHLETIC_OUTPUT_CSV = RAW_DIR / "athletic_performance.csv"
MISSING_OUTPUT_CSV = REPORTS_DIR / "athletic_data_missing.csv"

# ---------------------------------------------------------------------------
# Study scope (README / research plan)
# ---------------------------------------------------------------------------
# NCES agency name prefix -> standardized school_division label (matches VDOE files)
DIVISIONS = {
    "Fairfax County": "Fairfax County",
    "Loudoun County": "Loudoun County",
    "Prince William County": "Prince William County",
    "Arlington County": "Arlington County",
    "Alexandria City": "Alexandria City",
}
SCHOOL_YEARS = ["2021-2022", "2022-2023", "2023-2024", "2024-2025"]
SPORTS = ["football", "boys_basketball"]

# Football is played in the fall, so the 2021 football season belongs to 2021-2022.
# Basketball is a winter sport spanning both calendar years.
FOOTBALL_SEASON_CALENDAR_YEAR = {y: int(y[:4]) for y in SCHOOL_YEARS}

# ---------------------------------------------------------------------------
# Output schema (column order of data/raw/athletic_performance.csv)
# ---------------------------------------------------------------------------
OUTPUT_COLUMNS = [
    "school_name", "school_division", "school_year", "sport",
    "wins", "losses", "ties",
    "vhsl_class", "vhsl_region", "athletic_district",
    "district_wins", "district_losses", "district_ties",
    "playoff_qualified", "points_for", "points_against",
    "source_url", "record_type", "notes",
    # identifiers (requested: include when reliably matched)
    "nces_school_id", "state_school_id",
    # provenance / status helpers
    "games_in_source_log", "data_status", "secondary_source_url", "retrieved_utc",
]

# data_status vocabulary
STATUS_COLLECTED = "collected"
STATUS_NO_PROGRAM = "no_varsity_program"
STATUS_NOT_OPEN = "school_not_open"
STATUS_MISSING = "missing_pending_manual_collection"

# record_type vocabulary
RT_OVERALL = "overall_incl_postseason"
RT_REGULAR = "regular_season_only"

# ---------------------------------------------------------------------------
# School-name crosswalk
# ---------------------------------------------------------------------------
# Canonical name = VDOE school name (as in school_total_enrollment.csv).
# Each canonical school maps to the exact team labels used by NOVA Hoops in its
# game logs and standings images. Labels are matched as whole strings after
# normalisation (see norm_team), never as substrings, so "Potomac" can never
# match "Potomac Falls" and "Freedom-Woodbridge" can never match
# "Freedom-South Riding".
TEAM_ALIASES: dict[str, list[str]] = {
    # Alexandria City
    "Alexandria City High": ["Alexandria City", "ACHS", "T.C. Williams"],
    # Arlington County
    "Wakefield High": ["Wakefield"],
    "Washington-Liberty High": ["Washington-Liberty", "Washington Liberty", "W-L"],
    "Yorktown High": ["Yorktown"],
    # Fairfax County
    "Annandale High": ["Annandale"],
    "Centreville High": ["Centreville"],
    "Chantilly High": ["Chantilly"],
    "Edison High": ["Edison", "Thomas Edison"],
    "Fairfax High": ["Fairfax"],
    "Falls Church High": ["Falls Church"],
    "Hayfield Secondary": ["Hayfield"],
    "Herndon High": ["Herndon"],
    "Justice High": ["Justice"],
    "Lake Braddock Secondary": ["Lake Braddock"],
    "Langley High": ["Langley"],
    "Lewis High": ["Lewis", "John R. Lewis", "John Lewis"],
    "Madison High": ["Madison", "James Madison (Vienna)"],
    "Marshall High": ["Marshall", "George C. Marshall"],
    "McLean High": ["McLean"],
    "Mount Vernon High": ["Mount Vernon", "Mt. Vernon"],
    "Oakton High": ["Oakton"],
    "Robinson Secondary": ["Robinson"],
    "South County High": ["South County"],
    "South Lakes High": ["South Lakes"],
    "Thomas Jefferson High for Science and Technology": ["Thomas Jefferson", "Jefferson", "TJ", "TJHSST"],
    "West Potomac High": ["West Potomac"],
    "West Springfield High": ["West Springfield"],
    "Westfield High": ["Westfield"],
    "Woodson High": ["Woodson", "W.T. Woodson"],
    # Loudoun County
    "Briar Woods High": ["Briar Woods"],
    "Broad Run High": ["Broad Run"],
    "Dominion High": ["Dominion"],
    "Freedom High|Loudoun County": ["Freedom-South Riding", "Freedom (South Riding)", "Freedom-SR"],
    "Heritage High": ["Heritage", "Heritage-Leesburg"],
    "Independence High": ["Independence"],
    "John Champe High": ["John Champe", "Champe"],
    "Lightridge High": ["Lightridge"],
    "Loudoun County High": ["Loudoun County"],
    "Loudoun Valley High": ["Loudoun Valley"],
    "Park View High": ["Park View"],
    "Potomac Falls High": ["Potomac Falls"],
    "Riverside High": ["Riverside"],
    "Rock Ridge High": ["Rock Ridge"],
    "Stone Bridge High": ["Stone Bridge"],
    "Tuscarora High": ["Tuscarora"],
    "Woodgrove High": ["Woodgrove"],
    # Prince William County
    "Battlefield High": ["Battlefield"],
    "Brentsville District High": ["Brentsville District", "Brentsville"],
    "C.D. Hylton High": ["Hylton", "C.D. Hylton"],
    "Charles J. Colgan Sr. High": ["Colgan", "Charles J. Colgan"],
    "Forest Park High": ["Forest Park"],
    "Freedom High|Prince William County": ["Freedom-Woodbridge", "Freedom (Woodbridge)", "Freedom-W"],
    "Gainesville High": ["Gainesville"],
    "Gar-Field High": ["Gar-Field", "Garfield"],
    "Osbourn Park High": ["Osbourn Park"],
    "Patriot High": ["Patriot"],
    "Potomac High": ["Potomac"],
    "Unity Reed High": ["Unity Reed"],
    "Woodbridge High": ["Woodbridge"],
}


# Football labels used by Hatfield Sports' VHSL ratings / Top-20 reports and playoff brackets
# (matthewhatfield.com/Football/). Kept separate from TEAM_ALIASES (NOVA Hoops, basketball)
# so the basketball crosswalk is untouched. Whole-string matching only, same as above.
# Renamed schools: W.T. Woodson -> Carter G. Woodson (2024-25, FCPS board vote 2023-11-09).
FOOTBALL_ALIASES: dict[str, list[str]] = {
    "Alexandria City High": ["Alexandria City"],
    "Wakefield High": ["Wakefield"],
    "Washington-Liberty High": ["Washington-Liberty"],
    "Yorktown High": ["Yorktown"],
    "Annandale High": ["Annandale"],
    "Centreville High": ["Centreville"],
    "Chantilly High": ["Chantilly"],
    "Edison High": ["Thomas Edison"],
    "Fairfax High": ["Fairfax"],
    "Falls Church High": ["Falls Church"],
    "Hayfield Secondary": ["Hayfield"],
    "Herndon High": ["Herndon"],
    "Justice High": ["Justice"],
    "Lake Braddock Secondary": ["Lake Braddock"],
    "Langley High": ["Langley"],
    "Lewis High": ["John R. Lewis"],
    "Madison High": ["James Madison", "Madison"],
    "Marshall High": ["George Marshall"],
    "McLean High": ["McLean"],
    "Mount Vernon High": ["Mount Vernon"],
    "Oakton High": ["Oakton"],
    "Robinson Secondary": ["Robinson"],
    "South County High": ["South County"],
    "South Lakes High": ["South Lakes"],
    "Thomas Jefferson High for Science and Technology": ["Thomas Jefferson-A"],
    "West Potomac High": ["West Potomac"],
    "West Springfield High": ["West Springfield"],
    "Westfield High": ["Westfield"],
    "Woodson High": ["W. T. Woodson", "C. G. Woodson"],
    "Briar Woods High": ["Briar Woods"],
    "Broad Run High": ["Broad Run"],
    "Dominion High": ["Dominion"],
    "Freedom High|Loudoun County": ["Freedom (LC)", "Freedom (SR)", "Freedom-LC", "Freedom-SR"],
    "Heritage High": ["Heritage (LC)", "Heritage-Leesburg"],
    "Independence High": ["Independence"],
    "John Champe High": ["John Champe"],
    "Lightridge High": ["Lightridge"],
    "Loudoun County High": ["Loudoun County"],
    "Loudoun Valley High": ["Loudoun Valley"],
    "Park View High": ["Park View (St)"],
    "Potomac Falls High": ["Potomac Falls"],
    "Riverside High": ["Riverside"],
    "Rock Ridge High": ["Rock Ridge"],
    "Stone Bridge High": ["Stone Bridge"],
    "Tuscarora High": ["Tuscarora"],
    "Woodgrove High": ["Woodgrove"],
    "Battlefield High": ["Battlefield"],
    "Brentsville District High": ["Brentsville Dist.", "Brentsville District"],
    "C.D. Hylton High": ["C. D. Hylton", "C.D. Hylton", "Hylton"],
    "Charles J. Colgan Sr. High": ["Colgan"],
    "Forest Park High": ["Forest Park"],
    "Freedom High|Prince William County": ["Freedom (PW)", "Freedom (WB)", "Freedom-PW", "Freedom-WB"],
    "Gainesville High": ["Gainesville"],
    "Gar-Field High": ["Gar-Field"],
    "Osbourn Park High": ["Osbourn Park"],
    "Patriot High": ["Patriot"],
    "Potomac High": ["Potomac", "Potomac Sr."],
    "Unity Reed High": ["Unity Reed"],
    "Woodbridge High": ["Woodbridge"],
}


def canonical_key(school_name: str, division: str) -> str:
    """Key used in TEAM_ALIASES. Duplicate VDOE names (Freedom High) carry the division."""
    if school_name == "Freedom High":
        return f"Freedom High|{division}"
    return school_name


def norm_team(label: str) -> str:
    """Normalise a team label for exact matching (case, curly quotes, spacing, periods)."""
    s = label.replace("\u2019", "'").replace("\u2018", "'").strip()
    s = re.sub(r"\s+", " ", s)
    return s.lower()


def build_alias_lookup(aliases: dict[str, list[str]] | None = None) -> dict[str, str]:
    """Return {normalised label: canonical key} (default: NOVA Hoops labels). Raises on collisions."""
    lookup: dict[str, str] = {}
    for key, labels in (TEAM_ALIASES if aliases is None else aliases).items():
        for lab in labels:
            n = norm_team(lab)
            if n in lookup and lookup[n] != key:
                raise ValueError(f"Alias collision: {lab!r} -> {lookup[n]} and {key}")
            lookup[n] = key
    return lookup


# Polite HTTP identity used by every collector. Generic, contains no personal details.
USER_AGENT = "nova-athletics-academic-research/1.0 (+non-commercial student research; python-requests)"
REQUEST_DELAY_SECONDS = 4.0
