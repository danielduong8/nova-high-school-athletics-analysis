// app.js: start-up, navigation (sidebar, mobile menu, browser history), viewing mode, the filter panel, reset, school search,
// view-option rules (curved line, trend comparisons and school picker) and saved views. The guided tour is in tour.js.
"use strict";
let RENDERS = 0, MESSAGE = "", PUSH_NEXT = false;
const CURVED_FALLBACK = "adjusted";        // the exploratory curved line is season-adjusted, so its nearest valid line is the season-adjusted straight line
function curvedFix(sport) {
  // the curved line exists for boys' basketball only: with any other sport, change to the nearest valid line and say so
  if (VO.scatter_line === "curved" && sport !== "boys_basketball") {
    VO.scatter_line = CURVED_FALLBACK;
    const msg = "The exploratory curved line exists for boys' basketball only, so the model line changed to the straight line allowing for differences between seasons.";
    MESSAGE = MESSAGE ? MESSAGE + " " + msg : msg;
    const h = $("scatter-hint"); if (h) h.textContent = msg;
  }
}
function setState(patch, opts) {
  opts = opts || {};
  const bad = validPatch(patch);
  if (bad.length) { MESSAGE = "Ignored an unknown value for: " + bad.join(", ") + "."; return render(); }
  // a school outside the chosen division resets the division (the Section 6.6 rule), with a visible message
  const school = "school" in patch ? patch.school : STATE.school, div = "division" in patch ? patch.division : STATE.division;
  if (school !== null && div !== "all" && SCHOOL[school].division !== div) {
    if ("school" in patch && patch.school !== STATE.school) { patch.division = "all"; MESSAGE = SCHOOL[school].display + " is in " + SCHOOL[school].division + ", so the division filter was reset to all divisions."; }
    else { patch.school = null; MESSAGE = "The highlighted school is not in " + div + ", so the highlight was cleared."; }
  }
  if ("school" in patch && patch.school !== STATE.school && patch.school !== null && !MESSAGE) MESSAGE = "Highlighted " + SCHOOL[patch.school].display + " (" + SCHOOL[patch.school].division + ").";
  if ("sport" in patch) curvedFix(patch.sport);
  if ("page" in patch && patch.page !== STATE.page && !opts.fromHistory) PUSH_NEXT = true;
  Object.assign(STATE, patch);
  return render(opts);
}
function setVO(patch) {
  if (patch.scatter_line === "curved" && STATE.sport !== "boys_basketball") {
    // not offered for football (the option is disabled); a scripted or saved choice is refused visibly
    MESSAGE = "The exploratory curved line exists for boys' basketball only. Switch the sport to boys' basketball to see it.";
    delete patch.scatter_line;
  }
  if ("scatter_line" in patch) { const h = $("scatter-hint"); if (h) h.textContent = ""; }
  Object.assign(VO, patch);
  trendFix();
  return render();
}
function trendFix() {
  // comparisons that exist for full-season win % only fall back to the default comparison, with a visible message
  if ((VO.trend_grouping === "balanced" || VO.trend_grouping === "scenario") && VO.trend_measure !== "win") {
    MESSAGE = TC[VO.trend_grouping].label + " exists for full-season win % only, so the comparison changed to " + TC.dynamic.label.toLowerCase() + ".";
    VO.trend_grouping = "dynamic";
  }
}
function syncControls() {
  document.querySelectorAll("#f-sport button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.sport === STATE.sport)));
  $("f-year").value = STATE.year; $("f-division").value = STATE.division; $("f-group").value = STATE.group; $("f-scenario").value = STATE.scenario;
  document.querySelectorAll("#nav button").forEach(b => { if (b.dataset.page === STATE.page) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  for (const k of Object.keys(VO)) { const e = $("vo-" + k); if (!e || Array.isArray(VO[k])) continue; if (e.type === "checkbox") e.checked = VO[k] === "on"; else e.value = VO[k]; }
  const sl = $("vo-scatter_line");
  if (sl) { const o = sl.querySelector('option[value="curved"]'); o.disabled = STATE.sport !== "boys_basketball"; }
  const wa = weightAvailable(VO), tw = $("vo-trend_weight"), tew = $("vo-trend_ed_weight");
  if (tw) { tw.disabled = wa !== "win"; tew.disabled = wa !== "ed"; }
  const tg = $("vo-trend_grouping"), team = TM[VO.trend_measure].level === "team", adv = document.body.dataset.mode === "advanced";
  if (tg) for (const o of tg.options) {
    const c = TC[o.value];
    o.disabled = (o.value === "sport" && !team) || ((o.value === "balanced" || o.value === "scenario") && VO.trend_measure !== "win");
    o.hidden = c.advanced && !adv && VO.trend_grouping !== o.value;
  }
  const bc = $("vo-trend_benchmark");
  if (bc) bc.disabled = ["region", "sport", "balanced", "scenario"].includes(VO.trend_grouping);
  document.body.dataset.page = STATE.page;
  const n = TXT.filters.filter(f => isActive(STATE, f) && f !== "sport").length;
  $("filters-count").textContent = n ? "(" + n + " active)" : "";
}
function renderActive() {
  const chips = TXT.filters.filter(f => f !== "sport" && isActive(STATE, f)).map(f => '<span class="chip">' + esc(TXT.filter_labels[f]) + ": " + esc(filterValueText(f, STATE)) +
    '<button type="button" data-clear="' + f + '" aria-label="Remove the ' + esc(TXT.filter_labels[f].toLowerCase()) + ' filter">×</button></span>');
  let h = '<span class="lbl"><b>Active:</b></span> <span class="chip-sport">' + esc(SPORT_LABEL[STATE.sport]) + "</span>" + (chips.length ? chips.join("") : ' <span class="none">· no other filters</span>');
  if (MESSAGE) h += '<span class="msg">' + esc(MESSAGE) + "</span>";
  $("active").innerHTML = h;
}
function render(opts) {
  opts = opts || {};
  syncControls(); renderActive(); writeHash(PUSH_NEXT); PUSH_NEXT = false;
  for (const p of TXT.pages) $("page-" + p.id).hidden = p.id !== STATE.page;
  const jobs = PAGE_VIEWS[STATE.page].map(v => renderView(v));
  if (STATE.page === "geography" && opts.from !== "map") jobs.push(mapCreate($("map-host")).then(() => mapPush(STATE)));
  MESSAGE = "";
  RENDERS += 1;
  return Promise.all(jobs).then(() => { if (STATE.page === "geography") renderGeoSchool(); });
}
function closeMenu() { document.body.classList.remove("menu-open"); $("menu-btn").setAttribute("aria-expanded", "false"); $("scrim").hidden = true; }
function go(page, viewId) {
  const changed = page !== STATE.page;
  closeMenu();
  // the page is shown synchronously, so focus and scroll move at once; charts and the map finish drawing afterwards,
  // and the scroll position is set again when they have (their height can change the target's position)
  const done = setState({page: page});
  const target = viewId ? $("view-" + viewId) : null;
  const place = () => { if (target && target.scrollIntoView) target.scrollIntoView({block: "start"}); else window.scrollTo(0, 0); };
  if (changed || viewId) {
    place();
    const h = viewId && target ? target.querySelector("h3") : $("ph-" + page);
    const f = h || $("main"); if (h && !h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1"); f.focus({preventScroll: true});
  }
  return done.then(() => { if ((changed || viewId) && (!document.activeElement || document.activeElement === document.body || $("page-" + page).contains(document.activeElement))) place(); });
}
function resetFilters() {
  $("f-school").value = "";
  Object.assign(VO, VO_DEFAULTS, {trend_schools: []});
  const h = $("scatter-hint"); if (h) h.textContent = "";
  if (MAPB.bndOn) boundaryToggle(false);          // Section 6.8 final refinement: a reset also hides an attendance boundary
  MESSAGE = "Filters reset: football, all seasons, all divisions, all groups, main sample, no school highlighted; charts back to their default options.";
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
// ---------- viewing mode ----------
function setMode(mode, quiet) {
  if (mode !== "simple" && mode !== "advanced") mode = "simple";
  document.body.dataset.mode = mode;
  $("mode-simple").setAttribute("aria-pressed", String(mode === "simple")); $("mode-advanced").setAttribute("aria-pressed", String(mode === "advanced"));
  setPref("mode", mode);
  document.querySelectorAll("details.static-refs").forEach(d => { d.open = mode === "advanced"; });
  if (mode === "simple" && TC[VO.trend_grouping] && TC[VO.trend_grouping].advanced) {
    MESSAGE = "Simple view: the comparison changed to " + TC.dynamic.label.toLowerCase() + " (" + TC[VO.trend_grouping].label.toLowerCase() + " is in the advanced view).";
    VO.trend_grouping = "dynamic";
  }
  if (!quiet) MESSAGE = (MESSAGE ? MESSAGE + " " : "") + (mode === "advanced" ? "Advanced view: technical details, model identifiers, filter rules and the sample setting are shown." :
                                                         "Simple view: plain-language summaries; technical details are in the advanced view.");
  return quiet ? Promise.resolve() : render();
}
// ---------- trend school picker ----------
function addTrendSchool(id) {
  if (!id || !(id in SCHOOL)) return render();
  if (VO.trend_schools.includes(id)) { MESSAGE = SCHOOL[id].display + " is already in the comparison."; return render(); }
  if (VO.trend_schools.length >= TXT.max_trend_schools) { MESSAGE = "Up to " + TXT.max_trend_schools + " schools can be compared at once. Remove one to add another."; return render(); }
  VO.trend_schools = VO.trend_schools.concat([id]);
  VO.trend_grouping = "schools";
  MESSAGE = "Added " + SCHOOL[id].display + " to the comparison (" + VO.trend_schools.length + " of " + TXT.max_trend_schools + ").";
  return render();
}
function removeTrendSchool(id) {
  VO.trend_schools = VO.trend_schools.filter(x => x !== id);
  MESSAGE = "Removed " + SCHOOL[id].display + " from the comparison.";
  return render();
}
function addTrendFromInput() {
  const hits = findSchools($("trend-school-input").value);
  if (hits.length === 1) { $("trend-school-input").value = ""; return addTrendSchool(hits[0].id); }
  MESSAGE = hits.length === 0 ? 'No school matches "' + $("trend-school-input").value.trim() + '".' : hits.length + " schools match; type more of the name or choose from the list.";
  return render();
}
// ---------- saved views (collapsible panel at the bottom of the section menu, collapsed on every load) ----------
let SV_UNDO = null;
function svValidName() { return $("sv-name").value.trim(); }
function svSync() {
  // Save needs a name; Clear needs text; Open and Delete need at least one saved view
  const name = svValidName(), exists = name && (name in savedViews());
  $("sv-save").disabled = !name;
  $("sv-save").textContent = exists ? "Replace the saved view" : "Save current view";
  $("sv-clear").disabled = !$("sv-name").value;
  $("sv-hint").textContent = !name ? "Type a name to save. Escape clears an unfinished name." :
                             (exists ? 'A view named "' + name + '" exists; saving replaces it.' : "Press Enter or Save. Escape clears the name without saving.");
}
function svStatus(text, undo) {
  const st = $("sv-status");
  st.textContent = text;
  if (undo) { const b = el("button", {type: "button", class: "ghost", id: "sv-undo"}, "Undo"); b.addEventListener("click", undoDelete); st.appendChild(document.createTextNode(" ")); st.appendChild(b); }
}
function svOpenPanel(open, focusTarget) {
  $("sv-body").hidden = !open;
  $("sv-toggle").setAttribute("aria-expanded", String(open));
  $("sv-toggle").querySelector(".sv-ico").textContent = open ? "▾" : "▸";
  $("saved-panel").classList.toggle("open", open);
  if (open) { svSync(); const sb = $("sidebar"); sb.scrollTop = sb.scrollHeight; (focusTarget || $("sv-name")).focus({preventScroll: true}); }
  else { if (focusTarget !== false) $("sv-toggle").focus(); }
}
function svClear() { $("sv-name").value = ""; svSync(); svStatus("Name cleared. Nothing was saved."); $("sv-name").focus(); }
function refreshSaved() {
  const v = savedViews(), names = Object.keys(v).sort();
  optionList($("sv-list"), names.length ? names.map(n => [n, n]) : [["", "(no saved views yet)"]]);
  $("sv-list").disabled = $("sv-open").disabled = $("sv-delete").disabled = !names.length;
  $("sv-count").textContent = names.length ? String(names.length) : "";
  $("sv-count").setAttribute("aria-label", names.length ? plural(names.length, "saved view") : "");
  svSync();
}
function saveView() {
  const name = svValidName();
  if (!name) { svStatus("Type a name first. Nothing was saved."); $("sv-name").focus(); return Promise.resolve(); }
  const v = savedViews(), replaced = name in v; v[name] = snapshot();
  const ok = storeViews(v);
  MESSAGE = ok ? (replaced ? 'Replaced the saved view "' : 'Saved the view "') + name + '" on this computer.' : "This browser does not allow saving views here.";
  svStatus(MESSAGE);
  if (ok) $("sv-name").value = "";
  refreshSaved(); if (ok) $("sv-list").value = name;
  return render();
}
function openView(name) {
  const s = savedViews()[name];
  if (!s) { MESSAGE = "That saved view no longer exists."; svStatus(MESSAGE); return render(); }
  const st = {}, bad = [];
  for (const k of Object.keys(DEFAULTS)) if (k in s.state) { if (validPatch({[k]: s.state[k]}).length) bad.push(k); else st[k] = s.state[k]; }
  for (const k of Object.keys(VO_DEFAULTS)) if (s.view && k in s.view) {
    if (k === "trend_schools") { const ids = Array.isArray(s.view[k]) ? s.view[k].filter(id => id in SCHOOL).slice(0, TXT.max_trend_schools) : []; VO[k] = ids; }
    else VO[k] = s.view[k];
  }
  if (VO.scatter_line === "curved" && (st.sport || STATE.sport) !== "boys_basketball") VO.scatter_line = CURVED_FALLBACK;
  MESSAGE = 'Opened the saved view "' + name + '".' + (bad.length ? " Some choices no longer exist and were skipped: " + bad.join(", ") + "." : "");
  svStatus(MESSAGE);
  return setState(st);
}
function deleteView() {
  const name = $("sv-list").value, v = savedViews();
  if (!name || !(name in v)) return render();
  SV_UNDO = {name: name, view: v[name]};
  delete v[name]; storeViews(v); refreshSaved();
  MESSAGE = 'Deleted the saved view "' + name + '" from this computer.';
  svStatus(MESSAGE, true);
  ($("sv-list").disabled ? $("sv-name") : $("sv-list")).focus();
  return render();
}
function undoDelete() {
  if (!SV_UNDO) return;
  const v = savedViews(); v[SV_UNDO.name] = SV_UNDO.view; storeViews(v);
  const n = SV_UNDO.name; SV_UNDO = null; refreshSaved(); $("sv-list").value = n;
  svStatus('Restored the saved view "' + n + '".'); $("sv-list").focus();
}
// ---------- start-up ----------
function setup() {
  $("banner").textContent = P.meta.banner; $("project").textContent = P.meta.project; $("title").textContent = TXT.short_title || P.meta.title;
  $("title").title = P.meta.title; document.title = P.meta.title;
  $("footer").innerHTML = esc(P.meta.footer);
  for (const p of TXT.pages) {
    const li = el("li"), b = el("button", {type: "button", "data-page": p.id, title: p.nav}, '<span class="nico">' + icon(p.id) + '</span><span class="nlabel">' + esc(p.nav) + "</span>");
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
  $("f-school-go").addEventListener("click", runSearch);
  $("f-school-clear").addEventListener("click", () => { $("f-school").value = ""; MESSAGE = STATE.school ? "School highlight cleared." : ""; setState({school: null}); });
  $("f-reset").addEventListener("click", resetFilters);
  for (const k of Object.keys(VO_DEFAULTS)) {
    const e = $("vo-" + k);
    if (e) e.addEventListener("change", ev => setVO({[k]: ev.target.type === "checkbox" ? (ev.target.checked ? "on" : "off") : ev.target.value}));
  }
  if ($("corr-use-year")) {
    $("corr-use-year").addEventListener("click", () => setState({division: "all"}));
    $("corr-use-div").addEventListener("click", () => setState({year: "all"}));
  }
  if ($("trend-school-add")) {
    $("trend-school-add").addEventListener("click", addTrendFromInput);
    $("trend-school-input").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); addTrendFromInput(); } });
    $("trend-school-input").addEventListener("change", () => { if (findSchools($("trend-school-input").value).length === 1) addTrendFromInput(); });
    $("trend-school-addsel").addEventListener("click", () => addTrendSchool(STATE.school));
    $("trend-school-clear").addEventListener("click", () => { VO.trend_schools = []; MESSAGE = "Removed every school from the comparison."; render(); });
    $("trend-school-chips").addEventListener("click", e => { const b = e.target.closest("button[data-remove]"); if (b) removeTrendSchool(b.dataset.remove); });
  }
  $("active").addEventListener("click", e => {
    const b = e.target.closest("button[data-clear]"); if (!b) return;
    const f = b.dataset.clear; if (f === "school") $("f-school").value = "";
    MESSAGE = TXT.filter_labels[f] + " filter removed."; setState({[f]: DEFAULTS[f]});
  });
  document.body.addEventListener("click", e => {
    const b = e.target.closest("button[data-go]"); if (!b) return;
    if (b.dataset.addSchool && STATE.school !== null) { if (!VO.trend_schools.includes(STATE.school) && VO.trend_schools.length < TXT.max_trend_schools) VO.trend_schools = VO.trend_schools.concat([STATE.school]); VO.trend_grouping = "schools"; }
    go(b.dataset.go, b.dataset.view || null);
  });
  // navigation chrome: collapsible sidebar (desktop), off-canvas menu (narrow screens), folding filter panel, viewing mode
  $("collapse-btn").addEventListener("click", () => {
    const c = !document.body.classList.contains("side-collapsed");
    document.body.classList.toggle("side-collapsed", c); setPref("collapsed", c);
    $("collapse-btn").setAttribute("aria-expanded", String(!c)); $("collapse-lbl").textContent = c ? "Expand the section menu" : "Collapse the section menu";
    $("collapse-btn").querySelector(".ico").textContent = c ? "⇥" : "⇤";
    setTimeout(() => window.dispatchEvent(new Event("resize")), 50);
  });
  $("menu-btn").addEventListener("click", () => {
    const o = !document.body.classList.contains("menu-open");
    document.body.classList.toggle("menu-open", o); $("menu-btn").setAttribute("aria-expanded", String(o)); $("scrim").hidden = !o;
    if (o) { const cur = document.querySelector("#nav button[aria-current=page]") || document.querySelector("#nav button"); cur.focus(); }
  });
  $("scrim").addEventListener("click", closeMenu);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("menu-open")) { closeMenu(); $("menu-btn").focus(); } });
  $("filters-toggle").addEventListener("click", () => {
    const o = !document.body.classList.contains("filters-open");
    document.body.classList.toggle("filters-open", o); $("filters-toggle").setAttribute("aria-expanded", String(o));
  });
  $("mode-simple").addEventListener("click", () => setMode("simple"));
  $("mode-advanced").addEventListener("click", () => setMode("advanced"));
  if ($("tour-start")) $("tour-start").addEventListener("click", e => tourStart(e.currentTarget));
  tourSetup();
  $("sv-toggle").addEventListener("click", () => svOpenPanel($("sv-body").hidden));
  $("sv-close").addEventListener("click", () => svOpenPanel(false));
  $("sv-name").addEventListener("input", svSync);
  $("sv-name").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); saveView(); } });
  $("sv-clear").addEventListener("click", svClear);
  $("sv-save").addEventListener("click", saveView);
  $("sv-open").addEventListener("click", () => openView($("sv-list").value));
  $("sv-delete").addEventListener("click", deleteView);
  // Escape inside the panel: first it cancels an unfinished name (nothing saved), then it closes the panel
  $("saved-panel").addEventListener("keydown", e => {
    if (e.key !== "Escape" || $("sv-body").hidden || tourActive()) return;
    e.stopPropagation();
    if (document.activeElement === $("sv-name") && $("sv-name").value) svClear(); else svOpenPanel(false);
  });
  // browser back / forward: restore the page and filters named in the address (never a school)
  window.addEventListener("popstate", () => { const p = readHash(); if (Object.keys(p).length) setState(p, {fromHistory: true}); });
  refreshSaved();
  const pr = prefs();
  if (pr.collapsed && window.innerWidth > 900) $("collapse-btn").click();
  setMode(pr.mode === "advanced" ? "advanced" : "simple", true);
  const narrow = window.innerWidth <= 900;
  $("filters-toggle").setAttribute("aria-expanded", String(!narrow));
  return setState(readHash(), {fromHistory: true}).then(() => { $("loading").hidden = true; });
}
// redraw when the window crosses the narrow-screen width (charts lay out their labels differently)
let LAST_NARROW = NARROW(), RESIZE_T = null;
window.addEventListener("resize", () => { clearTimeout(RESIZE_T); RESIZE_T = setTimeout(() => { if (NARROW() !== LAST_NARROW) { LAST_NARROW = NARROW(); render(); } }, 200); });
window.NOVA_DASH = {payload: P, state: STATE, view: VO, setState, setVO, go, resetFilters, runSearch, findSchools, tourStart, tourGo, tourEnd, tour: TOUR, saveView, openView, deleteView, undoDelete, savedViews, svOpenPanel,
                    setMode, addTrendSchool, removeTrendSchool, filterStatus, builders: BUILDERS, rendered: RENDERED, map: MAPB, renders: () => RENDERS, ready: setup()};
