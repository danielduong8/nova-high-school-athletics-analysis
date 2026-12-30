// Section 6.7 rendered-interaction test harness (notebooks/nova_dashboard/web/dashboard_test_harness.js), adapted in Section 6.8:
// it runs in advanced mode (where every card part, including the original technical wording, is on screen), records the
// baseline / adjusted / within-school table on the Research Findings page, and compares the map frame with the page rebuilt
// from the stored template and the shared Plotly bundle. The Section 6.8 checks use their own harness (dashboard_usability_harness.js).
// Method-only: holds no data. The notebook inserts it, with a JSON test specification, into a COPY of the dashboard page
// in the git-ignored interaction_tests/ folder and opens that copy in headless Chrome (--dump-dom). It drives the page
// through its real controls (navigation, filter selects, sport buttons, search box, reset, view selects, saved views,
// guided tour buttons, the embedded map's controls and mouse clicks) and records what was rendered. It judges nothing:
// the notebook compares the record with values computed independently in Python from the source tables.
(async function () {
  "use strict";
  const R = {errors: [], network: [], pages: [], states: [], reset: null, search: [], map: {}, linked: null, saved: null, walk: [], corr_fix: null,
             hash_has_school: null, images: null, a11y: null, csp: [], done: false};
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
  const snap = () => Object.assign({}, D().state);
  const trace = t => ({name: t.name || null, type: t.type, mode: t.mode || null, x: t.x ? Array.from(t.x) : null, y: t.y ? Array.from(t.y) : null,
    z: t.z || null, customdata: t.customdata ? Array.from(t.customdata) : null,
    error_x: t.error_x ? {array: t.error_x.array, arrayminus: t.error_x.arrayminus} : null,
    error_y: t.error_y ? {array: t.error_y.array, arrayminus: t.error_y.arrayminus} : null,
    marker: t.marker ? {color: t.marker.color === undefined ? null : t.marker.color, symbol: t.marker.symbol === undefined ? null : t.marker.symbol} : null,
    xaxis: t.xaxis || null, visible: t.visible === undefined ? true : t.visible});
  function viewRecord(v) {
    const gd = $("chart-" + v), emp = $("empty-" + v), fs = $("fs-" + v);
    return {view: v, hidden: gd ? gd.hidden : null, data: gd && gd.data && !gd.hidden ? gd.data.map(trace) : [],
            legend: gd ? Array.from(gd.querySelectorAll(".legend .legendtext")).map(e => e.textContent) : [],
            empty: emp && !emp.hidden ? emp.textContent : null, summary: ($("sum-" + v) || {}).textContent || "",
            status: fs && fs.dataset.status ? JSON.parse(fs.dataset.status) : null, xtitle: gd && gd.layout && gd.layout.xaxis && gd.layout.xaxis.title ? gd.layout.xaxis.title.text : null,
            table_rows: $("tbl-" + v) ? $("tbl-" + v).querySelectorAll("tbody tr").length : null, robust_rows: v === "robust" ? $("robust-table").querySelectorAll("tbody tr").length : null};
  }
  async function settle() { await wait(60); await Promise.resolve(D().ready); await wait(120); }
  async function setSelect(id, val) { const e = $(id); if (e && e.value !== val) { e.value = val; e.dispatchEvent(new Event("change", {bubbles: true})); await settle(); } }
  async function applyUI(s) {
    if (s.page && D().state.page !== s.page) { document.querySelector('#nav button[data-page="' + s.page + '"]').click(); await settle(); }
    if (s.sport && D().state.sport !== s.sport) { document.querySelector('#f-sport button[data-sport="' + s.sport + '"]').click(); await settle(); }
    for (const [k, id] of [["year", "f-year"], ["division", "f-division"], ["group", "f-group"], ["scenario", "f-scenario"]]) if (k in s) await setSelect(id, s[k]);
    for (const [k, v] of Object.entries(s.vo || {})) { const e = $("vo-" + k); if (e && e.tagName === "SELECT") await setSelect("vo-" + k, v); }
  }
  try {
    await D().ready;
    D().setMode("advanced"); await settle();
    const T = JSON.parse(document.getElementById("nova-test-spec").textContent);
    R.initial = {hash: location.hash, state: snap()};
    // 1. every page through the navigation buttons
    for (const p of T.pages) {
      document.querySelector('#nav button[data-page="' + p + '"]').click();
      await settle();
      if (p === "geography") await wait(1500);
      const sec = $("page-" + p);
      R.pages.push({page: p, state_page: D().state.page, visible: !sec.hidden, others_hidden: Array.from(document.querySelectorAll(".page")).filter(x => x !== sec).every(x => x.hidden),
                    current: (document.querySelector("#nav button[aria-current=page]") || {}).dataset?.page, views: Array.from(sec.querySelectorAll("section.view")).map(s => s.id),
                    charts: Array.from(sec.querySelectorAll(".chart")).map(c => ({id: c.id, hidden: c.hidden, traces: c.data ? c.data.length : 0})),
                    keep_visible: Array.from(sec.querySelectorAll(".keep")).every(k => k.offsetHeight > 0), h2: (sec.querySelector("h2") || {}).textContent});
    }
    // 1b. overview finding cards as rendered: every part's text, and whether it is visible without opening anything
    document.querySelector('#nav button[data-page="overview"]').click(); await settle();
    const vis = e => !!e && e.checkVisibility() && !e.closest("details:not([open])") && e.getBoundingClientRect().height > 0;
    const ov = $("page-overview");
    R.overview = {
      cards: Array.from(ov.querySelectorAll("article.card.finding")).map(c => {
        const parts = {};
        c.querySelectorAll("[data-part]").forEach(p => { parts[p.dataset.part] = {text: p.textContent, visible: vis(p)}; });
        return {claim: c.dataset.claim, tier: c.dataset.tier, heading: (c.querySelector("h4") || {}).textContent, in_supp: !!c.closest("section.supp"),
                parts: parts, visible: vis(c), width: Math.round(c.getBoundingClientRect().width), height: Math.round(c.getBoundingClientRect().height),
                button: !!c.querySelector("button[data-go]")};
      }),
      headings: Array.from(ov.querySelectorAll("h3, h4")).map(h => h.tagName + " " + h.textContent),
      supp_heading: (ov.querySelector("section.supp h3") || {}).textContent || null};
    // 1c. the baseline / adjusted / within-school table (on the Research Findings page since Section 6.8)
    document.querySelector('#nav button[data-page="findings"]').click(); await settle();
    R.overview.compare = Array.from(document.querySelectorAll("#page-findings table.compare-estimands tbody tr")).map(r => ({sport: r.dataset.sport, visible: vis(r),
      cells: Array.from(r.querySelectorAll("td")).map(td => ({claim: td.dataset.claim, key: td.dataset.key, text: td.textContent}))}));
    // 2. filter states through the real controls
    for (const s of T.states) {
      await applyUI(s);
      R.states.push({spec: s, state: snap(), vo: Object.assign({}, D().view), views: T.page_views[s.page].map(viewRecord), active: $("active").textContent});
    }
    // 3. reset
    $("f-reset").click(); await settle();
    R.reset = {state: snap(), vo: Object.assign({}, D().view), controls: {year: $("f-year").value, division: $("f-division").value, group: $("f-group").value, scenario: $("f-scenario").value},
               active: $("active").textContent};
    // 4. school search
    for (const q of T.searches) {
      if (q.division) await setSelect("f-division", q.division);
      $("f-school").value = q.text;
      $("f-school").dispatchEvent(new KeyboardEvent("keydown", {key: "Enter", bubbles: true}));
      await settle();
      R.search.push({spec: q, school: D().state.school, division: D().state.division, active: $("active").textContent});
    }
    $("f-school-clear").click(); await settle();
    R.search_cleared = D().state.school;
    // 5. linked highlighting: a selected school is ringed in the scatters and drawn in the trends
    D().setState({school: T.linked.school, sport: T.linked.sport, year: "all", division: "all", group: "all", scenario: "S1"}); await settle();
    const linked = {};
    for (const [p, v] of [["socioeconomic", "ed_scatter"], ["academic", "acad_scatter"], ["trends", "trends"]]) {
      document.querySelector('#nav button[data-page="' + p + '"]').click(); await settle();
      linked[v] = viewRecord(v);
    }
    R.linked = linked;
    R.hash_has_school = location.hash.indexOf(T.linked.school) >= 0;
    // 6. the embedded Section 6.6 map: dashboard -> map, map -> dashboard, inner click, inner comparison
    D().setState({school: null}); await settle();
    document.querySelector('#nav button[data-page="geography"]').click(); await settle(); await wait(1500);
    const fr = $("map-frame"), W = fr.contentWindow, M = W.NOVA_MAP, mm = W.document;
    R.map.srcdoc_len = fr.srcdoc.length; R.map.shim = fr.srcdoc.indexOf('data-dashboard-shim="1"') >= 0;
    R.map.inner_without_shim_equal = fr.srcdoc.replace(/<script data-dashboard-shim="1">[\s\S]*?<\/script>/, "") === mapHtml();
    R.map.hidden_header = ["banner", "title", "subtitle"].map(id => W.getComputedStyle(mm.getElementById(id)).display);
    R.map.initial = {inner: Object.assign({}, M.state), outer: snap()};
    D().setState({sport: T.map.push.sport, year: T.map.push.year, division: T.map.push.division}); await settle(); await wait(400);
    R.map.after_push = {inner: {sport: M.state.sport, year: M.state.year, division: M.state.division}, status: mm.getElementById("status").textContent};
    const sel = mm.getElementById("sel-division"); sel.value = "all"; sel.dispatchEvent(new Event("change", {bubbles: true})); await wait(600);
    const yr = mm.getElementById("sel-year"); yr.value = T.map.inner_year; yr.dispatchEvent(new Event("change", {bubbles: true})); await wait(600);
    R.map.after_inner_controls = {outer: snap(), inner_division: M.state.division, inner_year: M.state.year};
    // click a school marker inside the frame at its rendered position
    const gd = mm.getElementById("map"), fl = gd._fullLayout, rect = gd.getBoundingClientRect();
    const px = rect.left + fl.xaxis._offset + fl.xaxis.l2p(T.map.click.lon), py = rect.top + fl.yaxis._offset + fl.yaxis.l2p(T.map.click.lat);
    for (const type of ["mousemove", "mousedown", "mouseup", "click"]) {
      const target = mm.elementFromPoint(px, py);
      if (target) target.dispatchEvent(new W.MouseEvent(type, {bubbles: true, cancelable: true, view: W, clientX: px, clientY: py, button: 0, buttons: type === "mousedown" ? 1 : 0}));
      await wait(type === "click" ? 700 : 40);
    }
    R.map.after_click = {inner_selected: M.state.selected, outer_school: D().state.school, profile: (mm.getElementById("profile").textContent || "").slice(0, 200),
                         geo_box: $("geo-school").textContent.slice(0, 200)};
    for (const [id, v] of [["sel-cmp-a", T.map.compare[0]], ["sel-cmp-b", T.map.compare[1]]]) { const e = mm.getElementById(id); e.value = v; e.dispatchEvent(new Event("change", {bubbles: true})); await wait(400); }
    R.map.compare = {state: M.state.compare.slice(), rows: mm.querySelectorAll("#compare tbody tr").length};
    D().setState({school: T.map.push_school}); await settle(); await wait(400);
    R.map.after_school_push = {inner_selected: M.state.selected};
    R.map.frame_height = fr.getBoundingClientRect().height; R.map.inner_height = mm.documentElement.scrollHeight;
    R.map.network = W.performance.getEntriesByType("resource").map(e => e.name);
    // 7. unsupported correlation combination and its buttons
    D().setState({school: null, division: T.corr_fix.division, year: T.corr_fix.year}); await settle();
    document.querySelector('#nav button[data-page="academic"]').click(); await settle();
    const before = viewRecord("corr"), fixVisible = !$("corr-fix").hidden;
    $("corr-use-year").click(); await settle();
    R.corr_fix = {before: {hidden: before.hidden, empty: before.empty, status: before.status}, fix_visible: fixVisible, after: {state: snap(), hidden: $("chart-corr").hidden}};
    // 8. saved views (browser storage, filter choices only)
    D().setState({page: "trends", sport: T.saved.sport, year: T.saved.year, division: "all", group: T.saved.group, scenario: "S1", school: T.saved.school}); await settle();
    if ($("sv-body").hidden) $("sv-toggle").click();
    $("sv-name").value = "harness view"; $("sv-name").dispatchEvent(new Event("input", {bubbles: true})); $("sv-save").click(); await settle();
    const stored = localStorage.getItem("nova_dashboard_saved_views_v1");
    $("f-reset").click(); await settle();
    $("sv-list").value = "harness view"; $("sv-open").click(); await settle();
    R.saved = {restored: snap(), stored_keys: Object.keys(JSON.parse(stored)["harness view"]), stored_state: JSON.parse(stored)["harness view"].state, stored_len: stored.length};
    $("sv-list").value = "harness view"; $("sv-delete").click(); await settle();
    R.saved.after_delete = Object.keys(D().savedViews());
    // 9. guided tour through its buttons (Section 6.8 refinement; the detailed tour tests are in dashboard_tour_harness.js)
    document.querySelector('#nav button[data-page="overview"]').click(); await settle();
    $("tour-start").click(); await settle();
    for (let i = 0; i < T.tour_steps; i++) {
      if (D().state.page === "geography") await wait(800);
      R.walk.push({heading: $("tour-h").textContent, step: $("tour-step").textContent, page: D().state.page, vo: Object.assign({}, D().view), visible: !$("tour").hidden,
                   ring: !$("tour-ring").hidden});
      if (i < T.tour_steps - 1) { $("tour-next").click(); await settle(); }
    }
    $("tour-finish").click(); await settle();
    // 10. images: open every reference panel so that lazy images load, then count loaded files
    D().resetFilters(); await settle();
    const imgs = [];
    for (const p of T.pages) {
      document.querySelector('#nav button[data-page="' + p + '"]').click(); await settle();
      $("page-" + p).querySelectorAll("details.refs").forEach(d => d.open = true);
      const list = Array.from($("page-" + p).querySelectorAll("img[data-fig]"));
      list.forEach(i => { i.loading = "eager"; });
      await wait(1500);
      for (const i of list) imgs.push({fig: i.dataset.fig, loaded: i.complete && i.naturalWidth > 0, alt: i.alt.length > 20});
    }
    R.images = imgs;
    // 11. accessibility basics: labelled controls, chart labels, focusable navigation
    R.a11y = {unlabelled: Array.from(document.querySelectorAll("select, input")).filter(e => !e.labels || !e.labels.length).map(e => e.id),
              charts_labelled: Array.from(document.querySelectorAll(".chart")).every(c => (c.getAttribute("aria-label") || "").length > 10),
              nav_buttons: document.querySelectorAll("#nav button").length, live_regions: document.querySelectorAll("[aria-live]").length,
              lang: document.documentElement.lang};
    R.final_hash = location.hash;
    R.network = performance.getEntriesByType("resource").map(e => e.name);
    R.done = true;
  } catch (e) {
    R.errors.push("harness: " + String(e && e.stack || e));
  }
  out();
})();
