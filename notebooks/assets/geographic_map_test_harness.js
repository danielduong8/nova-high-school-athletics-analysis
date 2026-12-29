// Section 6.6 rendered-interaction test harness (notebooks/assets/geographic_map_test_harness.js).
// Method-only: holds no data. The notebook inserts it, with a JSON test specification, into a COPY of the
// map page in the git-ignored interaction_tests/ folder and opens that copy in headless Chrome (--dump-dom).
// It drives the page through its real controls (selects, sport buttons, search box, table buttons) and
// synthetic mouse events at the rendered marker positions, then records what the browser rendered.
// It judges nothing itself: the notebook compares the record with values computed independently in Python.
(async function () {
  "use strict";
  const R = {errors: [], network: [], initial: null, states: [], parity: [], searches: [], clicks: [], area_hover: [], compares: [],
             table_open: null, clear: null, empty: null, a11y: null, done: false};
  window.addEventListener("error", e => R.errors.push(String(e.message)));
  const out = () => {
    const el = document.createElement("script");
    el.type = "application/json"; el.id = "nova-test-results";
    el.textContent = btoa(unescape(encodeURIComponent(JSON.stringify(R))));
    document.body.appendChild(el);
    document.body.dataset.testsDone = "1";
  };
  try {
    await window.NOVA_MAP.ready;
    const T = JSON.parse(document.getElementById("nova-test-spec").textContent);
    const gd = document.getElementById("map");
    const $ = id => document.getElementById(id);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const snap = () => { const s = window.NOVA_MAP.state; return {metric: s.metric, sport: s.sport, year: s.year, division: s.division, size: s.size,
                                                                  selected: s.selected, compare: s.compare.slice()}; };
    R.initial = {hash: location.hash, state: snap()};
    const summary = () => ({
      data: gd.data.map(t => ({name: t.name, mode: t.mode, n: (t.x || []).length, customdata: t.customdata || null, hovertext: t.hovertext || null,
                               fillcolor: t.fillcolor || null, opacity: t.opacity === undefined ? null : t.opacity,
                               marker: t.marker ? {color: t.marker.color === undefined ? null : t.marker.color, size: t.marker.size === undefined ? null : t.marker.size,
                                                   symbol: t.marker.symbol === undefined ? null : t.marker.symbol} : null})),
      xrange: gd.layout.xaxis.range.slice(), yrange: gd.layout.yaxis.range.slice(),
      annotations: (gd.layout.annotations || []).map(a => a.text),
      legend: Array.from(document.querySelectorAll("#map .legend .traces .legendtext")).map(e => e.textContent),
      colorbar_text: Array.from(document.querySelectorAll("#map .colorbar text")).map(e => e.textContent),
      colorbar_present: document.querySelectorAll("#map .colorbar").length,
      point_fills: Array.from(document.querySelectorAll("#map .scatterlayer .trace")).map(tr => Array.from(tr.querySelectorAll(".points path.point")).map(p => p.style.fill)),
      status: $("status").textContent, measure: $("measure-info").textContent, size_info: $("size-info").textContent,
      table: Array.from(document.querySelectorAll("#table-wrap tbody tr")).map(tr => Array.from(tr.cells).slice(0, 3).map(c => c.textContent)),
      controls: {metric: $("sel-metric").value, year: $("sel-year").value, size: $("sel-size").value, division: $("sel-division").value,
                 sport: (Array.from(document.querySelectorAll("#sport-buttons button")).find(b => b.getAttribute("aria-pressed") === "true") || {}).dataset?.sport},
      hash: location.hash, state: snap()});
    async function applyUI(st) {
      const b = document.querySelector('#sport-buttons button[data-sport="' + st.sport + '"]');
      if (b.getAttribute("aria-pressed") !== "true") { b.click(); await wait(40); }
      for (const [id, val] of [["sel-metric", st.metric], ["sel-year", st.year], ["sel-size", st.size], ["sel-division", st.division]]) {
        const el = $(id);
        if (el.value !== val) { el.value = val; el.dispatchEvent(new Event("change", {bubbles: true})); await wait(40); }
      }
    }
    function pixel(lon, lat) {
      const fl = gd._fullLayout, rect = gd.getBoundingClientRect();
      return [rect.left + fl.xaxis._offset + fl.xaxis.l2p(lon), rect.top + fl.yaxis._offset + fl.yaxis.l2p(lat)];
    }
    function mouse(type, x, y) {
      const el = document.elementFromPoint(x, y);
      if (!el) return null;
      el.dispatchEvent(new MouseEvent(type, {bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, button: 0,
                                             buttons: type === "mousedown" ? 1 : 0}));
      return el.getAttribute("class") || el.tagName;
    }
    const hoverText = () => Array.from(document.querySelectorAll("#map .hoverlayer .hovertext")).map(e => e.textContent);

    // 1. filter states driven through the real controls
    for (const st of T.states) {
      await applyUI(st);
      R.states.push({spec: st, rendered: summary()});
    }
    // 2. the page's figure builder on states that include selections and comparisons (pure function, for Python parity)
    for (const st of T.parity) R.parity.push({spec: st, figure: JSON.parse(JSON.stringify(window.NOVA_MAP.buildFigure(st)))});
    // 3. search box: Enter key, and choosing an entry from the list (change event)
    await applyUI(T.search_state);
    for (const q of T.searches) {
      window.NOVA_MAP.setState({selected: null, division: q.division || "all"});
      await wait(20);
      const box = $("search");
      box.value = q.text;
      if (q.how === "enter") box.dispatchEvent(new KeyboardEvent("keydown", {key: "Enter", bubbles: true}));
      else box.dispatchEvent(new Event("change", {bubbles: true}));
      await wait(40);
      R.searches.push({spec: q, selected: window.NOVA_MAP.state.selected, division: window.NOVA_MAP.state.division, status: $("status").textContent,
                       profile_title: ($("profile").querySelector("h3") || {}).textContent || null});
    }
    // 4. mouse: hover over a rendered marker, then click it
    for (const c of T.clicks) {
      await applyUI(c.state);
      window.NOVA_MAP.setState({selected: null, compare: [null, null]});
      await wait(450);                                   // more than Plotly's double-click window, so each click is a single click
      const [x, y] = pixel(c.lon, c.lat);
      const fl = gd._fullLayout, rect = gd.getBoundingClientRect();
      const plot_area = [rect.left + fl.xaxis._offset, rect.top + fl.yaxis._offset, fl.xaxis._length, fl.yaxis._length];
      const ranges = {x: fl.xaxis.range.slice(), y: fl.yaxis.range.slice(), layout_x: gd.layout.xaxis.range.slice(), layout_y: gd.layout.yaxis.range.slice()};
      const target = mouse("mousemove", x, y);
      await wait(120);
      const hover = hoverText();
      mouse("mousedown", x, y); mouse("mouseup", x, y); mouse("click", x, y);
      await wait(120);
      R.clicks.push({spec: c, target, hover, pixel: [x, y], plot_area, ranges, viewport: [window.innerWidth, window.innerHeight], selected: window.NOVA_MAP.state.selected, profile_title: ($("profile").querySelector("h3") || {}).textContent || null,
                     profile_text: $("profile").textContent, annotations: (gd.layout.annotations || []).map(a => a.text)});
      mouse("mousemove", 5, 5);
      await wait(60);
    }
    // 5. hover over an area (a point inside a division away from schools) when an area measure is shown
    for (const h of T.area_hovers) {
      await applyUI(h.state);
      const [x, y] = pixel(h.lon, h.lat);
      mouse("mousemove", x, y);
      await wait(120);
      R.area_hover.push({spec: h, hover: hoverText()});
      mouse("mousemove", 5, 5);
      await wait(60);
    }
    // 6. comparison selects
    for (const c of T.compares) {
      await applyUI(c.state);
      for (const [id, val] of [["sel-cmp-a", c.a], ["sel-cmp-b", c.b]]) { $(id).value = val; $(id).dispatchEvent(new Event("change", {bubbles: true})); await wait(40); }
      R.compares.push({spec: c, state: snap(), rows: Array.from(document.querySelectorAll("#compare tbody tr")).map(tr => Array.from(tr.cells).map(td => td.textContent)),
                       header: Array.from(document.querySelectorAll("#compare thead th")).map(th => th.textContent),
                       annotations: (gd.layout.annotations || []).map(a => a.text)});
    }
    // 7. table view: the "Open" button of a row opens that profile (keyboard-accessible route to every profile)
    {
      window.NOVA_MAP.setState({selected: null, compare: [null, null], division: T.table_open.division});
      $("table-panel").open = true;                     // the table view is collapsed until the reader opens it
      await wait(40);
      const btn = document.querySelector('#table-wrap button[data-profile="' + T.table_open.id + '"]');
      btn.focus();
      const focused = document.activeElement === btn;
      btn.click();
      await wait(40);
      R.table_open = {spec: T.table_open, focused, selected: window.NOVA_MAP.state.selected, profile_title: ($("profile").querySelector("h3") || {}).textContent || null};
    }
    // 8. clear button
    $("btn-clear").click();
    await wait(40);
    R.clear = {state: snap(), profile: $("profile").textContent, compare: $("compare").textContent};
    // 9. an empty combination, made synthetically: every value of one layer removed in the page's copy of the data, then restored
    {
      const e = T.empty;
      const lay = window.NOVA_MAP.payload.layers[e.metric][e.key][e.year];
      const backup = JSON.parse(JSON.stringify(lay));
      for (let i = 0; i < lay.v.length; i++) { lay.v[i] = null; lay.t[i] = null; lay.c[i] = null; lay.k[i] = null; lay.f[i] = null; lay.r[i] = e.reason; }
      await window.NOVA_MAP.setState({metric: e.metric, year: e.year, sport: e.sport, division: "all", size: "none", selected: null, compare: [null, null]});
      R.empty = {rendered: summary()};
      Object.assign(lay, backup);
      await window.NOVA_MAP.setState({metric: T.states[0].metric});
    }
    // 10. accessibility basics: every control has a visible or programmatic name and takes keyboard focus
    {
      const controls = Array.from(document.querySelectorAll("select, input, button"));
      const named = el => (el.id && document.querySelector('label[for="' + el.id + '"]')) || el.getAttribute("aria-label") ||
                          el.closest("[aria-labelledby]") || (el.tagName === "BUTTON" && el.textContent.trim());
      $("table-panel").open = true;
      const focusable = el => { el.focus(); return document.activeElement === el; };
      R.a11y = {controls: controls.length, unnamed: controls.filter(c => !named(c)).map(c => c.id || c.outerHTML.slice(0, 60)),
                not_focusable: controls.filter(c => !focusable(c)).map(c => c.id || c.outerHTML.slice(0, 60)),
                lang: document.documentElement.lang, headings: Array.from(document.querySelectorAll("h1, h2, h3")).map(h => h.tagName).slice(0, 8),
                map_label: gd.getAttribute("aria-label"), live_regions: document.querySelectorAll("[aria-live]").length,
                notes_visible: $("notes").offsetHeight > 0, notes: $("notes").children.length};
    }
    R.network = performance.getEntriesByType("resource").map(e => e.name);
    R.done = true;
  } catch (err) {
    R.errors.push("harness: " + (err && err.stack ? err.stack : String(err)));
  }
  out();
})();
