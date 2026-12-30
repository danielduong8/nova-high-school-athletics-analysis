// tour.js: the interactive guided tour (Section 6.8 refinement). Each step opens a page, scrolls one real element of
// the interface into view, outlines it and explains it in a small panel placed next to it. The panel is a non-modal
// dialog: the page stays usable, Tab moves on to the rest of the page, nothing is blocked and the outline lets clicks
// through. Escape, Skip and Close end the tour at any time. Every change the tour makes (page, filters, chart choices,
// open filter panel, scroll position) is undone when it ends, and focus returns to where the tour was started.
// Text comes from the registry (TXT.tour); this file holds no data.
"use strict";
const TOUR = {i: -1, saved: null, opener: null, raf: 0, done: {}, timer: 0};
const TOUR_NARROW = () => window.innerWidth <= 900;
function tourVisible(e) {
  if (!e) return false;
  const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
  return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && !e.closest("[hidden]");
}
function tourTarget(step) {
  for (const sel of step.targets) { const e = document.querySelector(sel); if (tourVisible(e)) return e; }
  return null;
}
function tourExampleSchools(n) {
  // the first schools in alphabetical order of their display name: a neutral, reproducible choice that favours no school
  return P.schools.slice().sort((a, b) => a.display.localeCompare(b.display, "en")).slice(0, n);
}
function tourActive() { return TOUR.i >= 0; }
function tourStart(opener) {
  if (!OPT.pages_available.includes("socioeconomic")) return Promise.resolve();
  if (!tourActive()) {
    TOUR.saved = {state: Object.assign({}, STATE), view: Object.assign({}, VO, {trend_schools: VO.trend_schools.slice()}), scroll: window.scrollY,
                  filtersOpen: document.body.classList.contains("filters-open"), schoolText: $("f-school").value,
                  scatterHint: $("scatter-hint") ? $("scatter-hint").textContent : ""};
    TOUR.opener = opener || document.activeElement;
    window.addEventListener("scroll", tourQueue, {passive: true});
    window.addEventListener("resize", tourQueue);
    // charts and the map change size after they load: the outline and panel follow the layout while the tour is open
    TOUR.timer = setInterval(tourQueue, 400);
  }
  TOUR.done = {};
  return tourGo(0);
}
function tourGo(i) {
  const steps = TXT.tour;
  TOUR.i = Math.max(0, Math.min(steps.length - 1, i));
  const s = steps[TOUR.i];
  closeMenu();
  if (s.open_filters && TOUR_NARROW() && !document.body.classList.contains("filters-open")) $("filters-toggle").click();
  const patch = {};
  if (s.page !== STATE.page) patch.page = s.page;
  // the tour changes the address only by replacing it, so it adds no browser history entries
  const ready = Object.keys(patch).length ? setState(patch, {fromHistory: true}) : Promise.resolve();
  return ready.then(() => {
    tourPanel(s);
    const t = tourTarget(s);
    if (t) tourScrollTo(t);
    tourPlace();
    $("tour-h").focus({preventScroll: true});
  });
}
function tourScrollTo(t) {
  const top = document.querySelector(".topbar").getBoundingClientRect().height + 12;
  const r = t.getBoundingClientRect(), vh = window.innerHeight, fixed = getComputedStyle(t).position === "fixed" || t.closest(".topbar, .sidebar");
  if (fixed) return;
  // tall elements (charts, the map) start just below the top bar; short ones sit in the upper part of the screen,
  // leaving room for the tour panel below them
  const want = r.height > vh * 0.5 ? top : Math.max(top, vh * 0.22);
  window.scrollTo(0, Math.max(0, window.scrollY + r.top - want));
}
function tourPanel(s) {
  const n = TXT.tour.length, last = TOUR.i === n - 1, narrowText = TOUR_NARROW() && s.narrow_text;
  $("tour-step").textContent = "Step " + (TOUR.i + 1) + " of " + n;
  $("tour-h").textContent = s.title;
  $("tour-text").textContent = narrowText ? s.narrow_text : s.text;
  const bar = $("tour-bar");
  bar.setAttribute("aria-valuenow", String(TOUR.i + 1)); bar.setAttribute("aria-valuemax", String(n));
  bar.setAttribute("aria-valuetext", "Step " + (TOUR.i + 1) + " of " + n);
  $("tour-fill").style.width = (100 * (TOUR.i + 1) / n).toFixed(1) + "%";
  const act = s.action ? TXT.tour_actions[s.action] : null, ab = $("tour-try");
  ab.hidden = !act; ab.disabled = !!TOUR.done[s.id];
  if (act) ab.textContent = act.label;
  $("tour-done").textContent = TOUR.done[s.id] || "";
  $("tour-back").disabled = TOUR.i === 0;
  $("tour-next").hidden = last; $("tour-finish").hidden = !last; $("tour-restart").hidden = !last;
  $("tour-missing").hidden = !!tourTarget(s);
  $("tour").hidden = false;
}
function tourPlace() {
  TOUR.raf = 0;
  if (!tourActive()) return;
  const s = TXT.tour[TOUR.i], t = tourTarget(s), ring = $("tour-ring"), box = $("tour");
  $("tour-missing").hidden = !!t;
  const vw = document.documentElement.clientWidth, vh = window.innerHeight, gap = 12, m = 8;
  box.classList.toggle("sheet", vw <= 640);
  if (!t) { ring.hidden = true; box.style.left = box.style.top = ""; box.classList.add("sheet"); return; }
  const r = t.getBoundingClientRect(), pad = 6;
  ring.hidden = false;
  ring.style.left = (r.left - pad) + "px"; ring.style.top = (r.top - pad) + "px";
  ring.style.width = (r.width + 2 * pad) + "px"; ring.style.height = (r.height + 2 * pad) + "px";
  if (vw <= 640) { box.style.left = box.style.top = ""; return; }      // small screens: the panel is docked at the bottom
  const bw = box.offsetWidth, bh = box.offsetHeight;
  let left, top;
  if (r.bottom + gap + bh <= vh - m) { top = r.bottom + gap; left = r.left; }                 // below
  else if (r.top - gap - bh >= m + 60) { top = r.top - gap - bh; left = r.left; }             // above
  else if (r.right + gap + bw <= vw - m) { left = r.right + gap; top = r.top; }               // right
  else if (r.left - gap - bw >= m) { left = r.left - gap - bw; top = r.top; }                 // left
  else { left = vw - bw - m * 2; top = vh - bh - m * 2; }                                     // large element: bottom-right corner
  box.style.left = Math.max(m, Math.min(left, vw - bw - m)) + "px";
  box.style.top = Math.max(m, Math.min(top, vh - bh - m)) + "px";
}
function tourQueue() { if (tourActive() && !TOUR.raf) TOUR.raf = requestAnimationFrame(tourPlace); }
function tourTry() {
  const s = TXT.tour[TOUR.i], A = TXT.tour_actions[s.action];
  let job, done = A.done;
  if (s.action === "search") {
    const ex = tourExampleSchools(1)[0];
    $("f-school").value = ex.search; job = runSearch(); done = done.replace("{school}", ex.display);
  } else if (s.action === "model") {
    job = setVO({scatter_line: "adjusted"});
  } else if (s.action === "compare") {
    const ex = tourExampleSchools(2);
    VO.trend_schools = ex.map(x => x.id); VO.trend_grouping = "schools";
    MESSAGE = "Comparing " + ex.map(x => x.display).join(" and ") + " (chosen by the tour)."; job = render();
    done = done.replace("{schools}", ex.map(x => x.display).join(" and "));
  } else if (s.action === "robust") {
    job = setVO({coef_figure: "F6.5-06"});
  }
  TOUR.done[s.id] = done;
  return Promise.resolve(job).then(() => { tourPanel(s); tourPlace(); $("tour-done").focus({preventScroll: true}); });
}
function tourEnd(restore) {
  if (!tourActive()) return Promise.resolve();
  TOUR.i = -1;
  $("tour").hidden = true; $("tour-ring").hidden = true;
  window.removeEventListener("scroll", tourQueue); window.removeEventListener("resize", tourQueue);
  clearInterval(TOUR.timer); TOUR.timer = 0;
  const sv = TOUR.saved, opener = TOUR.opener; TOUR.saved = null; TOUR.opener = null;
  if (!restore || !sv) return Promise.resolve();
  Object.assign(VO, sv.view);
  $("f-school").value = sv.schoolText;
  if (document.body.classList.contains("filters-open") !== sv.filtersOpen) $("filters-toggle").click();
  MESSAGE = "Tour closed. The dashboard is back to the page and choices you had before the tour.";
  return setState(sv.state, {fromHistory: true}).then(() => {
    const h = $("scatter-hint"); if (h) h.textContent = sv.scatterHint;
    window.scrollTo(0, sv.scroll);
    const f = opener && document.contains(opener) && tourVisible(opener) ? opener : ($("ph-" + STATE.page) || $("main"));
    if (!f.hasAttribute("tabindex") && !/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(f.tagName)) f.setAttribute("tabindex", "-1");
    f.focus({preventScroll: true});
  });
}
function tourSetup() {
  $("tour-next").addEventListener("click", () => tourGo(TOUR.i + 1));
  $("tour-back").addEventListener("click", () => tourGo(TOUR.i - 1));
  $("tour-try").addEventListener("click", tourTry);
  $("tour-skip").addEventListener("click", () => tourEnd(true));
  $("tour-close").addEventListener("click", () => tourEnd(true));
  $("tour-finish").addEventListener("click", () => tourEnd(true));
  $("tour-restart").addEventListener("click", () => tourStart());
  // Escape closes the tour from anywhere; the arrow keys move between steps only while the tour panel has focus,
  // so they never take over a select, a text box or the map
  document.addEventListener("keydown", e => {
    if (!tourActive()) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); tourEnd(true); return; }
    if (!$("tour").contains(document.activeElement) || /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    if (e.key === "ArrowRight" && TOUR.i < TXT.tour.length - 1) { e.preventDefault(); tourGo(TOUR.i + 1); }
    else if (e.key === "ArrowLeft" && TOUR.i > 0) { e.preventDefault(); tourGo(TOUR.i - 1); }
  }, true);
  // the browser's back and forward buttons end the tour where the user navigated to (nothing is restored)
  window.addEventListener("popstate", () => { if (tourActive()) tourEnd(false); });
}
