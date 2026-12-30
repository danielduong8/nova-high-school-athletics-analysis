// Section 6.8 usability test harness (notebooks/nova_dashboard/web/dashboard_usability_harness.js).
// Method-only: holds no data. The notebook inserts it, with a JSON test specification, into a COPY of the dashboard page
// in the git-ignored dashboard_testing/ folder and opens the copy in headless Chrome (and Edge). It drives the redesigned
// page through its controls (sidebar, mode buttons, homepage shortcuts, browser history, the curved-line option, the
// trend comparison controls and school picker, the collapsible saved-views panel, reset) and records what was rendered. It judges nothing:
// the notebook compares the record with values computed in Python from the validated tables.
// Simulated, not real: focus is moved with element.focus() and contrast is computed from the computed colours; a real
// keyboard, screen reader or touch screen is not used (the report lists those manual tests).
(async function () {
  "use strict";
  const R = {errors: [], csp: [], network: [], done: false};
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
  async function settle() { await wait(60); await Promise.resolve(D().ready); await wait(140); }
  const navTo = async p => { document.querySelector('#nav button[data-page="' + p + '"]').click(); await settle(); };
  const vis = e => !!e && e.checkVisibility() && !e.closest("details:not([open])") && e.getBoundingClientRect().height > 0;
  const trace = t => ({name: t.name || null, mode: t.mode || null, x: t.x ? Array.from(t.x) : null, y: t.y ? Array.from(t.y) : null,
                       school: t.meta && t.meta.school || null, bench: !!(t.meta && t.meta.benchmark), dash: t.line && t.line.dash || null,
                       color: t.line && t.line.color || (t.marker && typeof t.marker.color === "string" ? t.marker.color : null),
                       symbol: t.marker && typeof t.marker.symbol === "string" ? t.marker.symbol : null, legend: t.showlegend !== false});
  const chartData = v => { const gd = $("chart-" + v); return gd && gd.data && !gd.hidden ? gd.data.map(trace) : []; };
  const activeText = () => $("active").textContent;
  async function setSelect(id, val) { const e = $(id); if (e.value !== val) { e.value = val; e.dispatchEvent(new Event("change", {bubbles: true})); await settle(); } }
  try {
    await D().ready;
    const T = JSON.parse(document.getElementById("nova-test-spec").textContent);
    R.initial = {mode: document.body.dataset.mode, page: D().state.page, hash: location.hash, loading_hidden: $("loading").hidden};

    // 1. homepage: research question, coverage, shortcuts, finding cards in simple mode
    const ov = $("page-overview");
    R.home = {
      h2: ($("ph-overview") || {}).textContent || "", hero: (ov.querySelector(".hero") || {}).textContent || "",
      stats: Array.from(ov.querySelectorAll(".stats .stat-card")).map(s => s.textContent.replace(/\s+/g, " ").trim()),
      shortcuts: Array.from(ov.querySelectorAll(".shortcuts [data-go]")).map(b => ({go: b.dataset.go, view: b.dataset.view || null, text: b.textContent.replace(/\s+/g, " ").trim()})),
      cards: Array.from(ov.querySelectorAll("article.card.finding")).map(c => {
        const parts = {};
        c.querySelectorAll("[data-part]").forEach(p => { parts[p.dataset.part] = {text: p.textContent, visible: vis(p)}; });
        return {claim: c.dataset.claim, tier: c.dataset.tier, in_supp: !!c.closest("section.supp"), parts: parts};
      }),
      supp_heading: (ov.querySelector("section.supp h3") || {}).textContent || null,
      supp_badge: (ov.querySelector("section.supp .badge") || {}).textContent || null,
      careful_visible: vis(ov.querySelector(".careful")), tour_button: !!$("tour-start")};
    R.home.shortcut_targets = [];
    for (const s of R.home.shortcuts) {
      await navTo("overview");
      ov.querySelector('.shortcuts [data-go="' + s.go + '"]').click(); await settle();
      if (s.go === "geography") await wait(1500);         // the map page focuses its heading once the map has loaded
      R.home.shortcut_targets.push({go: s.go, page: D().state.page, focus: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : null});
    }

    // 2. navigation: names, active indicator, sidebar collapse, browser history
    await navTo("overview");
    R.nav = {labels: Array.from(document.querySelectorAll("#nav button")).map(b => ({page: b.dataset.page, text: b.textContent.replace(/\s+/g, " ").trim(), title: b.getAttribute("title")}))};
    const cb = $("collapse-btn");
    cb.click(); await settle();
    R.nav.collapsed = {body: document.body.classList.contains("side-collapsed"), expanded: cb.getAttribute("aria-expanded"), pref: JSON.parse(localStorage.getItem("nova_dashboard_prefs_v1") || "{}").collapsed,
                       labels_hidden: Array.from(document.querySelectorAll("#nav button .nlabel")).every(e => !vis(e)), nav_width: Math.round($("sidebar").getBoundingClientRect().width)};
    cb.click(); await settle();
    R.nav.expanded = {body: document.body.classList.contains("side-collapsed"), expanded: cb.getAttribute("aria-expanded"), nav_width: Math.round($("sidebar").getBoundingClientRect().width)};
    R.nav.history = [];
    const seq = T.history_pages;
    for (const p of seq) { await navTo(p); R.nav.history.push({step: "nav " + p, page: D().state.page, hash: location.hash, current: (document.querySelector("#nav button[aria-current=page]") || {}).dataset?.page}); }
    const hlen = history.length;
    for (const step of ["back", "back", "forward"]) {
      history[step](); await wait(400); await settle();
      R.nav.history.push({step: step, page: D().state.page, hash: location.hash, current: (document.querySelector("#nav button[aria-current=page]") || {}).dataset?.page,
                          visible: Array.from(document.querySelectorAll(".page")).filter(s => !s.hidden).map(s => s.id)});
    }
    R.nav.history_length_stable = history.length === hlen;
    // a filter change replaces the history entry instead of adding one
    const before = history.length;
    document.querySelector('#f-sport button[data-sport="boys_basketball"]').click(); await settle();
    R.nav.filter_adds_entry = history.length !== before;
    document.querySelector('#f-sport button[data-sport="football"]').click(); await settle();

    // 3. viewing modes: the same chart data in both modes; technical parts only in advanced; the mode persists across pages
    R.modes = {pages: []};
    for (const p of T.pages) {
      if (p === "geography") continue;
      await navTo(p);
      const views = T.page_views[p];
      const simple = {adv_visible: Array.from($("page-" + p).querySelectorAll(".adv")).filter(vis).length,
                      simple_visible: Array.from($("page-" + p).querySelectorAll(".simple-only")).filter(vis).length,
                      keep_visible: Array.from($("page-" + p).querySelectorAll(".keep")).every(vis),
                      data: JSON.stringify(views.map(chartData)), summaries: views.map(v => (($("sum-" + v) || {}).innerText || "").trim())};
      $("mode-advanced").click(); await settle();
      const adv = {adv_visible: Array.from($("page-" + p).querySelectorAll(".adv")).filter(vis).length,
                   simple_visible: Array.from($("page-" + p).querySelectorAll(".simple-only")).filter(vis).length,
                   keep_visible: Array.from($("page-" + p).querySelectorAll(".keep")).every(vis),
                   data: JSON.stringify(views.map(chartData)), summaries: views.map(v => (($("sum-" + v) || {}).innerText || "").trim())};
      $("mode-simple").click(); await settle();
      R.modes.pages.push({page: p, same_data: simple.data === adv.data, simple: Object.assign(simple, {data: simple.data.length}), adv: Object.assign(adv, {data: adv.data.length})});
    }
    $("mode-advanced").click(); await settle();
    await navTo("findings"); await navTo("academic");
    R.modes.persisted = {mode: document.body.dataset.mode, pressed: $("mode-advanced").getAttribute("aria-pressed"),
                         pref: JSON.parse(localStorage.getItem("nova_dashboard_prefs_v1") || "{}").mode, scenario_visible: vis($("f-scenario"))};
    await navTo("overview");
    const cards_adv = {};
    $("page-overview").querySelectorAll("article.card.finding").forEach(c => { cards_adv[c.dataset.claim] = Object.fromEntries(Array.from(c.querySelectorAll("[data-part]")).map(p => [p.dataset.part, vis(p)])); });
    R.modes.cards_adv = cards_adv;
    $("mode-simple").click(); await settle();
    R.modes.back_to_simple = {mode: document.body.dataset.mode, pref: JSON.parse(localStorage.getItem("nova_dashboard_prefs_v1") || "{}").mode, scenario_visible: vis($("f-scenario"))};

    // 4. the exploratory curved line: football refuses it and falls back; basketball draws the stored curve and its band
    await navTo("socioeconomic");
    const lineTr = () => chartData("ed_scatter").filter(t => t.mode === "lines");
    const curvedOpt = () => $("vo-scatter_line").querySelector('option[value="curved"]');
    R.curved = {football_option_disabled: curvedOpt().disabled};
    D().setVO({scatter_line: "curved"}); await settle();
    R.curved.football_refused = {line: D().view.scatter_line, message: activeText()};
    document.querySelector('#f-sport button[data-sport="boys_basketball"]').click(); await settle();
    R.curved.basketball_option_disabled = curvedOpt().disabled;
    await setSelect("vo-scatter_line", "curved");
    R.curved.basketball = {line: D().view.scatter_line, traces: lineTr(), summary: $("sum-ed_scatter").textContent};
    R.curved.with_filters = [];
    for (const f of T.curved_filters) {
      await D().setState(f); await settle();
      R.curved.with_filters.push({filters: f, traces: lineTr().map(t => ({name: t.name, n: (t.y || []).filter(v => v !== null).length})), dots: chartData("ed_scatter").filter(t => t.mode === "markers").length});
    }
    await D().setState({year: "all", division: "all", group: "all", school: null}); await settle();
    document.querySelector('#f-sport button[data-sport="football"]').click(); await settle();
    R.curved.switched = {line: D().view.scatter_line, hint: $("scatter-hint").textContent, message: activeText(), traces: lineTr().map(t => t.name)};
    D().setVO({scatter_line: "unadjusted"}); await settle();

    // 5. trends: every comparison type and measure (values compared in Python), set through the page's own functions
    await navTo("trends");
    R.trends = {default_view: {grouping: D().view.trend_grouping, measure: D().view.trend_measure, traces: chartData("trends").map(t => t.name)}};
    R.trends.states = [];
    for (const s of T.trend_states) {
      Object.assign(D().view, {trend_schools: s.vo.trend_schools || []});
      await D().setState(Object.assign({page: "trends", school: null}, s.state));
      await D().setVO(Object.assign({}, s.vo)); await settle();
      const b = D().rendered.trends;
      R.trends.states.push({id: s.id, state: Object.assign({}, D().state), vo: Object.assign({}, D().view, {trend_schools: D().view.trend_schools.slice()}),
                            traces: chartData("trends"), empty: b.empty, status: $("fs-trends").dataset.status ? JSON.parse($("fs-trends").dataset.status) : null, unsupported: !!b.unsupported, notice: b.notice || "", bench: b.bench, coverage: b.coverage,
                            summary: b.summary, shapes: ($("chart-trends").layout && $("chart-trends").layout.shapes || []).length,
                            notice_visible: vis($("trend-notice")), bench_note: vis($("trend-bench-note")) ? $("trend-bench-note").textContent : null,
                            labels: ($("chart-trends").layout && $("chart-trends").layout.annotations || []).length,
                            options_disabled: Object.fromEntries(Array.from($("vo-trend_grouping").options).map(o => [o.value, o.disabled])),
                            benchmark_disabled: $("vo-trend_benchmark").disabled, weight_disabled: $("vo-trend_weight").disabled});
    }
    // the picker through its controls: type, Add, the limit of five, remove by chip button, Remove all
    await D().resetFilters(); await navTo("trends");
    await setSelect("vo-trend_grouping", "schools");
    R.picker = {steps: []};
    for (const q of T.picker_words) {
      $("trend-school-input").value = q; $("trend-school-add").click(); await settle();
      R.picker.steps.push({text: q, schools: D().view.trend_schools.slice(), chips: $("trend-school-chips").querySelectorAll("li").length,
                           input_disabled: $("trend-school-input").disabled, add_disabled: $("trend-school-add").disabled, message: activeText()});
    }
    D().addTrendSchool(T.picker_extra); await settle();
    R.picker.sixth = {schools: D().view.trend_schools.length, message: activeText()};
    R.picker.hash = location.hash;
    R.picker.legend = chartData("trends").map(t => t.name);
    const rm = $("trend-school-chips").querySelector("button[data-remove]");
    R.picker.remove_label = rm.getAttribute("aria-label");
    rm.click(); await settle();
    R.picker.after_remove = {schools: D().view.trend_schools.slice(), chips: $("trend-school-chips").querySelectorAll("li").length, input_disabled: $("trend-school-input").disabled};
    // the benchmark through its checkbox
    $("vo-trend_benchmark").click(); await settle();
    R.picker.benchmark_on = {vo: D().view.trend_benchmark, bench: chartData("trends").filter(t => t.bench).length, note: vis($("trend-bench-note"))};
    $("vo-trend_benchmark").click(); await settle();
    R.picker.benchmark_off = {vo: D().view.trend_benchmark, bench: chartData("trends").filter(t => t.bench).length};
    // saved view with the chosen schools, then reset, open and delete (browser storage only)
    if ($("sv-body").hidden) $("sv-toggle").click();
    $("sv-name").value = "usability view"; $("sv-name").dispatchEvent(new Event("input", {bubbles: true})); $("sv-save").click(); await settle();
    const stored = JSON.parse(localStorage.getItem("nova_dashboard_saved_views_v1") || "{}")["usability view"];
    $("f-reset").click(); await settle();
    R.picker.after_reset = {schools: D().view.trend_schools.slice(), grouping: D().view.trend_grouping, benchmark: D().view.trend_benchmark, message: activeText()};
    $("sv-list").value = "usability view"; $("sv-open").click(); await settle();
    R.saved = {stored_vo_schools: stored && stored.view ? stored.view.trend_schools : null, stored_keys: stored ? Object.keys(stored) : null, restored: D().view.trend_schools.slice(), grouping: D().view.trend_grouping,
               delete_label: $("sv-delete").getAttribute("aria-label") || $("sv-delete").textContent, delete_is_button: $("sv-delete").tagName === "BUTTON"};
    $("sv-list").value = "usability view"; $("sv-delete").click(); await settle();
    R.saved.after_delete = Object.keys(D().savedViews()); R.saved.message = activeText();
    $("trend-school-clear").click(); await settle();
    R.picker.cleared = {schools: D().view.trend_schools.length, empty: ($("empty-trends") && !$("empty-trends").hidden) ? $("empty-trends").textContent : null};
    await D().resetFilters();

    // 6. simulated keyboard focus: each control receives focus and shows a visible focus indicator
    R.focus = [];
    for (const sel of T.focus_selectors) {
      await navTo(sel.page);
      const e = document.querySelector(sel.css);
      if (!e) { R.focus.push({css: sel.css, found: false}); continue; }
      const dd = e.closest("details"); if (dd) dd.open = true;
      e.focus({preventScroll: true});
      const cs = getComputedStyle(e);
      R.focus.push({css: sel.css, found: true, focused: document.activeElement === e, outline: cs.outlineStyle + " " + cs.outlineWidth, shadow: cs.boxShadow});
      e.blur();
    }
    R.tabindex_positive = Array.from(document.querySelectorAll("[tabindex]")).filter(e => +e.getAttribute("tabindex") > 0).length;
    R.skip_link = (() => { const a = document.querySelector("a.skip"); return a ? a.getAttribute("href") : null; })();
    R.live = Array.from(document.querySelectorAll("[aria-live], [role=status]")).map(e => e.id || e.className);

    // 7. computed text contrast on every page (WCAG formula on computed colours; text over images or gradients is not covered)
    const lum = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(Number).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const alpha = c => { const m = c.match(/[\d.]+/g); return m && m.length > 3 ? Number(m[3]) : 1; };
    // text on a gradient or image background (the homepage banner) is not computed here; it is counted and checked by eye on the previews
    const bgOf = e => { for (let a = e; a; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.backgroundColor && alpha(cs.backgroundColor) > 0.95) return cs.backgroundColor;
                                                                   if (cs.backgroundImage && cs.backgroundImage !== "none") return null; } return "rgb(255,255,255)"; };
    R.contrast = [];
    for (const p of T.pages) {
      await navTo(p);
      const low = [];
      let n = 0, skipped = 0;
      document.querySelectorAll("body *").forEach(e => {
        if (!e.childNodes.length || !Array.from(e.childNodes).some(c => c.nodeType === 3 && c.textContent.trim())) return;
        if (!vis(e) || e.closest("svg") || e.closest("iframe")) return;
        const cs = getComputedStyle(e);
        if (alpha(cs.color) < 0.95) return;
        const bg = bgOf(e);
        if (bg === null) { skipped += 1; return; }
        const L1 = lum(cs.color), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        const large = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700);
        n += 1;
        if (ratio < (large ? 3 : 4.5)) low.push({tag: e.tagName, id: e.id, cls: String(e.className).slice(0, 40), ratio: Math.round(ratio * 100) / 100, text: e.textContent.trim().slice(0, 30).replace(/[0-9]/g, "#")});
      });
      R.contrast.push({page: p, checked: n, skipped: skipped, low: low.slice(0, 12), n_low: low.length});
    }

    // 8. text alternatives: every interactive chart has a label and a table behind a disclosure
    R.tables = Array.from(document.querySelectorAll("section.view")).map(s => ({view: s.id, chart: !!s.querySelector(".chart"), table_box: !!s.querySelector("[id^=tbl-]"),
                                                                               labelled: !s.querySelector(".chart") || (s.querySelector(".chart").getAttribute("aria-label") || "").length > 10}));
    R.final_hash = location.hash;
    R.network = performance.getEntriesByType("resource").map(e => e.name);
    R.done = true;
  } catch (e) {
    R.errors.push("harness: " + String(e && e.stack || e));
  }
  out();
})();
