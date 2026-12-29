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
