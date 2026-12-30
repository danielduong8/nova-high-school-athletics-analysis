// state.js: the dashboard state, view-local options, the page address, saved views, the viewing mode and the
// filter-compatibility rules. filterStatus() is the JavaScript twin of nova_dashboard/state.py:filter_status
// (compared in the browser tests).
"use strict";
const DEFAULTS = Object.freeze({page: "overview", sport: "football", year: "all", division: "all", group: "all", scenario: "S1", school: null});
// Section 6.8: the Trends page opens on economic disadvantage groups (re-formed each season); the regional benchmark is optional (off).
const VO_DEFAULTS = Object.freeze({scatter_line: "unadjusted", acad_measure: OPT.acad_measures[0].id, corr_method: "pearson",
  trend_measure: "win", trend_grouping: "dynamic", trend_weight: "mean_team_season_weighted", trend_ed_weight: "mean_unweighted_schools", coef_figure: "F6.5-01",
  trend_benchmark: "off", trend_schools: Object.freeze([])});
const STATE = Object.assign({}, DEFAULTS);
const VO = Object.assign({}, VO_DEFAULTS, {trend_schools: []});
const ALLOWED = {
  page: TXT.pages.map(p => p.id), sport: OPT.sports, year: ["all"].concat(OPT.years), division: ["all"].concat(OPT.divisions.map(d => d.name)),
  group: ["all"].concat(OPT.groups.map(g => g.key)), scenario: OPT.scenarios.map(s => s.key),
};
function validPatch(patch) {
  // Unknown values are rejected (never silently replaced): the caller gets the list of problems.
  const bad = [];
  for (const [k, v] of Object.entries(patch)) {
    if (k === "school") { if (v !== null && !(v in SCHOOL)) bad.push(k); }
    else if (!(k in ALLOWED) || !ALLOWED[k].includes(v)) bad.push(k);
  }
  return bad;
}
function isActive(st, f) { return f === "school" ? st.school !== null : st[f] !== DEFAULTS[f]; }
const SCHOOL_MEASURES = ["ed", "grad", "read", "math", "enroll"];
function trendRule(f, status, text, st, vo) {
  const measure = vo.trend_measure, grouping = vo.trend_grouping, schoolLevel = SCHOOL_MEASURES.includes(measure);
  if (schoolLevel && (f === "group" || f === "scenario" || f === "sport")) {
    status = "not_applicable"; text = "School measures have one value per school-year, the same for both sports; groups and alternative samples are defined on team-seasons.";
  }
  if (measure === "win_regular" && f === "scenario") { status = "not_applicable"; text = "Alternative samples are defined for full-season win % only."; }
  if (grouping === "balanced" && (f === "division" || f === "group" || f === "scenario") && isActive(st, f)) {
    status = "unsupported"; text = "The same-schools comparison exists for the whole region and the main sample only.";
  }
  if ((grouping === "dynamic" || grouping === "cohort") && f === "group") { status = "highlights"; text = "Emphasises that group's line; the other groups stay for comparison."; }
  if (grouping === "division" && f === "division") { status = "highlights"; text = "Emphasises that division's line; the other divisions stay for comparison."; }
  if (measure === "win" && grouping === "scenario" && f === "scenario") { status = "highlights"; text = "Emphasises that sample's line; all four samples stay for comparison."; }
  if (grouping === "sport" && f === "sport") { status = "not_applicable"; text = "Both sports are drawn side by side, so the sport filter does not apply."; }
  if (grouping === "schools") {
    if (f === "division") { status = "not_applicable"; text = "Chosen schools are always drawn; a school outside the chosen division is labelled as outside it."; }
    else if (f === "group" || f === "scenario") { status = "not_applicable"; text = "Group and sample filters do not select individual schools; each line is one school's own values."; }
    else if (f === "school") { status = "not_applicable"; text = "Add the highlighted school to the comparison with the button above the chart."; }
  }
  return {status, text};
}
function filterStatus(view, st, vo) {
  vo = vo || VO;
  return TXT.filters.map(f => {
    let {status, text} = TXT.policy[view][f];
    if (view === "corr" && (f === "year" || f === "division") && st.year !== "all" && st.division !== "all") {
      status = "unsupported"; text = "Correlations are recalculated for one season or one division at a time. Clear the season or the division to see a recalculated table.";
    }
    if (view === "trends") ({status, text} = trendRule(f, status, text, st, vo));
    return {filter: f, active: isActive(st, f), status: status, label: TXT.status_labels[status], text: text};
  });
}
function filterValueText(f, st) {
  if (f === "sport") return SPORT_LABEL[st.sport];
  if (f === "year") return st.year === "all" ? "All seasons" : YEAR_LABEL[st.year];
  if (f === "division") return st.division === "all" ? "All five divisions" : st.division;
  if (f === "group") return st.group === "all" ? "All groups" : GROUP[st.group].label;
  if (f === "scenario") return SCEN[st.scenario].label;
  if (f === "school") return st.school === null ? "None selected" : SCHOOL[st.school].display;
  return "";
}

// ---------- page address: page and filter choices only (never a school, never a value) ----------
// A change of page adds a history entry (so the browser's back and forward buttons move between pages); a filter change
// only replaces the current entry. A browser that refuses the update leaves the address unchanged; the page keeps its state.
function hashFor(st) {
  const q = new URLSearchParams();
  for (const k of ["page", "sport", "year", "division", "group", "scenario"]) q.set(k, st[k]);
  return "#" + q.toString();
}
function writeHash(push) {
  const h = hashFor(STATE);
  if (location.hash === h) return;
  try { if (push) history.pushState({nova: 1}, "", h); else history.replaceState({nova: 1}, "", h); } catch (e) { /* state is still kept in the page */ }
}
function readHash() {
  const q = new URLSearchParams(location.hash.slice(1));
  const patch = {};
  for (const k of ["page", "sport", "year", "division", "group", "scenario"]) if (q.has(k) && ALLOWED[k].includes(q.get(k))) patch[k] = q.get(k);
  return patch;
}

// ---------- saved views (browser storage on this computer; page, filter and chart choices only) ----------
const SAVED_KEY = "nova_dashboard_saved_views_v1";
function savedViews() {
  try { const v = JSON.parse(localStorage.getItem(SAVED_KEY) || "{}"); return (v && typeof v === "object") ? v : {}; } catch (e) { return {}; }
}
function storeViews(v) { try { localStorage.setItem(SAVED_KEY, JSON.stringify(v)); return true; } catch (e) { return false; } }
function snapshot() { return {state: Object.assign({}, STATE), view: Object.assign({}, VO, {trend_schools: VO.trend_schools.slice()})}; }

// ---------- interface preferences (viewing mode, collapsed menu): this browser only, no data ----------
const PREF_KEY = "nova_dashboard_prefs_v1";
function prefs() { try { const v = JSON.parse(localStorage.getItem(PREF_KEY) || "{}"); return (v && typeof v === "object") ? v : {}; } catch (e) { return {}; } }
function setPref(k, v) { try { const p = prefs(); p[k] = v; localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch (e) { /* not stored; still applied */ } }
