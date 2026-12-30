# Section 6.7: Integrated Interactive Dashboard

**Notebook:** `notebooks/04_data_visualization.ipynb`, cells `s67-000` to `s67-024` (saved without outputs)
**Tracked, data-free code:** `notebooks/nova_dashboard/` (Python package and `web/` assets, including the browser test harness)
**Launch script:** `scripts/10_open_dashboard.py`
**Local outputs:** `data/processed/visualization/dashboard/` (git-ignored)

> **Confidentiality.** This report describes methods only. It contains no school values, no school names, no identifiers and no statistical results, and it does not say what the dashboard shows. The local dashboard embeds VDOE and athletic data whose redistribution permission is unresolved, so it stays on the research computer. Nothing here approves publication, deployment or hosting of any page, including the publication-safe candidate.

> **Section 6.8 update.** Section 6.8 refined this dashboard. It renamed the pages, added a collapsible sidebar and phone menu, a homepage, simple and advanced views and plain-English finding texts, expanded Trends Over Time, stored the map without its second copy of Plotly.js, and moved the baseline/adjusted/within-school table to Research Findings. The page architecture, the filter compatibility policy and every value described here are unchanged; where this report and `reports/dashboard_testing_usability_validation.md` differ on presentation, the Section 6.8 report describes the current page.

---

## 1. Purpose and scope

Section 6.7 brings together the Phase 6 outputs in one local, interactive dashboard: the 33 validated figures of Sections 6.1–6.5, the Section 6.6 map, the saved Phase 5 estimates, and the descriptive tables behind them. It is written for readers without statistical training, with technical detail behind expandable panels.

The dashboard computes nothing new: no model is fitted, no test is run, no interval is recalculated. Every value comes from the saved Phase 3–5 and Section 6.1–6.6 outputs, or from the existing Section 6.2 and 6.4 summary functions called in the notebook (`summarize_groups`, `recompute_trend`). Those functions are checked against the stored 6.2 and 6.4 tables before their results are used.

Usability, cross-browser, screen-reader and accessibility evaluation is Section 6.8.

## 2. Technology and architecture

| Option | Decision | Reason |
|---|---|---|
| Offline single-file HTML/JavaScript page | **chosen** | extends the validated Section 6.6 design: Plotly.js is inlined, there is no server and no network request, and no new dependency is needed |
| Plotly Dash | declined | not installed (new dependency tree); needs a running server; statistics would move into callbacks |
| Streamlit | declined | not installed (new dependency tree); needs a running server; usage statistics are on by default |
| Statistics recomputed in the browser | declined | would duplicate the 6.2/6.4 functions in JavaScript |
| Static figures copied into the page | declined | about 23 MB duplicated; images are referenced in place by relative path |
| Map rewritten inside the dashboard | declined | would duplicate the 6.6 logic; the 6.6 page is embedded unchanged instead |

**Build.** Python precomputes every value a view can show and packs it into one JSON payload. `build.py` fills five placeholders in a data-free template: the title, the CSS, the inlined Plotly.js (the same build as Section 6.6), the concatenated JavaScript modules, and the payload. The payload escapes `</` and the U+2028/2029 line separators. A second build gives identical bytes.

**Modules** (`notebooks/nova_dashboard/`):

| Concern | Python | Browser |
|---|---|---|
| layout and navigation | n/a | `web/dashboard_template.html`, `web/js/app.js`, `web/js/pages.js` |
| data loading (schema-aware, hash-verified) | `loading.py` | `web/js/core.js` |
| filtering and state | `state.py` (reference twin) | `web/js/state.js` |
| descriptive statistics | `descriptives.py` (calls the 6.2/6.4 functions) | n/a |
| chart rendering | n/a | `web/js/charts.js` (pure builders: state → figure) |
| mapping | n/a | `web/js/map_bridge.js` |
| page text, metric metadata, filter policy, glossary, guided tour (a walkthrough until the Section 6.8 refinement) | `registry.py` | n/a |
| styling | n/a | `web/dashboard.css` |
| payload and page assembly | `payload.py`, `build.py` | n/a |
| validation | `confidentiality.py` | `web/dashboard_test_harness.js` |

**Map integration.** The Section 6.6 page is embedded unchanged as a same-origin `srcdoc` frame. The dashboard reads and sets the map's state through the map's own API (`NOVA_MAP.state`, `NOVA_MAP.setState`), so no map logic is duplicated. Two presentation-only changes are made at run time. First, the frame's duplicate title rows are hidden with CSS. Second, a one-line shim is inserted before the map's scripts. Inside a `srcdoc` frame, the map's address-bar update (`history.replaceState`) resolves against the parent's `file:` address and the browser refuses it, which would stop the map's start-up; the shim turns that refused call into a no-op. A test confirms the frame's document equals the validated 6.6 page with only the shim removed.

## 3. Pages

| Page | Question | Main views |
|---|---|---|
| 1. Overview | What does the study ask, and what has it found so far? | design counts, hypotheses in their original wording, provisional findings, provisional assessments, guided walkthrough |
| 2. Geographic explorer | Where are the schools, and how do their characteristics vary? | the Section 6.6 map with profiles and two-school comparison; links to the selected school elsewhere |
| 3. Economic disadvantage | Is school economic disadvantage related to how often teams win? | team-season scatter with saved model lines and 95% bands (F6.1); fixed-group averages with intervals (F6.2) |
| 4. Academics and school traits | How do academic and school characteristics relate to win %? | academic-measure scatter (F6.1-06, no line); correlation matrix (F6.3) |
| 5. Changes over time | How did win % and economic disadvantage change across seasons? | yearly averages by region, division, re-formed groups, fixed cohorts, same schools and samples (F6.4) |
| 6. Statistical findings | What do the models estimate, and how stable are the estimates? | hypothesis assessments; forest plots of saved estimates (F6.5-01 to -06, -08, -09); robustness categories (F6.5-07) |
| 7. Methods and limits | How was the study done, and what are its limits? | data sources and redistribution status, samples, glossary, filter policy, all nineteen Phase 5 limitations, confidentiality, figure catalogue |

Each view card holds a title phrased as a question; a badge saying whether it is descriptive or model-based; one sentence on what it shows; the chart; a summary of what is drawn and how many observations it rests on; *How to read it*, *What is included* and *Higher or lower*; a *Keep in mind* box with the qualifications that apply; a text table of the values drawn; *Technical details*; and the original validated figures as static references.

**Figure integration.** All 33 figures are placed exactly once. Twenty-eight have an interactive equivalent and appear as that view's static reference. Five are shown only as static figures with reading notes, because they combine several comparisons and gain nothing from interaction: F6.2-04, F6.2-05, F6.3-03, F6.3-04 and F6.3-05. The files are read in place from the section folders, and their alternative text is the validated 6.1–6.5 text.

**Finding selection rules.** The overview's findings are Phase 5 traced claims (Section 5.5 claims-traceability table), chosen by fixed rules written in `registry.py`. The rules come before any result is seen, and statistical significance plays no part in them:

- *Primary findings:* claims that answer H1, H2, H3 or the cross-sport question; whose publication note does not say "not recommended as a headline claim" or "do not publish"; and whose causal-language flag is false. Inconclusive claims are selected in the same way as the others. Order: H1, H2, H3 (football, then boys' basketball), then the cross-sport comparison.
- *Supplementary insight:* the eligible exploratory curved-pattern claim for H1 ("H1 (functional form)"). It sits in its own dashed, labelled section below the primary findings, because it was suggested by the Phase 4 descriptive analysis and is not a hypothesis test.
- *Context, not headline findings:* the H1 claims that adjust for several overlapping measures ("H1 (adjusted)") and that follow a school over time ("related to H1 (different estimand)"). They appear only in a comparison table, never as cards.

**Finding presentation rules.** Each card shows the following, all visible without opening a panel:

| Part | Source |
|---|---|
| Kind of estimate (a label and one sentence): baseline between schools, baseline plus school size, academic block (exploratory), difference between the sports, or curved pattern (exploratory) | the claim's primary model, mapped in `registry.ESTIMAND_LABEL` |
| Provisional assessment of the hypothesis (hypothesis cards only) | hypothesis-assessments table |
| Plain-language statement | claims table, unchanged |
| *What limits it*: the claim's contradictory or limiting results | claims table; model codes replaced by plain names (`registry.CODE_PLAIN`), wording otherwise unchanged |
| *How stable*: the robustness category explained in plain words, with the category's own name | claims table; explanations in `registry.ROBUSTNESS_PLAIN` |
| Original Section 5.4 label, where it differs from the estimand-aware category used by the claim | Section 5.5 robustness-categories table |
| Caveats and reliance flags | claims table |

The robustness explanations restate the Section 5.4 rule: a direction reversal by class (specification, sample composition, single schools); otherwise any large change, which makes an estimate magnitude-sensitive; otherwise stable. The estimand-aware category sets aside comparisons that estimate a different quantity (within-school and fully combined versions). Where that changes the label, the card also gives the original label, so the dependence on model specification stays visible.

A table titled *Baseline, adjusted and within-school: three different questions* sets each sport's H1 baseline claim beside its adjusted and within-school claims. Each column is labelled with what it compares, and the reliance flags (for example, a sign reversal under collinearity) stay with each claim.

The dashboard creates no estimate, test or conclusion. Every sentence on a card comes from the Section 5.5 tables at build time, and none is written in tracked files. Card headings sit under the section headings. Cards show two per row on wide screens and one per row below 1000 px. Sport is shown by text as well as by the coloured edge.

## 4. Global filters and the compatibility policy

The filter bar holds sport, season, school division, economic-disadvantage group, sample (the Phase 5 sensitivity scenarios S1–S4) and school (a search box). *Reset filters* restores every filter and view option. Active filters are always listed, and every view states what each filter does to it, so no filter is applied silently.

| Status | Meaning |
|---|---|
| selects | chooses what is shown (for example the sport) |
| recomputes | descriptive values are recalculated for the selection (precomputed in Python with the 6.2/6.4 functions) |
| highlights | all observations stay drawn; matching ones are emphasised and the rest are faded |
| axis | the filter's dimension is already an axis of the view (season in the trends) |
| stored | chooses among saved results (the sample filter on the forest plot selects the stored scenario estimate) |
| not applicable | the view does not use this filter, and it says so |
| unsupported | the combination is not defined for this view; the chart is replaced by a message and, where possible, buttons that fix it |

Rules that follow from earlier sections:
- **Model lines and saved estimates never change with a filter.** Lines, bands and forest rows describe the full Phase 5 estimation sample. Filters only highlight points or select stored scenario rows. No interval is recalculated to match a filter.
- **Group averages** keep the frozen Section 4.2 cut points. 95% intervals appear only for the unfiltered main sample, as in Section 6.2. Filtered cells are descriptive, and cells with fewer than five schools are marked thin.
- **Correlations** are recalculated for one season or one division at a time, never both, and never for a group, a sample or a school (range restriction), as in Section 6.3.
- **Trends** keep the Section 6.4 definitions: groups re-formed every season, fixed 2021-22 cohorts, and the same-schools (balanced) comparison, which exists only for the whole region and the main sample.
- **A school outside the chosen division** resets the division filter, with a visible message (the 6.6 rule).
- Empty selections show a message, never zeros.

The policy is stored once in `registry.py`, exported to `filter_policy.csv` and shown on the Methods page. The browser's `filterStatus` and Python's `state.filter_status` are compared on every tested state.

## 5. School exploration and state

Choosing a school (by search or by clicking the map) does several things: it rings the school's team-seasons in the scatters, draws its own values beside the averages in the trends, and opens its Section 6.6 profile. The dashboard keeps four kinds of content visibly apart: school profiles (descriptive), two-school comparisons (display only, with no computed difference), regional summaries, and full-sample model estimates.

The page address holds only the page and filter choices, never a school or an observation. Saved views are kept in the browser's local storage on this computer and hold filter choices and view options only. The guided walkthrough opens six steps in order.

## 6. Accessibility and design

The dashboard follows `reports/visualization_accessibility_standard.md`. It uses the validated sport and group palettes from Sections 6.1–6.6, and adds a redundant encoding for each colour distinction: hollow markers for flags, dashes for thin support, symbols for groups and samples, patterns for thin bars, and text symbols for the robustness categories. Axis titles, ticks and legends are 13–14 px; the smallest chart text (correlation-cell counts, small-multiple ticks, missing-value notes) is 10–12 px, above the standard's 7 pt (about 9.3 px) floor. The page has a visible focus ring, a skip link, labelled controls, `aria-live` summaries, a descriptive label on every chart, and a text table for every chart. Faded context marks are intentionally low-contrast; they are not the information being read. The layout reflows at 1000 px and 640 px; on narrow screens the forest plot wraps its labels and the page menu scrolls sideways.

## 7. Outputs

| File | Restricted | Byte-reproducible |
|---|---|---|
| `research_dashboard_local.html` | yes | yes |
| `research_dashboard_public_candidate.html` | no (NCES/Census only); **not approved** | yes |
| `*.under_test.html`, `*.layout_probe.html` | as their source page | yes |
| `dashboard_payload_local.json`, `dashboard_payload_public_candidate.json` (without the embedded map) | as their page | yes |
| `technology_decisions.csv`, `architecture.csv`, `filter_policy.csv`, `environment_versions.csv` | no | yes |
| `figure_placement.csv` | yes (local paths) | yes |
| `interaction_tests.csv`, `interaction_tests/` (specification, results, Chrome net logs) | yes | no |
| `previews/` | yes, except the candidate preview | no |
| `validation_results.csv`, `output_manifest.csv`, `output_hashes.csv` | yes | n/a |

The public candidate contains the overview's design counts, the Section 6.6 public-candidate map and the methods page. The other pages say they are not available in that version.

## 8. Launching

```
.venv/bin/python scripts/10_open_dashboard.py              # verify the hash, print the address, open the default browser
.venv/bin/python scripts/10_open_dashboard.py --no-browser # verify and print only
```

The script checks the page against `output_hashes.csv` and starts no server. The page also opens directly from the file in Chrome, Edge or Firefox. Under WSL, the script also prints the Windows form of the address.

## 9. Validation and reproducibility

The notebook checks each step as it builds (`validation_results.csv`). The checks cover:
- **Inputs:** the 6.6 checkpoint commit; every Section 6.1–6.6 output matches its own `output_hashes.csv`; Phase 3–5 fingerprints are unchanged.
- **Numerical agreement:** recomputed group and trend values equal every stored 6.2/6.4 dashboard value exactly; coefficient rows equal the Section 5.5 master registry and their display scaling is exact; model lines are read from the saved 6.1 prediction grid; correlation tables are complete.
- **Rendered pages** (headless Chrome, `interaction_tests.csv`). The test harness drives the real controls through 35 states and compares every drawn value with the Python source frames: dots, lines, bands, bars, intervals, counts, correlation cells, trend values and forest rows. Negative controls confirm that a changed estimate and a missing point are detected. The tests also cover navigation, reset, search, linked highlighting, map synchronisation in both directions (including a mouse click at a marker's rendered position and the two-school comparison), unsupported states, saved views, the walkthrough, image loading, labelling, and layout at 504, 820 and 1400 px windows.
- **Findings:** the selection follows its stated rules, includes the inconclusive claims and uses no significance criterion. Every card has every required part: estimate type, limiting results, robustness category and plain explanation, and caveats. Limiting results and robustness categories equal the claims and robustness tables, and no model code remains. The original Section 5.4 label appears exactly where it differs. The supplementary card is separate, and the baseline/adjusted/within-school table covers both sports. No statement uses causal wording. In Chrome, every card part is shown visibly (not inside a closed panel), with exactly the source text, and cards are at least 500 px wide at 1400 px.
- **No transmission:** Chrome's net log shows no request initiated by either page. The only requests in the log are the browser's own background traffic, which the run makes unresolvable. A Content-Security-Policy forbids connections, and no CSP violation occurred.
- **Confidentiality:** tracked files contain no school name, identifier, displayed result value, finding sentence, limiting-result text or caveat text, and a planted-token negative control confirms the scan works. Every output is git-ignored. The public candidate carries no restricted field.

Browser tests can be skipped with `NOVA_SKIP_BROWSER_TESTS=1`; the summary then says so.

## 10. Interpretation rules shown in the dashboard

1. Associations only: nothing on the dashboard shows that one factor causes another.
2. Saved model results come from the full estimation sample; filters never refit a model or change an interval.
3. An interval that crosses zero is inconclusive, not evidence of no relationship.
4. Win percentage is relative: games between study schools tie the regional average to 50%.
5. Flagged economic-disadvantage reporting changes are observations; their cause is unresolved.
6. Area values (‡) describe whole counties or districts, never a single school.
7. Thin support and thin subsets are marked; comparing marks by eye is not a statistical test.
8. Hypothesis assessments are provisional until the formal review in Section 7.1.

## 11. Limitations and outstanding Section 6.8 items

- Tested only in Chrome on Windows (headless). Firefox, Safari, Edge, touch input, keyboard-only use and screen readers are for Section 6.8.
- The narrowest testable window was 504 px (the minimum this headless Chrome allows); phone widths are untested.
- At narrow widths, the embedded 6.6 map clips division labels at its right edge (the 6.6 narrow-window item, unchanged here).
- Plotly legend text can extend a few pixels past the chart on medium widths.
- Faded context marks fall below 3:1 contrast by design; Section 6.8 should confirm that this reads as intended.
- The page is large (the map page, Plotly.js and the payload are inlined) and opens in a few seconds.
- Saved views live in one browser's local storage and are lost if it is cleared.
- The public candidate is not approved for release; VDOE and athletic-data redistribution permissions remain unresolved.
