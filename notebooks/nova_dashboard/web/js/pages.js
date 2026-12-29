// pages.js: builds the seven pages from the payload text and renders their views.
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
  fig.innerHTML = img + "<figcaption><span class='fid'>" + esc(f.id) + "</span> · " + esc(f.title) + "<br><span class='note'>" + esc(f.nature) + ". " +
    esc(f.sample) + "</span>" + (withReading && f.reading ? "<br>" + esc(f.reading) : "") +
    "<br><span class='note'>Full resolution: " + (f.svg ? '<a href="' + esc(f.svg) + '">SVG</a>' : "") + (f.pdf ? ' · <a href="' + esc(f.pdf) + '">PDF</a>' : "") + "</span></figcaption>";
  return fig;
}
function viewCard(viewId, controlsHtml, extraHtml) {
  const V = VIEWS[viewId];
  const sec = el("section", {class: "view", id: "view-" + viewId, "aria-labelledby": "vh-" + viewId});
  let h = '<h3 id="vh-' + viewId + '">' + esc(V.title) + "</h3>" + badge(V.nature) + '<p class="what">' + esc(V.what) + "</p>";
  if (controlsHtml) h += '<div class="vctl">' + controlsHtml + "</div>";
  h += '<div class="fstatus" id="fs-' + viewId + '"></div>';
  h += '<div class="empty" id="empty-' + viewId + '" hidden></div>';
  if (viewId !== "map" && viewId !== "robust") h += '<div class="chart' + (viewId === "corr" ? " tall" : "") + '" id="chart-' + viewId + '" role="img" aria-label="' + esc(V.title) + '"></div>';
  h += (extraHtml || "");
  h += '<p class="summary" id="sum-' + viewId + '" aria-live="polite"></p>';
  h += '<div class="read3"><div><h4>How to read it</h4><p>' + esc(V.read) + "</p></div><div><h4>What is included</h4><p>" + esc(V.included) +
       "</p></div><div><h4>Higher or lower</h4><p>" + esc(V.higher) + "</p></div></div>";
  h += '<div class="keep"><h4>Keep in mind</h4><ul>' + V.quals.map(q => "<li>" + esc(TXT.qualifications[q]) + "</li>").join("") + "</ul></div>";
  h += '<details class="more" id="tbl-wrap-' + viewId + '"><summary>Table of the values shown (text alternative)</summary><div class="tablewrap" id="tbl-' + viewId + '"></div></details>';
  h += '<details class="more"><summary>Technical details</summary><p class="note">' + esc(V.technical) + '</p><div class="tablewrap" id="tech-' + viewId + '"></div></details>';
  const eq = V.equivalents.filter(id => FIG[id]);
  if (eq.length) h += '<details class="more refs" id="refs-' + viewId + '"><summary>Original validated figures, static reference (' + eq.join(", ") + ")</summary><div class='gallery' id='gal-" + viewId + "'></div></details>";
  sec.innerHTML = h;
  const gal = sec.querySelector("#gal-" + viewId);
  if (gal) eq.forEach(id => gal.appendChild(figureCard(FIG[id], false)));
  return sec;
}
function selectHtml(id, label, items) {
  return '<div class="ctl"><label for="' + id + '">' + esc(label) + '</label><select id="' + id + '">' + items.map(([v, l]) => '<option value="' + esc(v) + '">' + esc(l) + "</option>").join("") + "</select></div>";
}
function pageShell(p) {
  const sec = el("section", {class: "page", id: "page-" + p.id, "aria-labelledby": "ph-" + p.id, hidden: true});
  sec.innerHTML = '<h2 class="page-title" id="ph-' + p.id + '">' + esc(p.title) + '</h2><p class="page-intro">' + esc(p.intro) + "</p>";
  return sec;
}
function staticOnly(pageId) {
  const figs = P.figures.filter(f => f.page === pageId && !f.view);
  if (!figs.length) return null;
  const sec = el("section", {class: "view", id: "static-" + pageId, "aria-labelledby": "sh-" + pageId});
  sec.innerHTML = '<h3 id="sh-' + pageId + '">More figures on this topic (static)</h3><p class="what">These validated figures are shown as they were made; they combine several comparisons and do not gain from interaction. Each caption says how to read it.</p>';
  const g = el("div", {class: "gallery"});
  figs.forEach(f => g.appendChild(figureCard(f, true)));
  sec.appendChild(g);
  sec.insertAdjacentHTML("beforeend", '<div class="keep"><h4>Keep in mind</h4><ul><li>' + esc(TXT.qualifications.assoc) + "</li><li>" + esc(TXT.qualifications.eye) + "</li><li>" + esc(TXT.qualifications.local) + "</li></ul></div>");
  return sec;
}

// One finding card: every part is visible without opening anything (limits and stability are not in a collapsed panel).
function findingCard(f) {
  const cls = f.sport === "football" ? "" : (f.sport === "boys_basketball" ? " bb" : " both");
  return '<article class="card finding' + cls + (f.tier === "supplementary" ? " supplementary" : "") + '" data-claim="' + esc(f.claim_id) + '" data-tier="' + esc(f.tier) + '">' +
    "<h4>" + esc(f.heading) + "</h4>" +
    '<p class="chips"><span class="badge est" data-part="estimand">' + esc(f.estimand) + "</span>" +
    (f.assessment ? '<span class="badge prov" data-part="assessment">Provisional assessment: ' + esc(f.assessment) + "</span>" : "") + "</p>" +
    '<p data-part="text">' + esc(f.text) + "</p>" +
    '<dl class="fparts">' +
    '<dt>What it compares</dt><dd data-part="estimand_text">' + esc(f.estimand_text) + "</dd>" +
    '<dt>What limits it</dt><dd data-part="limiting">' + esc(f.limiting) + "</dd>" +
    '<dt>How stable</dt><dd data-part="robustness"><span data-part="robustness_plain">' + esc(f.robustness_plain) + "</span>" +
      (f.robustness_note ? ' <span data-part="robustness_note">' + esc(f.robustness_note) + "</span>" : "") +
      ' <span class="note">(Category: <span data-part="robustness_label">' + esc(f.robustness_label) + "</span>)</span></dd>" +
    '<dt>Caveats</dt><dd data-part="caveats">' + esc(f.caveats) + "</dd></dl>" +
    '<button type="button" data-go="' + esc(f.page) + '" data-view="' + esc(f.view || "") + '">See the evidence</button></article>';
}
// ---------- page builders ----------
function pageOverview(sec) {
  const C = DATA.coverage;
  if (C) {
    sec.insertAdjacentHTML("beforeend", '<div class="stats">' + C.items.map(c => '<div class="card"><div class="stat">' + esc(c.value) + "</div><div>" + esc(c.label) + "</div></div>").join("") + "</div>");
  }
  if (P.meta.variant === "local") sec.insertAdjacentHTML("beforeend", '<div class="row"><button type="button" class="primary" id="walk-start">Start the guided walkthrough (' + TXT.walkthrough.length + ' steps)</button></div>');
  else sec.insertAdjacentHTML("beforeend", '<div class="empty">' + esc(P.meta.unavailable_page_text) + "</div>");
  sec.insertAdjacentHTML("beforeend", "<h3>Research questions</h3><p class='note'>The study's three hypotheses, in the research plan's original wording.</p><ol class='rq'>" +
    OPT.hypotheses.map(h => "<li><b>" + esc(h.id) + ".</b> " + esc(h.text) + "</li>").join("") + "</ol>");
  if (DATA.findings && DATA.findings.length) {
    let h = "<h3>Selected findings so far <span class='badge prov'>Provisional</span></h3><p class='note'>Plain-language statements from the study's traced claims (Section 5.5), " +
            "chosen by a fixed rule that does not depend on statistical significance, so inconclusive results are listed too. Each is an association within the study's models, " +
            "not a cause, and is provisional until the formal review in Section 7.1. Every card shows what limits it and how stable it was. " +
            "“ED” means the share of economically disadvantaged students.</p><div class='cards findings-grid'>";
    for (const f of DATA.findings) h += findingCard(f);
    sec.insertAdjacentHTML("beforeend", h + "</div>");
  }
  if (DATA.comparisons && DATA.comparisons.length) {
    const cols = TXT.comparison_columns;
    let t = "<h3 id='cmp-h'>Baseline, adjusted and within-school: three different questions</h3><p class='note'>" + esc(TXT.comparison_rule) + "</p>" +
            "<div class='tablewrap'><table class='compare-estimands' aria-labelledby='cmp-h'><thead><tr><th scope='col'>Sport</th>" +
            cols.map(c => "<th scope='col'>" + esc(c.label) + "</th>").join("") + "</tr></thead><tbody>";
    for (const row of DATA.comparisons) {
      t += "<tr data-sport='" + esc(row.sport) + "'><th scope='row'>" + esc(SPORT_LABEL[row.sport] || row.sport) + "</th>" +
           row.cells.map(c => "<td data-claim='" + esc(c.claim_id) + "' data-key='" + esc(c.key) + "'><span class='badge est'>" + esc(c.estimand) + "</span><br>" + esc(c.text) +
                              (c.flags ? "<br><span class='note'><b>Note:</b> " + esc(c.flags) + "</span>" : "") +
                              "<br><span class='note'><b>Stability:</b> " + esc(c.robustness_plain) + "</span></td>").join("") + "</tr>";
    }
    sec.insertAdjacentHTML("beforeend", t + "</tbody></table></div>");
  }
  if (DATA.supplementary && DATA.supplementary.length) {
    sec.insertAdjacentHTML("beforeend", "<section class='supp' aria-labelledby='supp-h'><h3 id='supp-h'>Supplementary insight <span class='badge prov'>Exploratory</span></h3>" +
      "<p class='note'>" + esc(TXT.supplementary_rule) + "</p><div class='cards findings-grid'>" + DATA.supplementary.map(findingCard).join("") + "</div></section>");
  }
  if (DATA.hypotheses && DATA.hypotheses.length) {
    sec.insertAdjacentHTML("beforeend", "<h3>Provisional assessment of each hypothesis</h3><p class='note'>Phase 5 assessments under pre-set rules; formal review in Section 7.1. " +
      "“Supported within the specified model” describes an association in one model, not a cause.</p><div class='tablewrap'><table><thead><tr><th>Hypothesis</th><th>Sport</th><th>Provisional assessment</th></tr></thead><tbody>" +
      DATA.hypotheses.map(h => "<tr><td>" + esc(h.hypothesis) + "</td><td>" + esc(SPORT_LABEL[h.sport] || h.sport) + "</td><td>" + esc(h.overall_assessment) + "</td></tr>").join("") + "</tbody></table></div>");
  }
  let nav = "<h3>Explore the dashboard</h3><div class='cards'>";
  for (const p of TXT.pages.slice(1)) nav += '<div class="card"><h3>' + esc(p.nav.replace(/^\d+\.\s*/, "")) + "</h3><p class='note'>" + esc(p.title) + '</p><button type="button" data-go="' + esc(p.id) + '">Open</button></div>';
  sec.insertAdjacentHTML("beforeend", nav + "</div>");
  sec.insertAdjacentHTML("beforeend", '<div class="keep"><h4>Keep in mind</h4><ul>' + ["assoc", "relative", "flags", "local"].map(q => "<li>" + esc(TXT.qualifications[q]) + "</li>").join("") + "</ul></div>");
}
function pageGeography(sec) {
  const card = viewCard("map", "", '<div class="selected-school" id="geo-school" aria-live="polite"></div><p class="note">The map keeps its own Section 6.6 controls; they stay in step with the filter bar above (sport, season, division and school).</p><div id="map-host"></div>');
  card.querySelector("#tbl-wrap-map").remove();
  sec.appendChild(card);
  sec.insertAdjacentHTML("beforeend", '<section class="view"><h3>Four kinds of information, kept apart</h3><div class="read3" style="grid-template-columns:repeat(4,minmax(0,1fr))">' +
    "<div><h4>One school's profile</h4><p>Opened by clicking a school on the map: its own measured values, season by season. A description, not a score.</p></div>" +
    "<div><h4>Two schools side by side</h4><p>The map's comparison panel lists two schools' values next to each other. No difference is tested.</p></div>" +
    "<div><h4>Regional summaries</h4><p>Pages 3-5 summarise many schools at once (averages, groups, correlations). A selected school is only highlighted there.</p></div>" +
    "<div><h4>Full-sample model estimates</h4><p>Page 6 shows saved estimates from all schools in a model's sample. No estimate exists for one school.</p></div></div></section>");
}
function pageSocio(sec) {
  const lines = [["unadjusted", "Straight line, no season adjustment"], ["adjusted", "Straight line, allowing for differences between seasons"],
                 ["curved", "Curved line, exploratory (boys' basketball only)"], ["none", "No line (dots only)"]];
  sec.appendChild(viewCard("ed_scatter", selectHtml("vo-scatter_line", "Model line", lines)));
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
  const c = selectHtml("vo-trend_measure", "Measure", [["win", "Win %, full season"], ["ed", "Economically disadvantaged share"]]) +
            selectHtml("vo-trend_grouping", "Lines", OPT.trend_groupings.map(g => [g.id, g.label])) +
            selectHtml("vo-trend_weight", "Summary (win %)", OPT.trend_weights.win.map(w => [w.id, w.label])) +
            selectHtml("vo-trend_ed_weight", "Summary (share)", OPT.trend_weights.ed.map(w => [w.id, w.label]));
  sec.appendChild(viewCard("trends", c));
}
function pageFindings(sec) {
  if (DATA.hypotheses && DATA.hypotheses.length) {
    const box = el("section", {class: "view", id: "view-hypotheses", "aria-labelledby": "hh"});
    box.innerHTML = '<h3 id="hh">How do the provisional assessments answer each hypothesis?</h3><span class="badge prov">Provisional (Phase 5; formal review in Section 7.1)</span>' +
      "<p class='what'>Each hypothesis is assessed per sport with the rule below. The words are fixed categories, not strengths of evidence on a scale.</p><div class='tablewrap'><table><thead><tr><th>Hypothesis (original wording)</th><th>Sport</th><th>Provisional assessment</th></tr></thead><tbody>" +
      DATA.hypotheses.map(h => "<tr><td><b>" + esc(h.hypothesis) + ".</b> " + esc(h.original_wording) + "</td><td>" + esc(SPORT_LABEL[h.sport] || h.sport) + "</td><td>" + esc(h.overall_assessment) + "</td></tr>").join("") +
      "</tbody></table></div><details class='more'><summary>Assessment rule and evidence (technical)</summary><p class='note'>" + esc(DATA.hypotheses[0].assessment_rule) + "</p>" +
      DATA.hypotheses.map(h => "<h4>" + esc(h.hypothesis) + ", " + esc(SPORT_LABEL[h.sport] || h.sport) + "</h4><p class='note'><b>Supporting:</b> " + esc(h.supporting_evidence) + "<br><b>Limiting:</b> " +
        esc(h.inconsistent_or_limiting_evidence) + "<br><b>Uncertainty:</b> " + esc(h.statistical_uncertainty) + "<br><b>Sensitivity:</b> " + esc(h.sensitivity_results) + "</p>").join("") +
      "</details><div class='keep'><h4>Keep in mind</h4><ul><li>" + esc(TXT.qualifications.assoc) + "</li><li>" + esc(TXT.qualifications.model) + "</li></ul></div>";
    sec.appendChild(box);
  }
  sec.appendChild(viewCard("coef", selectHtml("vo-coef_figure", "Which comparison", Object.entries(TXT.coef_view_label))));
  const rob = viewCard("robust", "", '<div class="tablewrap" id="robust-table"></div>');
  rob.querySelector("#tbl-wrap-robust").remove();
  sec.appendChild(rob);
}
function pageMethods(sec) {
  let h = "<section class='view'><h3>Where do the data come from?</h3><div class='tablewrap'><table><thead><tr><th>Data</th><th>Provider</th><th>Redistribution</th></tr></thead><tbody>" +
          TXT.data_sources.map(d => "<tr><td>" + esc(d.data) + "</td><td>" + esc(d.provider) + "</td><td>" + esc(d.status) + "</td></tr>").join("") + "</tbody></table></div></section>";
  h += "<section class='view'><h3>Which samples are used?</h3><ul>" + OPT.scenarios.map(s => "<li><b>" + esc(s.label) + ".</b> " + esc(s.description) + "</li>").join("") + "</ul>" +
       "<p class='note'>Economic disadvantage groups use fixed cut points: " + OPT.groups.map(g => esc(g.label) + " " + esc(g.range)).join("; ") + ". Each group holds about a quarter of the reference school-years.</p></section>";
  h += "<section class='view'><h3>What do the terms mean?</h3><dl>" + TXT.glossary.map(g => "<dt><b>" + esc(g.term) + "</b></dt><dd>" + esc(g.definition) + "</dd>").join("") + "</dl></section>";
  const views = Object.keys(TXT.policy);
  h += "<section class='view' id='policy'><h3>How does each filter treat each view?</h3><p class='what'>No filter is applied silently. Each view lists what each filter does to it; this table collects the rules. Hover or read the list below for the reasons.</p>" +
       "<div class='tablewrap'><table class='policy'><thead><tr><th>View</th>" + TXT.filters.map(f => "<th>" + esc(TXT.filter_labels[f]) + "</th>").join("") + "</tr></thead><tbody>" +
       views.map(v => "<tr><td>" + esc(VIEWS[v].title) + "</td>" + TXT.filters.map(f => { const p = TXT.policy[v][f]; return '<td class="st-' + p.status + '" title="' + esc(p.text) + '">' + esc(TXT.status_labels[p.status]) + "</td>"; }).join("") + "</tr>").join("") +
       "</tbody></table></div><details class='more'><summary>Reasons, view by view, and state-dependent rules</summary>" +
       views.map(v => "<h4>" + esc(VIEWS[v].title) + "</h4><ul>" + TXT.filters.map(f => "<li><b>" + esc(TXT.filter_labels[f]) + ":</b> " + esc(TXT.policy[v][f].text) + "</li>").join("") + "</ul>").join("") +
       "<h4>Rules that depend on the combination chosen</h4><ul>" + TXT.special_rules.map(r => "<li><b>" + esc(VIEWS[r.view].title) + " — " + esc(r.case) + ":</b> " + esc(r.text) + "</li>").join("") + "</ul></details></section>";
  if (DATA.limitations && DATA.limitations.length)
    h += "<section class='view'><h3>What are the study's limitations?</h3><p class='what'>All nineteen limitations recorded in Phase 5, with their status. None of them is resolved by the dashboard.</p><div class='tablewrap'><table><thead><tr><th>Limitation</th><th>Status</th><th>What remains uncertain</th></tr></thead><tbody>" +
         DATA.limitations.map(l => "<tr><td><b>" + esc(l.limitation_id) + "</b> " + esc(l.issue) + "</td><td>" + esc(l.status) + "</td><td>" + esc(l.remaining_uncertainty || "") + "</td></tr>").join("") + "</tbody></table></div>" +
         "<details class='more'><summary>Evidence and responses (technical)</summary><ul>" + DATA.limitations.map(l => "<li><b>" + esc(l.limitation_id) + ".</b> " + esc(l.evidence || "") + " <i>Response:</i> " + esc(l.modeling_response || "") + "</li>").join("") + "</ul></details></section>";
  else h += "<section class='view'><h3>What are the study's limitations?</h3><ul>" + OPT.limitation_titles.map(l => "<li>" + esc(l) + "</li>").join("") + "</ul></section>";
  h += "<section class='view'><h3>Confidentiality and distribution</h3><ul>" + P.meta.confidentiality.map(c => "<li>" + esc(c) + "</li>").join("") + "</ul></section>";
  if (!P.figures.length) h += "<section class='view'><h3>Figure catalogue</h3><p class='what'>The validated Section 6.1-6.5 figures use restricted data and are not part of this version.</p></section>";
  else h += "<section class='view'><h3>Figure catalogue</h3><p class='what'>All " + P.figures.length + " validated figures of Sections 6.1-6.5 and where each appears.</p><div class='tablewrap'><table><thead><tr><th>Figure</th><th>Question</th><th>Page</th><th>Shown as</th></tr></thead><tbody>" +
       P.figures.map(f => "<tr><td>" + esc(f.id) + "</td><td>" + esc(f.title) + "</td><td>" + esc((TXT.pages.find(p => p.id === f.page) || {}).nav || f.page) + "</td><td>" + (f.view ? "interactive view + static reference" : "static figure") + "</td></tr>").join("") +
       "</tbody></table></div></section>";
  sec.insertAdjacentHTML("beforeend", h);
}
const PAGE_BUILDERS = {overview: pageOverview, geography: pageGeography, socioeconomic: pageSocio, academic: pageAcademic, trends: pageTrends, findings: pageFindings, methods: pageMethods};
const PAGE_VIEWS = {overview: [], geography: ["map"], socioeconomic: ["ed_scatter", "ed_groups"], academic: ["acad_scatter", "corr"], trends: ["trends"], findings: ["coef", "robust"], methods: []};

// ---------- rendering ----------
function renderFilterStatus(viewId) {
  const box = $("fs-" + viewId);
  if (!box) return;
  const fs = filterStatus(viewId, STATE, VO), act = fs.filter(f => f.active);
  let h = act.length ? "<b>Filters on this view:</b><ul>" + act.map(f => '<li><span class="st st-' + f.status + '">' + esc(TXT.filter_labels[f.filter]) + " · " + esc(filterValueText(f.filter, STATE)) + " — " +
          esc(f.label) + ".</span> " + esc(f.text) + "</li>").join("") + "</ul>" : "<b>Filters on this view:</b> none active (sport: " + esc(SPORT_LABEL[STATE.sport]) + "; main sample; all seasons and divisions).";
  h += "<details><summary>How each filter treats this view</summary><table><tbody>" + fs.map(f => '<tr><th scope="row">' + esc(TXT.filter_labels[f.filter]) + '</th><td class="st-' + f.status + '">' + esc(f.label) + "</td><td>" + esc(f.text) + "</td></tr>").join("") + "</tbody></table></details>";
  box.innerHTML = h;
  box.dataset.status = JSON.stringify(fs.map(f => [f.filter, f.status]));
}
function tableHtml(head, rows) {
  return "<table><thead><tr>" + head.map(h => "<th" + (h[1] ? ' class="num"' : "") + ">" + esc(h[0]) + "</th>").join("") + "</tr></thead><tbody>" +
         rows.map(r => "<tr>" + r.map((c, i) => "<td" + (head[i][1] ? ' class="num"' : "") + ">" + esc(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
}
function viewTable(viewId, b) {
  if (viewId === "ed_groups") return tableHtml([["Group"], ["Share range"], ["Average win %", 1], ["95% interval", 1], ["Middle team", 1], ["Team-seasons", 1], ["Schools", 1], ["Note"]],
    OPT.groups.map(g => { const r = b.rows[g.key]; return [g.label, g.range, r && r.estimable ? pct(r.mean) : "no team-seasons", r && r.ci_lo !== null ? pct(r.ci_lo) + " to " + pct(r.ci_hi) : "none",
      r && r.estimable ? pct(r.median) : "—", r ? int(r.team_seasons) : "0", r ? int(r.schools) : "0", r ? (r.thin ? "thin subset" : "") + " " + r.interval_status : ""]; }).concat(
      b.rows.All ? [["All groups", "", pct(b.rows.All.mean), "none", pct(b.rows.All.median), int(b.rows.All.team_seasons), int(b.rows.All.schools), ""]] : []));
  if (viewId === "ed_scatter" && b.line) { const L = b.line, ix = L.x.map((x, i) => i).filter(i => i % Math.ceil(L.x.length / 11) === 0 || i === L.x.length - 1);
    return "<p class='note'>Model line at selected shares (" + esc(L.label) + "; " + esc(L.sample) + ").</p>" + tableHtml([["Share", 1], ["Predicted average win %", 1], ["95% interval", 1], ["Support"]],
      ix.map(i => [pct(L.x[i]), pct(L.y[i]), pct(L.lo[i]) + " to " + pct(L.hi[i]), L.thin[i] ? "thin" : "supported"])); }
  if (viewId === "trends") return tableHtml([["Line"]].concat(OPT.years.map(y => [YEAR_LABEL[y], 1])), b.data.filter(t => t.mode && t.mode.indexOf("lines") >= 0 && t.name && t.y && t.y.length === OPT.years.length)
      .map(t => [t.name + (t.xaxis && t.xaxis !== "x" ? "" : "")].concat(t.y.map(v => v === null ? "—" : pct(v)))));
  if (viewId === "coef") return tableHtml([["Estimate"], ["Value", 1], ["95% interval", 1], ["Sample"], ["Team-seasons", 1], ["Schools", 1]],
    b.rows.map(r => [r.block_label + ": " + r.label, r.kind === "point" ? signed(r.est, 2) : (r.kind === "range" ? "range" : "n/a"), r.lo === null ? "—" : signed(r.lo, 2) + " to " + signed(r.hi, 2), r.sample_plain, int(r.n_obs), int(r.n_schools)]));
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
  return "";
}
function renderView(viewId) {
  renderFilterStatus(viewId);
  if (viewId === "map") return renderMapView();
  if (viewId === "robust") return renderRobust();
  const b = BUILDERS[viewId](STATE, VO), chart = $("chart-" + viewId), emp = $("empty-" + viewId);
  emp.hidden = !b.empty; emp.textContent = b.empty || "";
  if (viewId === "corr") $("corr-fix").hidden = !b.unsupported;
  const hideChart = b.unsupported || (b.empty && (viewId === "ed_groups" || viewId === "trends" || viewId === "corr" || viewId === "coef") && !b.data.length) || (viewId === "trends" && b.unsupported);
  chart.hidden = !!hideChart;
  $("sum-" + viewId).textContent = b.summary;
  chart.setAttribute("aria-label", VIEWS[viewId].title + ". " + b.summary);
  $("tbl-" + viewId).innerHTML = hideChart ? "" : viewTable(viewId, b);
  $("tech-" + viewId).innerHTML = techTable(viewId, b);
  RENDERED[viewId] = b;
  if (hideChart) { Plotly.purge(chart); return Promise.resolve(); }
  return Plotly.react(chart, b.data, b.layout, PLOTLY_CONFIG);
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
  let h = "<table class='tiles'><thead><tr><th>Estimate</th>" + dims.map(d => "<th>" + esc(d) + "</th>").join("") + "</tr></thead><tbody>";
  for (const k of keys) {
    const [ref, q] = k.split("|"), lab = (OPT.tile_labels[ref] || ref) + " — " + q;
    h += "<tr><td class='lab'>" + esc(lab) + "</td>" + dims.map(d => {
      const r = rows.find(x => x.reference_key + "|" + x.quantity === k && x.dimension === d);
      if (!r) return "<td>–</td>";
      const [sym, word] = tileSymbol(r.status_drawn);
      return '<td title="' + esc(r.status_source) + '"><span class="tile-sym" aria-hidden="true">' + sym + "</span>" + esc(r.status_drawn) + "<br><span class='note'>" + esc(r.tile_text) + "</span></td>";
    }).join("") + "</tr>";
  }
  $("robust-table").innerHTML = h + "</tbody></table><p class='note'>Symbols repeat the words: ● direction and size stable · ◐ direction stable, size changes · ○ other change · ✕ direction reversed · – not tested. Cell detail: comparisons made and the share of intervals excluding zero.</p>";
  $("sum-robust").textContent = SPORT_LABEL[STATE.sport] + ": " + keys.length + " saved estimates across " + dims.length + " families of alternative choices.";
  return Promise.resolve();
}
function renderMapView() {
  const host = $("map-host");
  return mapCreate(host).then(() => mapPush(STATE)).then(() => { renderGeoSchool(); mapFit(); $("sum-map").textContent = "Map state: " + SPORT_LABEL[STATE.sport] + ", " + YEAR_LABEL[mapYear(STATE)] +
    (STATE.year === "all" ? " (the map shows one season; “All seasons” shows the most recent)" : "") + ", " + (STATE.division === "all" ? "all divisions" : STATE.division) + "."; });
}
function renderGeoSchool() {
  const box = $("geo-school");
  if (STATE.school === null) { box.innerHTML = "<b>No school selected.</b> Click a school on the map or find it by name in the filter bar; its seasons are then highlighted on pages 3-5."; return; }
  const s = SCHOOL[STATE.school];
  box.innerHTML = "<b>Selected: " + esc(s.display) + "</b> (" + esc(s.division) + "). Its profile is in the map's “School profile” panel. See this school's own values elsewhere: " +
    '<div class="row"><button type="button" data-go="socioeconomic" data-view="ed_scatter">Its seasons in the economic disadvantage scatter</button>' +
    '<button type="button" data-go="academic" data-view="acad_scatter">Its seasons beside academic measures</button>' +
    '<button type="button" data-go="trends" data-view="trends">Its yearly values over time</button></div>' +
    "<p class='note'>These pages highlight the school among all others; they do not compute anything for one school.</p>";
}
