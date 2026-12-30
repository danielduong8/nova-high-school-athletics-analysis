// core.js: payload access, escaping, number formatting and small DOM helpers shared by every module.
// Method-only: no data. Every value shown comes from the JSON payload computed in Python.
"use strict";
const P = JSON.parse(document.getElementById("dash-data").textContent);
const OPT = P.options, TXT = P.text, DATA = P.data;
const $ = id => document.getElementById(id);
const esc = s => String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const MINUS = "\u2212";
// Formatting only: rounding for display never replaces the stored value (tooltips and tables use the same values).
function num(v, d) { if (v === null || v === undefined || Number.isNaN(v)) return "n/a"; const s = Number(v).toFixed(d); return s.startsWith("-") ? MINUS + s.slice(1) : s; }
function pct(v, d = 1) { return v === null || v === undefined ? "n/a" : num(v, d) + "%"; }
function signed(v, d = 1) { if (v === null || v === undefined) return "n/a"; return (v > 0 ? "+" : "") + num(v, d); }
function int(v) { return v === null || v === undefined ? "n/a" : Math.round(v).toLocaleString("en-US"); }
function plural(n, one, many) { return int(n) + " " + (n === 1 ? one : (many || one + "s")); }
// Columnar tables: {field: [values]} -> row objects, filtered by a predicate.
function rowsOf(table, pred) {
  const keys = Object.keys(table), n = table[keys[0]].length, out = [];
  for (let i = 0; i < n; i++) {
    const r = {};
    for (const k of keys) r[k] = table[k][i];
    if (!pred || pred(r)) out.push(r);
  }
  return out;
}
const SCHOOL = Object.fromEntries(P.schools.map(s => [s.id, s]));
const YEAR_LABEL = OPT.year_labels, SPORT_LABEL = OPT.sport_labels, GROUP = Object.fromEntries(OPT.groups.map(g => [g.key, g]));
const SCEN = Object.fromEntries(OPT.scenarios.map(s => [s.key, s]));
const VIEWS = TXT.views;
function el(tag, attrs, html) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else e.setAttribute(k, v === true ? "" : v);
  }
  if (html !== undefined) e.innerHTML = html;
  return e;
}
function optionList(select, items, value) {
  select.innerHTML = "";
  for (const [v, label] of items) select.add(new Option(label, v));
  if (value !== undefined) select.value = value;
}
const PLOTLY_CONFIG = {displaylogo: false, responsive: true, modeBarButtonsToRemove: ["select2d", "lasso2d", "toImage", "autoScale2d"], scrollZoom: false};
const FONT = {family: "Segoe UI, DejaVu Sans, Arial, sans-serif", color: "#1F2933", size: 14};
const COLORS = OPT.colors;
// ---- Section 6.8 presentation constants (no data) ----
// Series styles for comparisons of individual schools or divisions: colour-blind-safe hues darkened to at least 3:1 on white,
// each paired with its own marker and dash so that colour is never the only cue.
const SERIES = [
  {color: "#0B5FA5", symbol: "circle", dash: "solid"}, {color: "#B3471B", symbol: "square", dash: "dash"},
  {color: "#127A55", symbol: "diamond", dash: "dot"}, {color: "#8E3B88", symbol: "triangle-up", dash: "dashdot"},
  {color: "#7A5A00", symbol: "x", dash: "longdash"}];
const BENCH = {color: "#5B6575", width: 2, dash: "dash"};            // the optional regional benchmark: neutral and subordinate
const FADED_68 = "#7C8B9D";                                           // context dots outside a selection (3.5:1 on white)
const TM = Object.fromEntries((TXT.trend_measures || []).map(m => [m.id, m]));
const TC = Object.fromEntries((TXT.trend_comparisons || []).map(c => [c.id, c]));
const ICONS = {
  overview: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  geography: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  socioeconomic: '<path d="M4 20h16"/><rect x="5" y="11" width="3" height="7"/><rect x="10.5" y="7" width="3" height="11"/><rect x="16" y="4" width="3" height="14"/>',
  academic: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',
  trends: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  findings: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/><path d="M8.5 11h5"/>',
  methods: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".6"/>',
};
function icon(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || "") + "</svg>"; }
function fmtVal(v, unit, d) { return unit === "count" ? int(v) : pct(v, d === undefined ? 1 : d); }
