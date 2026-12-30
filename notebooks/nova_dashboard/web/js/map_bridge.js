// map_bridge.js: embeds the Section 6.6 map page and links it to the dashboard (Section 6.7; Section 6.8 presentation layer).
// Section 6.8 de-duplication: the payload carries the 6.6 page with its inlined Plotly.js replaced by a marker; the page is
// rebuilt here by putting back the dashboard's own copy of the same Plotly.js release. The rebuilt text is byte-identical to
// geographic_map_local.html (SHA-256 checked in Python and again in the browser tests). It runs in a same-origin frame
// (srcdoc), so the dashboard can call its API (NOVA_MAP.setState) and read its state. No map logic is duplicated here.
// The presentation layer only adds styles and, on narrow screens, smaller division-name text after each map draw: it never
// changes a coordinate, boundary, value, colour scale or marker.
"use strict";
const MAPB = {frame: null, win: null, ready: null, syncing: false, observer: null, error: null, presenting: false, narrowApplied: null};
// Inside a srcdoc frame the 6.6 page's address-bar update (history.replaceState with "#...") resolves against the dashboard's
// file address and is refused by the browser, which would stop the page's start-up. This shim, inserted before the page's own
// scripts, turns that one call into a no-op when it is refused; the dashboard keeps the state instead. Nothing else is changed.
const MAP_SHIM = '<script data-dashboard-shim="1">(function(){var r=history.replaceState.bind(history);history.replaceState=function(a,b,c){try{return r(a,b,c);}catch(e){return undefined;}};})();<\/script>';
let MAP_HTML_CACHE = null;
function mapHtml() {
  // the validated 6.6 page text: given whole (older payloads) or rebuilt from the template and the dashboard's Plotly.js
  if (MAP_HTML_CACHE !== null) return MAP_HTML_CACHE;
  if (P.map.html) return (MAP_HTML_CACHE = P.map.html);
  const t = P.map.template, mk = P.map.plotly_marker, i = t.indexOf(mk);
  MAP_HTML_CACHE = i < 0 ? t : t.slice(0, i) + document.getElementById("plotly-src").textContent + t.slice(i + mk.length);
  return MAP_HTML_CACHE;
}
function mapDocument() {
  const h = mapHtml(), i = h.indexOf("<head>");
  return i < 0 ? h : h.slice(0, i + 6) + MAP_SHIM + h.slice(i + 6);
}
// presentation only: the dashboard header carries the title and banner; sport, season and division follow the dashboard filter
// panel (one place to set them); controls get touch-sized targets; the map is shorter on phones.
const MAP_CSS = "html { overflow-x: hidden; } #banner, #title, #subtitle { display: none !important; } .wrap { padding: 4px 0 8px !important; max-width: none !important; }" +
  "body { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, 'DejaVu Sans', Arial, sans-serif !important; }" +
  ".control:has(#sport-buttons), .control:has(#sel-year), .control:has(#sel-division) { display: none !important; }" +
  "select, input[type=search], button { min-height: 44px; border-radius: 8px !important; }" +
  ".layout > * { min-width: 0; } #table-wrap, #compare, #profile, #measure-info { overflow-x: auto; max-width: 100%; } @media (max-width: 1100px) { .layout { grid-template-columns: minmax(0, 1fr) !important; } }" +
  ".controls { border-radius: 10px !important; } .panel { border-radius: 10px !important; } #map { border-radius: 10px !important; }" +
  "@media (max-width: 700px) { #map { height: 480px !important; } .control { min-width: 0 !important; flex: 1 1 100% !important; } .layout { gap: 10px !important; }" +
  " dl.kv { grid-template-columns: 1fr 1fr !important; } .sizelegend svg { max-width: 100%; height: auto; } }" +
  // Section 6.8 final refinement: the neighborhood-context section added to the School profile (see profileAugment below)
  "#dash-nbhd { margin: 12px 0; padding: 6px 12px 10px; border: 1px solid #99D5CF; border-radius: 10px; background: #F3FAF9; }" +
  "#dash-nbhd h3 { margin: 6px 0 4px !important; } #dash-nbhd h4 { font-size: 14px; margin: 12px 0 4px; } #dash-nbhd .note { color: #3E4C59; }" +
  "#dash-nbhd .row { display: flex; flex-wrap: wrap; gap: 8px; margin: 6px 0; } #dash-nbhd button { padding: 6px 12px; border: 1px solid #147D80; background: #fff; color: #0B5E61; font-weight: bold; cursor: pointer; }" +
  "#dash-nbhd button[aria-pressed=true] { background: #147D80; color: #fff; } #dash-nbhd button:focus-visible { outline: 3px solid #1F2933; outline-offset: 2px; }" +
  "#dash-nbhd .swatch { display: inline-block; width: 14px; height: 10px; background: rgba(20,125,128,0.18); border: 2px solid #0B5E61; vertical-align: middle; margin-right: 4px; }";
function mapYear(st) { return st.year === "all" ? OPT.years[OPT.years.length - 1] : st.year; }
function mapCreate(container) {
  if (MAPB.frame) return MAPB.ready;
  const f = el("iframe", {class: "mapframe", id: "map-frame", title: "Interactive map of the study schools (Section 6.6 map)", loading: "eager"});
  container.appendChild(f);
  MAPB.frame = f;
  MAPB.ready = new Promise(resolve => {
    f.addEventListener("load", () => {
      const w = f.contentWindow;
      MAPB.win = w;
      const css = w.document.createElement("style");
      css.setAttribute("data-dashboard-style", "1");
      css.textContent = MAP_CSS;
      w.document.head.appendChild(css);
      if (!w.NOVA_MAP) { MAPB.error = "The map could not start in this browser."; container.insertAdjacentHTML("beforeend", '<p class="empty">' + MAPB.error + "</p>"); resolve(null); return; }
      Promise.resolve(w.NOVA_MAP.ready).then(() => {
        const busy = $("map-busy"); if (busy) busy.remove();
        MAPB.observer = new w.MutationObserver(() => { mapHook(); mapPull(); });
        MAPB.observer.observe(w.document.getElementById("status"), {childList: true, characterData: true, subtree: true});
        const gd = w.document.getElementById("map");
        mapHook();
        // the School profile is rewritten by the 6.6 page on every render; the neighborhood section is added after each rewrite
        MAPB.profObs = new w.MutationObserver(() => profileAugment());
        MAPB.profObs.observe(w.document.getElementById("profile"), {childList: true});
        profileAugment();
        const ro = new w.ResizeObserver(() => { mapFit(); });
        ro.observe(w.document.body);
        if (w.Plotly && w.Plotly.Plots) w.Plotly.Plots.resize(gd);
        mapPresent(); mapFit();
        resolve(w);
      });
    }, {once: true});
    f.srcdoc = mapDocument();
  });
  return MAPB.ready;
}
function mapPresent() {
  // Narrow frames (< 560 px): the 6.6 figure was laid out for wide screens, so its labels and legend are clipped at the edge.
  // Presentation-only changes, re-applied after every map draw and undone when the frame is wide again:
  //   - division-name text 10 px instead of 13 px; the two arrowed city labels sit up-left / down-left of their point;
  //   - the scale-bar caption is right-anchored at the same point;
  //   - the in-plot legend (whose items cannot wrap) is replaced by an HTML legend below the map, built from the same trace
  //     names, colours and marker symbols.
  // No coordinate, boundary, value, colour scale, marker or trace is changed.
  const w = MAPB.win;
  if (!w || MAPB.presenting) return;
  const gd = w.document.getElementById("map");
  if (!gd || !gd.data || !gd.layout) return;
  const narrow = gd.clientWidth < 560;
  const ti = gd.data.findIndex(t => t.name === "division names");
  const anns = gd.layout.annotations || [];
  const want = narrow ? 10 : 13, curT = ti >= 0 && gd.data[ti].textfont ? gd.data[ti].textfont.size : null;
  const isScale = a => /miles/.test(String(a.text || ""));
  const needs = (ti >= 0 && curT !== want) || anns.some(a => (a.showarrow && (narrow ? a.ax > 0 || a.font.size !== 10 : a._dash_orig && (a.ax !== a._dash_orig.ax))) ||
                                                              (isScale(a) && (narrow ? a.xanchor !== "right" : a._dash_orig && a.xanchor !== a._dash_orig.xanchor)))
                || (narrow ? gd.layout.showlegend !== false : MAPB.legendHidden);
  legendHtml(gd, narrow);
  if (!needs) return;
  MAPB.presenting = true;
  const upd = {}, jobs = [];
  anns.forEach((a, i) => {
    if (!a.showarrow && !isScale(a)) return;
    if (!a._dash_orig) a._dash_orig = {ax: a.ax, ay: a.ay, size: a.font ? a.font.size : 12, xanchor: a.xanchor};
    const o = a._dash_orig;
    if (a.showarrow) {
      upd["annotations[" + i + "].ax"] = narrow ? -34 : o.ax; upd["annotations[" + i + "].ay"] = narrow ? (o.ay < 0 ? -44 : 44) : o.ay;
      upd["annotations[" + i + "].font.size"] = narrow ? 10 : o.size;
    } else {
      upd["annotations[" + i + "].xanchor"] = narrow ? "right" : (o.xanchor || "auto"); upd["annotations[" + i + "].font.size"] = narrow ? 10 : o.size;
    }
  });
  if (narrow) { upd.showlegend = false; if (MAPB.marginB === undefined) MAPB.marginB = gd.layout.margin.b; upd["margin.b"] = 8; MAPB.legendHidden = true; }
  else if (MAPB.legendHidden) { upd.showlegend = true; upd["margin.b"] = MAPB.marginB; MAPB.legendHidden = false; }
  if (ti >= 0 && curT !== want) jobs.push(w.Plotly.restyle(gd, {"textfont.size": want}, [ti]));
  if (Object.keys(upd).length) jobs.push(w.Plotly.relayout(gd, upd));
  Promise.all(jobs).finally(() => { MAPB.presenting = false; mapFit(); });
}
function legendHtml(gd, narrow) {
  const d = MAPB.win.document;
  let box = d.getElementById("dash-legend");
  if (!narrow) { if (box) box.remove(); return; }
  if (!box) { box = d.createElement("ul"); box.id = "dash-legend"; box.setAttribute("aria-label", "Map legend");
              box.style.cssText = "list-style:none;margin:6px 0 10px;padding:8px 10px;border:1px solid #CBD2D9;border-radius:10px;font-size:13px;display:grid;gap:4px;";
              gd.insertAdjacentElement("afterend", box); }
  const items = gd.data.filter(t => t.showlegend !== false && t.name && t.type === "scatter" && t.marker && (t.x || []).length !== 0);
  const sym = t => { const m = t.marker, c = Array.isArray(m.color) ? m.color.find(Boolean) || "#52606D" : (m.color || "#52606D"), open = /open/.test(String(m.symbol || "")),
                           lc = (m.line && m.line.color && !Array.isArray(m.line.color)) ? m.line.color : c;
    return '<svg width="16" height="16" aria-hidden="true" style="flex:0 0 16px"><circle cx="8" cy="8" r="6" fill="' + (open ? "none" : esc(c)) + '" stroke="' + esc(lc) + '" stroke-width="2"/></svg>'; };
  const html = items.map(t => '<li style="display:flex;gap:8px;align-items:flex-start">' + sym(t) + "<span>" + esc(t.name) + "</span></li>").join("");
  if (box.innerHTML !== html) box.innerHTML = html;
}
function mapFit() {
  if (!MAPB.frame || !MAPB.win) return;
  const h = (MAPB.win.document.documentElement.scrollHeight + 4) + "px";
  if (MAPB.frame.style.height === h) return;
  MAPB.frame.style.height = h;
  // Section 6.8 final refinement: an open guided tour re-places its outline at once when the map frame changes height
  // (for example when a School profile with its neighborhood section is drawn); its 400 ms timer stays as a fallback
  if (typeof tourQueue === "function") tourQueue();
}
function mapPush(st) {
  // dashboard -> map: sport, season (latest season when "All seasons"), division and highlighted school
  if (!MAPB.win || !MAPB.win.NOVA_MAP) return Promise.resolve();
  const M = MAPB.win.NOVA_MAP, s = M.state;
  const want = {sport: st.sport, year: mapYear(st), division: st.division, selected: st.school};
  const patch = {};
  for (const k of Object.keys(want)) if (s[k] !== want[k]) patch[k] = want[k];
  if (!Object.keys(patch).length) return Promise.resolve();
  MAPB.syncing = true;
  return Promise.resolve(M.setState(patch)).finally(() => { MAPB.syncing = false; mapHook(); });
}
function mapPull() {
  // map -> dashboard: a choice made inside the map (clicked or searched school; scripted sport, season or division) updates the dashboard
  if (MAPB.syncing || !MAPB.win) return;
  const s = MAPB.win.NOVA_MAP.state, patch = {};
  if (s.sport !== STATE.sport) patch.sport = s.sport;
  if (s.year !== mapYear(STATE)) patch.year = s.year;
  if (s.division !== STATE.division) patch.division = s.division;
  if (s.selected !== STATE.school) patch.school = s.selected;
  if (Object.keys(patch).length) setState(patch, {from: "map"});
  mapFit();
}

// Section 6.8 final refinement: the 6.6 page redraws a new division view with Plotly.newPlot, which discards the graph's event
// listeners (it re-adds only its own click handler). The dashboard's after-draw hooks are therefore attached again whenever
// they are missing from the graph's listener store, and run once in the next frame in case that draw has already finished.
function mapHook() {
  const w = MAPB.win, gd = w ? w.document.getElementById("map") : null;
  if (!gd || !gd.on) return;
  const ls = gd._ev && typeof gd._ev.listeners === "function" ? gd._ev.listeners("plotly_afterplot") : null;
  if (ls ? ls.includes(boundarySync) : MAPB.hooked === gd) return;
  gd.on("plotly_afterplot", mapPresent);
  gd.on("plotly_afterplot", boundarySync);
  MAPB.hooked = gd;
  w.requestAnimationFrame(() => { mapPresent(); boundarySync(); });
}
// ---------- Section 6.8 final refinement: neighborhood context and attendance boundary inside the map's School profile ----------
// The 6.6 page writes its School profile afresh on every render (innerHTML). A MutationObserver then adds one section, keyed
// by the selected school's NCES id, immediately after "School measures" and before the sport results. The observer runs
// before the browser paints, and a section whose school differs from the map's selection is always replaced, so a previous
// school's figures are never shown. Values come from the dashboard payload (the validated tract table), looked up by id.
function nbhdRow(label, value, note) {
  return "<dt>" + esc(label) + "</dt><dd>" + esc(value) + (note ? '<div class="note">' + esc(note) + "</div>" : "") + "</dd>";
}
function nbhdIncome(r) {
  if (r.income_coded === "top") return ["$250,000+", "Top-coded by the Census Bureau: the median is $250,000 or more; no exact value or margin of error is published."];
  if (r.income_coded === "bottom") return ["$2,500 or less", "Bottom-coded by the Census Bureau; no exact value or margin of error is published."];
  if (r.income === null || r.income === undefined) return ["Not available", r.income_note || "no value published"];
  return ["$" + int(r.income), r.income_moe !== null ? "90% margin of error: ± $" + int(r.income_moe) : "no margin of error published"];
}
function nbhdRate(r, m) {
  const v = r[m], moe = r[m + "_moe"];
  if (v === null || v === undefined) return ["Not available", r[m + "_note"] || "no value published"];
  return [num(v, 1) + "%", moe !== null ? "90% margin of error: ± " + num(moe, 1) + " percentage points (approximate, from published counts)" : "no margin of error published"];
}
function nbhdHtml(id) {
  const T = TXT.tract_text, r = DATA.tract_context ? DATA.tract_context.schools[id] : null;
  let h = "<h3 id='dash-nbhd-h'>Neighborhood context</h3>";
  if (!r) h += "<p class='note'>No census tract figures are available for this school.</p>";
  else {
    const inc = nbhdIncome(r), pov = nbhdRate(r, "poverty"), ch = nbhdRate(r, "child");
    h += "<p class='note'>" + esc(T.profile_note) + "</p><dl class='kv'>" +
      nbhdRow("Census tract", r.tract_name) + nbhdRow("Jurisdiction", r.county + ", Virginia") +
      nbhdRow("Median household income", inc[0], inc[1]) + nbhdRow("Poverty rate", pov[0], pov[1]) + nbhdRow("Child poverty rate (under 18)", ch[0], ch[1]) +
      nbhdRow("Estimates", T.estimates) + "</dl>" +
      (r.shared > 1 ? "<p class='note'>This tract contains " + r.shared + " study schools, which therefore show the same figures.</p>" : "") +
      "<p class='note'>" + esc(T.area_note) + "</p>" +
      "<div class='row'><button type='button' id='dash-nbhd-all'>Compare all schools' neighborhoods</button></div>";
  }
  return h + boundaryHtml(id);
}
function boundaryHtml(id) {
  const A = DATA.attendance;
  if (!A) return "";
  const T = A.text, b = A.schools[id];
  let h = "<h4 id='dash-bnd-h'>" + esc(T.title) + "</h4>";
  if (!b) return h + "<p class='note' id='dash-bnd-none'>" + esc(A.none[id] || "No verified attendance boundary is available for this school.") + "</p>";
  return h + "<p class='note'>" + esc(T.vintage) + "</p><div class='row'><button type='button' id='dash-bnd-btn' aria-pressed='" + String(!!MAPB.bndOn) + "'>" +
    esc(MAPB.bndOn ? T.hide : T.show) + "</button></div><p class='note'><span class='swatch' aria-hidden='true'></span>" + esc(T.drawn) + "</p>" +
    "<p class='note'>" + esc(T.students) + "</p><p class='note'>" + esc(T.source) + "</p>";
}
function profileAugment() {
  const w = MAPB.win;
  if (!w || !w.NOVA_MAP) return;
  const d = w.document, box = d.getElementById("profile"), id = w.NOVA_MAP.state.selected, cur = d.getElementById("dash-nbhd");
  if (!box) return;
  if (id === null || id === undefined) { if (cur) cur.remove(); return; }
  if (cur && cur.dataset.school === id && box.contains(cur)) return;
  if (cur) cur.remove();
  const sec = d.createElement("section");
  sec.id = "dash-nbhd"; sec.dataset.school = id; sec.setAttribute("aria-labelledby", "dash-nbhd-h");
  sec.innerHTML = nbhdHtml(id);
  const h = Array.from(box.querySelectorAll("h3")).find(x => /^School measures/.test(x.textContent));
  const anchor = h && h.nextElementSibling && h.nextElementSibling.tagName === "DL" ? h.nextElementSibling : h;
  if (anchor) anchor.insertAdjacentElement("afterend", sec); else box.appendChild(sec);
  const all = sec.querySelector("#dash-nbhd-all");
  if (all) all.addEventListener("click", () => tractOpenCompare());
  const btn = sec.querySelector("#dash-bnd-btn");
  if (btn) btn.addEventListener("click", () => boundaryToggle());
}
function boundaryToggle(on) {
  MAPB.bndOn = on === undefined ? !MAPB.bndOn : !!on;
  const btn = MAPB.win && MAPB.win.document.getElementById("dash-bnd-btn"), T = DATA.attendance ? DATA.attendance.text : null;
  if (btn && T) { btn.setAttribute("aria-pressed", String(MAPB.bndOn)); btn.textContent = MAPB.bndOn ? T.hide : T.show; }
  return boundarySync();
}
function boundaryWanted() {
  const w = MAPB.win, id = w && w.NOVA_MAP ? w.NOVA_MAP.state.selected : null;
  return MAPB.bndOn && id && DATA.attendance && DATA.attendance.schools[id] ? id : null;
}
function boundaryTrace(id) {
  const b = DATA.attendance.schools[id], x = [], y = [];
  b.rings.forEach((r, i) => { if (i) { x.push(null); y.push(null); } r.forEach(p => { x.push(p[0]); y.push(p[1]); }); });
  return {type: "scatter", mode: "lines", x, y, fill: "toself", fillcolor: "rgba(20,125,128,0.18)", line: {color: "#0B5E61", width: 2.5},
          hoverinfo: "skip", showlegend: false, name: "Attendance boundary (" + b.year + ")", meta: "dash-boundary:" + id};
}
function boundarySync() {
  // draws or removes the selected school's boundary so that the map always matches the profile; re-run after every map draw
  // (the 6.6 page's own render replaces the traces). The boundary sits beneath the school markers, which stay clickable.
  const w = MAPB.win;
  if (!w || MAPB.bndBusy) return Promise.resolve();
  const gd = w.document.getElementById("map");
  if (!gd || !gd.data) return Promise.resolve();
  const want = boundaryWanted(), idx = gd.data.findIndex(t => String(t.meta || "").startsWith("dash-boundary:"));
  const have = idx >= 0 ? String(gd.data[idx].meta).slice("dash-boundary:".length) : null;
  if (have === want) return Promise.resolve();
  MAPB.bndBusy = true;
  let job = idx >= 0 ? w.Plotly.deleteTraces(gd, idx) : Promise.resolve();
  if (want) job = job.then(() => { const at = gd.data.findIndex(t => t.name === "division names" || (t.customdata !== undefined && t.customdata !== null)); return w.Plotly.addTraces(gd, boundaryTrace(want), at < 0 ? gd.data.length : at); });
  return job.finally(() => { MAPB.bndBusy = false; if (boundaryWanted() !== want) return boundarySync(); });
}
