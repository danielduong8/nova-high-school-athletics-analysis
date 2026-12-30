// Section 6.8 final refinement: School profile neighborhood context and attendance boundary test harness
// (notebooks/nova_dashboard/web/dashboard_profile_harness.js).
// Method-only: holds no data and no school identifier. The notebook passes the schools to use in the test specification,
// inserts this script into a COPY of the local dashboard page and opens the copy in headless Chrome (directly at desktop width,
// inside an iframe at tablet and phone widths). It selects every school through the four selection paths (a map marker click
// event, the map's own search, the dashboard's "Highlight a school" search, and the dashboard state), then resets, restores a
// saved view and toggles attendance boundaries. It records what the School profile and the map show; the notebook judges.
// Simulated, not real: marker clicks are Plotly click events emitted on the map, not pointer input.
(async function () {
  "use strict";
  const R = {errors: [], csp: [], done: false};
  window.R = R;
  document.addEventListener("securitypolicyviolation", e => R.csp.push(e.violatedDirective + " " + e.blockedURI));
  window.addEventListener("error", e => R.errors.push(String(e.message)));
  window.addEventListener("unhandledrejection", e => R.errors.push("promise: " + String(e.reason && e.reason.message || e.reason)));
  const out = () => {
    const el = document.createElement("script");
    el.type = "application/json"; el.id = "nova-test-results";
    el.textContent = btoa(unescape(encodeURIComponent(JSON.stringify(R))));
    document.body.appendChild(el);
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const $ = id => document.getElementById(id);
  const D = () => window.NOVA_DASH;
  async function settle(ms) { await wait(60); await Promise.resolve(D().ready); await wait(ms || 220); }
  const W = () => D().map.win, MD = () => W().document, M = () => W().NOVA_MAP, GD = () => MD().getElementById("map");
  function readProfile() {
    const prof = MD().getElementById("profile"), secs = MD().querySelectorAll("#dash-nbhd"), s = secs[0] || null;
    const r = {map_selected: M().state.selected, dash_school: D().state.school, count: secs.length, school: s ? s.dataset.school : null,
               profile_title: prof.querySelector("h3") ? prof.querySelector("h3").textContent : null};
    if (!s) return r;
    const kids = Array.from(prof.children), i = kids.indexOf(s);
    r.prev_tag = i > 0 ? kids[i - 1].tagName : null;
    r.prev_heading = i > 1 ? kids[i - 2].textContent : null;
    r.next_heading = i >= 0 && i + 1 < kids.length ? kids[i + 1].textContent : null;
    r.rows = Array.from(s.querySelectorAll("dl dt")).map(dt => { const dd = dt.nextElementSibling, n = dd.querySelector(".note");
      return {label: dt.textContent, value: dd.firstChild ? dd.firstChild.textContent : "", note: n ? n.textContent : null}; });
    r.text = s.textContent;
    r.heading = s.querySelector("h3") ? s.querySelector("h3").textContent : null;
    r.labelledby = s.getAttribute("aria-labelledby");
    r.overflow = s.scrollWidth - s.clientWidth;
    r.bnd_button = MD().getElementById("dash-bnd-btn") ? {text: MD().getElementById("dash-bnd-btn").textContent, pressed: MD().getElementById("dash-bnd-btn").getAttribute("aria-pressed")} : null;
    r.bnd_none = MD().getElementById("dash-bnd-none") ? MD().getElementById("dash-bnd-none").textContent : null;
    return r;
  }
  function readBoundary() {
    const gd = GD(), i = gd.data.findIndex(t => String(t.meta || "").startsWith("dash-boundary:"));
    const markers = gd.data.findIndex(t => t.customdata !== undefined && t.customdata !== null);
    if (i < 0) return {present: false, n_traces: gd.data.length, legend_has: !!(MD().getElementById("dash-legend") && /Attendance/.test(MD().getElementById("dash-legend").textContent))};
    const t = gd.data[i], g = gd.querySelectorAll(".scatterlayer .trace")[i], fill = g ? g.querySelector("path.js-fill") : null;
    return {present: true, school: String(t.meta).slice("dash-boundary:".length), index: i, first_marker: markers, n_traces: gd.data.length,
            points: t.x.filter(v => v !== null).length, gaps: t.x.filter(v => v === null).length, fill: t.fill, hoverinfo: t.hoverinfo, showlegend: t.showlegend,
            name: t.name, fill_drawn: !!(fill && (fill.getAttribute("d") || "").length > 10), visible: gd._fullData[i] ? gd._fullData[i].visible : null,
            xr: gd.layout.xaxis.range ? gd.layout.xaxis.range.slice() : null, yr: gd.layout.yaxis.range ? gd.layout.yaxis.range.slice() : null};
  }
  try {
    await D().ready;
    const T = JSON.parse(document.getElementById("nova-test-spec").textContent);
    R.width = window.innerWidth;
    try { localStorage.removeItem("nova_dashboard_saved_views_v1"); } catch (e) { /* no storage */ }
    await D().setState({page: "geography"}); await settle(700);
    await Promise.resolve(D().map.ready); await settle(300);
    R.map_ok = !!(W() && M());
    R.mode = document.body.dataset.mode;

    // ---- 1. comparison table: secondary and collapsed ----
    const cmp = $("tract-compare");
    R.compare = {exists: !!cmp, open_default: cmp ? cmp.open : null, rows: $("tract-table") ? $("tract-table").querySelectorAll("tbody tr").length : 0,
                 table_inside: cmp ? cmp.contains($("tract-table")) : null, view_height_closed: $("view-tract") ? $("view-tract").getBoundingClientRect().height : null};
    if (cmp) {
      cmp.querySelector("summary").click(); await settle(120);
      R.compare.open_after_click = cmp.open; R.compare.table_height_open = $("tract-table").getBoundingClientRect().height;
      cmp.querySelector("summary").click(); await settle(120);
      R.compare.open_after_second_click = cmp.open;
    }

    // ---- 2. every school through the four selection paths; read immediately after each selection ----
    const ids = D().payload.schools.map(s => s.id), paths = ["map_click", "map_search", "dash_search", "dash_state"];
    R.none_selected = readProfile();
    R.schools = [];
    for (let k = 0; k < ids.length; k++) {
      const id = ids[k], how = paths[k % paths.length], s = D().payload.schools.find(x => x.id === id);
      if (how === "map_click") GD().emit("plotly_click", {points: [{customdata: id}]});
      else if (how === "map_search") { MD().getElementById("search").value = M().payload.schools.find(x => x.id === id).search_label; M().runSearch(); }
      else if (how === "dash_search") { $("f-school").value = s.search; D().runSearch(); }
      else await D().setState({school: id});
      await settle(160);
      const r = readProfile(); r.expected = id; r.how = how;
      if (k === 0) r.boundary = readBoundary();
      R.schools.push(r);
    }
    // ---- 3. no stale figures: two selections in quick succession (one event-loop turn apart, no wait for drawing), from the map
    //         and from the dashboard ----
    R.stale = [];
    for (const [a, b] of T.pairs) {
      GD().emit("plotly_click", {points: [{customdata: a}]}); await wait(0); await D().setState({school: b}); await settle(160);
      R.stale.push(Object.assign(readProfile(), {expected: b, from: a}));
      await D().setState({school: a}); await wait(0); GD().emit("plotly_click", {points: [{customdata: b}]}); await settle(160);
      R.stale.push(Object.assign(readProfile(), {expected: b, from: a, order: "dash then map"}));
    }
    // ---- 4. reset and saved views ----
    await D().setState({school: T.pairs[0][0]}); await settle();
    await D().resetFilters(); await settle(300);
    R.after_reset = readProfile();
    await D().setState({page: "geography", school: T.saved_school}); await settle();
    $("sv-name").value = "profile test"; $("sv-name").dispatchEvent(new Event("input", {bubbles: true}));
    await D().saveView(); await settle();
    await D().setState({school: T.pairs[0][1]}); await settle();
    await D().openView("profile test"); await settle(300);
    R.after_saved_view = readProfile();
    try { localStorage.removeItem("nova_dashboard_saved_views_v1"); } catch (e) { /* no storage */ }

    // ---- 5. the "Compare all schools' neighborhoods" button in the profile ----
    const all = MD().getElementById("dash-nbhd-all");
    if (all) { all.click(); await settle(300); R.compare_button = {open: $("tract-compare").open, focus: document.activeElement ? document.activeElement.id : null};
               $("tract-compare").open = false; }

    // ---- 6. attendance boundary (local page only) ----
    if (D().payload.data.attendance) {
      const B = {};
      await D().setState({school: T.bnd_a}); await settle(300);
      B.before = Object.assign(readBoundary(), {profile: readProfile()});
      MD().getElementById("dash-bnd-btn").focus(); B.button_focusable = MD().activeElement === MD().getElementById("dash-bnd-btn");
      MD().getElementById("dash-bnd-btn").click(); await settle(400);
      B.shown = Object.assign(readBoundary(), {profile: readProfile()});
      GD().emit("plotly_click", {points: [{customdata: T.bnd_b}]}); await settle(400);
      B.marker_click_other = Object.assign(readBoundary(), {profile: readProfile()});
      await D().setState({division: T.bnd_division}); await settle(500);
      B.division_filter = Object.assign(readBoundary(), {profile: readProfile(), division: M().state.division});
      await D().setState({division: "all"}); await settle(500);
      const before = readBoundary();
      MD().getElementById("dash-bnd-btn").click(); await settle(300);
      B.hidden = Object.assign(readBoundary(), {profile: readProfile()});
      B.range_kept = JSON.stringify([before.xr, before.yr]) === JSON.stringify([B.hidden.xr || before.xr, B.hidden.yr || before.yr]);
      MD().getElementById("dash-bnd-btn").click(); await settle(300);
      await D().setState({school: T.no_bnd_division}); await settle(400);
      B.other_division = Object.assign(readBoundary(), {profile: readProfile()});
      await D().setState({school: T.magnet}); await settle(400);
      B.magnet = Object.assign(readBoundary(), {profile: readProfile()});
      // every school with the boundary switched on
      B.all = [];
      for (const id of ids) { await D().setState({school: id}); await settle(200); const b = readBoundary(); B.all.push({id, present: b.present, school: b.school || null, points: b.points || 0, index: b.index, first_marker: b.first_marker, none: readProfile().bnd_none}); }
      await D().setState({school: T.bnd_a}); await settle(300);
      await D().resetFilters(); await settle(400);
      B.after_reset = Object.assign(readBoundary(), {flag: !!D().map.bndOn});
      R.boundary = B;
    }
    R.scroll_width = document.documentElement.scrollWidth; R.client_width = document.documentElement.clientWidth;
    R.done = true;
  } catch (e) {
    R.errors.push("harness: " + String(e && e.stack || e));
    R.done = true;
  }
  out();
})();
