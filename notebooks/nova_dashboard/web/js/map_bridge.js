// map_bridge.js: embeds the Section 6.6 map page unchanged and links it to the dashboard.
// The page bytes come from the payload (identical to geographic_map_local.html, checked in Python). It runs in a
// same-origin frame (srcdoc), so the dashboard can call its own API (NOVA_MAP.setState) and read its state. No map
// logic is duplicated here: the frame draws, filters, searches, profiles and compares exactly as in Section 6.6.
"use strict";
const MAPB = {frame: null, win: null, ready: null, syncing: false, observer: null, error: null};
// Inside a srcdoc frame the 6.6 page's address-bar update (history.replaceState with "#...") resolves against the dashboard's
// file address and is refused by the browser, which would stop the page's start-up. This shim, inserted before the page's own
// scripts, turns that one call into a no-op when it is refused; the dashboard keeps the state instead. Nothing else is changed.
const MAP_SHIM = '<script data-dashboard-shim="1">(function(){var r=history.replaceState.bind(history);history.replaceState=function(a,b,c){try{return r(a,b,c);}catch(e){return undefined;}};})();<\/script>';
function mapDocument() {
  const h = P.map.html, i = h.indexOf("<head>");
  return i < 0 ? h : h.slice(0, i + 6) + MAP_SHIM + h.slice(i + 6);
}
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
      // presentation only: the dashboard header already carries the title, subtitle and confidentiality banner
      const css = w.document.createElement("style");
      css.textContent = "#banner, #title, #subtitle { display: none !important; } .wrap { padding-top: 4px !important; }";
      w.document.head.appendChild(css);
      if (!w.NOVA_MAP) { MAPB.error = "The map could not start in this browser."; container.insertAdjacentHTML("beforeend", '<p class="empty">' + MAPB.error + "</p>"); resolve(null); return; }
      Promise.resolve(w.NOVA_MAP.ready).then(() => {
        MAPB.observer = new w.MutationObserver(() => mapPull());
        MAPB.observer.observe(w.document.getElementById("status"), {childList: true, characterData: true, subtree: true});
        const ro = new w.ResizeObserver(() => mapFit());
        ro.observe(w.document.body);
        mapFit();
        resolve(w);
      });
    }, {once: true});
    f.srcdoc = mapDocument();
  });
  return MAPB.ready;
}
function mapFit() { if (MAPB.frame && MAPB.win) MAPB.frame.style.height = (MAPB.win.document.documentElement.scrollHeight + 4) + "px"; }
function mapPush(st) {
  // dashboard -> map: sport, season (latest season when "All seasons"), division and selected school
  if (!MAPB.win || !MAPB.win.NOVA_MAP) return Promise.resolve();
  const M = MAPB.win.NOVA_MAP, s = M.state;
  const want = {sport: st.sport, year: mapYear(st), division: st.division, selected: st.school};
  const patch = {};
  for (const k of Object.keys(want)) if (s[k] !== want[k]) patch[k] = want[k];
  if (!Object.keys(patch).length) return Promise.resolve();
  MAPB.syncing = true;
  return Promise.resolve(M.setState(patch)).finally(() => { MAPB.syncing = false; });
}
function mapPull() {
  // map -> dashboard: a choice made inside the map (sport, season, division, clicked or searched school) updates the dashboard
  if (MAPB.syncing || !MAPB.win) return;
  const s = MAPB.win.NOVA_MAP.state, patch = {};
  if (s.sport !== STATE.sport) patch.sport = s.sport;
  if (s.year !== mapYear(STATE)) patch.year = s.year;
  if (s.division !== STATE.division) patch.division = s.division;
  if (s.selected !== STATE.school) patch.school = s.selected;
  if (Object.keys(patch).length) setState(patch, {from: "map"});
  mapFit();
}
