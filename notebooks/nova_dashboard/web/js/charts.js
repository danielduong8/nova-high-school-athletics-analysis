// charts.js: pure figure builders. Each takes the state and view options and returns {data, layout, summary, empty}.
// They only select precomputed rows from the payload and lay them out; no statistic is computed here.
"use strict";
const SEL_COLOR = OPT.colors.selection, FADED = OPT.colors.faded;
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; }
function baseLayout(extra) {
  return Object.assign({showlegend: true, font: FONT, paper_bgcolor: "#FFFFFF", plot_bgcolor: "#FFFFFF", hovermode: "closest", margin: {l: 70, r: 20, t: 16, b: 60},
    hoverlabel: {bgcolor: "#FFFFFF", bordercolor: "#1F2933", font: {size: 14, color: "#1F2933"}, align: "left"},
    legend: {orientation: "h", x: 0, xanchor: "left", y: -0.16, yanchor: "top", font: {size: 13}, itemclick: false, itemdoubleclick: false}}, extra || {});
}
// Percent axes run from 0 to 100% (padded slightly so marks at exactly 0% or 100% are not cut by the frame).
function PCT_AXIS(title, range) {
  const r = range || [0, 100], pad = (r[1] - r[0]) * 0.03;
  return {title: {text: title, font: {size: 14}}, range: [r[0] - pad, r[1] + pad], tickmode: "linear", tick0: r[0], dtick: (r[1] - r[0]) > 50 ? 20 : 10,
          ticksuffix: "%", gridcolor: OPT.colors.grid, zeroline: false, tickfont: {size: 13}, showline: true, linecolor: "#9AA5B1"};
}
// Narrow screens (phones, narrow windows) get wrapped labels in the forest plot.
function NARROW() { return window.innerWidth < 700; }
function wrapLabel(text, width) {
  if (!width || text.length <= width) return text;
  const out = [];
  let line = "";
  for (const w of text.split(" ")) { if (line && (line + " " + w).length > width) { out.push(line); line = w; } else line = line ? line + " " + w : w; }
  if (line) out.push(line);
  return out.join("<br>");
}
function keptIn(r, scen) { return scen === "S1" || r["kept_" + scen] === true; }
function matchObs(r, st) {
  return (st.year === "all" || r.year === st.year) && (st.division === "all" || r.division === st.division) &&
         (st.group === "all" || r.group === st.group) && keptIn(r, st.scenario);
}
function selectionWords(st) {
  const w = [];
  if (st.year !== "all") w.push(YEAR_LABEL[st.year]);
  if (st.division !== "all") w.push(st.division);
  if (st.group !== "all") w.push(GROUP[st.group].label + " group");
  if (st.scenario !== "S1") w.push(SCEN[st.scenario].label.toLowerCase());
  return w.join(", ");
}
function hoverObs(r, xLabel, xFmt) {
  const s = SCHOOL[r.school];
  return "<b>" + esc(s.display) + "</b><br>" + esc(s.division) + " · " + esc(YEAR_LABEL[r.year]) + "<br>" + esc(xLabel) + ": " + xFmt(r.x) +
         "<br>Win %, full season: " + pct(r.win) + (r.flagged ? "<br>Flagged reporting change (share kept as reported)" : "") +
         (r.magnet ? "<br>Regional magnet school" : "");
}
// Dots for one sport: highlighted (filled or hollow when flagged), the rest faded; the selected school ringed and labelled.
function dotTraces(obs, st, xLabel, xFmt) {
  const active = st.year !== "all" || st.division !== "all" || st.group !== "all" || st.scenario !== "S1";
  const hi = obs.filter(r => matchObs(r, st)), lo = active ? obs.filter(r => !matchObs(r, st)) : [];
  const col = OPT.colors[st.sport], traces = [];
  const tr = (rows, name, marker) => ({type: "scatter", mode: "markers", name: name, x: rows.map(r => r.x), y: rows.map(r => r.win),
    customdata: rows.map(r => r.school), hovertext: rows.map(r => hoverObs(r, xLabel, xFmt)), hoverinfo: "text", marker: marker});
  if (lo.length) traces.push(tr(lo, "Team-seasons outside the selection", {color: FADED, size: 6, opacity: 0.55, line: {width: 0}}));
  const solid = hi.filter(r => !r.flagged), hollow = hi.filter(r => r.flagged);
  if (solid.length) traces.push(tr(solid, active ? "Each dot: one team's season in the selection" : "Each dot: one team's season", {color: col, size: 8, opacity: 0.72, line: {color: "#FFFFFF", width: 0.6}}));
  if (hollow.length) traces.push(tr(hollow, "Hollow: flagged reporting change in the share", {color: col, size: 8, symbol: "circle-open", line: {color: col, width: 1.6}}));
  const annotations = [];
  if (st.school !== null) {
    const mine = obs.filter(r => r.school === st.school);
    if (mine.length) {
      traces.push(tr(mine, "Selected school (ringed)", {color: SEL_COLOR, size: 16, symbol: "circle-open", line: {color: SEL_COLOR, width: 3}}));
      const top = mine.reduce((a, b) => (b.win > a.win ? b : a));
      annotations.push({x: top.x, y: top.win, text: esc(SCHOOL[st.school].display), showarrow: true, arrowhead: 0, ax: 0, ay: -30,
                        bgcolor: "rgba(255,255,255,0.92)", bordercolor: SEL_COLOR, borderwidth: 1, font: {size: 13}});
    }
  }
  return {traces, annotations, hi, lo, active, schoolRows: st.school === null ? [] : obs.filter(r => r.school === st.school)};
}
// A model line split into supported (solid) and thin-support (dashed) parts, with its 95% band.
function lineTraces(L, color, label) {
  // solid where supported; dashed where thin, extended by one grid point so the two parts meet
  const n = L.x.length;
  const solid = L.y.map((v, i) => L.thin[i] ? null : v);
  const dashed = L.y.map((v, i) => (L.thin[i] || (i > 0 && L.thin[i - 1]) || (i + 1 < n && L.thin[i + 1])) ? v : null);
  const hover = L.x.map((x, i) => label + "<br>At a share of " + pct(x) + ": " + pct(L.y[i]) + " (95% interval " + pct(L.lo[i]) + " to " + pct(L.hi[i]) + ")" +
                               (L.thin[i] ? "<br>Thin support: fewer than 5 schools nearby" : ""));
  return [
    {type: "scatter", mode: "lines", name: "band-lower", x: L.x, y: L.lo, line: {width: 0}, hoverinfo: "skip", showlegend: false},
    {type: "scatter", mode: "lines", name: "95% confidence interval for the average (not the range of teams)", x: L.x, y: L.hi, fill: "tonexty",
     fillcolor: rgba(color, 0.18), line: {width: 0}, hoverinfo: "skip"},
    {type: "scatter", mode: "lines", name: label, x: L.x, y: solid, line: {color: color, width: 3}, hovertext: hover, hoverinfo: "text"},
    {type: "scatter", mode: "lines", name: "Dashed: thin support (fewer than 5 schools nearby)", x: L.x, y: dashed, line: {color: color, width: 3, dash: "dash"},
     hovertext: hover, hoverinfo: "text", showlegend: L.thin.some(Boolean)},
  ];
}
function pickLine(st, vo) {
  const kind = vo.scatter_line;
  if (kind === "none") return {line: null, note: "No model line is drawn."};
  if (kind === "curved" && st.sport !== "boys_basketball")
    return {line: null, note: "The exploratory curved line exists for boys' basketball only, so no line is drawn for football. Choose another line or switch the sport.", unsupported: true};
  const want = kind === "unadjusted" ? null : (st.year === "all" ? null : st.year);
  const L = DATA.scatter.lines.find(l => l.sport === st.sport && l.kind === kind && l.year === want);
  return {line: L || null, note: L ? L.note : "No saved line for this choice."};
}
function buildScatter(st, vo) {
  const obs = rowsOf(DATA.scatter.obs, r => r.sport === st.sport).map(r => Object.assign(r, {x: r.ed}));
  const D = dotTraces(obs, st, "Economically disadvantaged", v => pct(v));
  const pl = pickLine(st, vo), data = [];
  if (pl.line) data.push(...lineTraces(pl.line, st.sport === "football" ? OPT.colors.football_line : OPT.colors.boys_basketball_line, pl.line.label));
  data.push(...D.traces);
  const layout = baseLayout({xaxis: PCT_AXIS("Economically disadvantaged students (% of enrolled)"), yaxis: PCT_AXIS("Win percentage, full season (%)"),
                             annotations: D.annotations, height: 560, margin: {l: 70, r: 20, t: 16, b: 70}});
  let summary = "Showing " + plural(obs.length, "team-season") + " of " + SPORT_LABEL[st.sport].toLowerCase() + " from " +
                plural(new Set(obs.map(r => r.school)).size, "school") + ". ";
  if (D.active) summary += plural(D.hi.length, "team-season") + " from " + plural(new Set(D.hi.map(r => r.school)).size, "school") + " match the selection (" + selectionWords(st) + "). ";
  if (st.school !== null) summary += D.schoolRows.length ? SCHOOL[st.school].display + ": " + plural(D.schoolRows.length, "season") + " ringed. " :
                                       SCHOOL[st.school].display + " has no team-season with a full-season record and a reported share for this sport. ";
  summary += pl.note;
  const empty = D.active && D.hi.length === 0 ? "No team-season matches the selected filters. The faded dots are all other team-seasons; change or reset the filters." : null;
  return {data, layout, summary, empty, line: pl.line, highlighted: D.hi.length};
}
function buildAcademic(st, vo) {
  const m = OPT.acad_measures.find(a => a.id === vo.acad_measure);
  const obs = rowsOf(DATA.academic.obs, r => r.sport === st.sport && r.measure === m.id);
  const D = dotTraces(obs, st, m.short, v => pct(v));
  const xs = obs.map(r => r.x), lo = Math.max(0, Math.floor(Math.min(...xs) / 10) * 10);
  const layout = baseLayout({xaxis: PCT_AXIS(m.axis + (lo > 0 ? " — axis starts at " + lo + "%" : ""), [lo, 100]), yaxis: PCT_AXIS("Win percentage, full season (%)"),
                             annotations: D.annotations, height: 520, margin: {l: 70, r: 20, t: 16, b: 70}});
  let summary = "Showing " + plural(obs.length, "team-season") + " with a published " + m.short.toLowerCase() + " (" + plural(new Set(obs.map(r => r.school)).size, "school") + "). ";
  if (D.active) summary += plural(D.hi.length, "team-season") + " match the selection (" + selectionWords(st) + "). ";
  if (st.school !== null) summary += D.schoolRows.length ? SCHOOL[st.school].display + ": " + plural(D.schoolRows.length, "season") + " ringed. " : SCHOOL[st.school].display + " has no value here. ";
  summary += "No line is drawn: the academic measures are tested together as a block (page 6).";
  const empty = D.active && D.hi.length === 0 ? "No team-season matches the selected filters." : null;
  return {data: D.traces, layout, summary, empty, highlighted: D.hi.length};
}
function groupRows(st) {
  return rowsOf(DATA.groups, r => r.sport === st.sport && r.scenario === st.scenario && r.year === st.year && r.division === st.division);
}
function buildGroups(st) {
  const rows = groupRows(st), byG = Object.fromEntries(rows.map(r => [r.group, r]));
  const keys = OPT.groups.map(g => g.key), est = keys.filter(k => byG[k] && byG[k].estimable);
  const tick = k => "<b>" + esc(GROUP[k].label) + "</b><br>" + esc(GROUP[k].range) + "<br>" + (byG[k] ? plural(byG[k].team_seasons, "team-season") + " · " + plural(byG[k].schools, "school") : "");
  const hasCI = est.some(k => byG[k].ci_lo !== null);
  const bar = {type: "bar", name: "Average win % of the group's team-seasons", x: est.map(tick), y: est.map(k => byG[k].mean),
    marker: {color: est.map(k => OPT.colors.quartile[k]), opacity: est.map(k => (st.group === "all" || st.group === k) ? 1 : 0.35),
             line: {color: "#1F2933", width: 1}, pattern: {shape: est.map(k => byG[k].thin ? "/" : ""), fgcolor: "#FFFFFF", size: 8, solidity: 0.3}},
    customdata: est, hovertext: est.map(k => "<b>" + esc(GROUP[k].name) + "</b> (" + esc(GROUP[k].range) + ")<br>Average win %: " + pct(byG[k].mean) +
      (byG[k].ci_lo !== null ? "<br>95% confidence interval for the average: " + pct(byG[k].ci_lo) + " to " + pct(byG[k].ci_hi) : "<br>" + esc(byG[k].interval_status)) +
      "<br>Middle team: " + pct(byG[k].median) + " · middle half of teams: " + pct(byG[k].p25) + " to " + pct(byG[k].p75) +
      "<br>" + plural(byG[k].team_seasons, "team-season") + " from " + plural(byG[k].schools, "school") + (byG[k].thin ? "<br>Thin: fewer than 5 schools" : "")),
    hoverinfo: "text", textposition: "none"};
  if (hasCI) bar.error_y = {type: "data", symmetric: false, array: est.map(k => byG[k].ci_hi === null ? null : byG[k].ci_hi - byG[k].mean),
                            arrayminus: est.map(k => byG[k].ci_lo === null ? null : byG[k].mean - byG[k].ci_lo), color: "#1F2933", thickness: 2, width: 10};
  const data = est.length ? [bar] : [];
  const all = byG["All"], shapes = [], annotations = [];
  if (all && all.estimable) {
    shapes.push({type: "line", xref: "paper", x0: 0, x1: 1, yref: "y", y0: all.mean, y1: all.mean, line: {color: OPT.colors.neutral, width: 1.5, dash: "dot"}});
    annotations.push({xref: "paper", x: 1, xanchor: "right", yref: "y", y: all.mean, yanchor: "bottom", showarrow: false,
                      text: "All groups together: " + pct(all.mean), font: {size: 13, color: "#334155"}, bgcolor: "rgba(255,255,255,0.85)"});
    data.push({type: "scatter", mode: "lines", x: [null], y: [null], name: "Dotted line: average of all groups together", line: {color: OPT.colors.neutral, dash: "dot"}, hoverinfo: "skip"});
  }
  for (const k of keys.filter(k => !est.includes(k)))
    annotations.push({x: tick(k), y: 4, text: "No team-seasons<br>in this selection", showarrow: false, font: {size: 13, color: "#52606D"}});
  if (est.some(k => byG[k].thin)) data.push({type: "bar", x: [null], y: [null], name: "Striped bar: thin subset (fewer than 5 schools)", marker: {color: "#9AA5B1", pattern: {shape: "/"}}, hoverinfo: "skip"});
  if (hasCI) data.push({type: "scatter", mode: "lines", x: [null], y: [null], name: "Black lines: 95% confidence interval for the group average", line: {color: "#1F2933"}, hoverinfo: "skip"});
  const layout = baseLayout({xaxis: {type: "category", categoryorder: "array", categoryarray: keys.map(tick), tickfont: {size: 13},
                                     title: {text: "Economic disadvantage group (fixed share ranges)", font: {size: 14}}},
                             yaxis: PCT_AXIS("Average win percentage, full season (%)"), shapes, annotations, bargap: 0.35, height: 520,
                             margin: {l: 70, r: 20, t: 16, b: 120}, legend: {orientation: "h", x: 0, y: -0.34, yanchor: "top", font: {size: 13}, itemclick: false, itemdoubleclick: false}});
  let summary = "Averages of " + (all ? plural(all.team_seasons, "team-season") + " from " + plural(all.schools, "school") : "no team-seasons") + " (" +
                SPORT_LABEL[st.sport] + (selectionWords(st) ? "; " + selectionWords(st) : "; main sample, all seasons") + "). ";
  summary += hasCI ? "Black lines are 95% confidence intervals for each group's average (school-clustered)." :
                     "This is a filtered, descriptive view: no interval is shown, and the averages rest on fewer team-seasons.";
  const empty = est.length === 0 ? "No team-season matches this selection, so no group average can be shown." : null;
  return {data, layout, summary, empty, rows: byG};
}
function corrFilter(st) {
  if (st.year !== "all" && st.division !== "all") return null;
  if (st.year !== "all") return ["year", st.year];
  if (st.division !== "all") return ["division", st.division];
  return ["all", "all"];
}
function buildCorr(st, vo) {
  const f = corrFilter(st);
  if (f === null) return {data: [], layout: baseLayout(), summary: "", unsupported: true,
    empty: "Correlations are recalculated for one season or one division at a time, not both. Use the buttons below or clear a filter."};
  const vars = DATA.corr.vars, n = vars.length, idx = Object.fromEntries(vars.map((v, i) => [v.id, i]));
  const cells = rowsOf(DATA.corr.cells, r => r.sport === st.sport && r.method === vo.corr_method && r.ftype === f[0] && r.fvalue === f[1]);
  const z = vars.map(() => new Array(n).fill(null)), hover = vars.map(() => new Array(n).fill("")), annotations = [];
  const labels = vars.map(v => v.label);
  let defined = 0, thin = 0, undefinedN = 0;
  for (const c of cells) {
    // each pair is stored once: its coefficient goes below the diagonal, its count above it
    const a = idx[c.y], b2 = idx[c.x];
    if (a === undefined || b2 === undefined || a === b2) continue;
    const i = Math.max(a, b2), j = Math.min(a, b2);
    {
      if (c.coef !== null) { z[i][j] = c.coef; defined += 1; if (c.support.indexOf("thin") >= 0) thin += 1; } else undefinedN += 1;
      hover[i][j] = "<b>" + esc(labels[i]) + "</b> and <b>" + esc(labels[j]) + "</b><br>" + (vo.corr_method === "pearson" ? "Straight-line" : "Rank-based") + " correlation: " +
                    (c.coef === null ? "not defined (" + esc(c.reason) + ")" : num(c.coef, 2) + " (" + esc(c.band) + ")") + "<br>" + plural(c.n_pairs, "team-season") + " · " +
                    plural(c.n_schools, "school") + "<br>" + esc(c.support);
      annotations.push({x: labels[j], y: labels[i], text: c.coef === null ? "n/a" : num(c.coef, 2), showarrow: false,
                        font: {size: 12, color: c.coef !== null && Math.abs(c.coef) >= 0.6 ? "#FFFFFF" : "#1F2933"}});
      annotations.push({x: labels[i], y: labels[j], text: int(c.n_pairs), showarrow: false, font: {size: 11, color: "#52606D"}});
      hover[j][i] = "Upper triangle: number of team-seasons with both values<br>" + esc(labels[i]) + " and " + esc(labels[j]) + ": " + int(c.n_pairs) + " · " + plural(c.n_schools, "school");
    }
  }
  const data = [{type: "heatmap", x: labels, y: labels, z: z, zmin: -1, zmax: 1, colorscale: OPT.colors.corr_scale, hoverongaps: true, text: hover, hoverinfo: "text",
                 xgap: 1, ygap: 1, colorbar: {title: {text: "Correlation", side: "top"}, tickvals: [-1, -0.5, 0, 0.5, 1], ticktext: [MINUS + "1", MINUS + "0.5", "0", "+0.5", "+1"], len: 0.6, thickness: 14}}];
  const layout = baseLayout({height: 760, margin: {l: 250, r: 20, t: 16, b: 210}, plot_bgcolor: "#F1F5F9",
                             xaxis: {tickangle: -40, tickfont: {size: 12}, side: "bottom", automargin: true}, yaxis: {autorange: "reversed", tickfont: {size: 12}, automargin: true},
                             annotations: annotations});
  const where = f[0] === "all" ? "main sample, all seasons and divisions (reference table)" : "recalculated for " + (f[0] === "year" ? YEAR_LABEL[f[1]] : f[1]);
  const summary = SPORT_LABEL[st.sport] + ", " + (vo.corr_method === "pearson" ? "straight-line (Pearson)" : "rank-based (Spearman)") + " correlations, " + where + ". " +
                  defined + " pairs defined" + (thin ? ", " + thin + " with thin support (fewer than 10 schools)" : "") + (undefinedN ? ", " + undefinedN + " not defined (n/a)" : "") +
                  ". Lower triangle: correlation; upper triangle: number of team-seasons behind each pair.";
  const empty = defined === 0 ? "No correlation can be calculated for this selection (too few schools or a measure that does not vary)." : null;
  return {data, layout, summary, empty, cells};
}
const TREND_GROUP_SYMBOL = OPT.quartile_symbols, SCEN_STYLE = OPT.scenario_styles;
function trendSeries(st, vo, sel) {
  // sel: {division, gtype, group, scenario}; returns rows in season order with the chosen weighting.
  const rows = rowsOf(DATA.trends.win, r => r.sport === st.sport && r.scenario === sel.scenario && r.division === sel.division &&
                      r.gtype === sel.gtype && r.group === sel.group && r.year !== "All years");
  const by = Object.fromEntries(rows.map(r => [r.year, r]));
  return OPT.years.map(y => by[y]);
}
function edSeries(division) {
  const rows = rowsOf(DATA.trends.ed, r => r.division === division && r.year !== "All years");
  const by = Object.fromEntries(rows.map(r => [r.year, r]));
  return OPT.years.map(y => by[y]);
}
function trendTrace(series, metric, name, style, showCounts, countKey) {
  const X = OPT.years.map(y => YEAR_LABEL[y]);
  const y = series.map(r => (r && r[metric] !== null && r[metric] !== undefined) ? r[metric] : null);
  const unit = countKey === "school_years" ? "school-year" : "team-season";
  return Object.assign({type: "scatter", mode: showCounts ? "lines+markers+text" : "lines+markers", name: name, x: X, y: y, connectgaps: false,
    text: showCounts ? series.map(r => r && r.schools ? plural(r.schools, "school") : "") : undefined, textposition: "top center", textfont: {size: 12, color: "#334155"},
    hovertext: series.map((r, i) => "<b>" + esc(name) + "</b><br>" + esc(X[i]) + ": " + (y[i] === null ? "not observed" : pct(y[i])) +
      (r ? "<br>" + plural(r[countKey] || 0, unit) + " · " + plural(r.schools || 0, "school") + "<br>" + esc(r.support) + (r.shift ? "<br>Reporting: " + esc(r.shift) : "") : "")),
    hoverinfo: "text"}, style);
}
function buildTrends(st, vo) {
  const isWin = vo.trend_measure === "win", data = [], annotations = [], shapes = [];
  const metric = isWin ? vo.trend_weight : vo.trend_ed_weight, wLabel = OPT.trend_weights[isWin ? "win" : "ed"].find(w => w.id === metric).label;
  const X = OPT.years.map(y => YEAR_LABEL[y]), col = isWin ? OPT.colors[st.sport] : OPT.colors.accent;
  const gtype = st.group === "all" ? "none" : "dynamic", gval = st.group === "all" ? "all" : st.group;
  const regionDiv = st.division === "all" ? "All" : st.division;
  let grouping = vo.trend_grouping, note = "", empty = null, layoutExtra = {};
  const unsupported = grouping === "balanced" && (st.division !== "all" || st.group !== "all" || st.scenario !== "S1");
  const whoWin = (st.group === "all" ? "All teams" : "Teams in the " + GROUP[st.group].label + " group");
  if (unsupported) {
    empty = "The same-schools comparison exists for the whole region and the main sample only. Clear the division, group and sample filters, or choose another grouping.";
  } else if (grouping === "region") {
    if (isWin) {
      const s = trendSeries(st, vo, {division: regionDiv, gtype, group: gval, scenario: st.scenario});
      data.push(trendTrace(s, metric, whoWin + (st.division === "all" ? ", all divisions" : ", " + st.division), {line: {color: col, width: 3}, marker: {size: 9, color: col}}, true, "team_seasons"));
      if (s.every(r => !r || r.team_seasons === 0)) empty = "No team-season matches this selection in any season.";
    } else {
      const s = edSeries(regionDiv);
      data.push(trendTrace(s, metric, "Economically disadvantaged share, " + (st.division === "all" ? "all divisions" : st.division), {line: {color: col, width: 3}, marker: {size: 9, color: col}}, true, "school_years"));
      const flagged = s.map((r, i) => r && r.shift === "flagged division-year" ? i : -1).filter(i => i >= 0);
      if (flagged.length) data.push({type: "scatter", mode: "markers", name: "Flagged reporting change in this division-year", x: flagged.map(i => X[i]), y: flagged.map(i => s[i][metric]),
        marker: {symbol: "diamond-open", size: 18, color: "#7A3E00", line: {width: 2.5, color: "#7A3E00"}}, hoverinfo: "skip"});
    }
  } else if (grouping === "division") {
    const divs = OPT.divisions.map(d => d.name), n = divs.length;
    layoutExtra.grid = {rows: 1, columns: n, pattern: "independent", xgap: 0.06};
    divs.forEach((d, k) => {
      const ax = k === 0 ? "" : String(k + 1);
      const s = isWin ? trendSeries(st, vo, {division: d, gtype, group: gval, scenario: st.scenario}) : edSeries(d);
      const r0 = isWin ? trendSeries(st, vo, {division: "All", gtype, group: gval, scenario: st.scenario}) : edSeries("All");
      const emph = st.division === "all" || st.division === d;
      data.push(Object.assign(trendTrace(r0, metric, "All five divisions (reference)", {line: {color: "#9AA5B1", width: 2, dash: "dot"}, marker: {size: 5, color: "#9AA5B1"}}, false, isWin ? "team_seasons" : "school_years"),
                              {xaxis: "x" + ax, yaxis: "y" + ax, showlegend: k === 0, legendgroup: "ref"}));
      data.push(Object.assign(trendTrace(s, metric, d, {line: {color: col, width: emph ? 3 : 1.5}, marker: {size: 7, color: col}, opacity: emph ? 1 : 0.35}, true, isWin ? "team_seasons" : "school_years"),
                              {xaxis: "x" + ax, yaxis: "y" + ax, showlegend: k === 0, name: k === 0 ? "Division average (one panel per division)" : d, legendgroup: "div"}));
      const flagged = s.map((r, i) => r && r.shift === "flagged division-year" ? i : -1).filter(i => i >= 0);
      if (!isWin && flagged.length) data.push({type: "scatter", mode: "markers", name: "Flagged reporting change in this division-year", x: flagged.map(i => X[i]), y: flagged.map(i => s[i][metric]),
        xaxis: "x" + ax, yaxis: "y" + ax, showlegend: !data.some(t => t.legendgroup === "flag"), legendgroup: "flag",
        marker: {symbol: "diamond-open", size: 16, color: "#7A3E00", line: {width: 2.5, color: "#7A3E00"}}, hoverinfo: "skip"});
      const nS = OPT.divisions[k].n_schools;
      annotations.push({text: "<b>" + esc(d) + "</b>" + (nS === 1 ? "<br>(one school only)" : ""), xref: "x" + ax + " domain", yref: "y" + ax + " domain", x: 0.5, y: 1.0, yanchor: "bottom", showarrow: false, font: {size: 13}});
      layoutExtra["xaxis" + ax] = {tickangle: -45, tickfont: {size: 11}, type: "category"};
      layoutExtra["yaxis" + ax] = Object.assign(PCT_AXIS(k === 0 ? (isWin ? "Win %, full season" : "Economically disadvantaged (%)") : ""), {range: [0, 100], showticklabels: k === 0});
    });
    note = " Each panel is one division; the dotted grey line repeats the all-division average for comparison.";
  } else if (grouping === "dynamic" || grouping === "cohort") {
    for (const g of OPT.groups) {
      const s = trendSeries(st, vo, {division: regionDiv, gtype: grouping, group: g.key, scenario: st.scenario});
      const emph = st.group === "all" || st.group === g.key;
      data.push(trendTrace(s, metric, (grouping === "cohort" ? "Started in the " : "") + g.label + (grouping === "cohort" ? " group in 2021-22" : " group"),
                           {line: {color: OPT.colors.quartile[g.key], width: emph ? 3 : 1.5}, marker: {symbol: TREND_GROUP_SYMBOL[g.key], size: 10, color: OPT.colors.quartile[g.key]}, opacity: emph ? 1 : 0.35}, false, "team_seasons"));
    }
    note = grouping === "cohort" ? " Fixed cohorts: each school stays in the group set by its 2021-22 share." : " Groups are re-formed every season, so the schools in a line can change between seasons.";
  } else if (grouping === "balanced") {
    for (const [panel, name, dash] of [["all", "All observed schools", "solid"], ["balanced", "Only schools observed in every season", "dash"]]) {
      const rows = rowsOf(DATA.trends.balanced, r => r.sport === st.sport && r.panel === panel && r.year !== "All years");
      const by = Object.fromEntries(rows.map(r => [r.year, r]));
      data.push(trendTrace(OPT.years.map(y => by[y]), metric, name, {line: {color: col, width: 3, dash: dash}, marker: {size: 9, color: col, symbol: dash === "solid" ? "circle" : "square"}}, true, "team_seasons"));
    }
  } else if (grouping === "scenario") {
    for (const sc of OPT.scenarios) {
      const s = trendSeries(st, vo, {division: regionDiv, gtype, group: gval, scenario: sc.key});
      const sty = SCEN_STYLE[sc.key], emph = st.scenario === "S1" || st.scenario === sc.key;
      data.push(trendTrace(s, metric, sc.label, {line: {color: sc.key === "S1" ? col : "#475569", width: emph ? 3 : 1.5, dash: sty.dash}, marker: {symbol: sty.symbol, size: 9, color: sc.key === "S1" ? col : "#475569"}, opacity: emph ? 1 : 0.45}, false, "team_seasons"));
    }
  }
  // the selected school's own values (reference only)
  if (!empty && st.school !== null && (grouping === "region" || grouping === "dynamic" || grouping === "cohort" || grouping === "scenario" || grouping === "balanced")) {
    const ys = OPT.years.map(y => {
      if (isWin) { const r = rowsOf(DATA.scatter.obs, o => o.school === st.school && o.sport === st.sport && o.year === y)[0]; return r ? r.win : null; }
      const r = rowsOf(DATA.school_years, o => o.school === st.school && o.year === y)[0]; return r ? r.ed : null;
    });
    data.push({type: "scatter", mode: "lines+markers", name: SCHOOL[st.school].display + " (its own values, not an average)", x: X, y: ys, connectgaps: false,
               line: {color: SEL_COLOR, width: 2.5, dash: "dash"}, marker: {size: 10, symbol: "circle-open", color: SEL_COLOR, line: {width: 2.5}},
               hovertext: ys.map((v, i) => "<b>" + esc(SCHOOL[st.school].display) + "</b><br>" + esc(X[i]) + ": " + (v === null ? "no value" : pct(v))), hoverinfo: "text"});
  }
  if (st.year !== "all" && grouping !== "division") {
    const i = OPT.years.indexOf(st.year);
    shapes.push({type: "rect", xref: "x", yref: "paper", x0: i - 0.45, x1: i + 0.45, y0: 0, y1: 1, fillcolor: "rgba(242,184,75,0.18)", line: {width: 0}, layer: "below"});
  }
  const yTitle = isWin ? "Win percentage, full season (%): " + wLabel.toLowerCase() : "Economically disadvantaged students (%): " + wLabel.toLowerCase();
  const layout = baseLayout(Object.assign({xaxis: {type: "category", tickfont: {size: 13}, title: {text: "Season", font: {size: 14}}},
                                           yaxis: PCT_AXIS(yTitle), shapes, annotations, height: grouping === "division" ? 470 : 500,
                                           margin: {l: 70, r: 20, t: grouping === "division" ? 46 : 16, b: grouping === "division" ? 110 : 70},
                                           legend: {orientation: "h", x: 0, y: grouping === "division" ? -0.36 : -0.18, yanchor: "top", font: {size: 13}, itemclick: false, itemdoubleclick: false}}, layoutExtra));
  const what = isWin ? SPORT_LABEL[st.sport] + " win %" : "Economically disadvantaged share";
  let summary = what + ", " + wLabel.toLowerCase() + ", by season. " + (isWin && selectionWords(st) ? "Selection: " + selectionWords(st) + ". " : "") +
                "Numbers beside points (or in the tooltips) give the schools behind each average." + note;
  return {data, layout, summary, empty, unsupported};
}
function coefRows(st, vo) {
  const fig = vo.coef_figure;
  const allSport = fig === "F6.5-05" || fig === "F6.5-08";
  return rowsOf(DATA.coef, r => r.figure === fig && (allSport || r.col === st.sport));
}
function buildCoef(st, vo) {
  const fig = vo.coef_figure, rows = coefRows(st, vo), meta = OPT.coef_figures[fig];
  const labels = [], blocks = [];
  let lastBlock = null;
  const hiScen = st.scenario === "S1" ? null : OPT.scenario_to_registry[st.scenario];
  for (const r of rows) {
    if (r.block_label !== lastBlock && r.block_label) { labels.push("<b>" + wrapLabel(esc(r.block_label), NARROW() ? 30 : 0) + "</b>"); blocks.push(null); }
    lastBlock = r.block_label;
    // zero-width spaces keep repeated row labels (e.g. the same model in two blocks) as separate categories
    labels.push(wrapLabel(esc(r.label) + (r.principal ? " (principal)" : ""), NARROW() ? 26 : 0) + "\u200b".repeat(labels.length));
    blocks.push(r);
  }
  const pts = [], rng = [], miss = [];
  labels.forEach((lab, i) => { const r = blocks[i]; if (!r) return; (r.kind === "range" ? rng : (r.kind === "missing" ? miss : pts)).push([lab, r]); });
  const col = (fig === "F6.5-05" || fig === "F6.5-08") ? OPT.colors.accent : OPT.colors[st.sport];
  const hov = r => "<b>" + esc(r.label) + "</b><br>" + (r.kind === "range" ? "Range over one-school deletions (not a confidence interval): " + signed(r.lo, 2) + " to " + signed(r.hi, 2) :
                   "Estimate: " + signed(r.est, 2) + "<br>95% confidence interval: " + signed(r.lo, 2) + " to " + signed(r.hi, 2)) +
                   "<br>Units: " + esc(r.units) + "<br>Model: " + esc(r.role) + "<br>Sample: " + esc(r.sample_plain) + " (" + plural(r.n_obs, "team-season") + ", " + plural(r.n_schools, "school") + ")";
  const isHi = r => hiScen !== null && fig === "F6.5-06" && r.scenario === hiScen;
  const data = [];
  if (pts.length) data.push({type: "scatter", mode: "markers", name: "Dot: saved estimate; line: its 95% confidence interval", x: pts.map(p => p[1].est), y: pts.map(p => p[0]),
    error_x: {type: "data", symmetric: false, array: pts.map(p => p[1].hi - p[1].est), arrayminus: pts.map(p => p[1].est - p[1].lo), color: col, thickness: 2, width: 6},
    marker: {size: pts.map(p => isHi(p[1]) ? 14 : 10), color: pts.map(p => isHi(p[1]) ? OPT.colors.selection : (p[1].principal ? col : "#FFFFFF")),
             symbol: pts.map(p => isHi(p[1]) ? "diamond" : "circle"), line: {color: col, width: 2}},
    customdata: pts.map(p => p[1].registry_id || p[1].source_key), hovertext: pts.map(p => hov(p[1])), hoverinfo: "text"});
  if (rng.length) data.push({type: "scatter", mode: "lines", name: "Grey bar: range when each school is left out in turn (not a confidence interval)",
    x: rng.flatMap(p => [p[1].lo, p[1].hi, null]), y: rng.flatMap(p => [p[0], p[0], null]), line: {color: "#94A3B8", width: 9}, opacity: 0.7,
    hovertext: rng.flatMap(p => [hov(p[1]), hov(p[1]), null]), hoverinfo: "text"});
  if (pts.some(p => p[1].principal)) data.push({type: "scatter", mode: "markers", x: [null], y: [null], name: "Filled dot: principal estimate; open dot: other models", marker: {color: col, size: 10}, hoverinfo: "skip"});
  if (hiScen !== null && fig === "F6.5-06") data.push({type: "scatter", mode: "markers", x: [null], y: [null], name: "Diamond: the sample chosen in the filter bar", marker: {color: OPT.colors.selection, symbol: "diamond", size: 12}, hoverinfo: "skip"});
  const annotations = miss.map(p => ({x: 0, y: p[0], text: "not available: " + esc(p[1].missing_text || "see technical details"), showarrow: false, xanchor: "left", font: {size: 12, color: "#52606D"}}));
  const vals = rows.flatMap(r => [r.lo, r.hi, r.est]).filter(v => v !== null);
  const span = vals.length ? Math.max(Math.abs(Math.min(...vals)), Math.abs(Math.max(...vals))) * 1.08 : 1;
  // narrow screens: labels wrap onto several lines and take a smaller margin, so the plot keeps most of the width
  const nar = NARROW(), rowH = nar ? 44 : 30, H = Math.max(380, 150 + rowH * labels.length), plotH = H - 16 - 150;
  const layout = baseLayout({height: H, margin: {l: nar ? 170 : 360, r: nar ? 12 : 30, t: 16, b: 150},
    xaxis: {title: {text: wrapLabel(esc(meta.axis), nar ? 44 : 0), font: {size: 14}}, range: [-span, span], zeroline: true, zerolinecolor: "#1F2933", zerolinewidth: 1.5, gridcolor: OPT.colors.grid, tickfont: {size: 13}},
    yaxis: {type: "category", categoryorder: "array", categoryarray: labels, autorange: "reversed", tickfont: {size: 13}, automargin: true},
    annotations: annotations, legend: {orientation: "h", x: 0, y: -85 / plotH, yanchor: "top", font: {size: 13}, itemclick: false, itemdoubleclick: false}});
  let summary = TXT.coef_view_label[fig] + ": " + plural(rows.filter(r => r.kind === "point").length, "saved estimate") + (fig === "F6.5-05" || fig === "F6.5-08" ? "" : " for " + SPORT_LABEL[st.sport].toLowerCase()) +
                ". Units: " + meta.axis.toLowerCase() + ". An interval crossing the zero line is inconclusive.";
  if (fig === "F6.5-08") summary += " This view exists for boys' basketball only (the exploratory curved model).";
  if (fig === "F6.5-05") summary += " Differences are basketball minus football; a difference near zero does not show the sports are the same.";
  return {data, layout, summary, empty: rows.length ? null : "No saved estimate for this choice.", rows};
}
const BUILDERS = {ed_scatter: buildScatter, ed_groups: buildGroups, acad_scatter: buildAcademic, corr: buildCorr, trends: buildTrends, coef: buildCoef};
