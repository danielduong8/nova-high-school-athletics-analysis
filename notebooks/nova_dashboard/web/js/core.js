// core.js: payload access, escaping, number formatting and small DOM helpers shared by every module.
// Method-only: no data. Every value shown comes from the JSON payload computed in Python.
"use strict";
const P = JSON.parse(document.getElementById("dash-data").textContent);
const OPT = P.options, TXT = P.text, DATA = P.data;
const $ = id => document.getElementById(id);
const esc = s => String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const MINUS = "\u2212";
// Formatting only: rounding for display never replaces the stored value (tooltips and tables use the same values).
function num(v, d) { if (v === null || v === undefined || Number.isNaN(v)) return "—"; const s = Number(v).toFixed(d); return s.startsWith("-") ? MINUS + s.slice(1) : s; }
function pct(v, d = 1) { return v === null || v === undefined ? "—" : num(v, d) + "%"; }
function signed(v, d = 1) { if (v === null || v === undefined) return "—"; return (v > 0 ? "+" : "") + num(v, d); }
function int(v) { return v === null || v === undefined ? "—" : Math.round(v).toLocaleString("en-US"); }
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
