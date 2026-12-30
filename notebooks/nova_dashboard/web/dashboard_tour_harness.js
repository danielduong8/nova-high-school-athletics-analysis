// Section 6.8 refinement: guided tour and saved-views panel test harness (notebooks/nova_dashboard/web/dashboard_tour_harness.js).
// Method-only: holds no data. The notebook inserts it into a COPY of the dashboard page (in the git-ignored dashboard_testing/
// folder) and opens the copy in headless Chrome, at full width directly and at phone and tablet widths inside an iframe of
// that width. It drives the tour and the saved-views panel through their buttons and through keyboard events sent to the
// focused element, and records geometry, focus, state and messages. It judges nothing: the notebook checks the record.
// Simulated, not real: key presses are synthetic KeyboardEvents dispatched to the focused element (a real keyboard, screen
// reader or touch screen is not used; the report lists those as manual checks).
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
  async function settle(ms) { await wait(60); await Promise.resolve(D().ready); await wait(ms || 160); }
  const key = (k, target) => (target || document.activeElement || document.body).dispatchEvent(new KeyboardEvent("keydown", {key: k, bubbles: true, cancelable: true}));
  const rect = e => { const r = e.getBoundingClientRect(); return {l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height}; };
  const overlap = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  const snapState = () => JSON.stringify({s: D().state, v: D().view});
  const shown = e => !!e && !e.hidden && !e.closest("[hidden]") && e.getBoundingClientRect().height > 0;
  try {
    await D().ready;
    const T = JSON.parse(document.getElementById("nova-test-spec").textContent);
    const steps = D().payload.text.tour;
    R.width = window.innerWidth; R.height = window.innerHeight;
    try { localStorage.removeItem("nova_dashboard_saved_views_v1"); } catch (e) { /* no storage */ }

    // ---------------- 1. guided tour ----------------
    // a non-default starting state, so that restoring it is a real test
    D().setVO({scatter_line: "none"}); await D().setState({page: "overview", sport: "boys_basketball", year: T.start_year}); await settle();
    window.scrollTo(0, 0);
    const before = snapState(), histBefore = history.length, hashBefore = location.hash;
    const startBtn = $("tour-start");
    R.tour = {start_button: startBtn ? {text: startBtn.textContent, visible: shown(startBtn)} : null, steps: []};
    startBtn.focus(); startBtn.click(); await settle(300);
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      if (D().state.page === "geography") await wait(900);
      await wait(120);
      const target = s.targets.map(q => document.querySelector(q)).find(e => e && e.getBoundingClientRect().width > 0 && !e.closest("[hidden]") && getComputedStyle(e).visibility !== "hidden") || null;
      const tr = target ? rect(target) : null, ring = $("tour-ring"), box = $("tour"), rr = rect(ring), br = rect(box);
      const vw = document.documentElement.clientWidth, vh = window.innerHeight;
      const rec = {id: s.id, page: D().state.page, want_page: s.page, step_text: $("tour-step").textContent, title: $("tour-h").textContent,
                   text_len: $("tour-text").textContent.length, focus_in_panel: box.contains(document.activeElement), focus_id: document.activeElement.id,
                   target: target ? (target.id || target.className) : null, ring_visible: !ring.hidden,
                   ring_covers_target: !!(tr && !ring.hidden && rr.l <= tr.l + 1 && rr.t <= tr.t + 1 && rr.r >= tr.r - 1 && rr.b >= tr.b - 1),
                   target_in_view: !!(tr && tr.b > 0 && tr.t < vh && tr.r > 0 && tr.l < vw),
                   target_top_visible: !!(tr && tr.t >= 0 && tr.t < vh),
                   panel_in_view: br.l >= -1 && br.t >= -1 && br.r <= vw + 1 && br.b <= vh + 1, panel_visible: !box.hidden,
                   overlap_share: tr && tr.w * tr.h > 0 ? Math.round(1000 * overlap(br, tr) / (tr.w * tr.h)) / 1000 : null,
                   target_area_share: tr ? Math.round(1000 * tr.w * tr.h / (vw * vh)) / 1000 : null,
                   back_disabled: $("tour-back").disabled, next_shown: !$("tour-next").hidden, finish_shown: !$("tour-finish").hidden,
                   restart_shown: !$("tour-restart").hidden, skip_shown: shown($("tour-skip")), close_shown: shown($("tour-close")),
                   progress: {now: $("tour-bar").getAttribute("aria-valuenow"), max: $("tour-bar").getAttribute("aria-valuemax"), fill: $("tour-fill").style.width},
                   try_label: shown($("tour-try")) ? $("tour-try").textContent : null, missing_note: !$("tour-missing").hidden, sheet: box.classList.contains("sheet")};
      if (s.action) {
        const vBefore = JSON.stringify(D().view), sBefore = JSON.stringify(D().state);
        $("tour-try").click(); await settle(400);
        rec.try_result = {done_text: $("tour-done").textContent, try_disabled: $("tour-try").disabled, school: D().state.school, line: D().view.scatter_line,
                          schools: D().view.trend_schools.length, grouping: D().view.trend_grouping, coef: D().view.coef_figure,
                          changed: JSON.stringify(D().view) !== vBefore || JSON.stringify(D().state) !== sBefore, page: D().state.page};
      }
      R.tour.steps.push(rec);
      if (i < steps.length - 1) { $("tour-next").click(); await settle(250); }
    }
    // Back from the last step, then forward again with the arrow keys sent to the focused tour panel
    $("tour-back").click(); await settle(250);
    R.tour.back = {step: $("tour-step").textContent, page: D().state.page};
    $("tour-h").focus(); key("ArrowRight"); await settle(250);
    R.tour.arrow_right = {step: $("tour-step").textContent};
    $("tour-h").focus(); key("ArrowLeft"); await settle(250);
    R.tour.arrow_left = {step: $("tour-step").textContent};
    $("tour-h").focus(); key("ArrowRight"); await settle(250);
    R.tour.history_added = history.length - histBefore;
    // Finish restores the starting state and returns focus to the start button
    $("tour-finish").click(); await settle(400);
    R.tour.finish = {hidden: $("tour").hidden, ring_hidden: $("tour-ring").hidden, restored: snapState() === before, hash_restored: location.hash === hashBefore,
                     focus: document.activeElement.id, message: $("active").textContent, scroll: window.scrollY};
    // Escape from a middle step (focus on the page, not the panel), Skip, Close, and the Restart button
    const ends = {};
    for (const how of ["escape", "skip", "close", "escape_in_select"]) {
      $("tour-start").click(); await settle(300);
      $("tour-next").click(); await settle(200); $("tour-next").click(); await settle(200); $("tour-next").click(); await settle(250);
      const mid = {step: $("tour-step").textContent, page: D().state.page};
      if (how === "escape") { document.body.focus(); key("Escape", document.body); }
      else if (how === "skip") $("tour-skip").click();
      else if (how === "close") $("tour-close").click();
      else { const sel = $("f-year"); sel.focus(); key("Escape", sel); }
      await settle(400);
      ends[how] = {mid: mid, hidden: $("tour").hidden, restored: snapState() === before, page: D().state.page, focus: document.activeElement.id};
    }
    R.tour.ends = ends;
    $("tour-start").click(); await settle(300);
    for (let i = 0; i < steps.length - 1; i++) { $("tour-next").click(); await settle(180); }
    if (D().state.page === "geography") await wait(600);
    $("tour-restart").click(); await settle(300);
    R.tour.restart = {step: $("tour-step").textContent, page: D().state.page, visible: !$("tour").hidden};
    $("tour-close").click(); await settle(400);
    R.tour.after_restart_close = {restored: snapState() === before};
    // the tour never blocks the page: the outline lets clicks through and a page control still works while the tour is open
    $("tour-start").click(); await settle(300);
    R.tour.ring_pointer_events = getComputedStyle($("tour-ring")).pointerEvents;
    R.tour.modal = $("tour").getAttribute("aria-modal");
    const navBtn = document.querySelector('#nav button[data-page="methods"]');
    R.tour.page_usable = navBtn ? (shown(navBtn) || window.innerWidth <= 900) : null;
    $("tour-close").click(); await settle(400);

    // ---------------- 2. saved-views panel ----------------
    await D().setState({page: "socioeconomic"}); await settle();
    const P = {};
    P.initial = {collapsed: $("sv-body").hidden, expanded: $("sv-toggle").getAttribute("aria-expanded"), count: $("sv-count").textContent};
    if (window.innerWidth <= 900) { $("menu-btn").click(); await settle(300); }
    P.toggle_visible = shown($("sv-toggle"));
    $("sv-toggle").click(); await settle();
    P.opened = {body: !$("sv-body").hidden, expanded: $("sv-toggle").getAttribute("aria-expanded"), focus: document.activeElement.id,
                save_disabled: $("sv-save").disabled, clear_disabled: $("sv-clear").disabled, open_disabled: $("sv-open").disabled,
                delete_disabled: $("sv-delete").disabled, list_disabled: $("sv-list").disabled, list_text: $("sv-list").textContent};
    const type = async v => { $("sv-name").value = v; $("sv-name").dispatchEvent(new Event("input", {bubbles: true})); await settle(80); };
    await type("   ");
    P.whitespace = {save_disabled: $("sv-save").disabled};
    await type("draft name");
    P.typed = {save_disabled: $("sv-save").disabled, clear_disabled: $("sv-clear").disabled, hint: $("sv-hint").textContent};
    $("sv-name").focus(); key("Escape", $("sv-name")); await settle();
    P.escape_clears = {value: $("sv-name").value, body_open: !$("sv-body").hidden, saved: Object.keys(D().savedViews()), status: $("sv-status").textContent, focus: document.activeElement.id};
    key("Escape", $("sv-name")); await settle();
    P.escape_closes = {body_hidden: $("sv-body").hidden, expanded: $("sv-toggle").getAttribute("aria-expanded"), focus: document.activeElement.id,
                       menu_still_open: document.body.classList.contains("menu-open")};
    $("sv-toggle").click(); await settle();
    await type("draft two"); $("sv-clear").click(); await settle();
    P.clear_button = {value: $("sv-name").value, saved: Object.keys(D().savedViews()), status: $("sv-status").textContent, focus: document.activeElement.id};
    await type("Tour test view"); $("sv-save").click(); await settle();
    P.saved = {names: Object.keys(D().savedViews()), status: $("sv-status").textContent, count: $("sv-count").textContent, value: $("sv-name").value,
               open_disabled: $("sv-open").disabled, delete_disabled: $("sv-delete").disabled, save_disabled: $("sv-save").disabled};
    await type("Tour test view");
    P.duplicate = {label: $("sv-save").textContent, hint: $("sv-hint").textContent};
    await type("Second view"); key("Enter", $("sv-name")); await settle();
    P.enter_saves = {names: Object.keys(D().savedViews()).sort(), count: $("sv-count").textContent};
    $("sv-list").value = "Second view"; $("sv-delete").click(); await settle();
    P.deleted = {names: Object.keys(D().savedViews()), status: $("sv-status").textContent, undo: !!$("sv-undo"), focus: document.activeElement.id};
    $("sv-undo").click(); await settle();
    P.undo = {names: Object.keys(D().savedViews()).sort(), status: $("sv-status").textContent};
    for (const n of ["Second view", "Tour test view"]) { $("sv-list").value = n; $("sv-delete").click(); await settle(); }
    P.all_deleted = {names: Object.keys(D().savedViews()), open_disabled: $("sv-open").disabled, delete_disabled: $("sv-delete").disabled,
                     list_disabled: $("sv-list").disabled, count: $("sv-count").textContent, focus: document.activeElement.id};
    $("sv-close").click(); await settle();
    P.close_button = {body_hidden: $("sv-body").hidden, expanded: $("sv-toggle").getAttribute("aria-expanded"), focus: document.activeElement.id};
    P.labels = {toggle: $("sv-toggle").textContent.trim(), close: $("sv-close").getAttribute("aria-label"), clear: $("sv-clear").getAttribute("aria-label"),
                name_label: ($("sv-name").labels[0] || {}).textContent || null, list_label: ($("sv-list").labels[0] || {}).textContent || null};
    if (document.body.classList.contains("menu-open")) { key("Escape", document.body); await settle(300); }
    P.menu_closed_after = !document.body.classList.contains("menu-open");
    R.saved = P;

    // ---------------- 3. neighborhood context on Explore Schools (local version only) ----------------
    if (D().payload.data.tract_context) {
      await D().setState({page: "geography", school: T.tract_school}); await settle(900);
      await Promise.resolve(D().map.ready); await settle(300);
      // Section 6.8 final refinement: the school's neighborhood figures are inside the map's School profile (same-origin frame)
      const tbl = $("tract-table"), mini = D().map.win ? D().map.win.document.getElementById("dash-nbhd") : null;
      R.tract = {view: !!$("view-tract"), rows: tbl ? Array.from(tbl.querySelectorAll("tbody tr")).map(r => ({school: r.dataset.school,
                   cells: Array.from(r.querySelectorAll("td")).map(c => c.textContent)})) : [],
                 mini: mini ? mini.textContent : null, mini_school: mini ? mini.dataset.school : null,
                 compare_open: $("tract-compare") ? $("tract-compare").open : null, badge: ($("view-tract") || document.body).querySelector(".badge") ? $("view-tract").querySelector(".badge").textContent : null};
      await D().setState({school: null}); await settle();
    }
    R.scroll_width = document.documentElement.scrollWidth; R.client_width = document.documentElement.clientWidth;
    R.done = true;
  } catch (e) {
    R.errors.push("harness: " + String(e && e.stack || e));
    R.done = true;
  }
  out();
})();
