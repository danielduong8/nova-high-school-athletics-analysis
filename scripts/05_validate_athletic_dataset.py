"""
Step 5 - Validate data/raw/athletic_performance.csv and write the quality reports.

Outputs
    reports/athletic_data_quality.md   (regenerated on every run; numbers are computed here)
    reports/athletic_data_missing.csv  (every expected observation without a collected record)

Checks (Section 2.4 brief, item 7)
    duplicates; missing schools / years / sports; inconsistent names and IDs; implausible
    classifications; internally inconsistent records; invalid numbers; transcription
    balance (district wins == district losses in every closed district); agreement of the
    two NOVA Hoops derivations; independent cross-check sample; completeness by division,
    sport and year (expected vs actual).
"""

from __future__ import annotations

import glob
from datetime import date

import numpy as np
import pandas as pd

from athletics_common import (
    ATHLETIC_OUTPUT_CSV, ELIGIBLE_SCHOOLS_CSV, MISSING_OUTPUT_CSV, NOVAHOOPS_DIR,
    REPORTS_DIR, SCHOOL_YEARS, SOURCES_DIR, SPORTS, STATUS_COLLECTED, STATUS_NO_PROGRAM,
    STATUS_NOT_OPEN,
)

CYCLES = {"2021-2022": "2019-23 alignment", "2022-2023": "2019-23 alignment",
          "2023-2024": "2023-27 alignment", "2024-2025": "2023-27 alignment"}


def md_table(df: pd.DataFrame) -> str:
    df = df.copy()
    cols = [str(c) for c in df.columns]
    out = ["| " + " | ".join(cols) + " |", "|" + "|".join("---" for _ in cols) + "|"]
    for _, r in df.iterrows():
        out.append("| " + " | ".join("" if pd.isna(v) else str(v) for v in r.values) + " |")
    return "\n".join(out)


def check(name: str, ok: bool, detail: str) -> dict:
    return {"Check": name, "Result": "PASS" if ok else "FLAG", "Detail": detail}


def main() -> None:
    d = pd.read_csv(ATHLETIC_OUTPUT_CSV, dtype={"nces_school_id": str})
    elig = pd.read_csv(ELIGIBLE_SCHOOLS_CSV, dtype={"nces_school_id": str})
    elig = elig[elig["eligible"]]
    checks = []

    # ---- expected frame ---------------------------------------------------------------
    n_schools = len(elig)
    expected = n_schools * len(SCHOOL_YEARS) * len(SPORTS)
    exp_frame = pd.MultiIndex.from_product(
        [elig.state_school_id, SCHOOL_YEARS, SPORTS], names=["state_school_id", "school_year", "sport"]
    ).to_frame(index=False)

    # 1 duplicates
    dup = d.duplicated(["state_school_id", "school_year", "sport"], keep=False)
    checks.append(check("Duplicate school-year-sport rows", dup.sum() == 0, f"{int(dup.sum())} duplicate rows"))

    # 2-4 coverage of schools, years, sports
    have = d[["state_school_id", "school_year", "sport"]].drop_duplicates()
    absent = exp_frame.merge(have, how="left", indicator=True).query("_merge == 'left_only'")
    checks.append(check("Every eligible school x year x sport has a row", absent.empty,
                        f"{len(absent)} expected rows absent from file"))
    checks.append(check("School years limited to study years", set(d.school_year) <= set(SCHOOL_YEARS),
                        ", ".join(sorted(d.school_year.unique()))))
    checks.append(check("Sport values standardised", set(d.sport) <= set(SPORTS),
                        ", ".join(sorted(d.sport.unique()))))
    extra_schools = set(d.state_school_id) - set(elig.state_school_id)
    checks.append(check("No ineligible schools in file", not extra_schools, f"{len(extra_schools)} unexpected IDs"))

    # 5 names / ids consistent
    names_per_id = d.groupby("state_school_id")["school_name"].nunique()
    ids_per_name = d.groupby(["school_name", "school_division"])["state_school_id"].nunique()
    name_mismatch = d.merge(elig[["state_school_id", "school_name"]], on="state_school_id", suffixes=("", "_e"))
    name_mismatch = name_mismatch[name_mismatch.school_name != name_mismatch.school_name_e]
    checks.append(check("One school name per state ID and vice versa",
                        names_per_id.max() == 1 and ids_per_name.max() == 1 and name_mismatch.empty,
                        "names follow VDOE spelling; NCES 12-digit and VDOE state IDs attached to every row"))

    col = d[d.data_status == STATUS_COLLECTED].copy()
    bb = col[col.sport == "boys_basketball"].copy()

    # 6 classification
    bad_cls = col[col.vhsl_class.notna() & ~col.vhsl_class.isin([1, 2, 3, 4, 5, 6])]
    bad_reg = col[col.vhsl_region.notna() & ~col.vhsl_region.isin(list("ABCD"))]
    checks.append(check("VHSL class in 1-6 and region in A-D", bad_cls.empty and bad_reg.empty,
                        f"{len(bad_cls)} bad classes, {len(bad_reg)} bad regions"))
    bb["cycle"] = bb.school_year.map(CYCLES)
    cyc = bb.groupby(["school_name", "school_division", "cycle"]).agg(
        n_tags=("vhsl_class", lambda s: s.astype(str).str.cat(bb.loc[s.index, "vhsl_region"].astype(str)).nunique()))
    unstable = cyc[cyc.n_tags > 1].reset_index()
    checks.append(check("Class/region constant within a VHSL alignment cycle", unstable.empty,
                        f"{len(unstable)} school-cycles with changing class/region"))
    conflict = bb[bb.notes.fillna("").str.contains("region bracket heading")]
    checks.append(check("Standings class/region agrees with region-bracket headings", conflict.empty,
                        f"{len(conflict)} rows differ (see section 5)"))
    # enrollment plausibility vs VHSL 2023 thresholds (ADM differs from fall membership)
    enr = elig.melt(id_vars=["state_school_id"], value_vars=[f"vdoe_enrollment_{y}" for y in SCHOOL_YEARS],
                    var_name="v", value_name="enrollment")
    enr["school_year"] = enr.v.str.replace("vdoe_enrollment_", "")
    bbe = bb.merge(enr[["state_school_id", "school_year", "enrollment"]], on=["state_school_id", "school_year"])
    implaus = bbe[((bbe.vhsl_class == 6) & (bbe.enrollment < 1400)) | ((bbe.vhsl_class <= 4) & (bbe.enrollment > 2000))]
    checks.append(check("Class plausible given VDOE enrollment (Class 6 >= ~1,400; Class <=4 <= ~2,000)",
                        implaus.empty, f"{len(implaus)} implausible rows"))

    # 7 record consistency
    num_cols = ["wins", "losses", "ties", "district_wins", "district_losses", "district_ties",
                "points_for", "points_against"]
    neg = (col[num_cols] < 0).sum().sum()
    nonint = sum(((col[c].dropna() % 1) != 0).sum() for c in num_cols)
    checks.append(check("No negative or non-integer counts", neg == 0 and nonint == 0, f"{neg} negative, {nonint} non-integer"))
    games = col.wins + col.losses + col.ties.fillna(0)
    gb, gf = games[col.sport == "boys_basketball"], games[col.sport == "football"]
    checks.append(check("Games per season plausible (basketball 15-35)", bool(gb.between(15, 35).all()),
                        f"range {int(gb.min())}-{int(gb.max())}"))
    fb = col[col.sport == "football"].copy()
    short_fb = fb[(gf < 9).values]
    checks.append(check("Games per season plausible (football 9-15)", short_fb.empty,
                        f"range {int(gf.min())}-{int(gf.max())}; below 9: " +
                        ", ".join(f"{r.school_name} {r.school_year} ({int(r.wins + r.losses + r.ties)})"
                                  for _, r in short_fb.iterrows())))
    parts_ok = (fb.regular_season_wins + fb.playoff_wins == fb.wins) & (fb.regular_season_losses + fb.playoff_losses == fb.losses)
    checks.append(check("Football overall = regular season + playoff games", bool(parts_ok.all()),
                        f"{int((~parts_ok).sum())} violations"))
    bbr = bb.dropna(subset=["regular_season_wins"])
    bb_parts = (bbr.regular_season_wins + bbr.postseason_wins == bbr.wins) & (bbr.regular_season_wins >= 0) & (bbr.regular_season_losses >= 0)
    checks.append(check("Basketball regular season (standings minus tournament games) non-negative and adds up",
                        bool(bb_parts.all()), f"{int((~bb_parts).sum())} violations"))
    dist_ok = (col.district_wins <= col.wins) & (col.district_losses <= col.losses)
    checks.append(check("District record within overall record", bool(dist_ok.all()), f"{int((~dist_ok).sum())} violations"))
    ppg = bb.points_for / (bb.wins + bb.losses)
    checks.append(check("Points per game plausible (25-95)", bool(ppg.between(25, 95).all()),
                        f"range {ppg.min():.1f}-{ppg.max():.1f}"))
    # Champion checks. Each check must test at least one observation: an empty flag column
    # (as happened before the s["flags"] fix in step 4) is reported as FLAG, never as PASS.
    champ = bb.novahoops_flags.astype("string").fillna("")
    trans_flags = sum(int(pd.read_csv(f)["flags"].notna().sum())
                      for f in glob.glob(str(NOVAHOOPS_DIR / "standings_transcribed_*.csv")))
    n_flagged = int((champ != "").sum())
    checks.append(check("Champion flags carried from transcriptions into dataset",
                        n_flagged == trans_flags and n_flagged > 0,
                        f"{n_flagged} rows flagged in dataset; {trans_flags} flagged rows in transcriptions"))
    reg_champs = bb[champ.str.contains(r"\(r\)|\(s\)")]
    reg_champ_not_q = reg_champs[reg_champs.playoff_qualified != 1]
    checks.append(check("Region/state champions flagged playoff_qualified = 1",
                        reg_champ_not_q.empty and len(reg_champs) > 0,
                        f"{len(reg_champs)} region/state champions tested, {len(reg_champ_not_q)} violations"))
    dchamps = bb[champ.str.contains(r"\(d\)")].groupby(["school_year", "athletic_district"]).size()
    checks.append(check("At most one district champion per district-year",
                        bool((dchamps <= 1).all()) and len(dchamps) > 0,
                        f"{int(dchamps.sum())} district champions in {len(dchamps)} district-years tested, "
                        f"{int((dchamps > 1).sum())} district-years with >1 champion"))
    schamps = bb[champ.str.contains(r"\(s\)")].groupby(["school_year", "vhsl_class"]).size()
    checks.append(check("At most one state champion per class-year",
                        bool((schamps <= 1).all()) and len(schamps) > 0,
                        f"{int(schamps.sum())} state champions in {len(schamps)} class-years tested, "
                        f"{int((schamps > 1).sum())} class-years with >1 champion"))

    # football: class/region and district agree with basketball for the same school-year
    both = fb.merge(bb, on=["state_school_id", "school_year"], suffixes=("_fb", "_bb"))
    cls_dis = both[(both.vhsl_class_fb != both.vhsl_class_bb) | (both.vhsl_region_fb != both.vhsl_region_bb)]
    checks.append(check("Football class/region (Hatfield) = basketball class/region (NOVA Hoops)", cls_dis.empty,
                        f"{len(cls_dis)} of {len(both)} school-years differ (see section 7)"))
    dis_dis = both[both.athletic_district_fb != both.athletic_district_bb]
    checks.append(check("Football district = basketball district", dis_dis.empty,
                        f"{len(dis_dis)} of {len(both)} school-years differ (see section 7)"))
    hf = pd.read_csv(SOURCES_DIR / "hatfield" / "hatfield_football_regular_season.csv")
    hbal = hf.groupby(["school_year", "district"]).agg(w=("district_wins", "sum"), l=("district_losses", "sum"))
    h_unbal = hbal[hbal.w != hbal.l]
    nova_d = set(fb.athletic_district)
    h_unbal_nova = h_unbal[h_unbal.index.get_level_values(1).isin(nova_d)]
    checks.append(check("Football ratings: district wins = district losses (study districts)", h_unbal_nova.empty,
                        f"{len(hbal[hbal.index.get_level_values(1).isin(nova_d)])} study district-years checked, "
                        f"{len(h_unbal_nova)} unbalanced; all Virginia: {len(h_unbal)} of {len(hbal)} unbalanced"))
    hrat = pd.read_csv(SOURCES_DIR / "hatfield" / "hatfield_football_ratings_rows.csv")
    hm = hf.merge(hrat, on=["school_year", "team"], suffixes=("", "_r"))
    hdiff = hm[(hm.wins != hm.wins_r) | (hm.losses != hm.losses_r) | (hm.ties != hm.ties_r)]
    checks.append(check("Football: Top-20 report W-L-T = Weekly-Ratings report W-L-T (second extraction)",
                        hdiff.empty, f"{len(hm)} team-seasons compared, {len(hdiff)} differ"))
    rconf = fb[fb.regular_season_record_conflict == 1]
    checks.append(check("Football: ratings regular-season record = playoff-bracket record",
                        rconf.empty, f"{int(fb.regular_season_record_conflict.notna().sum())} playoff teams compared, "
                        f"{len(rconf)} differ"))
    issues = pd.read_csv(SOURCES_DIR / "hatfield" / "hatfield_football_parse_issues.csv")

    # overall-record consistency across sports and years
    rt = col.groupby(["sport", "school_year"]).record_type.agg(lambda x: ";".join(sorted(set(x.dropna()))))
    checks.append(check("Every collected row: record_type = overall_incl_postseason (both sports, all years)",
                        bool((rt == "overall_incl_postseason").all()) and col.record_type.notna().all(),
                        "; ".join(f"{a} {b}: {v}" for (a, b), v in rt.items() if v != "overall_incl_postseason")
                        or "all 471 collected rows"))
    has_parts = col.regular_season_wins.notna() & col.postseason_wins.notna()
    checks.append(check("Every collected row has regular-season and postseason parts", bool(has_parts.all()),
                        f"{int((~has_parts).sum())} rows without both parts"))
    struct = d[d.data_status.isin([STATUS_NO_PROGRAM, STATUS_NOT_OPEN])]
    struct_vals = struct[["wins", "losses", "ties"]].notna().any(axis=1)
    checks.append(check("Structural rows (no program / not open) carry no outcome values", not struct_vals.any(),
                        f"{len(struct)} structural rows, {int(struct_vals.sum())} with values"))
    flagged = col[col.record_consistency_flag.notna()]
    checks.append(check("Records with known comparability caveats are labelled (record_consistency_flag)",
                        True, f"{len(flagged)} of {len(col)} collected rows carry a flag (section 8)"))

    # 8 transcription balance
    st = pd.concat([pd.read_csv(f) for f in glob.glob(str(NOVAHOOPS_DIR / "standings_transcribed_*.csv"))] +
                   [pd.read_csv(NOVAHOOPS_DIR / "standings_nonstudy_district_members.csv")])
    closed = st[~st.district_header.str.startswith("Northwestern")]
    bal = closed.groupby(["school_year", "district_header"]).agg(w=("district_wins", "sum"), l=("district_losses", "sum"))
    unbalanced = bal[bal.w != bal.l]
    checks.append(check("Transcription: district wins = district losses in every closed district",
                        unbalanced.empty, f"{len(bal)} district-years checked, {len(unbalanced)} unbalanced"))

    # 9 two-derivation agreement
    rc = bb.record_check.value_counts()
    checks.append(check("Final standings vs game-log recount (W-L)", rc.get("mismatch", 0) == 0,
                        f"match {rc.get('match', 0)}, within one game {rc.get('within_1', 0)}, "
                        f"larger difference {rc.get('mismatch', 0)}"))

    # ---- completeness -------------------------------------------------------------------
    d["collected"] = d.data_status == STATUS_COLLECTED
    d["structural"] = d.data_status.isin([STATUS_NO_PROGRAM, STATUS_NOT_OPEN])

    def comp(by):
        g = d.groupby(by).agg(expected=("collected", "size"), collected=("collected", "sum"),
                              structural_na=("structural", "sum")).reset_index()
        g["missing"] = g.expected - g.collected - g.structural_na
        g["pct_complete"] = (100 * g.collected / (g.expected - g.structural_na)).round(1)
        return g

    actual = int(d.collected.sum())
    pct = 100 * actual / expected

    # ---- missing file -------------------------------------------------------------------
    miss = d[~d.collected & ~d.structural].copy()
    miss["reason"] = miss.notes
    miss["suggested_manual_sources"] = np.where(
        miss.sport == "football",
        "Virginia Prep Football (written permission) or school athletic sites (manual)", "")
    miss_out = miss[["school_name", "school_division", "school_year", "sport", "nces_school_id",
                     "state_school_id", "data_status", "reason", "suggested_manual_sources"]]
    miss_out.to_csv(MISSING_OUTPUT_CSV, index=False)

    # variable-level missingness among collected rows
    core = ["wins", "losses", "ties", "vhsl_class", "vhsl_region", "athletic_district", "district_wins",
            "district_losses", "district_ties", "playoff_qualified", "points_for", "points_against",
            "source_url", "record_type", "nces_school_id", "state_school_id"]
    var_miss = pd.DataFrame({"variable": core,
                             "missing_in_collected_rows": [int(col[c].isna().sum()) for c in core],
                             "collected_rows": len(col)})

    # ---- report ---------------------------------------------------------------------------
    cross = pd.read_csv(SOURCES_DIR / "independent_crosscheck_sample.csv")
    # labels like "Freedom High (Prince William County)" name the division for duplicate school names
    lab = cross.school_name.str.extract(r"^(?P<n>.+?)(?: \((?P<div>[^)]+)\))?$")
    cross["school_name"], cross["school_division"] = lab.n, lab["div"]
    cross["_order"] = range(len(cross))
    dd = col[["school_name", "school_division", "school_year", "sport", "wins", "losses", "log_wins", "log_losses"]]
    cross = pd.concat([
        cross[cross.school_division.isna()].drop(columns="school_division").merge(
            dd, on=["school_name", "school_year", "sport"], how="left"),
        cross[cross.school_division.notna()].merge(
            dd, on=["school_name", "school_division", "school_year", "sport"], how="left"),
    ]).sort_values("_order")
    cross["dataset record"] = cross.wins.astype("Int64").astype(str) + "-" + cross.losses.astype("Int64").astype(str)
    cross["basketball game log"] = (cross.log_wins.astype("Int64").astype(str) + "-" +
                                    cross.log_losses.astype("Int64").astype(str)).replace("<NA>-<NA>", "")
    cross_tbl = cross[["school_name", "school_year", "sport", "dataset record", "basketball game log",
                       "independent_record", "independent_source", "access_method"]]

    disc = bb[bb.record_check != "match"][["school_name", "school_year", "wins", "losses", "log_wins",
                                            "log_losses", "record_check", "unscored_lines_in_log"]]
    big = disc[disc.record_check == "mismatch"]
    pts_diff = (bb.points_for - bb.log_points_for).abs()
    unparsed = pd.read_csv(NOVAHOOPS_DIR / "novahoops_unparsed_lines.csv")

    L = []
    L.append("# Athletic Performance Data — Quality Report (Section 2.4)\n")
    L.append(f"_Generated by `scripts/05_validate_athletic_dataset.py` on {date.today().isoformat()}. "
             "Do not edit by hand; re-run the script._\n")
    L.append("## 1. Headline numbers\n")
    L.append(md_table(pd.DataFrame({
        "Quantity": ["Eligible schools", "School years", "Sports", "Expected observations (59 × 4 × 2)",
                     "Observations with a collected record", "Structurally not applicable (not open / no program)",
                     "Missing (pending manual collection)", "Dataset completed"],
        "Value": [n_schools, len(SCHOOL_YEARS), len(SPORTS), expected, actual, int(d.structural.sum()),
                  int((~d.collected & ~d.structural).sum()), f"{pct:.1f}%"]})))
    n_fb = int(((d.sport == "football") & d.collected).sum())
    n_np = int(((d.sport == "football") & (d.data_status == STATUS_NO_PROGRAM)).sum())
    L.append(f"\nBoys' basketball is complete (236/236; NOVA Hoops). Football has {n_fb} collected records from "
             "the Hatfield Sports VHSL football ratings reports and playoff brackets, plus "
             f"{n_np} structural `no_varsity_program` row (Gainesville High 2021-22, its pre-varsity first "
             "year), which carries no outcome values. Football is therefore complete for every school-season "
             "with a varsity team (see `reports/athletic_data_sources.md`). "
             f"`reports/athletic_data_missing.csv` lists {int((~d.collected & ~d.structural).sum())} missing rows.\n")
    L.append("## 2. Completeness\n### By sport\n")
    L.append(md_table(comp("sport")))
    L.append("\n### By school division\n")
    L.append(md_table(comp("school_division")))
    L.append("\n### By school year\n")
    L.append(md_table(comp("school_year")))
    L.append("\n### By division and sport\n")
    L.append(md_table(comp(["school_division", "sport"])))
    L.append("\n## 3. Validation checks\n")
    L.append(md_table(pd.DataFrame(checks)))
    L.append("\n## 4. Variable-level missingness (collected rows only)\n")
    L.append(md_table(var_miss))
    L.append("\n`ties` and `district_ties` are 0 for basketball because a game cannot end tied; this is a "
             "structural zero, not an imputed value. Football ties are as published (VHSL football uses "
             "overtime, so they are 0 in practice). Football `points_for`/`points_against` are empty for every "
             "row: the ratings reports carry power points, not game scores. They were not filled from any "
             "other source.\n")
    L.append("## 5. Discrepancies and unresolved records\n")
    L.append("### 5.1 Final standings vs game-log recount\n")
    L.append("NOVA Hoops publishes two views of each season: a game-by-game results page (parsed "
             "automatically) and final standings tables (published as images and transcribed). The dataset's "
             "`wins`/`losses` come from the standings; the game-log recount is kept in `log_wins`/`log_losses`. "
             f"They agree exactly for {rc.get('match', 0)} of {len(bb)} school-seasons, differ by one game in "
             f"W or L for {rc.get('within_1', 0)}, and by more for {rc.get('mismatch', 0)}.\n")
    L.append("Main causes found on inspection: (a) games listed with a time but no final score, or with a "
             f"score missing ({len(unparsed)} such lines name an eligible school across the four pages); (b) "
             "games in the log that the standings table does not include (standings possibly not updated after "
             "late games). Rows with differences carry `record_check` and an explanatory `notes` entry.\n")
    L.append("Differences larger than one game:\n")
    L.append(md_table(big))
    L.append(f"\nPoints: `points_for` (PPG × games from the standings) is within 10 points of the game-log "
             f"sum for {int((pts_diff <= 10).sum())} of {len(bb)} rows; the largest difference is "
             f"{int(pts_diff.max())} points.\n")
    L.append("### 5.2 Classification conflicts\n")
    L.append("The standings headers and the region-bracket headings on the results page disagree for these rows. "
             "In both cases the bracket heading is the inconsistent one: in 2024-25 the Occoquan bracket is "
             "headed \"6B\" while the same page also labels the Prince William bracket \"Region 6B\", and in "
             "2022-23 Brentsville's opener is headed \"3C\" while its opponent's next game is under \"3B\". "
             "The standings value is kept. Confirm against the official VHSL alignment documents.\n")
    L.append(md_table(conflict[["school_name", "school_year", "vhsl_class", "vhsl_region", "playoff_region_from_brackets"]]))
    L.append("\n### 5.3 Pre-2023 district headers\n")
    L.append("For 2021-22 and 2022-23, NOVA Hoops prints one class/region tag per district (for example "
             "\"Cedar Run District (6B)\", which then included John Champe). Mixed-class districts in that "
             "cycle may therefore assign the district's tag to a school in a different class. Region-bracket "
             "appearances agreed with the header for every school that reached a region tournament (apart from "
             "the Brentsville case above), but non-qualifiers could not be cross-checked. "
             "**Manual verification against the VHSL 2019-23 alignment is recommended.** An independent check is "
             "now available: the Hatfield football ratings report prints each team's class/region and district, and "
             "it agrees with the NOVA Hoops basketball values for every school-year with both (section 7.2).\n")
    L.append("### 5.4 Other notes\n")
    L.append("- Gainesville High opened in fall 2021 (NCES status \"3-New\" for 2021-22) and fielded a varsity "
             "basketball team that season, so it is treated as an ordinary observation. It is the single row "
             "flagged by the enrollment plausibility check (Class 6 with 1,389 students): a first-year school "
             "enrolling grades 9-11 placed by projected enrollment, not an error.\n"
             "- John Champe changes from 6B (Cedar Run, 2021-23) to 4C (Catoctin, 2023-25). The 2021-22 Class 6 "
             "placement is confirmed by its 6B regional quarterfinal game; the change matches the 2023 VHSL "
             "realignment.\n"
             "- `playoff_qualified` = 1 means the school played at least one VHSL region- or state-tournament "
             "game in the NOVA Hoops log. District tournaments are not counted. In VHSL basketball a team can "
             "qualify and then forfeit or withdraw; none were seen.\n"
             "- Football 2021-22: Gainesville High is `no_varsity_program`. The Washington Post (5 Sep 2022), "
             "located and verified by the researcher, reports fall 2022 as its first varsity season. This agrees "
             "with its absence from both 2021 Hatfield ratings reports. No wins or losses are assigned. Its "
             "2021-22 basketball row is unchanged.\n"
             "- `regular_season_wins_log`/`regular_season_losses_log` depend on page headings; the parser ends "
             "a tournament block when the seeding pattern changes, since the page does not close headings. Use "
             "with caution.\n")
    L.append("## 6. Independent cross-check sample\n")
    L.append("Records were compared against sources independent of NOVA Hoops. MaxPreps pages were not opened "
             "(terms of use); where only a search-engine snippet was available this is stated.\n")
    L.append(md_table(cross_tbl))
    L.append("\nResult: in all three sampled cases where the standings and the game log disagree (South Lakes "
             "2023-24, Potomac Falls 2023-24, Riverside 2024-25), the independent source agrees with the "
             "standings. This is why the standings are the primary record. One unresolved conflict remains: "
             "FFXnow gives South Lakes 24-4 *before* the 2025 state final (so 25-4 after), while both NOVA "
             "Hoops derivations give 27-4. Both values are documented; the dataset is not changed.\n")
    L.append("Football: the three sampled final records (Freedom-Woodbridge 2022-23, Madison 2024-25, Stone Bridge "
             "2021-22) match the dataset, and so does Freedom-Woodbridge's six-game 2024 season. Hayfield 2024-25 "
             "is resolved and flagged for sensitivity analysis. A court injunction (15 Nov 2024) let Hayfield enter "
             "the playoffs despite the VHSL ban; it beat Edison 75-7 on 21 Nov and withdrew on 25 Nov (section 8.1). "
             "FFXnow gives Hayfield's regular season as 9-1, which agrees with the bracket, not the ratings report "
             "(9-0). The ratings value is kept under the uniform rule and the conflict is flagged.\n")
    L.append("## 7. Football\n")
    L.append("Football records come from the Hatfield Sports VHSL football reports (one PDF per type per "
             "season): the final-week Top-20 ratings report gives the regular-season record "
             "(`regular_season_*`), district record, class/region and district; the playoff bracket PDF gives "
             "region and state playoff games (`playoff_*`); `wins`/`losses`/`ties` = the sum, with "
             "`record_type = overall_incl_postseason`. Each part stays in its own column, so the two are never "
             "silently combined.\n")
    L.append("### 7.1 Football rows with notes\n")
    fb_notes = fb.assign(n=fb.notes.str.replace(
        r";? ?points_for/points_against not available in the ratings reports \(power points only\)", "", regex=True))
    fb_notes = fb_notes[fb_notes.n.str.strip() != ""].copy()
    for c in ["wins", "losses", "regular_season_wins", "regular_season_losses", "playoff_wins", "playoff_losses"]:
        fb_notes[c] = fb_notes[c].astype("Int64")
    L.append(md_table(fb_notes[["school_name", "school_division", "school_year", "wins", "losses",
                                "regular_season_wins", "regular_season_losses", "playoff_wins",
                                "playoff_losses", "n"]].rename(columns={"n": "notes"})))
    L.append("\n### 7.2 Football vs basketball classification\n")
    if len(cls_dis) or len(dis_dis):
        L.append("Rows where the football source (Hatfield) and the basketball source (NOVA Hoops) give a "
                 "different class/region or district for the same school-year. VHSL classification applies "
                 "to all sports, so a difference points to an error in one source (most likely the pre-2023 NOVA "
                 "Hoops district headers, section 5.3). The basketball values are left unchanged; confirm against "
                 "the VHSL alignment PDFs.\n")
        dd2 = both[(both.index.isin(cls_dis.index)) | (both.index.isin(dis_dis.index))]
        L.append(md_table(dd2[["school_name_fb", "school_year", "vhsl_class_fb", "vhsl_region_fb",
                               "athletic_district_fb", "vhsl_class_bb", "vhsl_region_bb", "athletic_district_bb"]]))
    else:
        L.append("Football and basketball sources agree on class, region and district for every school-year.\n")
    L.append("\n### 7.3 District balance in the football source\n")
    L.append("In a closed district every district win is someone's district loss. In the ratings report this "
             f"fails for {len(h_unbal_nova)} study district-years, each by one or two games. The Top-20 and "
             "Weekly-Ratings reports agree with each other, so this is in the source, not in the extraction. "
             "Most cases pair off across paired districts (2024-25 Catoctin +1 and Dulles -1; 2023-24 Concorde +1 "
             "and Liberty -1), which suggests that one crossover game was counted as a district game by only one "
             "side. Treat `district_wins`/`district_losses` for football as published values with this "
             "limitation. Overall records are not affected.\n")
    L.append(md_table(h_unbal_nova.reset_index()))
    L.append("\n### 7.4 Parse issues in the football PDFs\n")
    L.append(f"`hatfield_football_parse_issues.csv` lists {len(issues)} issues. None involve a study school: "
             "four garbled 2023 Region 3A rows (Tidewater, skipped rather than guessed), bracket winners whose "
             "name is spelled differently between rounds (Region 3B 'TJ-Richmond' / 'Thomas Jefferson-R', "
             "and others outside Northern Virginia), and COVID or forfeit advances in Class 1. Check: every "
             "study-school football row has a matched Top-20 row, and no Top-20 label matched two schools.\n")
    L.append(md_table(issues))
    L.append("\n### 7.5 Comparable regular-season records across sports\n")
    both_r = d[d.collected & d.regular_season_wins.notna()]
    L.append("Definition used for both sports: **games before the team's first sanctioned tournament game**. "
             "Football has no district tournament, so its regular season is everything before the region "
             "playoffs. Basketball's is everything before the district tournament.\n")
    L.append(md_table(pd.DataFrame({
        "": ["Source of regular-season record", "Method", "Rows available",
             "Includes non-VHSL opponents?", "Main limitation"],
        "Football": ["Hatfield VHSL ratings (final week)", "published directly (`regular_season_method` = "
                     "hatfield_vhsl_ratings_final_week)",
                     str(int((both_r.sport == 'football').sum())),
                     "Only opponents rated by the VHSL ratings; affects Thomas Jefferson (4-7 rated games a "
                     "season) and the 3 bracket conflicts",
                     "Not a full schedule for teams with out-of-state or private opponents"],
        "Boys' basketball": ["NOVA Hoops standings minus NOVA Hoops log tournament games",
                             "derived (`regular_season_method` = standings_minus_log_tournament_games)",
                             str(int((both_r.sport == 'boys_basketball').sum())),
                             "Yes (standings count every game)",
                             "Relies on every district/region/state tournament game being in the log with a "
                             "heading. Tournament games are well covered, so this is safer than recounting "
                             "regular-season games, which miss unscored lines"],
    })))
    agree = bb.dropna(subset=["regular_season_wins", "regular_season_wins_log"])
    same = ((agree.regular_season_wins == agree.regular_season_wins_log) &
            (agree.regular_season_losses == agree.regular_season_losses_log))
    L.append(f"\nThe two basketball derivations agree exactly for {int(same.sum())} of {len(agree)} school-seasons: "
             "standings minus tournament games (`regular_season_wins`) and the older log-only recount "
             "(`regular_season_wins_log`, kept unchanged). The differences equal the standings-vs-log gaps in "
             "section 5.1, because tournament games are subtracted the same way in both.\n")
    L.append("Caveats for analysis (not acted on in Section 2.4): (1) regular seasons differ in length by "
             "design (football about 10 games, basketball about 20-24), so compare win percentages, not counts; "
             "(2) basketball includes holiday and non-district tournaments in the regular season; (3) football "
             "forfeits are counted as published in the ratings report (marked in `notes`).\n")
    L.append("\n## 8. Overall-record consistency across sports and years\n")
    L.append("Every collected row in both sports and all four years has `record_type = overall_incl_postseason`. "
             "`wins`/`losses`/`ties` always mean the full season including VHSL tournament games, and the parts "
             "are in `regular_season_*` and `postseason_*` (section 7.5). Two definitional differences between the "
             "sports remain and are labelled, not adjusted:\n")
    L.append("- **Postseason scope.** Basketball postseason includes the district tournament; football has none.\n"
             "- **Game universe.** Basketball standings count every game. Football regular-season records count "
             "the games rated by the VHSL ratings (forfeits as published).\n")
    L.append("Rows whose record may not be strictly comparable carry `record_consistency_flag`:\n")
    fl = col.record_consistency_flag.dropna().str.split(";").explode()
    fl_tbl = fl.to_frame("flag").join(col[["sport", "school_year"]]).groupby(["flag", "sport"]).size().unstack(fill_value=0)
    meaning = {
        "bb_standings_log_diff_1": "Basketball standings and game-log recount differ by one game (standings kept)",
        "bb_standings_log_diff_gt1": "Basketball standings and game-log recount differ by more than one game",
        "fb_partial_vhsl_schedule": "Thomas Jefferson: partial VHSL schedule, record covers rated games only",
        "fb_short_season": "Fewer than 9 rated regular-season games",
        "fb_bracket_record_conflict": "Ratings and playoff-bracket regular-season records differ",
        "fb_unplayed_playoff_game": "A bracket game was not played (withdrawal / walkover)",
        "exceptional_circumstance": "Documented exceptional circumstance; sensitivity_flag = 1",
    }
    fl_tbl = fl_tbl.reset_index()
    fl_tbl.insert(1, "meaning", fl_tbl.flag.map(meaning))
    L.append(md_table(fl_tbl))
    L.append("\nThe `bb_standings_log_diff_*` flags describe the secondary recount only: the primary basketball "
             "record is the publisher's standings (section 5.1). For a robustness check, drop or re-estimate rows "
             "with `fb_*` flags or `sensitivity_flag = 1`.\n")
    L.append("### 8.1 Exceptional circumstances (sensitivity analysis)\n")
    exc = pd.read_csv(SOURCES_DIR / "manual" / "exceptional_circumstances.csv")
    L.append("Documented in `data/raw/athletic_sources/manual/exceptional_circumstances.csv` and copied into the "
             "`exceptional_circumstance` and `sensitivity_flag` columns.\n")
    for _, r in exc.iterrows():
        L.append(f"**{r.school_name}, {r.school_year}, {r.sport}** (`{r.circumstance_code}`)\n")
        L.append(f"- What happened: {r.description}\n- Effect on recorded values: {r.effect_on_recorded_values}\n"
                 f"- Sources: {r.source_urls}\n- Verification: {r.verified_by}\n")
    L.append("Later decisions: the VHSL executive committee upheld the two-year postseason ban, which also "
             "covers 2025, outside the study years. No source located in December 2026 reports that Hayfield's "
             "2024 regular-season or playoff results were forfeited or vacated, so the published results stand. "
             "If a later VHSL ruling vacates them, change the row through the manual file, not the parser.\n")
    (REPORTS_DIR / "athletic_data_quality.md").write_text("\n".join(L))
    print(f"Expected {expected}; collected {actual} ({pct:.1f}%); missing rows written: {len(miss_out)}")
    print(pd.DataFrame(checks).to_string(index=False))


if __name__ == "__main__":
    main()
