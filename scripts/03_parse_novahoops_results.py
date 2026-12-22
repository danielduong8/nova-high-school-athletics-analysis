"""
Step 3 - Parse NOVA Hoops season result pages into a game-level table.

Input : data/raw/athletic_sources/novahoops/html/final-<year>-boys-results.html
Output: data/raw/athletic_sources/novahoops/novahoops_boys_games.csv   (one row per game)
        data/raw/athletic_sources/novahoops/novahoops_unparsed_lines.csv (lines that mention an
                                                                        eligible school but carry
                                                                        no usable final score)

Page structure: a chronological list. Date lines ("Tuesday, December 3rd") are followed by
optional section headings ("Liberty District Tournament First Round", "Region 6D
Semifinals", "VHSL Class 6 State Quarterfinals", "Briar Woods Tournament") and by one game
per line in the form

    <Away team> <score> at <Home team> <score> [OT] [(leading scorer)]
    <Team A> <score> vs. <Team B> <score> [at <neutral site>] [...]

Game type is taken from the most recent heading since the last date line:
    district_tournament | region_tournament | state_tournament | other (in-season events
    and regular-season games). No game outcome is inferred - only printed scores are used.
"""

from __future__ import annotations

import html
import re
from datetime import date

import pandas as pd

from athletics_common import (NOVAHOOPS_DIR, SCHOOL_YEARS, build_alias_lookup, norm_team)

MONTHS = {m: i for i, m in enumerate(
    ["january", "february", "march", "april", "may", "june", "july", "august",
     "september", "october", "november", "december"], start=1)}
DATE_RE = re.compile(r"^(?:<[^>]*>)?(?:span[^>]*>)?\s*(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s+"
                     r"([A-Za-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?\b", re.I)
GAME_RE = re.compile(
    r"^(?P<a>.+?)\s+(?P<a_pts>\d{1,3})\s+(?P<sep>at|vs\.?|@)\s+(?P<b>.+?)\s+(?P<b_pts>\d{1,3})"
    r"(?P<rest>(?:\s.*)?)$")
# Event headings that contain "at <host>" but are not games
EVENT_WORDS = re.compile(r"tournament|classic|tip-?off|challenge|showcase|invitational|shootout|"
                         r"semifinal|championship|quarterfinal|first round|holiday|festival|hoops", re.I)
SEED_RE = re.compile(r"^#\d+\s")
# Line that names two teams but has no (complete) score, e.g. "Lewis at Mount Vernon (Bryce 15)"
UNSCORED_RE = re.compile(r"\b(at|vs\.?)\b", re.I)
OT_RE = re.compile(r"^\s*\(?(\d?\s*OT|\dOT)\)?", re.I)


def classify_heading(text: str) -> str | None:
    """Return a postseason game type for a heading, or None for non-postseason headings."""
    t = text.lower()
    if (re.search(r"\b(visaa|wcac|iac|mac|mpsc)\b", t)
            and re.search(r"tournament|semifinal|final|championship|quarter|round", t)):
        return "private_league_postseason"   # (in-season "MAC/IAC Challenge" events excluded)
    if re.search(r"\bstate\b", t) and (re.search(r"\bclass \d", t) or "vhsl" in t):
        return "state_tournament"
    if re.search(r"\bregion(al)?\b", t) or re.match(r"^\d[a-d]\b", t) or "occoquan" in t:
        return "region_tournament"
    if "district" in t and re.search(r"tournament|championship|semifinal|final|quarter|round|play-in", t):
        return "district_tournament"
    return None


def season_date(year_label: str, month_name: str, day: int) -> date | None:
    m = MONTHS.get(month_name.lower())
    if not m:
        return None
    start = int(year_label[:4])
    return date(start if m >= 8 else start + 1, m, day)


def clean_line(s: str) -> str:
    """Repair the small, recurring typos seen in the archive without changing meaning."""
    s = s.replace("\u2019", "'").replace("\u2018", "'").replace("\u201d", '"').replace("\u201c", '"')
    s = re.sub(r"(\d)(at|in|vs)\b", r"\1 \2", s)        # "77at DeMatha" -> "77 at DeMatha"
    s = re.sub(r"(\d)(OT|2OT|3OT)\b", r"\1 \2", s)        # "67OT" -> "67 OT"
    s = re.sub(r"\bvs[.,](?=\S)", "vs. ", s)              # "vs.Mount" -> "vs. Mount"
    s = re.sub(r"\bvs,\s", "vs. ", s)                     # "vs, West" -> "vs. West"
    s = re.sub(r"^#\d+\s+", "", s)                        # strip seeds "#2 Highland"
    s = re.sub(r"(\s(?:at|vs\.?)\s)#\d+\s+", r"\1", s)
    return re.sub(r"\s+", " ", s).strip()


def page_lines(year: str) -> list[str]:
    raw = (NOVAHOOPS_DIR / "html" / f"final-{year}-boys-results.html").read_text("utf-8", "replace")
    body = raw[raw.find("entry-content"):raw.find("Post navigation")]
    body = re.sub(r"<script.*?</script>|<style.*?</style>", "", body, flags=re.S)
    body = re.sub(r"(?i)<br\s*/?>|</p>|</div>|</h\d>|</li>", "\n", body)
    body = re.sub(r"<[^>]+>", "", body)            # inline tags (links, bold) are removed, not split
    lines = [re.sub(r"\s+", " ", html.unescape(x)).strip() for x in body.split("\n")]
    return [x for x in lines if x]


def strip_seed_and_site(team: str) -> str:
    return re.sub(r"^#\d+\s+", "", team).strip()


def main() -> None:
    alias = build_alias_lookup()
    games, unparsed = [], []

    for year in SCHOOL_YEARS:
        url = f"https://novahoops.com/final-{year}-boys-results/"
        cur_date, heading, gtype = None, "", "regular_or_in_season"
        block_seeded = None   # seed status of the first game under the current postseason heading
        for line_no, raw_line in enumerate(page_lines(year), start=1):
            m_date = DATE_RE.match(raw_line)
            if m_date:
                cur_date = season_date(year, m_date.group(2), int(m_date.group(3)))
                heading, gtype, block_seeded = "", "regular_or_in_season", None
                continue
            seeded = bool(SEED_RE.match(raw_line.replace("\u00a0", " ")))
            line = clean_line(raw_line)
            m = GAME_RE.match(line)
            if not m:
                pst = classify_heading(line)
                # A heading is a postseason label, or a short line that does not pair two teams.
                if pst or (len(line) < 80 and (not UNSCORED_RE.search(line) or EVENT_WORDS.search(line))):
                    heading = line
                    gtype = pst or "regular_or_in_season"
                    block_seeded = None
                    continue
                # Possible game line without a usable score: keep it if an eligible school is named.
                named = [k for lab, k in alias.items() if re.search(rf"(?<![\w-]){re.escape(lab)}(?![\w-])", norm_team(line))]
                if named:
                    unparsed.append({"school_year": year, "line_no": line_no, "date": cur_date,
                                     "heading": heading, "line": raw_line, "eligible_schools_named": "; ".join(sorted(set(named))),
                                     "source_url": url})
                continue

            # Headings are not closed on the page: regular-season games of the same day
            # follow a tournament block directly. A postseason block ends as soon as a
            # game's seed marker ("#4 Team") differs from the first game in the block.
            if gtype not in ("regular_or_in_season",):
                if block_seeded is None:
                    block_seeded = seeded
                elif seeded != block_seeded:
                    heading, gtype, block_seeded = "", "regular_or_in_season", None

            a, b = strip_seed_and_site(m["a"]), strip_seed_and_site(m["b"])
            rest = m["rest"].strip()
            ot = bool(OT_RE.match(rest))
            site = None
            if m["sep"].startswith("vs"):
                ms = re.search(r"\bat ([^()]+?)(?:\s*\(|$)", rest)
                site = ms.group(1).strip() if ms else None
            games.append({
                "school_year": year, "date": cur_date, "line_no": line_no,
                "heading": heading, "game_type": gtype,
                "team_a": a, "team_a_pts": int(m["a_pts"]),
                "team_b": b, "team_b_pts": int(m["b_pts"]),
                "format": "a_at_b" if m["sep"] in ("at", "@") else "neutral_vs",
                "neutral_site": site, "overtime": ot,
                "team_a_key": alias.get(norm_team(a)), "team_b_key": alias.get(norm_team(b)),
                "raw_line": raw_line, "source_url": url,
            })

    gdf = pd.DataFrame(games)
    # Remove exact duplicate listings of the same game (same date, teams and score).
    key = ["school_year", "date", "team_a", "team_a_pts", "team_b", "team_b_pts"]
    gdf["duplicate_listing"] = gdf.duplicated(key, keep="first")
    gdf.to_csv(NOVAHOOPS_DIR / "novahoops_boys_games.csv", index=False)
    pd.DataFrame(unparsed).to_csv(NOVAHOOPS_DIR / "novahoops_unparsed_lines.csv", index=False)

    elig = gdf[(gdf.team_a_key.notna() | gdf.team_b_key.notna()) & ~gdf.duplicate_listing]
    print(f"Parsed {len(gdf)} game lines ({gdf.duplicate_listing.sum()} duplicate listings flagged); "
          f"{len(elig)} involve an eligible school.")
    print(elig.groupby(["school_year", "game_type"]).size().unstack(fill_value=0).to_string())
    print(f"Unscored/unparsed lines naming an eligible school: {len(unparsed)}")


if __name__ == "__main__":
    main()
