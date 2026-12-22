"""
Step 4 - Build data/raw/athletic_performance.csv (one row = school x school year x sport).

Inputs
    data/raw/athletic_sources/eligible_schools.csv                      (step 1)
    data/raw/athletic_sources/novahoops/novahoops_boys_games.csv        (step 3, automated)
    data/raw/athletic_sources/novahoops/novahoops_unparsed_lines.csv    (step 3)
    data/raw/athletic_sources/novahoops/standings_transcribed_<year>.csv
        Manual transcription of the NOVA Hoops final standings images (the site publishes
        them only as JPEGs). Every value is cross-checked against the game logs below.
    data/raw/athletic_sources/manual/football_records_manual.csv        (optional, human-entered)

Boys' basketball (all derived from NOVA Hoops, https://novahoops.com/boys-past-seasons/)
    wins / losses  (record_type = overall_incl_postseason)
        PRIMARY = the publisher's final standings table ("Overall Wins/Losses"), which
        includes district, region and state tournament games. Chosen as primary because
        (a) it is NOVA Hoops' own season-end tally, (b) it includes games whose scores were
        never posted to the game-by-game page, and (c) in every sampled case where it
        disagreed with the game log, independent sources agreed with the standings
        (see reports/athletic_data_quality.md).
    points_for / points_against
        round(PPG x games) and round(PPGA x games) from the same standings row (PPG is
        printed to 2 decimals, so the product recovers the integer total exactly for any
        realistic number of games).
    log_wins / log_losses / log_points_for / log_points_against / games_in_source_log
        Independent recomputation from the game-by-game results page (automated parse).
        Disagreements with the standings are flagged in record_check and notes.
    regular_season_wins_log / regular_season_losses_log
        Game-log games that are not district/region/state tournament games (the
        standings table does not split regular season from postseason).
    athletic_district, vhsl_class, vhsl_region, district_wins, district_losses
        From the standings table header, e.g. "Liberty District (6D)" -> district Liberty,
        class 6, region D. Mixed-class districts carry a per-team tag, e.g. "(3B)".
    playoff_qualified
        1 if the team played at least one VHSL region- or state-tournament game in the game
        log, else 0. (District tournaments are not counted as playoffs.)
    ties / district_ties
        0 - basketball games cannot end tied (structural zero, not an imputed value).

Football (Hatfield Sports VHSL ratings reports, parsed by 07_parse_hatfield_football.py)
    regular_season_wins / _losses / _ties   (regular_season_method = hatfield_vhsl_ratings_final_week)
        "VHSL Won/Lost/Tied" from the final-week Top-20 ratings report. This is the record used
        for VHSL playoff ratings: forfeits count as published, and games against opponents that
        the ratings do not include are not counted (matters for Thomas Jefferson, which plays a
        partial VHSL schedule).
    playoff_wins / playoff_losses
        Region and state bracket games with a printed score (07 reconstructs the brackets).
        Brackets without a score (withdrawals) are not counted as games; they are noted.
    wins / losses / ties   (record_type = overall_incl_postseason)
        regular_season_* + playoff_*. Both parts are kept in their own columns.
    district_*, vhsl_class, vhsl_region, athletic_district
        From the same Top-20 row ("District Won/Lost/Tied", "Group", "District").
    playoff_qualified
        1 if the team appears in its region bracket, else 0.
    points_for / points_against
        Left missing: the ratings reports contain power points, not game scores.
    A row in manual/football_records_manual.csv (human-entered, with its own source_url)
    takes precedence over the Hatfield row for the same school-year; it may also set a structural
    data_status (no_varsity_program, school_not_open) with empty outcome values.

Both sports
    exceptional_circumstance / sensitivity_flag   from manual/exceptional_circumstances.csv
    record_consistency_flag                        every known comparability caveat (see
                                                   add_exceptions_and_flags)

Cross-sport regular-season columns (added; existing basketball values are unchanged)
    Both sports use the same definition: games before the team's first sanctioned
    tournament game (basketball: district, region, state tournaments; football has no
    district tournament, so region and state brackets).
    basketball regular_season_wins/losses = standings overall record minus scored log games
        typed district/region/state tournament (regular_season_method =
        standings_minus_log_tournament_games). The older regular_season_wins_log columns
        (log-only recount) are kept as they were.
    postseason_wins / postseason_losses = the subtracted tournament games (basketball incl.
        district tournament; football = playoff games).
    playoff_wins / playoff_losses = VHSL region + state games only, both sports.
"""

from __future__ import annotations

import glob
import re

import numpy as np
import pandas as pd

from athletics_common import (
    ATHLETIC_OUTPUT_CSV, ELIGIBLE_SCHOOLS_CSV, FOOTBALL_ALIASES, MANUAL_DIR, NOVAHOOPS_DIR,
    OUTPUT_COLUMNS, RT_OVERALL, SCHOOL_YEARS, SOURCES_DIR, STATUS_COLLECTED, STATUS_MISSING,
    STATUS_NO_PROGRAM, STATUS_NOT_OPEN, build_alias_lookup, canonical_key, norm_team,
)

HATFIELD_DIR = SOURCES_DIR / "hatfield"
HF_URL = "https://matthewhatfield.com/Football/"

NH_RESULTS_URL = "https://novahoops.com/final-{y}-boys-results/"
NH_STANDINGS_URL = "https://novahoops.com/final-{y}-boys-standings/"

MANUAL_FOOTBALL_COLUMNS = [
    "school_name", "school_division", "school_year", "sport", "data_status", "wins", "losses", "ties",
    "vhsl_class", "vhsl_region", "athletic_district", "district_wins", "district_losses",
    "district_ties", "playoff_qualified", "points_for", "points_against", "record_type",
    "source_url", "source_name", "permission_basis", "date_accessed", "collector", "notes",
]


# ---------------------------------------------------------------------------
# Boys' basketball
# ---------------------------------------------------------------------------
def team_game_table(games: pd.DataFrame) -> pd.DataFrame:
    """Reshape game rows (team_a vs team_b) into one row per eligible team per game."""
    parts = []
    for me, opp in (("a", "b"), ("b", "a")):
        x = games[games[f"team_{me}_key"].notna()].copy()
        x["key"] = x[f"team_{me}_key"]
        x["pf"] = x[f"team_{me}_pts"]
        x["pa"] = x[f"team_{opp}_pts"]
        x["opponent"] = x[f"team_{opp}"]
        parts.append(x[["school_year", "key", "date", "game_type", "heading", "pf", "pa",
                        "opponent", "raw_line"]])
    t = pd.concat(parts, ignore_index=True)
    t["win"] = (t.pf > t.pa).astype(int)
    t["loss"] = (t.pf < t.pa).astype(int)
    t["tie"] = (t.pf == t.pa).astype(int)
    return t


def region_from_heading(h: str) -> str | None:
    """'Region 6B Semifinals' / '6C Occoquan Region' / '5D Regional Final' -> '6B'."""
    m = re.search(r"\b([1-6])\s?([A-D])\b", str(h))
    return f"{m.group(1)}{m.group(2)}" if m else None


def parse_district_header(header: str, team_tag: str | float) -> tuple[str, float, str | None]:
    """'Liberty District (6D)' -> ('Liberty', 6, 'D'); mixed districts use the team tag."""
    district = re.sub(r"\s*\(.*\)\s*$", "", header).replace(" District", "").strip()
    tag = team_tag if isinstance(team_tag, str) and team_tag.strip() else None
    if tag is None:
        m = re.search(r"\((\d)([A-D])\)", header)
        tag = f"{m.group(1)}{m.group(2)}" if m else None
    if tag is None:
        return district, np.nan, None
    return district, float(tag[0]), tag[1]


def build_basketball(eligible: pd.DataFrame) -> pd.DataFrame:
    alias = build_alias_lookup()
    games = pd.read_csv(NOVAHOOPS_DIR / "novahoops_boys_games.csv")
    games = games[~games["duplicate_listing"]]
    tg = team_game_table(games)
    tg.to_csv(NOVAHOOPS_DIR / "novahoops_boys_team_games.csv", index=False)  # audit trail

    unparsed = pd.read_csv(NOVAHOOPS_DIR / "novahoops_unparsed_lines.csv")
    # Lines that name a school but carry no final score and are not marked
    # postponed/cancelled or shown only as a scheduled time -> possible missing result.
    def unresolved(line: str) -> bool:
        return not re.search(r"PPD|postpon|cancel|forfeit|\d{1,2}:\d\d\s*[ap]\.?m", line, re.I)
    unparsed = unparsed[unparsed["line"].map(unresolved)]

    standings = pd.concat([pd.read_csv(f) for f in sorted(glob.glob(str(NOVAHOOPS_DIR / "standings_transcribed_*.csv")))])
    standings["key"] = standings["team_label"].map(lambda s: alias.get(norm_team(s)))
    if standings["key"].isna().any():
        raise ValueError(f"Unmapped standings labels: {standings.loc[standings.key.isna(), 'team_label'].tolist()}")

    rows = []
    for _, sch in eligible.iterrows():
        key = canonical_key(sch.school_name, sch.school_division)
        for y in SCHOOL_YEARS:
            base = {"school_name": sch.school_name, "school_division": sch.school_division,
                    "school_year": y, "sport": "boys_basketball",
                    "nces_school_id": sch.nces_school_id, "state_school_id": sch.state_school_id}
            if not sch[f"open_{y}"]:
                rows.append({**base, "data_status": STATUS_NOT_OPEN,
                             "notes": f"NCES start-of-year status {sch[f'nces_status_{y}']}"})
                continue
            g = tg[(tg.school_year == y) & (tg.key == key)]
            st = standings[(standings.school_year == y) & (standings.key == key)]
            notes, r = [], dict(base)
            r["source_url"] = NH_STANDINGS_URL.format(y=y)
            r["secondary_source_url"] = NH_RESULTS_URL.format(y=y)
            r["games_in_source_log"] = len(g)
            if len(g):
                r.update(log_wins=int(g.win.sum()), log_losses=int(g.loss.sum()),
                         log_points_for=int(g.pf.sum()), log_points_against=int(g.pa.sum()))
                if g.tie.sum():
                    notes.append(f"{int(g.tie.sum())} tied score(s) in game log (data error)")
                reg = g[g.game_type == "regular_or_in_season"]
                r.update(regular_season_wins_log=int(reg.win.sum()),
                         regular_season_losses_log=int(reg.loss.sum()))
                post = g[g.game_type.isin(["region_tournament", "state_tournament"])]
                r["playoff_qualified"] = int(len(post) > 0)
                r.update(playoff_wins=int(post.win.sum()), playoff_losses=int(post.loss.sum()))
                tourn = g[g.game_type.isin(["district_tournament", "region_tournament", "state_tournament"])]
                r.update(postseason_wins=int(tourn.win.sum()), postseason_losses=int(tourn.loss.sum()))
                regions = {region_from_heading(h) for h in post.heading} - {None}
                r["playoff_region_from_brackets"] = ";".join(sorted(regions)) if regions else None
            if len(st) == 1:
                s = st.iloc[0]
                district, vclass, vregion = parse_district_header(s.district_header, s.team_tag)
                n_games = int(s.overall_wins) + int(s.overall_losses)
                r.update(wins=int(s.overall_wins), losses=int(s.overall_losses), ties=0,
                         record_type=RT_OVERALL,
                         points_for=int(round(s.ppg * n_games)), points_against=int(round(s.ppga * n_games)),
                         athletic_district=district, vhsl_class=vclass, vhsl_region=vregion,
                         district_wins=int(s.district_wins), district_losses=int(s.district_losses),
                         district_ties=0, standings_ppg=s.ppg, standings_ppga=s.ppga,
                         standings_image=f"{y}/{s.image_file}",
                         # s["flags"], not s.flags: on a pandas row, .flags is the built-in
                         # Series.flags attribute, so attribute access silently dropped the column.
                         novahoops_flags=s["flags"] if isinstance(s["flags"], str) else None)
                if "postseason_wins" in r:
                    r.update(regular_season_wins=r["wins"] - r["postseason_wins"],
                             regular_season_losses=r["losses"] - r["postseason_losses"],
                             regular_season_ties=0,
                             regular_season_method="standings_minus_log_tournament_games")
            elif len(st) > 1:
                raise ValueError(f"Duplicate standings rows for {key} {y}")
            elif len(g):
                # Fallback (not triggered in current data): game-log record only.
                r.update(wins=r["log_wins"], losses=r["log_losses"], ties=0, record_type=RT_OVERALL,
                         points_for=r["log_points_for"], points_against=r["log_points_against"],
                         source_url=NH_RESULTS_URL.format(y=y), secondary_source_url=None)
                notes.append("Not listed in NOVA Hoops final standings; record computed from game log")

            # ---- status and cross-checks -------------------------------------------------
            if len(g) == 0 and len(st) == 0:
                r["data_status"] = STATUS_MISSING
                notes.append("School not found in NOVA Hoops results or standings")
            else:
                r["data_status"] = STATUS_COLLECTED
            if len(g) and len(st):
                dw, dl = r["log_wins"] - r["wins"], r["log_losses"] - r["losses"]
                r["record_check"] = ("match" if dw == 0 and dl == 0 else
                                     "within_1" if abs(dw) <= 1 and abs(dl) <= 1 else "mismatch")
                if r["record_check"] != "match":
                    notes.append(f"Final standings {r['wins']}-{r['losses']} differ from game-log "
                                 f"recount {r['log_wins']}-{r['log_losses']}")
            un = unparsed[(unparsed.school_year == y) & unparsed.eligible_schools_named.str.contains(key, regex=False)]
            if len(un):
                r["unscored_lines_in_log"] = len(un)
                notes.append(f"{len(un)} line(s) naming this school have no final score in the source log")
            if pd.notna(r.get("vhsl_class")) and r.get("playoff_region_from_brackets"):
                tag = f"{int(r['vhsl_class'])}{r['vhsl_region']}"
                if tag not in r["playoff_region_from_brackets"].split(";"):
                    notes.append(f"Standings header gives {tag} but region bracket heading(s) say "
                                 f"{r['playoff_region_from_brackets']}")
            r["notes"] = "; ".join(notes) if notes else None
            rows.append(r)
    return pd.DataFrame(rows)


# ---------------------------------------------------------------------------
# Football
# ---------------------------------------------------------------------------
def load_manual_football() -> pd.DataFrame:
    path = MANUAL_DIR / "football_records_manual.csv"
    MANUAL_DIR.mkdir(parents=True, exist_ok=True)
    if not path.exists():
        pd.DataFrame(columns=MANUAL_FOOTBALL_COLUMNS).to_csv(path, index=False)
    m = pd.read_csv(path, dtype={"school_year": str})
    if len(m):
        if "data_status" not in m:
            m["data_status"] = np.nan
        if m["source_url"].isna().any():
            raise ValueError("Every manual football record needs source_url")
        bad_status = m["data_status"].notna() & ~m["data_status"].isin(
            [STATUS_COLLECTED, STATUS_NO_PROGRAM, STATUS_NOT_OPEN])
        if bad_status.any():
            raise ValueError("data_status must be collected, no_varsity_program or school_not_open")
        is_record = m["data_status"].isna() | (m["data_status"] == STATUS_COLLECTED)
        bad_rt = is_record & ~m["record_type"].isin(["overall_incl_postseason", "regular_season_only"])
        if bad_rt.any():
            raise ValueError("Collected manual records need record_type overall_incl_postseason or regular_season_only")
        structural = ~is_record & m[["wins", "losses", "ties"]].notna().any(axis=1)
        if structural.any():
            raise ValueError("no_varsity_program / school_not_open rows must leave wins/losses/ties empty")
    return m


def load_hatfield() -> tuple[pd.DataFrame, pd.DataFrame, dict]:
    """Map Hatfield football rows/games to study schools. Raises on ambiguous matches."""
    alias = build_alias_lookup(FOOTBALL_ALIASES)
    top = pd.read_csv(HATFIELD_DIR / "hatfield_football_regular_season.csv")
    top["key"] = top["team"].map(lambda s: alias.get(norm_team(s)))
    top = top[top.key.notna()]
    dup = top[top.duplicated(["school_year", "key"], keep=False)]
    if len(dup):
        raise ValueError(f"Football label matched twice in one season: {dup[['school_year', 'team']].values.tolist()}")
    games = pd.read_csv(HATFIELD_DIR / "hatfield_football_playoff_games.csv")
    for side in ("a", "b"):
        games[f"key_{side}"] = games[f"team_{side}"].map(lambda s: alias.get(norm_team(s)))
    man = pd.read_csv(HATFIELD_DIR / "download_manifest.csv")
    return top, games, dict(zip(man.url, man.retrieved_utc))


def football_from_hatfield(key: str, y: str, top: pd.DataFrame, games: pd.DataFrame) -> dict | None:
    t = top[(top.school_year == y) & (top.key == key)]
    if t.empty:
        return None
    t = t.iloc[0]
    season = int(t.season_start)
    notes = []
    vclass, vregion = int(t.group[0]), t.group[1]
    # bracket games for this school; label must sit in the school's own class (and region for
    # region rounds) so a same-named school elsewhere in Virginia can never be picked up.
    mine = []
    for side, opp in (("a", "b"), ("b", "a")):
        g = games[(games.school_year == y) & (games[f"key_{side}"] == key) & (games.vhsl_class == vclass)]
        g = g[g.vhsl_region.isna() | (g.vhsl_region == vregion)]
        for _, x in g.iterrows():
            mine.append({"round": x["round"], "pf": x[f"pts_{side}"], "pa": x[f"pts_{opp}"],
                         "opp": x[f"team_{opp}"], "winner_label": x.winner, "me": x[f"team_{side}"],
                         "status": x.game_status, "reg": x[f"reg_record_{side}"], "notes": x.page_notes})
    played = [m for m in mine if pd.notna(m["pf"]) and pd.notna(m["pa"])]
    pw = sum(m["pf"] > m["pa"] for m in played)
    pl = sum(m["pf"] < m["pa"] for m in played)
    for m in mine:
        if m not in played:
            how = "advanced" if m["winner_label"] == m["me"] else "did not advance"
            notes.append(f"{m['round']} vs {m['opp']} has no score in the bracket ({how}; "
                         f"bracket note: {m['notes'] or 'none'}); not counted as a game")
    # Brackets print each team's record entering that round. Entering the first playoff game it
    # is the regular-season record; later rounds add earlier playoff results. Check both.
    order = ["region_round_1", "region_round_2", "region_round_3", "state_semifinal", "state_final"]
    mine.sort(key=lambda m: order.index(m["round"]))
    bracket_reg, w0, l0 = None, 0, 0
    for m in mine:
        if isinstance(m["reg"], str) and m["reg"]:
            bw, bl, bt = map(int, m["reg"].split("-"))
            if bracket_reg is None:
                bracket_reg = (bw - w0, bl - l0, bt)
            elif (bw, bl) != (bracket_reg[0] + w0, bracket_reg[1] + l0):
                notes.append(f"Bracket record {m['reg']} entering {m['round']} is inconsistent with "
                             f"earlier bracket results")
        if m in played:
            w0 += m["pf"] > m["pa"]
            l0 += m["pf"] < m["pa"]
    conflict = 0
    if bracket_reg is not None and bracket_reg != (int(t.wins), int(t.losses), int(t.ties)):
        conflict = 1
        notes.append(f"Playoff bracket gives regular-season record {'-'.join(map(str, bracket_reg))}, ratings "
                     f"report {t.wins}-{t.losses}-{t.ties}; ratings value kept (bracket may include games "
                     "the VHSL ratings do not rate)")
    n_reg = int(t.wins + t.losses + t.ties)
    if n_reg < 10:
        notes.append(f"Only {n_reg} games in the VHSL ratings record (10 is the usual VHSL schedule); "
                     "games not rated by the VHSL, cancellations or forfeits may account for the gap")
    if pd.notna(t.get("forfeit_markers")) and t.forfeit_markers:
        notes.append(f"{int(t.forfeit_markers)} game(s) marked as forfeits in the ratings report "
                     "(counted as published)")
    if t.get("playoff_ineligible_marker", 0) == 1:
        notes.append("Marked ineligible for playoffs in the ratings report")
    if key == "Thomas Jefferson High for Science and Technology":
        notes.append("Ratings report: 'Since Thomas Jefferson does not play a complete district schedule, "
                     "they are ineligible for playoff contention'. Record covers VHSL-rated games only "
                     "and may omit games vs non-VHSL opponents")
    notes.append("points_for/points_against not available in the ratings reports (power points only)")
    return {
        "wins": int(t.wins) + pw, "losses": int(t.losses) + pl, "ties": int(t.ties),
        "record_type": RT_OVERALL,
        "regular_season_wins": int(t.wins), "regular_season_losses": int(t.losses),
        "regular_season_ties": int(t.ties), "regular_season_method": "hatfield_vhsl_ratings_final_week",
        "playoff_wins": pw, "playoff_losses": pl, "postseason_wins": pw, "postseason_losses": pl,
        "bracket_regular_season_record": "-".join(map(str, bracket_reg)) if bracket_reg else None,
        "regular_season_record_conflict": conflict if bracket_reg else None,
        "district_wins": int(t.district_wins), "district_losses": int(t.district_losses),
        "district_ties": int(t.district_ties), "vhsl_class": vclass, "vhsl_region": vregion,
        "athletic_district": t.district, "playoff_qualified": int(len(mine) > 0),
        "games_in_source_log": n_reg + len(played),
        "source_url": f"{HF_URL}{season}-Weekly-Top-20-Rankings.pdf",
        "secondary_source_url": f"{HF_URL}{season}_VHSL_Football_Playoffs.pdf",
        "data_status": STATUS_COLLECTED, "notes": "; ".join(notes),
    }


def build_football(eligible: pd.DataFrame) -> pd.DataFrame:
    manual = load_manual_football()
    top, games, hf_ts = load_hatfield()
    rows = []
    for _, sch in eligible.iterrows():
        key = canonical_key(sch.school_name, sch.school_division)
        for y in SCHOOL_YEARS:
            base = {"school_name": sch.school_name, "school_division": sch.school_division,
                    "school_year": y, "sport": "football",
                    "nces_school_id": sch.nces_school_id, "state_school_id": sch.state_school_id}
            if not sch[f"open_{y}"]:
                rows.append({**base, "data_status": STATUS_NOT_OPEN})
                continue
            hit = manual[(manual.school_name == sch.school_name) &
                         (manual.school_division == sch.school_division) & (manual.school_year == y)]
            if len(hit) > 1:
                raise ValueError(f"Duplicate manual football rows: {sch.school_name} {y}")
            if len(hit) == 1:
                h = hit.iloc[0].to_dict()
                rec = {**base, **{k: h[k] for k in h if k in OUTPUT_COLUMNS and pd.notna(h[k])}}
                rec["data_status"] = h.get("data_status") if pd.notna(h.get("data_status", np.nan)) else STATUS_COLLECTED
                rows.append(rec)
                continue
            hf = football_from_hatfield(key, y, top, games)
            if hf is not None:
                hf["retrieved_utc"] = hf_ts.get(hf["source_url"])
                rows.append({**base, **hf})
            else:
                rows.append({**base, "data_status": STATUS_MISSING,
                             "notes": "Not listed in the final-week VHSL football ratings (Hatfield Top-20 and "
                                      "Weekly-Ratings reports list every rated VHSL team); no varsity record "
                                      "found. Verify whether the school fielded a varsity team this season"})
    return pd.DataFrame(rows)


def add_exceptions_and_flags(out: pd.DataFrame) -> pd.DataFrame:
    """Attach documented exceptional circumstances and label every known record caveat.

    record_consistency_flag lists, for collected rows, every reason the overall record may not be
    strictly comparable with other rows (empty = no known caveat). Values:
      bb_standings_log_diff_1 / bb_standings_log_diff_gt1  basketball standings vs game-log recount
      fb_partial_vhsl_schedule       team plays a partial VHSL schedule (Thomas Jefferson)
      fb_short_season                fewer than 9 rated regular-season games
      fb_bracket_record_conflict     ratings vs playoff-bracket regular-season record differ
      fb_unplayed_playoff_game       a bracket game was not played (withdrawal / walkover)
      exceptional_circumstance       see the exceptional_circumstance column (sensitivity analysis)
    """
    exc = pd.read_csv(MANUAL_DIR / "exceptional_circumstances.csv")
    key = ["school_name", "school_division", "school_year", "sport"]
    if exc.duplicated(key).any():
        raise ValueError("Duplicate rows in exceptional_circumstances.csv")
    exc = exc.assign(exceptional_circumstance=exc.circumstance_code + ": " + exc.description +
                     " Effect: " + exc.effect_on_recorded_values + " Sources: " + exc.source_urls)
    out = out.merge(exc[key + ["exceptional_circumstance", "sensitivity_flag"]], on=key, how="left",
                    validate="one_to_one")
    if out.exceptional_circumstance.notna().sum() != len(exc):
        raise ValueError("An exceptional_circumstances.csv row matched no dataset row")
    out["sensitivity_flag"] = out["sensitivity_flag"].fillna(0)
    notes = out["notes"].fillna("")
    flags = []
    for i, r in out.iterrows():
        f = []
        if r.data_status == STATUS_COLLECTED:
            if r.get("record_check") == "within_1":
                f.append("bb_standings_log_diff_1")
            if r.get("record_check") == "mismatch":
                f.append("bb_standings_log_diff_gt1")
            if r.sport == "football":
                if r.school_name == "Thomas Jefferson High for Science and Technology":
                    f.append("fb_partial_vhsl_schedule")
                elif pd.notna(r.get("regular_season_wins")) and (
                        r.regular_season_wins + r.regular_season_losses + r.regular_season_ties) < 9:
                    f.append("fb_short_season")
                if r.get("regular_season_record_conflict") == 1:
                    f.append("fb_bracket_record_conflict")
                if "has no score in the bracket" in notes[i]:
                    f.append("fb_unplayed_playoff_game")
            if pd.notna(r.exceptional_circumstance):
                f.append("exceptional_circumstance")
        flags.append(";".join(f) if f else None)
    out["record_consistency_flag"] = flags
    return out


def main() -> None:
    eligible = pd.read_csv(ELIGIBLE_SCHOOLS_CSV)
    eligible = eligible[eligible["eligible"]]
    bb = build_basketball(eligible)
    fb = build_football(eligible)
    out = pd.concat([fb, bb], ignore_index=True)

    out = add_exceptions_and_flags(out)

    extra = ["record_consistency_flag", "exceptional_circumstance", "sensitivity_flag",
             "regular_season_wins", "regular_season_losses", "regular_season_ties",
             "regular_season_method", "postseason_wins", "postseason_losses",
             "playoff_wins", "playoff_losses", "bracket_regular_season_record",
             "regular_season_record_conflict",
             "log_wins", "log_losses", "log_points_for", "log_points_against",
             "regular_season_wins_log", "regular_season_losses_log", "standings_ppg",
             "standings_ppga", "standings_image", "record_check", "playoff_region_from_brackets",
             "novahoops_flags", "unscored_lines_in_log"]
    for c in OUTPUT_COLUMNS + extra:
        if c not in out:
            out[c] = np.nan
    out = out[OUTPUT_COLUMNS + extra]

    int_cols = ["wins", "losses", "ties", "district_wins", "district_losses", "district_ties",
                "playoff_qualified", "points_for", "points_against", "games_in_source_log",
                "log_wins", "log_losses", "log_points_for", "log_points_against",
                "regular_season_wins_log", "regular_season_losses_log",
                "unscored_lines_in_log", "vhsl_class", "regular_season_wins", "regular_season_losses",
                "regular_season_ties", "postseason_wins", "postseason_losses", "playoff_wins",
                "playoff_losses", "regular_season_record_conflict", "sensitivity_flag"]
    for c in int_cols:
        out[c] = pd.to_numeric(out[c], errors="coerce").astype("Int64")

    # retrieval timestamps from the download manifest
    man = pd.read_csv(NOVAHOOPS_DIR / "download_manifest.csv")
    ts = dict(zip(man.url, man.retrieved_utc))
    out["retrieved_utc"] = out["source_url"].map(ts).fillna(out["retrieved_utc"])

    out = out.sort_values(["sport", "school_division", "school_name", "school_year"]).reset_index(drop=True)
    if ATHLETIC_OUTPUT_CSV.exists():
        print(f"Overwriting previous build of {ATHLETIC_OUTPUT_CSV.name} (generated file)")
    out.to_csv(ATHLETIC_OUTPUT_CSV, index=False)
    print(out.groupby(["sport", "data_status"]).size().to_string())


if __name__ == "__main__":
    main()
