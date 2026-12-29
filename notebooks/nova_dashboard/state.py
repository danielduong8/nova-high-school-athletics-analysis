"""Dashboard state and filter compatibility (Python twin of web/js/state.js).

A dashboard state is a small dictionary of filter values. It is validated in the same way as the Section 6.6
map state: an unknown value raises ValueError and is never silently replaced. filter_status() says, for one
view and one state, what every filter does to that view; the page shows exactly these statuses, and the
browser tests compare the page with this function.
"""
from .registry import FILTER_POLICY, FILTERS, STATUS

DEFAULTS = {"page": "overview", "sport": "football", "year": "all", "division": "all", "group": "all", "scenario": "S1", "school": None}


def dashboard_state(options, **kw):
    """Validated state. `options` holds the allowed values: sports, years, divisions, groups, scenarios, school ids and page ids."""
    st = dict(DEFAULTS)
    unknown = set(kw) - set(st)
    if unknown:
        raise ValueError(f"unknown state fields: {sorted(unknown)}")
    st.update(kw)
    allowed = {"page": options["pages"], "sport": options["sports"], "year": ["all"] + options["years"],
               "division": ["all"] + options["divisions"], "group": ["all"] + options["groups"], "scenario": options["scenarios"]}
    bad = [f"{k}={st[k]!r}" for k, vals in allowed.items() if st[k] not in vals]
    if st["school"] is not None and st["school"] not in options["schools"]:
        bad.append(f"school={st['school']!r}")
    if bad:
        raise ValueError("invalid dashboard state: " + ", ".join(bad))
    return st


def is_active(state, f):
    """A filter is active when it differs from its default (the school filter when a school is selected)."""
    return state[f] is not None if f == "school" else state[f] != DEFAULTS[f]


def filter_status(view, state, view_options=None):
    """List of {filter, active, status, label, text} for one view. view_options carries view-local choices
    (trend measure and grouping), which some rules depend on."""
    vo = view_options or {}
    out = []
    for f in FILTERS:
        status, text = FILTER_POLICY[view][f]
        if view == "corr" and f in ("year", "division") and state["year"] != "all" and state["division"] != "all":
            status, text = "unsupported", ("Correlations are recalculated for one season or one division at a time. "
                                           "Clear the season or the division to see a recalculated table.")
        if view == "trends":
            measure, grouping = vo.get("measure", "win"), vo.get("grouping", "region")
            if measure == "ed" and f in ("group", "scenario", "sport"):
                status, text = "not_applicable", ("The economically disadvantaged share is summarised for every school-year, the same for both "
                                                  "sports; groups and alternative samples are defined on team-seasons.")
            if grouping == "balanced" and f in ("division", "group", "scenario") and is_active(state, f):
                status, text = "unsupported", "The same-schools comparison exists for the whole region and the main sample only."
            if measure == "win" and grouping in ("dynamic", "cohort") and f == "group":
                status, text = "highlights", "Emphasises that group's line; the other groups stay for comparison."
            if grouping == "division" and f == "division":
                status, text = "highlights", "Emphasises that division's line; the other divisions stay for comparison."
            if measure == "win" and grouping == "scenario" and f == "scenario":
                status, text = "highlights", "Emphasises that sample's line; all four samples stay for comparison."
        out.append({"filter": f, "active": is_active(state, f), "status": status, "label": STATUS[status], "text": text})
    return out
