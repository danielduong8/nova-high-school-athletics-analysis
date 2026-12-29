// app.js: start-up, navigation, the global filter bar, reset, school search, the walkthrough and saved views.
"use strict";
let RENDERS = 0, MESSAGE = "", WALK_I = -1;
function setState(patch, opts) {
  opts = opts || {};
  const bad = validPatch(patch);
  if (bad.length) { MESSAGE = "Ignored an unknown value for: " + bad.join(", ") + "."; return render(); }
  // a school outside the chosen division resets the division (the Section 6.6 rule), with a visible message
  const school = "school" in patch ? patch.school : STATE.school, div = "division" in patch ? patch.division : STATE.division;
  if (school !== null && div !== "all" && SCHOOL[school].division !== div) {
    if ("school" in patch && patch.school !== STATE.school) { patch.division = "all"; MESSAGE = SCHOOL[school].display + " is in " + SCHOOL[school].division + ", so the division filter was reset to all divisions."; }
    else { patch.school = null; MESSAGE = "The selected school is not in " + div + ", so the school selection was cleared."; }
  }
  if ("school" in patch && patch.school !== STATE.school && patch.school !== null && !MESSAGE) MESSAGE = "Selected " + SCHOOL[patch.school].display + " (" + SCHOOL[patch.school].division + ").";
  Object.assign(STATE, patch);
  return render(opts);
}
function setVO(patch) { Object.assign(VO, patch); return render(); }
function syncControls() {
  document.querySelectorAll("#f-sport button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.sport === STATE.sport)));
  $("f-year").value = STATE.year; $("f-division").value = STATE.division; $("f-group").value = STATE.group; $("f-scenario").value = STATE.scenario;
  document.querySelectorAll("#nav button").forEach(b => { if (b.dataset.page === STATE.page) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  for (const k of Object.keys(VO)) { const e = $("vo-" + k); if (e) e.value = VO[k]; }
  const tw = $("vo-trend_weight"), tew = $("vo-trend_ed_weight");
  if (tw) { tw.disabled = VO.trend_measure !== "win"; tew.disabled = VO.trend_measure !== "ed"; }
  const tg = $("vo-trend_grouping");
  if (tg) for (const o of tg.options) o.disabled = VO.trend_measure === "ed" && !OPT.trend_groupings.find(g => g.id === o.value).ed;
}
function renderActive() {
  const chips = TXT.filters.filter(f => isActive(STATE, f)).map(f => '<span class="chip">' + esc(TXT.filter_labels[f]) + ": " + esc(filterValueText(f, STATE)) + "</span>");
  let h = "<b>Active filters:</b> " + (chips.length ? chips.join("") : "none") + ' <span class="note">(sport: ' + esc(SPORT_LABEL[STATE.sport]) + "; sample: " + esc(SCEN[STATE.scenario].label) + ")</span>";
  if (MESSAGE) h += '<span class="msg">' + esc(MESSAGE) + "</span>";
  $("active").innerHTML = h;
}
function render(opts) {
  opts = opts || {};
  syncControls(); renderActive(); writeHash();
  for (const p of TXT.pages) $("page-" + p.id).hidden = p.id !== STATE.page;
  const jobs = PAGE_VIEWS[STATE.page].map(v => renderView(v));
  if (STATE.page === "geography" && opts.from !== "map") jobs.push(mapCreate($("map-host")).then(() => mapPush(STATE)));
  MESSAGE = "";
  RENDERS += 1;
  return Promise.all(jobs).then(() => { if (STATE.page === "geography") renderGeoSchool(); });
}
function go(page, viewId) {
  const changed = page !== STATE.page;
  return setState({page: page}).then(() => {
    const target = viewId ? $("view-" + viewId) : $("main");
    if (changed || viewId) { if (target && target.scrollIntoView) target.scrollIntoView({block: "start"}); if (!viewId) $("main").focus({preventScroll: true}); }
  });
}
function resetFilters() {
  $("f-school").value = "";
  Object.assign(VO, VO_DEFAULTS);
  MESSAGE = "Filters reset: football, all seasons, all divisions, all groups, main sample, no school selected.";
  return setState({sport: DEFAULTS.sport, year: DEFAULTS.year, division: DEFAULTS.division, group: DEFAULTS.group, scenario: DEFAULTS.scenario, school: null});
}
function findSchools(text) {
  const t = text.trim().toLowerCase();
  if (!t) return [];
  const exact = P.schools.filter(s => s.search.toLowerCase() === t || s.display.toLowerCase() === t);
  return exact.length ? exact : P.schools.filter(s => s.search.toLowerCase().includes(t));
}
function runSearch() {
  const hits = findSchools($("f-school").value);
  if (hits.length === 1) return setState({school: hits[0].id});
  MESSAGE = hits.length === 0 ? 'No school matches "' + $("f-school").value.trim() + '".' : hits.length + " schools match; choose one from the list: " + hits.map(s => s.display + " (" + s.division + ")").join("; ") + ".";
  return render();
}
// ---------- walkthrough ----------
function walkStep(i) {
  const W = TXT.walkthrough;
  WALK_I = Math.max(0, Math.min(W.length - 1, i));
  const s = W[WALK_I];
  $("walk").hidden = false;
  $("walk-h").textContent = "Guided walkthrough · step " + (WALK_I + 1) + " of " + W.length + ": " + s.title;
  $("walk-text").textContent = s.text;
  $("walk-count").textContent = "";
  $("walk-prev").disabled = WALK_I === 0;
  $("walk-next").disabled = WALK_I === W.length - 1;
  const st = s.state || {}, voPatch = {}, stPatch = {page: s.page};
  if (st.sport) stPatch.sport = st.sport;
  if (st.line) voPatch.scatter_line = st.line;
  if (st.coef_figure) voPatch.coef_figure = st.coef_figure;
  Object.assign(VO, voPatch);
  return setState(stPatch).then(() => { const t = s.view ? $("view-" + s.view) : null; if (t && t.scrollIntoView) t.scrollIntoView({block: "start"}); $("walk").focus({preventScroll: true}); });
}
function walkEnd() { WALK_I = -1; $("walk").hidden = true; }
// ---------- saved views ----------
function refreshSaved() {
  const v = savedViews(), names = Object.keys(v).sort();
  optionList($("sv-list"), names.length ? names.map(n => [n, n]) : [["", "(no saved views yet)"]]);
  $("sv-open").disabled = $("sv-delete").disabled = !names.length;
}
function saveView() {
  const name = $("sv-name").value.trim() || ("View " + new Date().toISOString().slice(0, 16).replace("T", " "));
  const v = savedViews(); v[name] = snapshot();
  MESSAGE = storeViews(v) ? 'Saved the view "' + name + '" on this computer.' : "This browser does not allow saving views here.";
  $("sv-name").value = ""; refreshSaved(); return render();
}
function openView(name) {
  const s = savedViews()[name];
  if (!s) { MESSAGE = "That saved view no longer exists."; return render(); }
  const st = {}, bad = [];
  for (const k of Object.keys(DEFAULTS)) if (k in s.state) { if (validPatch({[k]: s.state[k]}).length) bad.push(k); else st[k] = s.state[k]; }
  for (const k of Object.keys(VO_DEFAULTS)) if (s.view && k in s.view) VO[k] = s.view[k];
  MESSAGE = 'Opened the saved view "' + name + '".' + (bad.length ? " Some choices no longer exist and were skipped: " + bad.join(", ") + "." : "");
  return setState(st);
}
// ---------- start-up ----------
function setup() {
  $("banner").textContent = P.meta.banner; $("project").textContent = P.meta.project; $("title").textContent = P.meta.title; document.title = P.meta.title;
  $("footer").innerHTML = esc(P.meta.footer);
  for (const p of TXT.pages) {
    const li = el("li"), b = el("button", {type: "button", "data-page": p.id, text: p.nav});
    b.addEventListener("click", () => go(p.id)); li.appendChild(b); $("nav").appendChild(li);
    const sec = pageShell(p);
    if (OPT.pages_available.includes(p.id)) PAGE_BUILDERS[p.id](sec);
    else { PAGE_VIEWS[p.id] = []; sec.insertAdjacentHTML("beforeend", '<div class="empty"><b>Not available in this version.</b> ' + esc(P.meta.unavailable_page_text) + "</div>"); }
    $("main").appendChild(sec);
  }
  for (const sp of OPT.sports) {
    const b = el("button", {type: "button", "data-sport": sp, "aria-pressed": "false"}, '<span class="dot" style="background:' + OPT.colors[sp] + '"></span>' + esc(SPORT_LABEL[sp]));
    b.addEventListener("click", () => setState({sport: sp})); $("f-sport").appendChild(b);
  }
  optionList($("f-year"), [["all", "All seasons"]].concat(OPT.years.map(y => [y, YEAR_LABEL[y]])));
  optionList($("f-division"), [["all", "All five divisions"]].concat(OPT.divisions.map(d => [d.name, d.name + " (" + plural(d.n_schools, "school") + ")"])));
  optionList($("f-group"), [["all", "All groups"]].concat(OPT.groups.map(g => [g.key, g.label + " (" + g.range + ")"])));
  optionList($("f-scenario"), OPT.scenarios.map(s => [s.key, s.label]));
  for (const s of P.schools) $("school-list").appendChild(el("option", {value: s.search}));
  for (const [id, key] of [["f-year", "year"], ["f-division", "division"], ["f-group", "group"], ["f-scenario", "scenario"]])
    $(id).addEventListener("change", e => setState({[key]: e.target.value}));
  $("f-school").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); runSearch(); } });
  $("f-school").addEventListener("change", () => { if (findSchools($("f-school").value).length === 1) runSearch(); });
  $("f-school-clear").addEventListener("click", () => { $("f-school").value = ""; MESSAGE = STATE.school ? "School selection cleared." : ""; setState({school: null}); });
  $("f-reset").addEventListener("click", resetFilters);
  for (const k of Object.keys(VO_DEFAULTS)) { const e = $("vo-" + k); if (e) e.addEventListener("change", ev => setVO({[k]: ev.target.value})); }
  if ($("corr-use-year")) {
    $("corr-use-year").addEventListener("click", () => setState({division: "all"}));
    $("corr-use-div").addEventListener("click", () => setState({year: "all"}));
  }
  document.body.addEventListener("click", e => { const b = e.target.closest("button[data-go]"); if (b) go(b.dataset.go, b.dataset.view || null); });
  if ($("walk-start")) $("walk-start").addEventListener("click", () => walkStep(0));
  $("walk-prev").addEventListener("click", () => walkStep(WALK_I - 1));
  $("walk-next").addEventListener("click", () => walkStep(WALK_I + 1));
  $("walk-end").addEventListener("click", walkEnd);
  $("sv-save").addEventListener("click", saveView);
  $("sv-open").addEventListener("click", () => openView($("sv-list").value));
  $("sv-delete").addEventListener("click", () => { const v = savedViews(); delete v[$("sv-list").value]; storeViews(v); refreshSaved(); MESSAGE = "Saved view deleted."; render(); });
  refreshSaved();
  return setState(readHash());
}
// redraw when the window crosses the narrow-screen width (the forest plot lays out its labels differently)
let LAST_NARROW = NARROW(), RESIZE_T = null;
window.addEventListener("resize", () => { clearTimeout(RESIZE_T); RESIZE_T = setTimeout(() => { if (NARROW() !== LAST_NARROW) { LAST_NARROW = NARROW(); render(); } }, 200); });
window.NOVA_DASH = {payload: P, state: STATE, view: VO, setState, setVO, go, resetFilters, runSearch, findSchools, walkStep, saveView, openView, savedViews,
                    filterStatus, builders: BUILDERS, rendered: RENDERED, map: MAPB, renders: () => RENDERS, ready: setup()};
