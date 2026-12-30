// charts.js: pure figure builders. Each takes the state and view options and returns {data, layout, summary, empty}.
// They only select precomputed rows from the payload and lay them out; no statistic is computed here.
"use strict";
const SEL_COLOR = OPT.colors.selection, FADED = OPT.colors.faded;
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; }
function baseLayout(extra) {
  return Object.assign({showlegend: true, font: FONT, paper_bgcolor: "#FFFFFF", plot_bgcolor: "#FFFFFF", hovermode: "closest", margin: {l: 70, r: 20, t: 16, b: 60},
    hoverlabel: {bgcolor: "#FFFFFF", bordercolor: "#1F2933", font: {size: 14, color: "#1F2933"}, align: "left"},
    legend: {orientation: "h", x: 0, xanchor: "left", y: -0.16, yanchor: "top", font: {size: NARROW() ? 12 : 13}, itemclick: false, itemdoubleclick: false}}, extra || {});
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
  if (lo.length) traces.push(tr(lo, "Team-seasons outside the selection", {color: FADED_68, size: 6, opacity: 1, line: {width: 0}}));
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
  data.push(...D.traces);
  // the model line and its band are drawn after (above) the dots, so highlighting a season, group or school never hides a valid line
  if (pl.line) data.push(...lineTraces(pl.line, st.sport === "football" ? OPT.colors.football_line : OPT.colors.boys_basketball_line, pl.line.label));
  const layout = baseLayout({xaxis: PCT_AXIS("Economically disadvantaged students (% of enrolled)"), yaxis: PCT_AXIS("Win percentage, full season (%)"),
                             annotations: D.annotations, height: NARROW() ? 520 : 560, margin: {l: 64, r: 16, t: 16, b: 70}});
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
  const layout = baseLayout({xaxis: PCT_AXIS(m.axis + (lo > 0 ? " (axis starts at " + lo + "%)" : ""), [lo, 100]), yaxis: PCT_AXIS("Win percentage, full season (%)"),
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
// ---------- Trends Over Time (Section 6.8) ----------
// Every value comes from a validated table: full-season win % from the Section 6.4 recomputation (all weightings), the share by
// region or division from Section 6.4, and the other measures from the Section 6.6 map values averaged in Python with the
// Section 6.4 rules. Nothing is averaged, interpolated or filled in here; a season without a value stays a gap.
function trendSeries(st, vo, sel) {
  // sel: {division, gtype, group, scenario, sport}; full-season win % rows in season order (Section 6.4 recomputation)
  const sport = sel.sport || st.sport;
  const rows = rowsOf(DATA.trends.win, r => r.sport === sport && r.scenario === sel.scenario && r.division === sel.division &&
                      r.gtype === sel.gtype && r.group === sel.group && r.year !== "All years");
  const by = Object.fromEntries(rows.map(r => [r.year, r]));
  return OPT.years.map(y => by[y]);
}
function edSeries(division) {
  const rows = rowsOf(DATA.trends.ed, r => r.division === division && r.year !== "All years");
  const by = Object.fromEntries(rows.map(r => [r.year, r]));
  return OPT.years.map(y => by[y]);
}
function longSeries(metric, sport, division, gtype, group) {
  const L = DATA.longitudinal;
  if (!L) return OPT.years.map(() => undefined);
  const rows = rowsOf(L.cube, r => r.metric === metric && r.sport === sport && r.division === division && r.gtype === gtype && r.group === group);
  const by = Object.fromEntries(rows.map(r => [r.year, r]));
  return OPT.years.map(y => by[y]);
}
function isTeamMeasure(m) { return TM[m].level === "team"; }
// One line's points: [{value, n, schools, support, shift}] per season, plus what n counts and how the average is formed.
function series(st, vo, sel) {
  const m = vo.trend_measure, sport = sel.sport || st.sport;
  if (m === "win") {
    const s = trendSeries(st, vo, Object.assign({sport}, sel)), metric = vo.trend_weight;
    return {pts: s.map(r => r ? {value: r[metric], n: r.team_seasons, schools: r.schools, support: r.support} : null), unit: "team-season",
            weight: OPT.trend_weights.win.find(w => w.id === metric).label};
  }
  if (m === "ed" && sel.gtype === "none") {
    const s = edSeries(sel.division), metric = vo.trend_ed_weight;
    return {pts: s.map(r => r ? {value: r[metric], n: r.school_years, schools: r.schools, support: r.support, shift: r.shift} : null), unit: "school-year",
            weight: OPT.trend_weights.ed.find(w => w.id === metric).label};
  }
  const team = isTeamMeasure(m), s = longSeries(m, team ? sport : "all", sel.division, sel.gtype, sel.group);
  return {pts: s.map(r => r ? {value: r.value, n: r.n, schools: r.schools, support: r.support} : null), unit: team ? "team-season" : "school-year",
          weight: team ? "Average team" : "Average school"};
}
function weightAvailable(vo) {
  // which summary choices apply: all four for full-season win %; three for the share by region or division; otherwise the average only
  const g = vo.trend_grouping;
  if (g === "schools") return "none";
  if (vo.trend_measure === "win") return "win";
  if (vo.trend_measure === "ed" && (g === "region" || g === "division")) return "ed";
  return "none";
}
function trendTrace(S, name, style, opts) {
  opts = opts || {};
  const X = OPT.years.map(y => YEAR_LABEL[y]), unitM = TM[opts.measure].unit;
  const y = S.pts.map(p => (p && p.value !== null && p.value !== undefined) ? p.value : null);
  return Object.assign({type: "scatter", mode: "lines+markers", name: name, x: X, y: y, connectgaps: false,
    hovertext: S.pts.map((p, i) => "<b>" + esc(name) + "</b><br>" + esc(X[i]) + ": " + (y[i] === null ? "not observed" : fmtVal(y[i], unitM)) +
      (p ? "<br>" + plural(p.n || 0, S.unit) + " · " + plural(p.schools || 0, "school") + (opts.weight ? "<br>" + esc(opts.weight) : "") +
           (p.support && p.support !== "observed" ? "<br>" + esc(p.support) : "") + (p.shift ? "<br>Reporting: " + esc(p.shift) : "") : "")),
    hoverinfo: "text", meta: {counts: S.pts.map(p => p ? p.schools : null)}}, style);
}
function schoolValues(id, vo, sport) {
  // one school's own values (validated Section 6.6 map values), with the reason for every missing season
  const m = TM[vo.trend_measure], L = DATA.longitudinal;
  const rows = L ? rowsOf(L.schools, r => r.school === id && r.metric === m.id && r.sport === (m.level === "team" ? sport : "all")) : [];
  const by = Object.fromEntries(rows.map(r => [r.year, r]));
  return OPT.years.map(y => by[y] || null);
}
function directLabels(traces, unit) {
  // a short label at each line's last observed season, nudged apart so that labels never sit on top of each other
  const ends = traces.map(t => { let i = t.y.length - 1; while (i >= 0 && t.y[i] === null) i--; return i < 0 ? null : {t, i, y: t.y[i]}; }).filter(Boolean);
  const vals = traces.flatMap(t => t.y.filter(v => v !== null)), span = Math.max(1, Math.max(...vals) - Math.min(...vals));
  const gap = (unit === "count" ? span : 100) * 0.068;
  ends.sort((a, b) => a.y - b.y);
  for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < gap) ends[k].y = ends[k - 1].y + gap;
  // dark text for contrast; a swatch in the line's colour ties the label to its line
  return ends.map(e => ({x: e.t.x[e.i], y: e.y, xanchor: "left", xshift: 12, showarrow: false, align: "left",
                         text: '<span style="color:' + ((e.t.line && e.t.line.color) || "#334155") + '">■</span> ' + esc((e.t.meta && e.t.meta.short) || e.t.name),
                         font: {size: 12.5, color: "#1E293B"}}));
}
function buildTrends(st, vo) {
  const m = TM[vo.trend_measure], grouping = vo.trend_grouping, team = m.level === "team", data = [], shapes = [];
  const regionDiv = st.division === "all" ? "All" : st.division;
  const gtype = st.group === "all" || !team ? "none" : "dynamic", gval = st.group === "all" || !team ? "all" : st.group;
  const scen = vo.trend_measure === "win" ? st.scenario : "S1";
  const col = team ? OPT.colors[st.sport] : OPT.colors.accent, nar = NARROW();
  let empty = null, note = "", notice = "", unsupported = false, direct = false;
  const whoWin = (gval === "all" ? "All teams" : "Teams in the " + GROUP[gval].label + " group");
  if (grouping === "balanced" && (st.division !== "all" || st.group !== "all" || st.scenario !== "S1")) {
    unsupported = true; empty = "The same-schools comparison exists for the whole region and the main sample only. Clear the division, group and sample filters, or choose another comparison.";
  } else if ((grouping === "balanced" || grouping === "scenario") && vo.trend_measure !== "win") {
    unsupported = true; empty = "This comparison is available for full-season win % only. Choose that measure, or another comparison.";
  } else if (grouping === "sport" && !team) {
    unsupported = true; empty = m.label + " is measured for the school, so it is the same for football and boys' basketball. Choose a win % measure to compare the sports.";
  } else if (grouping === "region") {
    const S = series(st, vo, {division: regionDiv, gtype, group: gval, scenario: scen});
    const who = team ? whoWin : "All schools";
    data.push(Object.assign(trendTrace(S, who + (st.division === "all" ? ", all five divisions" : ", " + st.division), {line: {color: col, width: 3}, marker: {size: 9, color: col}}, {measure: m.id, weight: S.weight})));
    if (vo.trend_measure === "ed") {
      const X = OPT.years.map(y => YEAR_LABEL[y]), flagged = S.pts.map((p, i) => p && p.shift === "flagged division-year" ? i : -1).filter(i => i >= 0);
      if (flagged.length) data.push({type: "scatter", mode: "markers", name: "Flagged reporting change in this division-year", x: flagged.map(i => X[i]), y: flagged.map(i => S.pts[i].value),
        marker: {symbol: "diamond-open", size: 18, color: "#7A3E00", line: {width: 2.5, color: "#7A3E00"}}, hoverinfo: "skip"});
    }
    if (S.pts.every(p => !p || !p.n)) empty = "No value matches this selection in any season.";
    note = st.division === "all" ? " The regional average of the study schools." : " The average of the schools in " + st.division + ".";
  } else if (grouping === "division") {
    OPT.divisions.forEach((d, k) => {
      const S = series(st, vo, {division: d.name, gtype, group: gval, scenario: scen}), sty = SERIES[k % SERIES.length];
      const emph = st.division === "all" || st.division === d.name;
      const t = trendTrace(S, d.name + (d.n_schools === 1 ? " (one school)" : ""), {line: {color: sty.color, width: emph ? 3 : 1.5, dash: sty.dash},
        marker: {symbol: sty.symbol, size: 9, color: sty.color}, opacity: emph ? 1 : 0.4}, {measure: m.id, weight: S.weight});
      t.meta.short = d.name.replace(/ (County|City)$/, "");
      data.push(t);
      if (vo.trend_measure === "ed") {
        const X = OPT.years.map(y => YEAR_LABEL[y]), flagged = S.pts.map((p, i) => p && p.shift === "flagged division-year" ? i : -1).filter(i => i >= 0);
        if (flagged.length) data.push({type: "scatter", mode: "markers", name: "Flagged reporting change in this division-year", x: flagged.map(i => X[i]), y: flagged.map(i => S.pts[i].value),
          showlegend: !data.some(t => t.legendgroup === "flag"), legendgroup: "flag", marker: {symbol: "diamond-open", size: 16, color: "#7A3E00", line: {width: 2.5, color: "#7A3E00"}}, hoverinfo: "skip"});
      }
    });
    direct = true;
    note = " One line per school division; a division with few schools moves more from season to season.";
  } else if (grouping === "dynamic" || grouping === "cohort") {
    for (const g of OPT.groups) {
      const S = series(st, vo, {division: regionDiv, gtype: grouping, group: g.key, scenario: scen});
      const emph = st.group === "all" || st.group === g.key;
      const t = trendTrace(S, (grouping === "cohort" ? "Started in the " : "") + g.label + (grouping === "cohort" ? " group in 2021-22" : " group"),
                           {line: {color: OPT.colors.quartile[g.key], width: emph ? 3 : 1.5}, marker: {symbol: TREND_GROUP_SYMBOL[g.key], size: 10, color: OPT.colors.quartile[g.key]}, opacity: emph ? 1 : 0.35},
                           {measure: m.id, weight: S.weight});
      t.meta.short = g.label;
      data.push(t);
    }
    direct = true;
    note = grouping === "cohort" ? " Fixed groups: each school stays in the group set by its 2021-22 share." : " Groups are re-formed every season, so the schools in a line can change between seasons.";
    if (vo.trend_measure === "ed") note += " The groups are defined by this share, so the lines are apart by construction.";
  } else if (grouping === "sport") {
    for (const sp of OPT.sports) {
      const S = series(st, vo, {division: regionDiv, gtype, group: gval, scenario: scen, sport: sp});
      const t = trendTrace(S, SPORT_LABEL[sp] + (st.division === "all" ? ", all five divisions" : ", " + st.division),
                           {line: {color: OPT.colors[sp], width: 3, dash: sp === "football" ? "solid" : "dash"}, marker: {size: 9, color: OPT.colors[sp], symbol: sp === "football" ? "circle" : "square"}},
                           {measure: m.id, weight: S.weight});
      t.meta.short = SPORT_LABEL[sp];
      data.push(t);
    }
    direct = true;
    note = " Football and boys' basketball side by side; each line is that sport's average for the same selection.";
  } else if (grouping === "schools") {
    const ids = vo.trend_schools.filter(id => id in SCHOOL), X = OPT.years.map(y => YEAR_LABEL[y]), missing = [], outside = [];
    ids.forEach((id, k) => {
      const s = SCHOOL[id], sty = SERIES[k % SERIES.length], vals = schoolValues(id, vo, st.sport);
      const out = st.division !== "all" && s.division !== st.division;
      if (out) outside.push(s.display);
      const name = s.display + (out ? " (outside the chosen division)" : "");
      const y = vals.map(r => r && r.value !== null ? r.value : null);
      const gaps = {};
      vals.forEach((r, i) => { if (!r || r.value === null) { const why = r && r.missing ? r.missing : "no value"; (gaps[why] = gaps[why] || []).push(X[i].replace(" season", "")); } });
      for (const [why, ys] of Object.entries(gaps)) missing.push(s.display + " (" + ys.join(", ") + "): " + why);
      data.push({type: "scatter", mode: "lines+markers", name: name, x: X, y: y, connectgaps: false, customdata: X.map(() => id),
        line: {color: sty.color, width: 3, dash: sty.dash}, marker: {symbol: sty.symbol, size: 10, color: sty.color}, meta: {short: s.display, school: id},
        hovertext: vals.map((r, i) => "<b>" + esc(s.display) + "</b> (" + esc(s.division) + ")<br>" + esc(X[i]) + ": " + (y[i] === null ? "no value" : fmtVal(y[i], m.unit)) +
          (r && r.flag ? "<br>" + esc(r.flag) : "") + "<br>The school's own value, not an average"), hoverinfo: "text"});
    });
    if (!ids.length) { empty = "Choose up to " + TXT.max_trend_schools + " schools above to compare their values season by season."; }
    if (missing.length) note = " Gaps (no value, not filled in): " + missing.join("; ") + ".";
    if (outside.length) notice = outside.join(", ") + (outside.length === 1 ? " is" : " are") + " outside the chosen division (" + st.division + "). " +
                                 (outside.length === 1 ? "It stays" : "They stay") + " in the comparison because you chose " + (outside.length === 1 ? "it" : "them") + "; the division filter does not remove chosen schools.";
    direct = true;
  } else if (grouping === "balanced") {
    for (const [panel, name, dash] of [["all", "All observed schools", "solid"], ["balanced", "Only schools observed in every season", "dash"]]) {
      const rows = rowsOf(DATA.trends.balanced, r => r.sport === st.sport && r.panel === panel && r.year !== "All years");
      const by = Object.fromEntries(rows.map(r => [r.year, r]));
      const S = {pts: OPT.years.map(y => by[y] ? {value: by[y][vo.trend_weight], n: by[y].team_seasons, schools: by[y].schools, support: by[y].support} : null), unit: "team-season"};
      data.push(trendTrace(S, name, {line: {color: col, width: 3, dash: dash}, marker: {size: 9, color: col, symbol: dash === "solid" ? "circle" : "square"}}, {measure: m.id}));
    }
  } else if (grouping === "scenario") {
    for (const sc of OPT.scenarios) {
      const S = series(st, vo, {division: regionDiv, gtype, group: gval, scenario: sc.key});
      const sty = SCEN_STYLE[sc.key], emph = st.scenario === "S1" || st.scenario === sc.key;
      data.push(trendTrace(S, sc.label, {line: {color: sc.key === "S1" ? col : "#475569", width: emph ? 3 : 1.5, dash: sty.dash}, marker: {symbol: sty.symbol, size: 9, color: sc.key === "S1" ? col : "#475569"}, opacity: emph ? 1 : 0.45}, {measure: m.id, weight: S.weight}));
    }
  }
  // the optional regional benchmark: actual yearly regional values of the same measure, drawn neutral and dashed
  let bench = null;
  if (!unsupported && !empty && vo.trend_benchmark === "on" && grouping !== "region" && grouping !== "sport" && grouping !== "balanced" && grouping !== "scenario") {
    const S = series(st, Object.assign({}, vo), {division: "All", gtype: "none", group: "all", scenario: "S1"});
    const name = "Regional benchmark: " + (team ? SPORT_LABEL[st.sport] + ", " : "") + "all five divisions";
    bench = {measure: m.label, sport: team ? SPORT_LABEL[st.sport] : "both sports (school measure)", scope: "the study schools with a value, all five divisions",
             weight: S.weight, sample: team ? (vo.trend_measure === "win" ? "main sample (team-seasons with a full-season record and a reported share)" :
                                                                           "team-seasons with a regular-season record and a reported share") : "every school-year with a value"};
    const t = trendTrace(S, name, {line: {color: BENCH.color, width: BENCH.width, dash: BENCH.dash}, marker: {size: 6, color: BENCH.color, symbol: "line-ew-open"}}, {measure: m.id, weight: S.weight});
    t.meta.short = "Regional benchmark"; t.meta.benchmark = true;
    data.push(t);
  }
  // the highlighted school's own values (reference only), unless individual schools are already being compared
  if (!empty && !unsupported && st.school !== null && grouping !== "schools" && grouping !== "sport") {
    let ys;
    if (vo.trend_measure === "win") ys = OPT.years.map(y => { const r = rowsOf(DATA.scatter.obs, o => o.school === st.school && o.sport === st.sport && o.year === y)[0]; return r ? r.win : null; });
    else if (vo.trend_measure === "ed") ys = OPT.years.map(y => { const r = rowsOf(DATA.school_years, o => o.school === st.school && o.year === y)[0]; return r ? r.ed : null; });
    else ys = schoolValues(st.school, vo, st.sport).map(r => r && r.value !== null ? r.value : null);
    const X = OPT.years.map(y => YEAR_LABEL[y]);
    data.push({type: "scatter", mode: "lines+markers", name: SCHOOL[st.school].display + " (its own values, not an average)", x: X, y: ys, connectgaps: false,
               line: {color: SEL_COLOR, width: 2.5, dash: "dash"}, marker: {size: 10, symbol: "circle-open", color: SEL_COLOR, line: {width: 2.5}},
               hovertext: ys.map((v, i) => "<b>" + esc(SCHOOL[st.school].display) + "</b><br>" + esc(X[i]) + ": " + (v === null ? "no value" : fmtVal(v, m.unit))), hoverinfo: "text"});
  }
  if (st.year !== "all") {
    const i = OPT.years.indexOf(st.year);
    shapes.push({type: "rect", xref: "x", yref: "paper", x0: i - 0.45, x1: i + 0.45, y0: 0, y1: 1, fillcolor: "rgba(242,184,75,0.20)", line: {width: 0}, layer: "below"});
  }
  const lines = data.filter(t => t.mode && t.mode.indexOf("lines") === 0 && t.y);
  const useDirect = direct && !nar && lines.length > 1 && lines.length <= 6;
  const annotations = useDirect ? directLabels(lines, m.unit) : [];
  const yaxis = m.unit === "count" ? {title: {text: m.axis, font: {size: 14}}, rangemode: "tozero", gridcolor: OPT.colors.grid, tickfont: {size: 13}, showline: true, linecolor: "#9AA5B1", separatethousands: true}
                                   : PCT_AXIS(m.axis);
  const nLeg = data.filter(t => t.showlegend !== false).length;
  const layout = baseLayout({xaxis: Object.assign({type: "category", tickfont: {size: 13}, title: {text: "Season", font: {size: 14}}, range: [-0.3, OPT.years.length - 0.7]},
                                    nar ? {tickmode: "array", tickvals: OPT.years.map(y => YEAR_LABEL[y]), ticktext: OPT.years.map(y => YEAR_LABEL[y].replace(/ season$/, "")), tickangle: 0} : {}),
                             yaxis: yaxis, shapes, annotations, height: (nar ? 380 : 420) + 22 * nLeg * (nar ? 1.4 : 1),
                             margin: {l: 70, r: useDirect ? 190 : 20, t: 16, b: 70},
                             legend: {orientation: "h", x: 0, y: -0.14, yanchor: "top", font: {size: nar ? 12 : 13}, itemclick: false, itemdoubleclick: false}});
  const counts = lines.filter(t => !(t.meta && t.meta.school)).flatMap(t => (t.meta && t.meta.counts) || []).filter(v => v !== null && v !== undefined);
  const coverage = counts.length ? (grouping === "schools" ? "The regional benchmark rests on " : "Each average rests on ") + (Math.min(...counts) === Math.max(...counts) ? plural(counts[0], "school") : Math.min(...counts) + " to " + plural(Math.max(...counts), "school")) +
                   " per season; point the cursor at a point (or open the table) for the counts." : "";
  const what = m.label.replace(/ \(%\)$/, "") + (team && grouping !== "sport" ? " (" + SPORT_LABEL[st.sport].toLowerCase() + ")" : "");
  const selw = team && grouping !== "schools" ? selectionWords(st) : (st.division !== "all" && grouping !== "schools" ? st.division : "");
  let summary = what + " by season: " + TC[grouping].label.toLowerCase() + "." + (selw ? " Selection: " + selw + "." : "") + note + (coverage ? " " + coverage : "");
  if (bench) summary += " The dashed grey line is the regional benchmark (" + bench.weight.toLowerCase() + ", " + bench.sample + ").";
  return {data, layout, summary, empty, unsupported, notice, bench, coverage};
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
