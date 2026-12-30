"""Filtered descriptive recomputation for the dashboard.

Nothing statistical is implemented here. The notebook passes in the validated Section 6.2 and 6.4 functions
(summarize_groups, recompute_trend) and their row sets and scenario rules; this module only loops over the
filter combinations a reader can choose and labels each result. Every combination that an earlier section
already stored is later compared with the stored row (Section 6.7 validation).
"""
import numpy as np
import pandas as pd


def group_cube(rows_by_sport, scenarios, years, divisions, summarize_groups, full_intervals, thin_min_schools):
    """Economic disadvantage group summaries for sport x scenario x season (or all) x division (or all).

    rows_by_sport: sport -> team-season rows with frozen quartiles (Section 6.2 GROUP_PTS)
    scenarios: scenario key -> (label, keep function) (Section 6.2 SCENARIOS_62)
    summarize_groups: the Section 6.2 function (four quartile rows plus the all-groups row)
    full_intervals: (sport, group) -> (lower, upper, status) for the unfiltered main sample only
    """
    out = []
    for sport, rows in rows_by_sport.items():
        for scen, (label, keep) in scenarios.items():
            base = rows[keep(rows)]
            for y in ["all"] + list(years):
                for div in ["all"] + list(divisions):
                    d = base
                    if y != "all":
                        d = d[d["school_year"] == y]
                    if div != "all":
                        d = d[d["school_division"] == div]
                    unfiltered = scen == "S1" and y == "all" and div == "all"
                    for r in summarize_groups(d, sport, sample_id=f"{scen}; season={y}; division={div}", filter_type="dashboard", filter_value=""):
                        lo = hi = np.nan
                        status = "no interval: filtered subset (descriptive only)"
                        if r["group"] == "All":
                            status = "no interval: all-groups row"
                        elif unfiltered:
                            lo, hi, status = full_intervals[(sport, r["group"])]
                        out.append({**r, "scenario": scen, "year": y, "division": div, "ci95_lower": lo, "ci95_upper": hi,
                                    "interval_status": status, "thin_subset": bool(r["schools"] < thin_min_schools)})
    return pd.DataFrame(out)


def trend_cube(sports, scenarios, divisions, years, groups, recompute_trend):
    """Yearly win % summaries for sport x scenario x division (or all) x grouping (none, re-formed group, fixed cohort) x season.

    recompute_trend is the Section 6.4 function: it selects team-seasons and recomputes (never re-slices a summary)."""
    out = []
    for sport in sports:
        for scen in scenarios:
            for div in ["All"] + list(divisions):
                for gtype, glist in (("none", [None]), ("dynamic", groups), ("cohort", groups)):
                    for g in glist:
                        for y in list(years) + ["All years"]:
                            r = recompute_trend(sport, scenario=scen, division=None if div == "All" else div,
                                                years=None if y == "All years" else [y], group=g,
                                                group_type="dynamic" if gtype == "none" else gtype)
                            out.append({"sport": sport, "scenario": scen, "division": div, "group_type": gtype,
                                        "group": "all" if g is None else g, "academic_year": y, **r})
    return pd.DataFrame(out)


# ---------------------------------------------------------------------------------------------------------
# Section 6.8: longitudinal comparison values for Trends Over Time.
# One generic routine averages unit rows (team-seasons or school-years) by division, grouping and season. It is applied
# first to full-season win % and to the economically disadvantaged share, where Section 6.4 already stored every value:
# the notebook requires an exact match there before the same routine is used for the other measures.
# ---------------------------------------------------------------------------------------------------------
def longitudinal_cube(rows, years, divisions, groups, sport_col="sport"):
    """Yearly averages of `value` for every sport x division (or "All") x grouping x group x season.

    rows: one row per unit with columns sport, school, division, year, value (never missing: rows without a value are
          left out before this call), group (that season's frozen economic disadvantage group, or missing) and cohort
          (the school's 2021-22 group, or missing).
    Groupings: "none" (all rows), "dynamic" (group of that season), "cohort" (2021-22 group). The average is the plain
    mean of the unit values (average team for team-seasons, average school for school-years); n counts units and
    schools counts distinct schools. A cell without rows has no value (never zero)."""
    out = []
    for sport, d0 in rows.groupby(sport_col, sort=False):
        for div in ["All"] + list(divisions):
            d1 = d0 if div == "All" else d0[d0["division"] == div]
            for gtype, col, glist in (("none", None, ["all"]), ("dynamic", "group", list(groups)), ("cohort", "cohort", list(groups))):
                for g in glist:
                    d2 = d1 if col is None else d1[d1[col] == g]
                    for y in years:
                        d3 = d2[d2["year"] == y]
                        n = int(len(d3))
                        out.append({"sport": sport, "division": div, "gtype": gtype, "group": g, "year": y,
                                    "value": float(d3["value"].mean()) if n else np.nan, "n": n,
                                    "schools": int(d3["school"].nunique()), "support": "observed" if n else "not observed"})
    return pd.DataFrame(out)
