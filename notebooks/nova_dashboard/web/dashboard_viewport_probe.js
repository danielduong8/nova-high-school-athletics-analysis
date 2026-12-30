// Section 6.8 viewport probe (notebooks/nova_dashboard/web/dashboard_viewport_probe.js). Method-only: holds no data.
// The notebook inserts it into a COPY of the dashboard, which is then shown in an iframe of a fixed width inside a wrapper page
// (an emulated viewport: headless Chrome on Windows cannot open a window narrower than about 500 px). For every page it records
// the document width, any visible element wider than the viewport, controls smaller than the 44 px touch target, the mobile
// menu and filter panel behaviour, and the embedded map's presentation. It judges nothing; the notebook compares.
// It stores its record in window.R; the wrapper page reads it once R.done is set.
(async function () {
  "use strict";
  const R = window.R = {errors: [], pages: [], done: false};
  window.addEventListener("error", e => R.errors.push(String(e.message)));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, ms) => { for (let t = 0; t < ms && !f(); t += 100) await wait(100); };    // waits for the menu's slide transition
  const $ = id => document.getElementById(id);
  const vis = e => !!e && e.checkVisibility() && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().height > 0;
  const inScroller = e => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === "auto" || o === "scroll" || o === "hidden") return true; } return false; };
  try {
    await window.NOVA_DASH.ready;
    const D = window.NOVA_DASH, T = JSON.parse(document.getElementById("nova-test-spec").textContent);
    const W = document.documentElement.clientWidth;
    R.width = W; R.narrow = W < 900;
    // mobile menu and filter panel (narrow widths) or the collapsible sidebar (wide widths). Under headless virtual time CSS transitions
    // sometimes never start after a heavy chart render, so the slide transition is recorded and then switched off for the position checks.
    await D.go("socioeconomic"); await wait(500);
    const side = $("sidebar"), mb = $("menu-btn");
    const noAnim = document.createElement("style"); noAnim.textContent = ".sidebar { transition: none !important; }";
    R.menu = {button_visible: vis(mb), sidebar_left: Math.round(side.getBoundingClientRect().right)};
    if (R.narrow) {
      R.menu.transition = getComputedStyle(side).transitionDuration;
      document.head.appendChild(noAnim);
      mb.click(); await until(() => getComputedStyle(side).transform === "none", 3000);
      R.menu.open = {body: document.body.classList.contains("menu-open"), expanded: mb.getAttribute("aria-expanded"), sidebar_left: Math.round(side.getBoundingClientRect().left),
                     sidebar_right: Math.round(side.getBoundingClientRect().right), scrim: !$("scrim").hidden, focus_in_nav: !!(document.activeElement && document.activeElement.closest("#sidebar"))};
      document.dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true})); await until(() => side.getBoundingClientRect().right <= 0, 3000);
      R.menu.closed = {body: document.body.classList.contains("menu-open"), expanded: mb.getAttribute("aria-expanded"), focus_on_button: document.activeElement === mb,
                       sidebar_right: Math.round(side.getBoundingClientRect().right)};
      mb.click(); await wait(300);
      document.querySelector('#nav button[data-page="trends"]').click(); await wait(800);
      R.menu.after_nav = {page: D.state.page, body: document.body.classList.contains("menu-open")};
      const ft = $("filters-toggle"), form = $("filters");
      R.filters = {toggle_visible: vis(ft), form_visible_before: vis(form), expanded_before: ft.getAttribute("aria-expanded")};
      ft.click(); await wait(300);
      R.filters.form_visible_after = vis(form); R.filters.expanded_after = ft.getAttribute("aria-expanded");
      R.filters.scroll_after = document.documentElement.scrollWidth;
      ft.click(); await wait(200);
      noAnim.remove();
    }
    for (const p of T.pages) {
      await D.go(p); await wait(p === "geography" ? 2500 : 700);
      const wide = Array.from(document.querySelectorAll("body *")).filter(e => vis(e) && !e.closest("svg") && !inScroller(e) && e.getBoundingClientRect().right > W + 1 && !e.closest(".sidebar"))
        .map(e => e.tagName + (e.id ? "#" + e.id : "") + "." + String(e.className).split(" ")[0]).slice(0, 8);
      const targets = Array.from(document.querySelectorAll("main button, main select, main input, main summary, .topbar button, .filterbar button, .filterbar select, .filterbar input"))
        .filter(e => vis(e) && !e.closest(".sr-only") && e.type !== "checkbox" && e.type !== "radio");
      const small = targets.filter(e => e.getBoundingClientRect().height < 43.5).map(e => (e.id || e.tagName + "." + String(e.className).split(" ")[0]) + ":" + Math.round(e.getBoundingClientRect().height));
      const rec = {page: p, client: W, scroll: document.documentElement.scrollWidth, wide: wide, targets: targets.length, small: small.slice(0, 8), n_small: small.length};
      if (p === "geography") {
        const fr = $("map-frame"), mw = fr && fr.contentWindow, md = mw && mw.document;
        if (md && md.getElementById("map")) {
          const gd = md.getElementById("map"), ann = (gd.layout && gd.layout.annotations) || [];
          rec.map = {frame_width: Math.round(fr.getBoundingClientRect().width), inner_client: md.documentElement.clientWidth, inner_scroll: md.documentElement.scrollWidth,
                     plot_width: Math.round(gd.getBoundingClientRect().width), annotation_sizes: ann.map(a => a.font && a.font.size || null),
                     annotation_text: ann.length, html_legend: !!md.getElementById("dash-legend"), plot_legend: gd.layout ? gd.layout.showlegend !== false : null,
                     inner_wide: Array.from(md.querySelectorAll("body *")).filter(e => e.checkVisibility() && !e.closest("svg") && e.getBoundingClientRect().right > md.documentElement.clientWidth + 1 &&
                                                                               !(function (x) { for (let a = x.parentElement; a && a !== md.body; a = a.parentElement) { const o = mw.getComputedStyle(a).overflowX; if (o === "auto" || o === "scroll" || o === "hidden") return true; } return false; })(e)).length};
        } else rec.map = null;
      }
      R.pages.push(rec);
    }
    R.done = true;
  } catch (e) {
    R.errors.push("probe: " + String(e && e.stack || e));
    R.done = true;
  }
})();
