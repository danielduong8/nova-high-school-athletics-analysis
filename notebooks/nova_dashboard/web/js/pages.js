// pages.js: builds the seven pages from the payload text and renders their views (Section 6.7, redesigned in Section 6.8).
// Simple mode hides elements marked .adv (technical detail); nothing is removed from the page, and the essential
// limitations, contradictory results and uncertainty stay visible in both modes.
"use strict";
const FIG = Object.fromEntries(P.figures.map(f => [f.id, f]));
const RENDERED = {};
function badge(nature) {
  const model = /model/i.test(nature) && !/no model/i.test(nature);
  return '<span class="badge ' + (model ? "model" : "desc") + '">' + esc(nature) + "</span>";
}
function figureCard(f, withReading) {
  const fig = el("figure", {class: "ref", id: "fig-" + f.id});
  const img = f.png ? '<img loading="lazy" src="' + esc(f.png) + '" alt="' + esc(f.alt) + '" data-fig="' + esc(f.id) + '">' :
                      '<p class="empty">The image file is not available on this computer; rerun Sections 6.1-6.5.</p>';
  fig.innerHTML = img + "<figcaption><span class='fid'>" + esc(f.id) + "</span> · " + esc(f.title) + "<br><span class='note'>" + esc(f.nature) + ".<span class='adv'> " +
    esc(f.sample) + "</span></span>" + (withReading && f.reading ? "<br>" + esc(f.reading) : "") +
    "<br><span class='note'>Full resolution: " + (f.svg ? '<a href="' + esc(f.svg) + '">SVG</a>' : "") + (f.pdf ? ' · <a href="' + esc(f.pdf) + '">PDF</a>' : "") + "</span></figcaption>";
  return fig;
}
function keepBox(quals) {
  // essential qualifications stay visible in both modes; the local-data reminder (already in the banner) is advanced-only
  return '<div class="keep"><h4>Keep in mind</h4><ul>' + quals.map(q => "<li" + (q === "local" ? ' class="adv"' : "") + ">" + esc(TXT.qualifications[q]) + "</li>").join("") + "</ul></div>";
}
function viewCard(viewId, controlsHtml, extraHtml) {
  const V = VIEWS[viewId];
  const sec = el("section", {class: "view", id: "view-" + viewId, "aria-labelledby": "vh-" + viewId});
  let h = '<h3 id="vh-' + viewId + '">' + esc(V.title) + "</h3>" + badge(V.nature) + '<p class="what">' + esc(V.what) + "</p>";
  if (controlsHtml) h += '<div class="vctl">' + controlsHtml + "</div>";
  h += '<p class="fsum" id="fsum-' + viewId + '"></p>';
  h += '<div class="fstatus adv" id="fs-' + viewId + '"></div>';
  h += '<div class="empty" id="empty-' + viewId + '" hidden></div>';
  if (viewId !== "map" && viewId !== "robust") h += '<div class="chart' + (viewId === "corr" ? " tall" : "") + '" id="chart-' + viewId + '" role="img" aria-label="' + esc(V.title) + '"></div>';
  h += (extraHtml || "");
  h += '<p class="summary" id="sum-' + viewId + '" aria-live="polite"></p>';
  h += '<div class="howto"><div><h4>How to read it</h4><p>' + esc(V.read) + "</p></div><div><h4>Higher or lower</h4><p>" + esc(V.higher) +
       "</p></div><div><h4>What is included</h4><p>" + esc(V.included) + "</p></div></div>";
  h += keepBox(V.quals);
  h += '<details class="more" id="tbl-wrap-' + viewId + '"><summary>Table of the values shown (text alternative)</summary><div class="tablewrap" id="tbl-' + viewId + '"></div></details>';
  h += '<details class="more adv"><summary>Technical details</summary><p class="note">' + esc(V.technical) + '</p><div class="tablewrap" id="tech-' + viewId + '"></div></details>';
  const eq = V.equivalents.filter(id => FIG[id]);
  if (eq.length) h += '<details class="more refs" id="refs-' + viewId + '"><summary>Original validated figures (static): ' + eq.join(", ") + "</summary><div class='gallery' id='gal-" + viewId + "'></div></details>";
  sec.innerHTML = h;
  const gal = sec.querySelector("#gal-" + viewId);
  if (gal) eq.forEach(id => gal.appendChild(figureCard(FIG[id], false)));
  return sec;
}
function selectHtml(id, label, items, cls) {
  return '<div class="ctl' + (cls ? " " + cls : "") + '"><label for="' + id + '">' + esc(label) + '</label><select id="' + id + '">' +
         items.map(([v, l, c]) => '<option value="' + esc(v) + '"' + (c ? ' class="' + c + '"' : "") + ">" + esc(l) + "</option>").join("") + "</select></div>";
}
function pageShell(p) {
  const sec = el("section", {class: "page", id: "page-" + p.id, "aria-labelledby": "ph-" + p.id, hidden: true});
  if (p.id === "overview") return sec;            // the home page's heading is the research question in its hero panel
  sec.innerHTML = '<div class="page-head"><p class="kicker">' + esc(p.kicker || "") + '</p><h2 class="page-title" id="ph-' + p.id + '">' + esc(p.title) +
                  '</h2><p class="page-intro">' + esc(p.intro) + "</p></div>";
  return sec;
}
function staticOnly(pageId) {
  const figs = P.figures.filter(f => f.page === pageId && !f.view);
  if (!figs.length) return null;
  const sec = el("section", {class: "view", id: "static-" + pageId, "aria-labelledby": "sh-" + pageId});
  sec.innerHTML = '<h3 id="sh-' + pageId + '">More figures on this topic</h3><p class="what">These validated figures combine several comparisons, so they are shown as they were made rather than as interactive charts. Each caption says how to read it.</p>';
  const d = el("details", {class: "more refs static-refs"});
  d.innerHTML = "<summary>Show the " + figs.length + " static figures (" + figs.map(f => f.id).join(", ") + ")</summary>";
  const g = el("div", {class: "gallery"});
  figs.forEach(f => g.appendChild(figureCard(f, true)));
  d.appendChild(g); sec.appendChild(d);
  sec.insertAdjacentHTML("beforeend", keepBox(["assoc", "eye", "local"]));
  return sec;
}

// One finding card. Simple mode: statement, kind of estimate, provisional assessment, what it compares, what limits it, how
// stable and what to keep in mind, all in plain words and visible without opening anything. Advanced mode adds the original
// technical wording of the limiting results and caveats, and the original robustness category labels.
function findingCard(f) {
  const cls = f.sport === "football" ? "" : (f.sport === "boys_basketball" ? " bb" : " both");
  return '<article class="card finding' + cls + (f.tier === "supplementary" ? " supplementary" : "") + '" data-claim="' + esc(f.claim_id) + '" data-tier="' + esc(f.tier) + '">' +
    '<h4><span class="sport-dot" aria-hidden="true"></span>' + esc(f.heading) + "</h4>" +
    '<p class="chips"><span class="badge est" data-part="estimand">' + esc(f.estimand) + "</span>" +
    (f.assessment ? '<span class="badge prov" data-part="assessment">Provisional assessment: ' + esc(f.assessment) + "</span>" : "") + "</p>" +
    '<p class="stmt" data-part="text">' + esc(f.text) + "</p>" +
    '<dl class="fparts">' +
    '<dt>What it compares</dt><dd data-part="estimand_text">' + esc(f.estimand_text) + "</dd>" +
    '<dt>What limits it</dt><dd><span data-part="limiting_plain">' + esc(f.limiting_plain || f.limiting) + "</span>" +
      '<span class="orig adv"><br>Original wording: <span data-part="limiting">' + esc(f.limiting) + "</span></span></dd>" +
    '<dt>How stable</dt><dd><span data-part="robustness_plain">' + esc(f.robustness_plain) + "</span>" +
      '<span class="adv">' + (f.robustness_note ? ' <span data-part="robustness_note">' + esc(f.robustness_note) + "</span>" : "") +
      ' <span class="note">(Category: <span data-part="robustness_label">' + esc(f.robustness_label) + "</span>)</span></span></dd>" +
    '<dt>Keep in mind</dt><dd><span data-part="caveats_plain">' + esc(f.caveats_plain || f.caveats) + "</span>" +
      '<span class="orig adv"><br>Original wording: <span data-part="caveats">' + esc(f.caveats) + "</span></span></dd></dl>" +
    '<button type="button" data-go="' + esc(f.page) + '" data-view="' + esc(f.view || "") + '">See the evidence</button></article>';
}
const SHORTCUTS = [
  ["geography", "Find a school on the map, open its profile, or compare two schools."],
  ["socioeconomic", "See every team's season against its school's economic disadvantage, with the study's model lines."],
  ["trends", "Follow groups of schools, divisions, the two sports or up to five schools across four seasons."],
  ["findings", "The statistical estimates, their uncertainty, and how stable they are."],
];
// ---------- page builders ----------
function pageOverview(sec) {
  const pg = TXT.pages[0], local = P.meta.variant === "local";
  sec.insertAdjacentHTML("beforeend", '<div class="hero"><p class="kicker">' + esc(pg.kicker) + "</p><h2 class='hero-q' id='ph-overview'>" + esc(pg.title) + "</h2>" +
    '<p class="lead">' + esc(pg.intro) + "</p>" +
    '<p class="lead">Why it matters: school sports are part of students\' education and community life. If teams at schools serving more economically disadvantaged students win less often, that gap is worth describing carefully, without claiming to know its cause.</p>' +
    '<div class="row">' + (local ? '<button type="button" class="primary" id="tour-start">Take the guided tour (' + TXT.tour.length + " steps)</button>" : "") +
    '<button type="button" class="ghost" data-go="methods">How the study was done</button></div></div>');
  sec.insertAdjacentHTML("beforeend", '<div class="stats" role="list">' + DATA.coverage.items.slice(0, 4).map(c => '<div class="stat-card" role="listitem"><div class="stat">' + esc(c.value) + "</div><div>" + esc(c.label) + "</div></div>").join("") + "</div>" +
    (DATA.coverage.items.length > 4 ? '<p class="note adv">' + DATA.coverage.items.slice(4).map(c => esc(c.value) + " " + esc(c.label)).join(" · ") + "</p>" : ""));
  let sc = '<h3 class="section-h">Start exploring</h3><div class="shortcuts">';
  for (const [id, d] of SHORTCUTS) {
    const p = TXT.pages.find(x => x.id === id), ok = OPT.pages_available.includes(id);
    sc += '<button type="button" class="shortcut" data-go="' + id + '"' + (ok ? "" : " disabled") + '><span class="s-t">' + icon(id) + esc(p.nav) + '</span><span class="s-d">' + esc(ok ? d : P.meta.unavailable_page_text) + '</span><span class="s-go" aria-hidden="true">' + (ok ? "Open →" : "Not in this version") + "</span></button>";
  }
  sec.insertAdjacentHTML("beforeend", sc + "</div>");
  if (!local) sec.insertAdjacentHTML("beforeend", '<div class="empty">' + esc(P.meta.unavailable_page_text) + "</div>");
  if (DATA.findings && DATA.findings.length) {
    let h = "<h3 class='section-h' id='findings-h'>What the study has found so far <span class='badge prov'>Provisional</span></h3>" +
            "<p class='section-sub'>Each card is an association within the study's models, not a cause, and stays provisional until the formal review (Section 7.1). " +
            "Every card says what limits the result and how stable it was. The findings were chosen by a fixed rule, not by statistical significance, so unclear results are listed too.</p>" +
            "<p class='note adv'>" + esc(TXT.finding_rule) + "</p><div class='cards findings-grid'>";
    for (const f of DATA.findings) h += findingCard(f);
    sec.insertAdjacentHTML("beforeend", h + "</div>");
  }
  if (DATA.supplementary && DATA.supplementary.length) {
    sec.insertAdjacentHTML("beforeend", "<section class='supp' aria-labelledby='supp-h'><h3 id='supp-h'>Kept separate: an exploratory pattern <span class='badge explore'>Exploratory</span></h3>" +
      "<p class='note'>Kept apart from the findings above: this curved pattern was suggested by an earlier look at the data, so it is not a test of a hypothesis.</p>" +
      "<p class='note adv'>" + esc(TXT.supplementary_rule) + "</p><div class='cards findings-grid'>" + DATA.supplementary.map(findingCard).join("") + "</div></section>");
  }
  sec.insertAdjacentHTML("beforeend", "<div class='careful'><h3>Read these results carefully</h3><ul>" + ["assoc", "relative", "flags"].map(q => "<li>" + esc(TXT.qualifications[q]) + "</li>").join("") +
    "<li>All results are provisional. The study's nineteen recorded limitations are listed on the About the Study page.</li></ul></div>");
  sec.insertAdjacentHTML("beforeend", "<h3 class='section-h'>The three research questions</h3><ol class='rq'>" + OPT.hypotheses.map(h => "<li><b>" + esc(h.id) + ".</b> " + esc(h.text) + "</li>").join("") +
    "</ol><p class='note'>The provisional answer to each, by sport, is on the <button type='button' class='ghost' data-go='findings' data-view='hypotheses'>Research Findings</button> page.</p>");
}
function pageGeography(sec) {
  const card = viewCard("map", "", '<div class="selected-school" id="geo-school" aria-live="polite"></div><p class="map-note">Sport, season and school division follow the dashboard filters above. Use the map\'s own controls to choose the measure shown by colour and the marker size.</p><div id="map-host"><p class="busy" id="map-busy">Loading the map…</p></div>');
  card.querySelector("#tbl-wrap-map").remove();
  sec.appendChild(card);
  sec.insertAdjacentHTML("beforeend", '<section class="view"><h3>Four kinds of information, kept apart</h3><div class="kinds">' +
    "<div><h4>One school's profile</h4><p>Opened by clicking a school on the map: its own measured values, season by season. A description, not a score.</p></div>" +
    "<div><h4>Two schools side by side</h4><p>The map's comparison panel lists two schools' values next to each other. No difference is tested. For up to five schools over time, use Trends Over Time.</p></div>" +
    "<div><h4>Regional summaries</h4><p>The Economic Disadvantage, School Characteristics and Trends pages summarise many schools at once. A highlighted school is only marked there.</p></div>" +
    "<div><h4>Full-sample model estimates</h4><p>Research Findings shows saved estimates from all schools in a model's sample. No estimate exists for one school.</p></div></div></section>");
  if (DATA.tract_context) sec.appendChild(tractView());
}
// ---------- neighborhood context: the census tract containing each school (Section 6.8 refinement, supplementary) ----------
function tractValue(r, m) {
  // a value with its 90% margin of error, or the Census Bureau's reason for no value; never a number made up
  const v = r[m], moe = r[m + "_moe"], note = r[m + "_note"];
  if (m === "income" && r.income_coded === "top") return "$250,000+ (top-coded by the Census Bureau; no margin of error)";
  if (m === "income" && r.income_coded === "bottom") return "$2,500 or less (bottom-coded by the Census Bureau; no margin of error)";
  if (v === null || v === undefined) return "Not available" + (note ? ": " + note : "");
  if (m === "income") return "$" + int(v) + (moe !== null ? " (± $" + int(moe) + ")" : "");
  return num(v, 1) + "%" + (moe !== null ? " (± " + num(moe, 1) + " points)" : "");
}
function tractRowsFor(id) { return DATA.tract_context.schools[id] || null; }
function tractView() {
  // Section 6.8 final refinement: each school's own figures are in its map profile; this all-schools table is a secondary,
  // collapsed resource so that it does not dominate the page
  const T = TXT.tract_text, box = el("section", {class: "view", id: "view-tract", "aria-labelledby": "tract-h"});
  const ids = P.schools.slice().sort((a, b) => a.display.localeCompare(b.display, "en")).map(s => s.id).filter(id => tractRowsFor(id));
  let h = "<h3 id='tract-h'>" + esc(T.title) + "</h3><span class='badge explore'>" + esc(T.badge) + "</span>" +
          "<p class='note'>A school's own neighborhood figures appear in its map profile above (click a school). The table below compares all schools.</p>" +
          "<details class='more' id='tract-compare'><summary>Neighborhood comparison table: the census tract containing each school (" + ids.length + " schools)</summary>" +
          "<p class='what'>" + esc(T.what) + "</p>" +
          "<div class='howto'>" + T.measures.map(m => "<div><h4>" + esc(m.label) + "</h4><p>" + esc(m.text) + "</p></div>").join("") + "</div>" +
          "<p class='note'>" + esc(T.uncertainty) + "</p>" +
          "<div class='keep'><h4>Keep in mind</h4><ul>" + T.keep.map(k => "<li>" + esc(k) + "</li>").join("") + "</ul></div><div class='tablewrap'>" +
          "<table id='tract-table'><caption class='sr-only'>" + esc(T.title) + ". Ranges are 90% margins of error.</caption><thead><tr><th scope='col'>School</th><th scope='col'>Census tract</th>" +
          T.measures.map(m => "<th scope='col'>" + esc(m.label) + "</th>").join("") + "</tr></thead><tbody>" +
          ids.map(id => { const r = tractRowsFor(id); return "<tr data-school='" + esc(id) + "'><th scope='row'>" + esc(SCHOOL[id].display) + "</th><td>" + esc(r.tract_name) + ", " + esc(r.county) +
            (r.shared > 1 ? " <span class='note'>(shared by " + r.shared + " schools)</span>" : "") + "</td>" +
            T.measures.map(m => "<td>" + esc(tractValue(r, m.id)) + "</td>").join("") + "</tr>"; }).join("") +
          "</tbody></table></div>" +
          "<details class='more'><summary>How the tract was found, sources and coverage</summary><p class='note'>" + esc(T.method) + "</p><p class='note'>" + esc(DATA.tract_context.coverage) +
          "</p><p class='note'>" + esc(T.zones) + "</p></details></details>";
  box.innerHTML = h;
  return box;
}
function tractOpenCompare() {
  // opened from the "Compare all schools' neighborhoods" button in a school's map profile
  const d = $("tract-compare");
  if (!d) return;
  d.open = true;
  $("view-tract").scrollIntoView({block: "start"});
  const hh = $("tract-h"); hh.setAttribute("tabindex", "-1"); hh.focus({preventScroll: true});
}
function pageSocio(sec) {
  const lines = [["unadjusted", "Straight line, no season adjustment"], ["adjusted", "Straight line, allowing for differences between seasons"],
                 ["curved", "Curved line, exploratory (boys' basketball only)"], ["none", "No line (dots only)"]];
  sec.appendChild(viewCard("ed_scatter", selectHtml("vo-scatter_line", "Model line", lines) + '<p class="hint" id="scatter-hint" aria-live="polite"></p>'));
  sec.appendChild(viewCard("ed_groups"));
  const s = staticOnly("socioeconomic"); if (s) sec.appendChild(s);
}
function pageAcademic(sec) {
  sec.appendChild(viewCard("acad_scatter", selectHtml("vo-acad_measure", "Academic measure", OPT.acad_measures.map(m => [m.id, m.label]))));
  const corrExtra = '<div class="row" id="corr-fix" hidden><button type="button" id="corr-use-year">Use the season only</button><button type="button" id="corr-use-div">Use the division only</button></div>';
  sec.appendChild(viewCard("corr", selectHtml("vo-corr_method", "Type of correlation", [["pearson", "Straight-line (Pearson)"], ["spearman", "Rank-based (Spearman)"]]), corrExtra));
  const s = staticOnly("academic"); if (s) sec.appendChild(s);
}
function pageTrends(sec) {
  const comps = TXT.trend_comparisons.map(c => [c.id, c.label + (c.advanced ? " (advanced)" : ""), c.advanced ? "adv-opt" : ""]);
  const meas = TXT.trend_measures.map(m => [m.id, m.label + (m.level === "team" ? " (team, by sport)" : " (school)")]);
  const c = selectHtml("vo-trend_grouping", "Compare", comps) + selectHtml("vo-trend_measure", "Measure", meas) +
            selectHtml("vo-trend_weight", "Summary (full-season win %)", OPT.trend_weights.win.map(w => [w.id, w.label]), "adv") +
            selectHtml("vo-trend_ed_weight", "Summary (share)", OPT.trend_weights.ed.map(w => [w.id, w.label]), "adv") +
            '<div class="ctl"><span class="lbl">Benchmark</span><label class="check" for="vo-trend_benchmark"><input type="checkbox" id="vo-trend_benchmark"> Show the regional average</label></div>' +
            '<div class="picker" id="trend-picker" hidden><div class="ctl ctl-wide"><label for="trend-school-input">Add a school (up to ' + TXT.max_trend_schools + ')</label>' +
            '<div class="row nowrap"><input type="search" id="trend-school-input" list="school-list" autocomplete="off" placeholder="Type a school name"><button type="button" id="trend-school-add">Add</button></div></div>' +
            '<button type="button" id="trend-school-addsel" hidden>Add the highlighted school</button><button type="button" id="trend-school-clear" class="ghost">Remove all</button>' +
            '<ul class="chips-list" id="trend-school-chips" aria-label="Schools in the comparison"></ul></div>' +
            '<p class="hint" id="trend-hint" aria-live="polite"></p><p class="hint warn" id="trend-notice" role="status" hidden></p><p class="hint" id="trend-bench-note" hidden></p>';
  sec.appendChild(viewCard("trends", c));
}
function hypothesesView() {
  const box = el("section", {class: "view", id: "view-hypotheses", "aria-labelledby": "hh"});
  box.innerHTML = '<h3 id="hh">How do the provisional assessments answer each research question?</h3><span class="badge prov">Provisional (formal review in Section 7.1)</span>' +
    "<p class='what'>Each question is assessed per sport with a fixed rule. The words are fixed categories, not strengths of evidence on a scale. “Supported within the specified model” describes an association in one model, not a cause.</p><div class='tablewrap'><table><thead><tr><th scope='col'>Research question (original wording)</th><th scope='col'>Sport</th><th scope='col'>Provisional assessment</th></tr></thead><tbody>" +
    DATA.hypotheses.map(h => "<tr><td><b>" + esc(h.hypothesis) + ".</b> " + esc(h.original_wording) + "</td><td>" + esc(SPORT_LABEL[h.sport] || h.sport) + "</td><td>" + esc(h.overall_assessment) + "</td></tr>").join("") +
    "</tbody></table></div><details class='more adv'><summary>Assessment rule and evidence (technical)</summary><p class='note'>" + esc(DATA.hypotheses[0].assessment_rule) + "</p>" +
    DATA.hypotheses.map(h => "<h4>" + esc(h.hypothesis) + ", " + esc(SPORT_LABEL[h.sport] || h.sport) + "</h4><p class='note'><b>Supporting:</b> " + esc(h.supporting_evidence) + "<br><b>Limiting:</b> " +
      esc(h.inconsistent_or_limiting_evidence) + "<br><b>Uncertainty:</b> " + esc(h.statistical_uncertainty) + "<br><b>Sensitivity:</b> " + esc(h.sensitivity_results) + "</p>").join("") +
    "</details>" + keepBox(["assoc", "model"]);
  return box;
}
function comparisonView() {
  const cols = TXT.comparison_columns, box = el("section", {class: "view", id: "view-compare", "aria-labelledby": "cmp-h"});
  let t = "<h3 id='cmp-h'>Baseline, adjusted and within-school: three different questions</h3><span class='badge model'>Saved model results (context)</span>" +
          "<p class='what'>The baseline finding compares schools with each other. A model that also holds overlapping academic and demographic measures fixed asks a different question, " +
          "and so does comparing each school with itself over time. Their results are shown side by side as context; they are not headline findings and do not correct one another.</p>" +
          "<p class='note adv'>" + esc(TXT.comparison_rule) + "</p>" +
          "<div class='tablewrap'><table class='compare-estimands' aria-labelledby='cmp-h'><thead><tr><th scope='col'>Sport</th>" +
          cols.map(c => "<th scope='col'>" + esc(c.label) + "</th>").join("") + "</tr></thead><tbody>";
  for (const row of DATA.comparisons) {
    t += "<tr data-sport='" + esc(row.sport) + "'><th scope='row'>" + esc(SPORT_LABEL[row.sport] || row.sport) + "</th>" +
         row.cells.map(c => "<td data-claim='" + esc(c.claim_id) + "' data-key='" + esc(c.key) + "'><span class='badge est'>" + esc(c.estimand) + "</span><br>" + esc(c.text) +
                            (c.flags ? "<br><span class='note'><b>Note:</b> " + esc(c.flags) + "</span>" : "") +
                            "<br><span class='note'><b>Stability:</b> " + esc(c.robustness_plain) + "</span></td>").join("") + "</tr>";
  }
  box.innerHTML = t + "</tbody></table></div>" + keepBox(["assoc", "model"]);
  return box;
}
function pageFindings(sec) {
  if (DATA.hypotheses && DATA.hypotheses.length) sec.appendChild(hypothesesView());
  sec.appendChild(viewCard("coef", selectHtml("vo-coef_figure", "Which comparison", Object.entries(TXT.coef_view_label))));
  if (DATA.comparisons && DATA.comparisons.length) sec.appendChild(comparisonView());
  const rob = viewCard("robust", "", '<div class="tablewrap" id="robust-table"></div>');
  rob.querySelector("#tbl-wrap-robust").remove();
  sec.appendChild(rob);
}
function pageMethods(sec) {
  let h = "<section class='view'><h3>Where do the data come from?</h3><div class='tablewrap'><table><thead><tr><th scope='col'>Data</th><th scope='col'>Provider</th><th scope='col'>Redistribution</th></tr></thead><tbody>" +
          TXT.data_sources.map(d => "<tr><td>" + esc(d.data) + "</td><td>" + esc(d.provider) + "</td><td>" + esc(d.status) + "</td></tr>").join("") + "</tbody></table></div></section>";
  h += "<section class='view'><h3>Which samples are used?</h3><ul>" + OPT.scenarios.map(s => "<li><b>" + esc(s.label) + ".</b> " + esc(s.description) + "</li>").join("") + "</ul>" +
       "<p class='note'>Economic disadvantage groups use fixed cut points: " + OPT.groups.map(g => esc(g.label) + " " + esc(g.range)).join("; ") + ". Each group holds about a quarter of the reference school-years.</p></section>";
  h += "<section class='view' id='glossary'><h3>What do the terms mean?</h3><dl class='terms'>" + TXT.glossary.map(g => "<dt>" + esc(g.term) + "</dt><dd>" + esc(g.definition) + "</dd>").join("") + "</dl></section>";
  const views = Object.keys(TXT.policy);
  h += "<section class='view' id='policy'><h3>How does each filter treat each view?</h3><p class='what'>No filter is applied silently. Each chart states what each filter does to it; this table collects the rules. Filters never refit a statistical model.</p>" +
       "<div class='tablewrap'><table class='policy'><thead><tr><th scope='col'>View</th>" + TXT.filters.map(f => "<th scope='col'>" + esc(TXT.filter_labels[f]) + "</th>").join("") + "</tr></thead><tbody>" +
       views.map(v => "<tr><td>" + esc(VIEWS[v].title) + "</td>" + TXT.filters.map(f => { const p = TXT.policy[v][f]; return '<td class="st-' + p.status + '" title="' + esc(p.text) + '">' + esc(TXT.status_labels[p.status]) + "</td>"; }).join("") + "</tr>").join("") +
       "</tbody></table></div><details class='more'><summary>Reasons, view by view, and rules that depend on the combination chosen</summary>" +
       views.map(v => "<h4>" + esc(VIEWS[v].title) + "</h4><ul>" + TXT.filters.map(f => "<li><b>" + esc(TXT.filter_labels[f]) + ":</b> " + esc(TXT.policy[v][f].text) + "</li>").join("") + "</ul>").join("") +
       "<h4>Rules that depend on the combination chosen</h4><ul>" + TXT.special_rules.map(r => "<li><b>" + esc(VIEWS[r.view].title) + " (" + esc(r.case) + "):</b> " + esc(r.text) + "</li>").join("") + "</ul></details></section>";
  if (DATA.limitations && DATA.limitations.length)
    h += "<section class='view'><h3>What are the study's limitations?</h3><p class='what'>All nineteen limitations recorded in Phase 5, with their status. None of them is resolved by the dashboard.</p><div class='tablewrap'><table><thead><tr><th scope='col'>Limitation</th><th scope='col'>Status</th><th scope='col'>What remains uncertain</th></tr></thead><tbody>" +
         DATA.limitations.map(l => "<tr><td><b>" + esc(l.limitation_id) + "</b> " + esc(l.issue) + "</td><td>" + esc(l.status) + "</td><td>" + esc(l.remaining_uncertainty || "") + "</td></tr>").join("") + "</tbody></table></div>" +
         "<details class='more adv'><summary>Evidence and responses (technical)</summary><ul>" + DATA.limitations.map(l => "<li><b>" + esc(l.limitation_id) + ".</b> " + esc(l.evidence || "") + " <i>Response:</i> " + esc(l.modeling_response || "") + "</li>").join("") + "</ul></details></section>";
  else h += "<section class='view'><h3>What are the study's limitations?</h3><ul>" + OPT.limitation_titles.map(l => "<li>" + esc(l) + "</li>").join("") + "</ul></section>";
  h += "<section class='view'><h3>Confidentiality and distribution</h3><ul>" + P.meta.confidentiality.map(c => "<li>" + esc(c) + "</li>").join("") + "</ul></section>";
  if (!P.figures.length) h += "<section class='view'><h3>Figure catalogue</h3><p class='what'>The validated Section 6.1-6.5 figures use restricted data and are not part of this version.</p></section>";
  else h += "<section class='view' id='catalogue'><h3>Figure catalogue</h3><p class='what'>All " + P.figures.length + " validated figures of Sections 6.1-6.5 and where each appears. Every figure opens in full resolution from this table.</p><div class='tablewrap'><table><thead><tr><th scope='col'>Figure</th><th scope='col'>Question</th><th scope='col'>Page</th><th scope='col'>Shown as</th><th scope='col'>Open</th></tr></thead><tbody>" +
       P.figures.map(f => "<tr><td>" + esc(f.id) + "</td><td>" + esc(f.title) + "</td><td>" + esc((TXT.pages.find(p => p.id === f.page) || {}).nav || f.page) + "</td><td>" + (f.view ? "interactive chart + static reference" : "static figure") + "</td><td>" +
                         (f.png ? '<a href="' + esc(f.png) + '">PNG</a>' : "") + (f.svg ? ' · <a href="' + esc(f.svg) + '">SVG</a>' : "") + "</td></tr>").join("") +
       "</tbody></table></div></section>";
  sec.insertAdjacentHTML("beforeend", h);
}
const PAGE_BUILDERS = {overview: pageOverview, geography: pageGeography, socioeconomic: pageSocio, academic: pageAcademic, trends: pageTrends, findings: pageFindings, methods: pageMethods};
const PAGE_VIEWS = {overview: [], geography: ["map"], socioeconomic: ["ed_scatter", "ed_groups"], academic: ["acad_scatter", "corr"], trends: ["trends"], findings: ["coef", "robust"], methods: []};

// ---------- rendering ----------
function renderFilterStatus(viewId) {
  const box = $("fs-" + viewId), sumBox = $("fsum-" + viewId);
  if (!box) return;
  const fs = filterStatus(viewId, STATE, VO), act = fs.filter(f => f.active);
  // concise summary (both modes): what is applied, and any filter that does not apply here
  const base = (viewId === "trends" && SCHOOL_MEASURES.includes(VO.trend_measure)) || (viewId === "trends" && VO.trend_grouping === "sport") ? "" : SPORT_LABEL[STATE.sport];
  const parts = act.filter(f => f.filter !== "sport").map(f => '<span class="st-' + f.status + '">' + esc(filterValueText(f.filter, STATE)) +
    (f.status === "not_applicable" ? " (not applied here)" : f.status === "unsupported" ? " (not supported here)" : f.status === "highlights" ? " (highlighted)" : "") + "</span>");
  sumBox.innerHTML = "<b>Showing:</b> " + [base ? esc(base) : ""].concat(parts).filter(Boolean).join(" · ") + (act.filter(f => f.filter !== "sport").length ? "" : (base ? " · " : "") + "no other filters") +
    '<span class="adv"> · see the filter details below</span>';
  // detailed treatment of every filter (advanced mode)
  let h = act.length ? "<b>Filters on this view:</b><ul>" + act.map(f => '<li><span class="st st-' + f.status + '">' + esc(TXT.filter_labels[f.filter]) + " · " + esc(filterValueText(f.filter, STATE)) + ": " +
          esc(f.label) + ".</span> " + esc(f.text) + "</li>").join("") + "</ul>" : "<b>Filters on this view:</b> none active (sport: " + esc(SPORT_LABEL[STATE.sport]) + "; main sample; all seasons and divisions).";
  h += "<details><summary>How each filter treats this view</summary><table><tbody>" + fs.map(f => '<tr><th scope="row">' + esc(TXT.filter_labels[f.filter]) + '</th><td class="st-' + f.status + '">' + esc(f.label) + "</td><td>" + esc(f.text) + "</td></tr>").join("") + "</tbody></table></details>";
  box.innerHTML = h;
  box.dataset.status = JSON.stringify(fs.map(f => [f.filter, f.status]));
  // a filter that is set but not applied to this view is also announced in plain words (both modes)
  const off = act.filter(f => f.status === "not_applicable" || f.status === "unsupported");
  if (off.length) sumBox.insertAdjacentHTML("beforeend", "<br>" + off.map(f => "<span class='st-" + f.status + "'>" + esc(TXT.filter_labels[f.filter]) + ":</span> " + esc(f.text)).join(" "));
}
function tableHtml(head, rows) {
  return "<table><thead><tr>" + head.map(h => "<th scope='col'" + (h[1] ? ' class="num"' : "") + ">" + esc(h[0]) + "</th>").join("") + "</tr></thead><tbody>" +
         rows.map(r => "<tr>" + r.map((c, i) => "<td" + (head[i][1] ? ' class="num"' : "") + ">" + esc(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
}
function viewTable(viewId, b) {
  if (viewId === "ed_groups") return tableHtml([["Group"], ["Share range"], ["Average win %", 1], ["95% interval", 1], ["Middle team", 1], ["Team-seasons", 1], ["Schools", 1], ["Note"]],
    OPT.groups.map(g => { const r = b.rows[g.key]; return [g.label, g.range, r && r.estimable ? pct(r.mean) : "no team-seasons", r && r.ci_lo !== null ? pct(r.ci_lo) + " to " + pct(r.ci_hi) : "none",
      r && r.estimable ? pct(r.median) : "n/a", r ? int(r.team_seasons) : "0", r ? int(r.schools) : "0", r ? (r.thin ? "thin subset" : "") + " " + r.interval_status : ""]; }).concat(
      b.rows.All ? [["All groups", "", pct(b.rows.All.mean), "none", pct(b.rows.All.median), int(b.rows.All.team_seasons), int(b.rows.All.schools), ""]] : []));
  if (viewId === "ed_scatter" && b.line) { const L = b.line, ix = L.x.map((x, i) => i).filter(i => i % Math.ceil(L.x.length / 11) === 0 || i === L.x.length - 1);
    return "<p class='note'>Model line at selected shares (" + esc(L.label) + "; " + esc(L.sample) + ").</p>" + tableHtml([["Share", 1], ["Predicted average win %", 1], ["95% interval", 1], ["Support"]],
      ix.map(i => [pct(L.x[i]), pct(L.y[i]), pct(L.lo[i]) + " to " + pct(L.hi[i]), L.thin[i] ? "thin" : "supported"])); }
  if (viewId === "trends") {
    const unit = TM[VO.trend_measure].unit, lines = b.data.filter(t => t.mode && t.mode.indexOf("lines") >= 0 && t.name && t.y && t.y.length === OPT.years.length);
    return tableHtml([["Line"]].concat(OPT.years.map(y => [YEAR_LABEL[y], 1])), lines.map(t => [t.name].concat(t.y.map((v, i) => (v === null ? "n/a" : fmtVal(v, unit)) +
      (t.meta && t.meta.counts && t.meta.counts[i] ? " (" + t.meta.counts[i] + " sch.)" : ""))))) + (b.coverage ? "<p class='note'>" + esc(b.coverage) + " “sch.” = schools behind the average.</p>" : "");
  }
  if (viewId === "coef") return tableHtml([["Estimate"], ["Value", 1], ["95% interval", 1], ["Sample"], ["Team-seasons", 1], ["Schools", 1]],
    b.rows.map(r => [r.block_label + ": " + r.label, r.kind === "point" ? signed(r.est, 2) : (r.kind === "range" ? "range" : "n/a"), r.lo === null ? "n/a" : signed(r.lo, 2) + " to " + signed(r.hi, 2), r.sample_plain, int(r.n_obs), int(r.n_schools)]));
  if (viewId === "corr" && b.cells) { const lab = Object.fromEntries(DATA.corr.vars.map(v => [v.id, v.label]));
    return tableHtml([["Pair"], ["Correlation", 1], ["Team-seasons", 1], ["Schools", 1], ["Support"]], b.cells.filter(c => c.x !== c.y)
      .map(c => [lab[c.y] + " & " + lab[c.x], c.coef === null ? "n/a" : num(c.coef, 2), int(c.n_pairs), int(c.n_schools), c.support])); }
  if (viewId === "ed_scatter" || viewId === "acad_scatter") return "<p class='note'>" + esc(b.summary) + "</p>";
  return "";
}
function techTable(viewId, b) {
  if (viewId === "coef") return tableHtml([["Row"], ["Registry id"], ["Fit id"], ["Sample id"], ["Estimand"], ["Estimate", 1], ["SE", 1], ["Lower", 1], ["Upper", 1], ["p (CR1)", 1], ["p Holm", 1], ["p BH", 1], ["p bootstrap", 1]],
    b.rows.map(r => [r.label, r.registry_id || r.source_key || "", r.fit_id || "", r.sample_id || "", r.estimand || "", num(r.est, 3), num(r.se, 3), num(r.lo, 3), num(r.hi, 3), num(r.p_cr1, 4), num(r.p_holm, 4), num(r.p_bh, 4), num(r.p_boot, 4)]));
  if (viewId === "ed_scatter" && b.line) return tableHtml([["Fit id"], ["Sample id"], ["Team-seasons", 1], ["Schools", 1], ["Inference"]], [[b.line.fit_id, b.line.sample_id, int(b.line.n_obs), int(b.line.n_schools), b.line.inference]]);
  if (viewId === "trends" && b.bench) return tableHtml([["Benchmark"], ["Value"]], [["Measure", b.bench.measure], ["Sport", b.bench.sport], ["Geographic scope", b.bench.scope], ["Weighting", b.bench.weight], ["Sample", b.bench.sample]]);
  return "";
}
// A view whose inputs (filters other than the page, chart options, window width) are unchanged since it was last drawn is not
// redrawn: revisiting a page or changing an option of another view keeps the chart as it is (the correlation heatmap is costly to draw).
const DRAWN_KEY = {};
function renderView(viewId) {
  if (viewId === "map") { renderFilterStatus(viewId); return renderMapView(); }
  const key = JSON.stringify([Object.assign({}, STATE, {page: null}), VO, window.innerWidth]);
  if (DRAWN_KEY[viewId] === key) return Promise.resolve();
  DRAWN_KEY[viewId] = key;
  renderFilterStatus(viewId);
  if (viewId === "robust") return renderRobust();
  const b = BUILDERS[viewId](STATE, VO), chart = $("chart-" + viewId), emp = $("empty-" + viewId);
  emp.hidden = !b.empty; emp.textContent = b.empty || "";
  if (viewId === "corr") $("corr-fix").hidden = !b.unsupported;
  if (viewId === "trends") renderTrendExtras(b);
  const hideChart = b.unsupported || (b.empty && (viewId === "ed_groups" || viewId === "trends" || viewId === "corr" || viewId === "coef") && !b.data.length);
  chart.hidden = !!hideChart;
  // simple mode leaves out model identifiers in the summary; advanced mode shows the full text
  $("sum-" + viewId).innerHTML = '<span class="simple-only">' + esc(b.summary.replace(/ \(Phase 5 [A-Za-z0-9_]+\)/g, "")) + '</span><span class="adv">' + esc(b.summary) + "</span>";
  chart.setAttribute("aria-label", VIEWS[viewId].title + ". " + b.summary);
  $("tbl-" + viewId).innerHTML = hideChart ? "" : viewTable(viewId, b);
  $("tech-" + viewId).innerHTML = techTable(viewId, b);
  RENDERED[viewId] = b;
  if (hideChart) { Plotly.purge(chart); return Promise.resolve(); }
  const fit = fitNarrow(b, chart.clientWidth || window.innerWidth);
  return Plotly.react(chart, fit.data, fit.layout, PLOTLY_CONFIG);
}
// Presentation only: on narrow charts long legend entries and axis titles wrap instead of being cut off.
// The stored chart object (used by the tables and tests) is left unchanged.
function fitNarrow(b, width) {
  if (width >= 560) return b;
  const chars = Math.max(26, Math.floor(width / 8.2));
  const data = b.data.map(t => (t.name && t.name.length > chars && t.showlegend !== false) ? Object.assign({}, t, {name: wrapLabel(t.name, chars)}) : t);
  const layout = Object.assign({}, b.layout);
  for (const ax of ["xaxis", "yaxis"]) {
    const a = layout[ax];
    let txt = a && a.title && a.title.text;
    // first try the short form: "(% of enrolled)" and similar unit notes become "(%)"
    if (txt && txt.length > chars) {
      const short = txt.replace(/\(% of [^)]*\)/, "(%)");
      if (short !== txt) { layout[ax] = Object.assign({}, a, {title: Object.assign({}, a.title, {text: short})}); txt = short; }
    }
    if (txt && txt.indexOf("<br>") < 0 && txt.length > chars) {
      const w = wrapLabel(txt, chars);
      layout[ax] = Object.assign({}, a, {title: Object.assign({}, a.title, {text: w})});
      // an x title on two lines needs room: the legend below moves down by the extra lines and the figure grows to match
      if (ax === "xaxis" && layout.legend && layout.height) {
        const extra = 36 * (w.split("<br>").length - 1), m = layout.margin || {t: 16, b: 60};
        const plotH = layout.height - (m.t || 0) - (m.b || 0);
        layout.legend = Object.assign({}, layout.legend, {y: (layout.legend.y === undefined ? -0.16 : layout.legend.y) - extra / plotH});
        layout.height = layout.height + extra;
      }
    }
  }
  return {data, layout};
}
function renderTrendExtras(b) {
  const g = VO.trend_grouping, picker = $("trend-picker"), n = VO.trend_schools.length, max = TXT.max_trend_schools;
  picker.hidden = g !== "schools";
  $("trend-hint").textContent = TC[g].text + (g === "schools" ? " " + n + " of " + max + " chosen." : "");
  const chips = $("trend-school-chips");
  chips.innerHTML = VO.trend_schools.map((id, k) => '<li><span class="swatch" style="background:' + SERIES[k % SERIES.length].color + '" aria-hidden="true"></span>' + esc(SCHOOL[id].display) +
    ' <button type="button" data-remove="' + esc(id) + '" aria-label="Remove ' + esc(SCHOOL[id].display) + ' from the comparison">×</button></li>').join("");
  $("trend-school-add").disabled = $("trend-school-input").disabled = n >= max;
  $("trend-school-input").placeholder = n >= max ? "Limit of " + max + " reached: remove one first" : "Type a school name";
  $("trend-school-clear").hidden = n === 0;
  $("trend-school-addsel").hidden = !(STATE.school !== null && !VO.trend_schools.includes(STATE.school));
  if (STATE.school !== null) $("trend-school-addsel").textContent = "Add the highlighted school (" + SCHOOL[STATE.school].display + ")";
  const nt = $("trend-notice"); nt.hidden = !b.notice; nt.textContent = b.notice || "";
  const bn = $("trend-bench-note"); bn.hidden = !(VO.trend_benchmark === "on");
  const benchOk = !["region", "sport", "balanced", "scenario"].includes(g);
  bn.textContent = !benchOk ? "The benchmark is not added to this comparison: its lines already are regional averages or alternative samples." :
    (b.bench ? "Regional benchmark (dashed grey): " + b.bench.measure + "; " + b.bench.sport + "; " + b.bench.scope + "; " + b.bench.weight.toLowerCase() + "; " + b.bench.sample + ". " : "") + TXT.benchmark_text;
}
function tileSymbol(s) {
  const t = (s || "").toLowerCase();
  if (t.startsWith("not applicable") || t.startsWith("not tested") || t === "") return ["–", "not tested"];
  if (t.indexOf("reversal") >= 0 || t.indexOf("revers") >= 0) return ["✕", "direction reversed"];
  if (t.indexOf("direction and magnitude stable") >= 0) return ["●", "stable"];
  if (t.indexOf("direction stable") >= 0) return ["◐", "direction stable"];
  return ["○", "changes"];
}
function renderRobust() {
  const rows = rowsOf(DATA.tiles, r => r.sport === STATE.sport), dims = [...new Set(rows.map(r => r.dimension))];
  const keys = [...new Set(rows.map(r => r.reference_key + "|" + r.quantity))];
  let h = "<table class='tiles'><thead><tr><th scope='col'>Estimate</th>" + dims.map(d => "<th scope='col'>" + esc(d) + "</th>").join("") + "</tr></thead><tbody>";
  for (const k of keys) {
    const [ref, q] = k.split("|"), lab = (OPT.tile_labels[ref] || ref) + ", " + q;
    h += "<tr><td class='lab'>" + esc(lab) + "</td>" + dims.map(d => {
      const r = rows.find(x => x.reference_key + "|" + x.quantity === k && x.dimension === d);
      if (!r) return "<td>–</td>";
      const [sym] = tileSymbol(r.status_drawn);
      return '<td title="' + esc(r.status_source) + '"><span class="tile-sym" aria-hidden="true">' + sym + "</span>" + esc(r.status_drawn) + "<br><span class='note adv'>" + esc(r.tile_text) + "</span></td>";
    }).join("") + "</tr>";
  }
  $("robust-table").innerHTML = h + "</tbody></table><p class='note'>Symbols repeat the words: ● direction and size stable · ◐ direction stable, size changes · ○ other change · ✕ direction reversed · – not tested.<span class='adv'> Cell detail: comparisons made and the share of intervals excluding zero.</span></p>";
  $("sum-robust").textContent = SPORT_LABEL[STATE.sport] + ": " + keys.length + " saved estimates across " + dims.length + " families of alternative choices.";
  return Promise.resolve();
}
function renderMapView() {
  const host = $("map-host");
  return mapCreate(host).then(() => mapPush(STATE)).then(() => { renderGeoSchool(); mapFit(); $("sum-map").textContent = "Map: " + SPORT_LABEL[STATE.sport] + ", " + YEAR_LABEL[mapYear(STATE)] +
    (STATE.year === "all" ? " (the map shows one season at a time; with “All seasons” it shows the most recent)" : "") + ", " + (STATE.division === "all" ? "all divisions" : STATE.division) + "."; });
}
function renderGeoSchool() {
  const box = $("geo-school");
  if (STATE.school === null) { box.innerHTML = "<b>No school highlighted.</b> Click a school on the map or type its name in “Highlight a school” above. Its seasons are then marked on the other pages."; return; }
  const s = SCHOOL[STATE.school];
  box.innerHTML = "<b>Highlighted: " + esc(s.display) + "</b> (" + esc(s.division) + "). Its profile, with its neighborhood context, is in the map's “School profile” panel. See this school elsewhere:" +
    '<div class="row"><button type="button" data-go="socioeconomic" data-view="ed_scatter">Its seasons against economic disadvantage</button>' +
    '<button type="button" data-go="academic" data-view="acad_scatter">Its seasons against academic measures</button>' +
    '<button type="button" data-go="trends" data-view="trends" data-add-school="1">Compare it over time</button></div>' +
    "<p class='note'>These pages mark the school among all others; they do not compute anything for one school.</p>";
}
