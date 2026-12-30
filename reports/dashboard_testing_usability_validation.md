# Dashboard Testing, Design Refinement and Usability Validation (Section 6.8)

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Notebook:** `notebooks/04_data_visualization.ipynb`, Section 6.8 (cells `s68-000` to `s68-023`). The data additions sit in three Section 6.7 build cells, marked `# 6.8`.
**Package:** `notebooks/nova_dashboard/` (data-free).
**Status:** method-only. This report contains no research results, school names, school identifiers or confidential data. Test records, screenshots and timings stay in the git-ignored `data/processed/visualization/dashboard_testing/`.

## 1. Purpose and scope

Section 6.8 is the last section of Phase 6. It tests the Section 6.7 dashboard as a first-time visitor would meet it, refines the design where the tests found problems, and validates the result on phone, tablet and desktop widths. It also checks two browsers, the page's speed, the launch script on Windows/WSL, and confidentiality.

Approved design direction:
- a hybrid of a sports-analytics platform and an academic research dashboard;
- a balanced homepage: introduction, findings and shortcuts;
- a persistent, collapsible desktop sidebar and a phone menu;
- a simple view by default, with an advanced view on request;
- up to five schools in a longitudinal comparison;
- meaningful interactions only;
- a modernised palette that keeps the football and basketball colours and every statistical encoding.

Section 6.8 does not:
- fit, re-estimate or recalculate any model, interval or test;
- change samples, weights, flags, cut points or the findings-selection rule;
- install a browser or package, or add a server, network request or external service;
- publish anything or approve the public candidate;
- begin Phase 7.

## 2. Starting point and preservation

- **Checkpoint.** The work starts from the committed Section 6.7 checkpoint with a clean working tree.
- **Fingerprints.** The upstream data and the Phase 3-5 and Section 6.1-6.6 outputs are fingerprinted at the start. The notebook confirms at the end of Section 6.8 that all of them are unchanged.
- **Reference copy.** A local, git-ignored reference copy of the committed Section 6.7 page (with its hash table and previews) is kept in `data/processed/visualization/dashboard_6_7_reference/`. It is the "before" in the performance comparison; its hash is verified first.
- **Architecture.** The architecture is unchanged: one offline HTML file, Plotly.js inlined, a JSON payload, and a Content-Security-Policy that forbids connections.
- **The 6.6 map.** The map page is still embedded byte-identically. To avoid a second copy of Plotly.js, the payload stores the map page with its Plotly copy replaced by a marker, and the browser puts the dashboard's own copy back. The build refuses to proceed unless the rebuilt text equals the validated Section 6.6 page exactly, and a check confirms the equality again.

## 3. First-time-visitor audit

The committed page was audited against four goals:
- **G1:** the research purpose understood in about 30 seconds;
- **G2:** the main findings in about two minutes;
- **G3:** school exploration discoverable;
- **G4:** technical detail reachable.

The notebook's audit table (`usability_audit.csv`) lists fifteen observations with goal, severity, change and where each change is tested. In summary:

| Area | Problem in 6.7 | Change in 6.8 |
|---|---|---|
| Navigation | Analysis labels as page names; no collapsible or phone menu; Back did not return to the previous page | Seven question-led page names in a persistent sidebar with icons; collapsible (remembered); off-canvas menu below 900 px; page changes enter the browser history |
| Homepage | Dense opening text; coverage and entry points below the first screen | Research question, why it matters, four coverage figures and four shortcuts at the top |
| Findings | Limiting results and caveats in claims-table wording; redundant "Supplementary insight" heading; comparison table between findings and reading rules | Plain-English texts in the simple view (originals in the advanced view); "Kept separate: an exploratory pattern"; comparison table moved to Research Findings |
| Detail | Full filter rules and model identifiers on every view | Simple/advanced viewing mode; limitations visible in both |
| Filters | Curved line + football left no line; tall sticky filter bar; no one-click removal | Curved option disabled for football, with automatic fallback and a message; non-sticky, foldable panel with removable chips and a count |
| Trends | Two measures, no individual schools or sport comparison; counts at every point | Seven measures, eight comparison types, up to five schools, optional regional benchmark; counts in tooltips, tables and one sentence |
| Map | Clipped labels and legend at narrow widths | Presentation rules in the dashboard's frame only |
| Layout | Below 504 px never tested; legend text cut off on phones | Emulated phone widths tested; long legend entries and axis titles wrap or shorten |
| Performance | Two copies of Plotly.js; nothing shown while loading | One copy; loading indicator; unchanged views not redrawn |
| Launch | No browser found under WSL | Windows default browser through the Windows path, with a fallback address and instructions |

## 4. Design changes

### 4.1 Navigation and layout

- **Pages.** The seven pages are Home, Explore Schools, Economic Disadvantage and Sports, School Characteristics, Trends Over Time, Research Findings, and About the Study. Each has a kicker, a question-style title and an introduction.
- **Sidebar.** The dark sidebar holds the pages and the saved views. It collapses to an icon rail; page names stay as tooltips and accessible names, and the choice is remembered in browser preferences.
- **Phone menu.** Below 900 px the sidebar becomes an off-canvas menu. Opening it moves focus into it; Escape closes it and returns focus to the button; choosing a page closes it.
- **Active page and history.** The active page is marked with `aria-current` and a visible indicator. Page changes add a browser history entry, so Back and Forward work; filter changes replace the entry instead of adding one.
- **Address.** The address holds page and filter choices only, never a chosen or highlighted school.
- **Filters.** The filter panel is no longer sticky and folds behind a button on phones. Active filters appear as chips with remove buttons. Reset filters returns every filter, chart option, chosen school and the benchmark to its default.

### 4.2 Homepage

The homepage, in order:
- the research question, why it matters, and a two-minute guided tour;
- four coverage figures (schools, divisions, academic years, sports), computed from the data;
- shortcuts to Explore Schools, Economic Disadvantage and Sports, Trends Over Time and Research Findings;
- the finding cards, chosen by the unchanged Section 6.7 rule (no significance-based selection);
- the exploratory basketball pattern in its own section, labelled exploratory;
- the reading rules and the three research questions.

### 4.3 Simple and advanced views

- **Same results.** Both views draw the same chart data; the notebook compares them on every page.
- **Simple view.** Each view shows a one-line summary of the filters, plain-language summaries and the "Keep in mind" box. Each card shows its estimate type, statement, plain limiting results, stability and caveats.
- **Advanced view.** Adds the full filter rules, the sample filter, model identifiers, the original technical wording of each card, the static reference figures and the two advanced trend comparisons.
- **Persistence.** The mode persists across pages and visits (browser preferences). The Simple button returns to the default.

### 4.4 Plain language

- **Card texts.** Phrase rules in the registry turn each card's limiting results and caveats into plain English. The rules match generic caveat phrases; no finding sentence is stored in tracked code. A check confirms that no technical term (model codes, "conditional on", "coefficient", "significance" and similar) and no causal wording remains.
- **Chart guidance.** Each important chart says what it measures, how to read it, what higher and lower mean, what is included, and what limits it.
- **Kinds of result.** Badges distinguish descriptive values, baseline, adjusted and within-school estimates, predictions and exploratory results.

### 4.5 The curved basketball line

- **Football.** The exploratory curved line exists for boys' basketball only. For football its option is disabled, and a scripted or saved choice is refused with a message. Switching to football while the curved line is chosen changes to the season-adjusted straight line and says so beside the chart.
- **Basketball.** The stored curve, its 95% band and its thin-support segment are drawn exactly.
- **Filters.** Model lines and bands are drawn above the dots, so season, division, group and school selections never hide a valid line.

### 4.6 Trends Over Time

- **Measures.** Full-season win %, regular-season win %, the economically disadvantaged share, graduation, reading pass rate, the math composite and enrollment.
  - Win % measures are team measures.
  - The other five are school measures: one value per school-year, never repeated per sport. The sport comparison is disabled for them.
- **Comparisons.**
  - groups re-formed each season (the default view);
  - groups fixed by the 2021-22 share;
  - up to five individual schools (searchable picker with chips);
  - school divisions;
  - football vs boys' basketball;
  - the regional or selected-division average;
  - in the advanced view: the same schools in every season, and the alternative samples (both for full-season win % only).
- **Values.**
  - Full-season win % and the share by region or division are the stored Section 6.4 values.
  - The other yearly values are plain averages of validated Section 6.6 map values. The averaging engine first reproduces the stored Section 6.4 values exactly, and every new value is then recomputed independently in the notebook.
  - School lines are the school's own map values.
  - Missing seasons stay gaps, listed with their reasons.
- **Regional benchmark (optional).**
  - Drawn as a neutral dashed line with the actual yearly regional values of the same measure and sport, never a fixed 50%.
  - Labelled with measure, sport, scope, weighting and sample.
  - Explains that games between study schools produce one win and one loss, so the regional win % stays near 50%.
- **Highlighted and chosen schools.** A highlighted school is drawn as its own values beside the comparison. A chosen school outside the division filter stays in the comparison and is labelled as outside it, with a visible notice.
- **Labelling.** Distinct colours, markers and line styles; direct end labels; tooltips with counts; one coverage sentence instead of a count at every point.

### 4.7 Map

The Section 6.6 page is unchanged. The dashboard's frame adds presentation rules only:
- the inner title rows and the controls duplicated by the dashboard filters are hidden;
- 44 px controls and a flexible grid;
- on narrow frames, smaller division labels and shorter arrows, with the in-plot legend replaced by a legend below the map.

No tiles, map APIs or network services are used.

### 4.8 Charts on narrow screens

On narrow charts, long legend entries and axis titles wrap, or shorten where a unit note can be shortened (for example "(% of enrolled)" to "(%)"). Season ticks drop the word "season". Only presentation changes; the stored chart object used by tables and tests is untouched.

### 4.9 Performance

- **One copy of Plotly.js.** The page file is about a third smaller.
- **Loading indicator.** Shown until the page is ready.
- **No redundant redraws.** A view whose inputs (filters other than the page, chart options and window width) are unchanged is not redrawn, so revisiting a page is immediate.
- **First draws.** The correlation heatmap's first draw remains the slowest step; it is below one second in headless Chrome.

### 4.10 Launch script on Windows/WSL

`scripts/10_open_dashboard.py` still verifies the page against `output_hashes.csv` and repeats the confidentiality warning.
- **Under WSL.** It prints the Linux and Windows addresses and opens the page in the Windows default browser through the Windows path, trying `wslview` (if installed), `cmd.exe start`, `explorer.exe` and PowerShell in turn.
- **Elsewhere.** It uses Python's `webbrowser`.
- **Fallback.** If nothing can be started, it prints the address and step-by-step instructions.
- **Options.** `--no-browser` checks only; `--dry-run` shows the method it would use; `--method` forces one.

## 5. Testing method

| Kind | Tool | What it covers |
|---|---|---|
| Rendered | Headless Chrome with a data-free harness (`web/dashboard_usability_harness.js`) | Homepage content and shortcuts, sidebar collapse, Back/Forward, both viewing modes on every page, the curved-line behaviour and stored curve, every trend measure × comparison (79 states) against Python, benchmark, highlighted school, outside-division notice, gaps, school picker (limit, removal, Remove all), Reset, saved views, address content |
| Rendered | Headless Edge, same harness | The Edge record compared item by item with Chrome's |
| Rendered (emulated viewport) | Headless Chrome; the page in an iframe of 360, 375, 390, 768, 1024 and 1440 px (`web/dashboard_viewport_probe.js`) | Sideways overflow, 44 px touch targets, phone menu and filter panel, sidebar at desktop widths, map fit, labels and legend |
| Rendered (Section 6.7) | The 6.7 harness, run in the advanced view | All original Section 6.7 interaction checks on the refined page |
| Simulated | `element.focus()` and computed styles | Visible focus on the tested controls; no positive tabindex; skip link; live regions |
| Simulated | WCAG contrast formula on computed colours | Text on solid backgrounds on every page; text on the homepage gradient is checked by eye |
| Measured | Headless Chrome, real time, five runs per version | File size, page build, first opening and revisits of pages, filter changes, memory; the map frame's ready time (virtual time, indicative) |
| Scripted | The launch script's own options, an `echo` through cmd.exe, two negative controls | Verification, WSL method choice and argument passing, refusal of a changed page, fallback instructions |

**Two headless-browser artefacts are handled explicitly.**
- Virtual time freezes the page clock during script work, so the performance probe runs in real time and synchronously during page load.
- Under virtual time, CSS transitions sometimes never start after a heavy chart render, so the viewport probe records the phone menu's slide transition and switches it off while measuring positions.

Neither affects real browsers. The slide animation remains a manual check.

## 6. Results (summary)

- **Checks.** Every Section 6.7 check (the 126 original checks and eight added for the 6.8 data, 134 in all) and every Section 6.8 check (130 after the refinement in §11) passes. Two full notebook runs gave byte-identical deterministic outputs (both dashboard pages, both payloads and every table); only browser artefacts (screenshots, timings, net logs, browser records) and the manifests that hash them vary between runs. The validation tables are in the git-ignored output folders.
- **Values.** Every trend line drawn equals the stored or independently recomputed values. The basketball curve and band equal the stored prediction grid. Both viewing modes draw identical data.
- **Layout.** No page scrolls sideways from 360 to 1440 px, and every control on phone and tablet widths is at least 44 px tall.
- **Edge.** Edge's record equals Chrome's.
- **Speed.** The page file shrank by about a third. Pages open in under a second, and revisits and filter changes take well under half a second, in headless Chrome. The exact timings are in `performance/` and are indicative only.

## 7. Confidentiality

- **Tracked files.** A scan finds no school name, school identifier, displayed result value or finding sentence in any tracked text: the package, the harnesses, this report, the accessibility standard, the README, the launch script and the Section 6.7-6.8 notebook cells.
- **No requests.** The dashboard's code contains no web address or remote-loading call. Chrome's and Edge's net logs show no http, https or websocket request by the page.
- **Addresses and saved views.** The address never holds a chosen or highlighted school. Saved views stay in browser storage, hold filter and chart choices only, and can be deleted through a labelled button.
- **Public candidate.** It carries no new data and is still marked NOT approved for release.
- **Outputs.** All outputs, screenshots and test copies are git-ignored. The VDOE and athletic-data redistribution permissions remain unresolved.

## 8. Limitations and manual tests still needed

The dashboard is not claimed to be fully accessible or compliant with any standard. The scripted tests above do not replace:
- usability sessions with intended readers, timing the 30-second and two-minute goals;
- real phones and tablets: touch, the on-screen keyboard, 200% zoom, and the menu's slide animation;
- screen readers (NVDA or JAWS, VoiceOver, TalkBack): reading order, chart summaries and live announcements;
- keyboard-only use with a real keyboard, including moving into and out of the map frame;
- Firefox and Safari, which are not installed (installing them needs approval);
- one run of `python scripts/10_open_dashboard.py` under WSL, to see the Windows browser open (the script's method choice and arguments are tested; opening a window is not).

Smaller known points:
- On the narrowest maps, two division labels in the south-east can sit close together.
- The correlation heatmap's first draw is the slowest step on the page.

## 9. Files

- **Tracked:**
  - `notebooks/04_data_visualization.ipynb` (Section 6.8 cells; `# 6.8` edits in s67-007, s67-009, s67-013, s67-015, s67-017, s67-021);
  - `notebooks/nova_dashboard/` (registry, state, descriptives, payload, build, web assets);
  - `web/dashboard_usability_harness.js` and `web/dashboard_viewport_probe.js` (new);
  - Section 6.8.R: `web/js/tour.js`, `web/dashboard_tour_harness.js` and `tract_context.py` (new); `scripts/11_collect_tract_context.py` (new); `data/raw/tract_context_sources/download_manifest.csv` (new); `CLAUDE.md` (new); `reports/data_sources.md` (§2.6); `.gitignore`; em dash removal in the reports, notebooks 01-04 Markdown and the README;
  - `scripts/10_open_dashboard.py`;
  - this report; `reports/visualization_accessibility_standard.md` (§12 added); `reports/integrated_interactive_dashboard.md` (Section 6.8 update note); `README.md`.
- **Local only (git-ignored):**
  - `data/processed/visualization/dashboard/` (the refined pages and the Section 6.7 tables);
  - `data/processed/visualization/dashboard_testing/` (audit, plain-language texts, browser coverage, launch tests, usability and viewport records, net logs, timings, previews, manifest, hashes, validation table);
  - `data/processed/visualization/dashboard_6_7_reference/`;
  - `data/processed/visualization/tract_context/` (the school-to-tract table and its metadata) and `dashboard_testing/tour_tests/`;
  - `data/raw/tract_context_sources/2024/` (the downloaded Census files).

## 10. Rerunning

Run `python scripts/11_collect_tract_context.py` once to download the Census files and `python scripts/12_collect_attendance_boundaries.py` once for the Fairfax attendance boundaries, then run `notebooks/04_data_visualization.ipynb` from the top. Section 6.8 needs Section 6.7 in the same kernel. Set `NOVA_SKIP_BROWSER_TESTS=1` to skip the browser runs on a computer without Chrome; the validation table then says so. Open the dashboard with `python scripts/10_open_dashboard.py`.

## 11. Refinement after the personal review (Section 6.8.R)

After a personal review of the refined dashboard, four targeted changes were made. None changes a result, a model, an interval, a sample or a selection rule. Sections 6.1-6.6 outputs and the Phase 3-5 files are unchanged (fingerprint checks).

### 11.1 Writing convention: no em dashes

Authored text no longer uses the em dash. That covers dashboard text, chart labels, tour text, finding explanations, reports, the README and notebook Markdown. Headings that joined a number and a title with a dash now use a colon. Table cells that meant "no value" now say "n/a", both in the dashboard and in the reports. Source data, exact quotations and identifiers were not edited. The rule is permanent: it is recorded in `CLAUDE.md` and in §13 of the accessibility standard, and two checks enforce it. One scans every authored file; the other scans the dashboard's own text in both variants.

### 11.2 Interactive guided tour

The passive walkthrough panel above the page is replaced by a contextual tour (`web/js/tour.js`, text in `registry.TOUR`).
- **Start and restart.** "Take the guided tour (12 steps)" in the homepage panel starts it. The last step offers Restart, and the button can be used again at any time.
- **Steps.** The twelve steps cover:
  - the research question;
  - the section menu (the menu button on narrow screens);
  - the Simple and Advanced views, and the filters;
  - school search;
  - the scatterplot and its model line, and the four groups;
  - the Trends Over Time comparison;
  - the coefficient view;
  - the map;
  - saved views.

  Each step opens its page automatically, scrolls the element into view and outlines it.
- **Panel.** A short explanation sits next to the outlined element (docked at the bottom of the screen on phones). It shows "Step i of 12" with a progress bar, and offers Back, Next, Skip and Close (Finish and Restart on the last step).
- **Try it.** Four optional actions use the page's own controls:
  - highlight an example school;
  - show the season-adjusted model line;
  - compare two example schools;
  - show the robustness view.

  The example schools are the first two in alphabetical order, a neutral and reproducible choice.
- **Keyboard and focus.** Focus moves to the panel's heading at each step. The arrow keys move between steps while the panel has focus. Escape closes the tour from anywhere, including from a filter menu.
- **No trapping.** The panel is a non-modal dialog. The outline lets clicks through, the page is not dimmed, and Tab continues into the page. The tour adds no browser-history entries, and the browser's Back button ends it.
- **Restoring the user's state.** Finish, Skip, Close and Escape all restore the earlier page, filters, chart choices, highlighted school, open filter panel and scroll position. Focus returns to the control that started the tour, and a message confirms it.

### 11.3 Saved views panel

- **Collapsed by default.** The panel is collapsed on every load behind a toggle button (with `aria-expanded`). A badge on the toggle shows how many views are saved.
- **Open.** Opening the panel moves focus to the labelled name box, and the sidebar scrolls so the whole panel is visible.
- **Disabled states.** Save is disabled until a name with at least one non-space character is typed. Clear is disabled while the box is empty. The list, Open and Delete are disabled while no view is saved.
- **Feedback.** Save (button or Enter) confirms in a status line inside the panel. A name that already exists changes the button to "Replace the saved view" and says so. Delete confirms and offers Undo.
- **Leaving.** Clear empties an unfinished name without saving. Escape first clears an unfinished name, then closes the panel. A labelled Close button closes it too. Focus always returns to the toggle, and on phones the menu stays open until a second Escape.
- **Storage.** Unchanged: browser storage on this computer, holding page, filter and chart choices only.

### 11.4 Geographic feasibility (time-boxed) and neighborhood context

The first assessment took about 20 minutes. It ran a web review of the Census and county GIS sources, plus a background review of the attendance-zone layers.

**A. Census tract characteristics: implemented.** It took about 50 minutes of development, excluding final validation.
- **Sources.** All official and public domain: the ACS 2020-2024 5-year table-based Summary File (tables B19013 and B17020), the 2024 TIGER/Line Virginia tracts (2020 tract geography) and the 2024 table shells. They are downloaded by `scripts/11_collect_tract_context.py` and verified against their own manifest. The Census Data API now refuses keyless requests, so the bulk files are used.
- **Spatial join.** Each school's NCES 2024-25 coordinate is joined to the tract polygon that contains it (even-odd rule; the pure-Python and Section 6.6 routines agree):
  - all 59 schools fall in exactly one tract, in the county NCES records for them;
  - they fall in 59 distinct tracts, so no school shares a tract with another study school (the dashboard would say so if one did);
  - the closest coordinate is 111 m from a tract boundary.
- **Measures.**
  - Median household income: the published estimate and 90% margin of error, in 2024 dollars.
  - Poverty rate: B17020_002 / B17020_001.
  - Child poverty rate: the under-18 lines below poverty over all under-18 lines.

  The two rates carry approximate 90% margins of error from the Census Bureau's documented formulas. Five tracts have a top-coded median income (250,000 dollars or more). They are never given a number. Since the final refinement (§12) they read "$250,000+" with the top-coding explained. No poverty value is missing.
- **Validation.** The checks cover:
  - the manifest hashes, and the column labels against the official shells;
  - the NAD83 coordinate system, and every tract present in both ACS tables;
  - the additivity of B17020;
  - income equal to the published value, and both rates equal to an independent recomputation;
  - a hand calculation of the margin-of-error formula;
  - no silent gaps;
  - unchanged Phase 3-5 files.
- **Presentation.** On Explore Schools (local version only) the tract figures appear in two places:
  - in the highlighted school's profile, with margins of error;
  - in a table for all schools, with "Keep in mind" notes. The notes say the figures describe the tract around the school building, not the school's students or attendance area, are 2020-2024 averages, and are not used in any analysis.
- **Kept apart.** The county and division measures are unchanged. The values are not in the analytic dataset or any model, and no conclusion is drawn from them.
- **Not changed: the map's measure selector.** It belongs to the validated Section 6.6 map page, which is embedded byte-identical, so it was left unchanged.
- **Outputs.** The per-school table and its metadata are in the git-ignored `data/processed/visualization/tract_context/`.

**B. Attendance-zone boundaries: deferred.**
- **What exists.** Official high school attendance-area layers exist for Fairfax, Loudoun, Prince William and Arlington, and can be downloaded as GeoJSON. Alexandria has one comprehensive high school and no high school zone layer.
- **Why deferred.** The layers are current geography (Prince William states 2026-27; Arlington labels its layer 2022-23), and no historical study-period versions were found. The terms of use do not clearly permit redistribution:
  - Fairfax reserves all rights except internal or personal use;
  - Prince William and Loudoun give disclaimers without a redistribution grant;
  - Arlington's current terms page could not be verified.

  The NCES School Attendance Boundary Survey ended with 2015-16. Uncertain permissions and post-study boundaries are the conditions under which the brief required deferral, so no zone layer, zone highlight or zone-level statistic was added.

### 11.5 Tests of the refinement

| Kind | Tool | What it covers |
|---|---|---|
| Rendered | Headless Chrome, `web/dashboard_tour_harness.js`, at 1440 px directly and in iframes of 768 and 390 px | For each tour step: the page opened, the outline around the real element, the element in view, the panel inside the window and off the control, the focus, the progress, the buttons; the four Try it actions; Finish, Skip, Close, Escape (from the page and from a filter menu) and Restart, with exact state restoration; no history entries. The saved-views panel: collapsed on load, focus on open, every disabled state, Escape and Clear without saving, save by button and Enter, replace warning, delete with Undo, Close, labels. The rendered neighborhood table and profile |
| Simulated | Synthetic keydown events on the focused element | Arrow keys and Escape in the tour; Escape and Enter in the saved-views panel |
| Scanned | Text scan | Em dashes in every authored file and in the dashboard's own text (both variants) |
| Computed | Python | The tract join, the values and their margins of error, coverage and metadata; the page values against the saved tract table; the public candidate gained no data |

The existing usability, viewport, Edge and Section 6.7 harnesses were adapted to the new controls: the saved-views toggle and the tour buttons.

### 11.6 Results of the refinement

- **Checks.** Two full notebook runs from the top (about 23 and 25 minutes) passed every check: Section 6.1 51/51, 6.2 72/72, 6.3 93/93, 6.4 102/102, 6.5 121/121, 6.6 101/101, 6.7 134/134 and 6.8 130/130 (804 in total). Section 6.8 now includes the 11 tract-context checks and the tour, saved-views, em dash and public-candidate checks.
- **Tour.** At 1440, 768 and 390 px, every one of the 12 steps opened the right page, the outline covered the real element, the element and the panel were in view, and the panel never covered a small control (it covers at most about 11% of a large chart). On phones the panel docks as a sheet at the bottom. Focus moves to the step heading. All four Try it actions worked. Finish, Skip, Close, Escape and Restart restored the earlier page, filters, scroll position and focus exactly and added no history entries. The outline never blocks clicks.
- **Saved views.** Every scripted behaviour in §11.3 passed at all three widths.
- **Neighborhood context.** The table has 59 rows; the school profile values equal the saved tract table.
- **Em dashes.** None in the 73 authored files scanned or in the 2,694 text strings of the page. One documented exception remains: `data/raw/economic_sources/bls_cpi_u/PROVENANCE.md` keeps its three em dashes because files under `data/` are protected by the preservation check (§2), and editing them needs approval.
- **Reproducibility.** The two runs produced 343 output files. The 14 that differ are the expected browser artefacts (net logs, timings, the browser validation records) and the manifests and hash lists that hash them. Both dashboard pages, both payloads and the tract outputs are byte-identical between runs.
- **Preservation.** All 115 raw source files and all 655 earlier processed files (Phase 3-5 data and results and the Section 6.1-6.6 outputs) match the fingerprints taken before the refinement.
- **Confidentiality.** The tracked-file scan (now including `CLAUDE.md` and script 11) finds no school name, identifier, displayed value or finding sentence. The net logs show no network request by the page. The tract values appear only in the local page; the public candidate gained no data and remains NOT approved for release. The downloaded Census files are git-ignored; only the download manifest is tracked.
- **Change to a timing check (needs approval).** During the first run the computer was heavily loaded by other programs, and the Section 6.7 reference page was as slow as the refined page in the same run. The timing checks now pass if either the fixed bound is met or the refined page is within 10% of the reference page measured in the same run; the validation table says which rule applied. In the final runs the fixed bounds were met.

## 12. Final refinement before the Phase 6 checkpoint (Section 6.8.F)

### 12.1 Decisions carried over from the 6.8.R report

The researcher approved:
- the same-run 10% timing fallback, with the fixed bounds still shown, both measurements reported, and the rule that applied named in the validation table;
- leaving `data/raw/economic_sources/bls_cpi_u/PROVENANCE.md` unchanged;
- deferring real-device, screen-reader, Firefox and Safari testing;
- tracking the download manifests and other source-code and provenance files that hold no restricted data or results;
- keeping the public candidate unapproved, and all VDOE and athletic-data restrictions.

### 12.2 Neighborhood context inside the School profile

Clicking a school on the Geographic Explorer map (or finding it by search, or highlighting it in the dashboard) opens the map's **School profile**. The profile now contains a **Neighborhood context** section, immediately after "School measures" and before the sport results. It shows:
- the census tract name and jurisdiction;
- the median household income, the poverty rate and the child poverty rate, each with its 90% margin of error;
- the label "American Community Survey 2020-2024 5-year estimates";
- the statement that the figures describe the neighborhood containing the school building, not necessarily the school's students or its attendance area;
- a note that sets them apart from the county and division measures (marked ‡), which are single values for a whole county or division.

The five top-coded tract medians read **"$250,000+"**, with a note that the Census Bureau publishes no exact value or margin of error for them. Whether a median is top-coded is read from the published value itself (the Census Bureau's 250001 code), not from a label.

How it works:
- **Data.** The values come from the validated tract table already in the payload, looked up by the school's NCES id. Nothing was downloaded or recomputed.
- **Canonical map unchanged.** The 6.6 map page is still embedded byte-identical.
- **No stale figures.** A MutationObserver adds the section after every profile redraw. It runs before the browser paints, and replaces a section belonging to any other school.

The all-schools comparison table remains, in a section collapsed by default. A "Compare all schools' neighborhoods" button in the profile opens it, and the separate box above the map no longer repeats the figures.

### 12.3 Attendance boundaries

The feasibility research and implementation took about 30 minutes of the 45-minute limit. Personal or internal research use was judged separately from redistribution, as instructed.

| Division | Official source checked | Vintage | Terms | Private research use | Redistribution | Result |
|---|---|---|---|---|---|---|
| Fairfax County | Fairfax County GIS, "High_School_Attendance_Areas" feature layer (FCPS data) | 2026-27 (`SCH_YR = 2026_27` on every feature; item revised July 2026) | Item license points to the county GIS disclaimer: "Authorization to reproduce material for internal or personal use by any user of this information is granted by Fairfax County, the copyright owner." All other rights reserved; areas "for illustrative purposes only" | Permitted | Not granted | **Implemented** (24 of 25 study schools) |
| Prince William County | County GIS, QuickInfo map service layer 10 "high school boundaries"; newer GTS/Education layer 3 | Layer 10 says 2024-2025, but its features were created in August 2025 and one was edited in June 2026; layer 3 says 2026-27 | Reference-only disclaimer with indemnification; no grant of use; the county reserves the right to deny access | Unresolved | Unresolved | Deferred (vintage unconfirmed, no permission) |
| Loudoun County | LCPS Planning and GIS Services, `hszonesAGOL` (layer `hszones26_27`) | 2026-27 (layer name only) | No license or terms published with the item | Unresolved | Unresolved | Deferred |
| Arlington County | Not investigated in this refinement (the 6.8.R review had found a 2022-23 layer whose terms page could not be verified) | n/a | n/a | n/a | n/a | Deferred |
| Alexandria City | Not investigated (one comprehensive high school serves the whole city) | n/a | n/a | n/a | n/a | Deferred |

**Fairfax coverage.**
- 24 of the 25 Fairfax study schools have an area.
- The 25th is the regional selective magnet school. It admits by application from several divisions, so no residential area is assigned to it.
- No study school is unmatched.
- The join uses a reviewed crosswalk from FCPS school id to NCES id (`data/raw/attendance_boundary_sources/school_crosswalk.csv`, public ids only). Each school's NCES 2024-25 location lies inside its own area and in no other.

**Vintage.** The 2026-27 boundaries are after the study period. The page labels them with their own year and calls them present-day context, not the boundaries that applied in 2021-22 to 2024-25. Boundaries can change from year to year, so these areas may differ from those of the study seasons.

**Feature.** The profile's "Show attendance boundary" button is a toggle with `aria-pressed`:
- it draws the selected school's area as a lightly shaded polygon with a dark outline, beneath the school markers, which stay clickable;
- the boundary follows the selected school and survives division changes;
- it is removed by the same button or by Reset filters;
- no polygon is drawn automatically, and the areas are never all drawn at once.

The profile states the boundary's year and source, and that an attendance boundary does not describe where every enrolled student lives. Schools without a boundary say why.

**Display preparation.** Coordinates were projected to WGS 84 by the county's server. They are rounded to 5 decimal places (at most about 0.6 m), and repeated points are dropped. No polygon is simplified, approximated or invented.

**Kept apart.** No tract value or other statistic is computed for an attendance area. The analytic dataset, the Phase 5 models and the public candidate are unchanged. The boundary files are git-ignored. Only `scripts/12_collect_attendance_boundaries.py`, the download manifest and the crosswalk are tracked (committed with the Phase 6 checkpoint).

**Fix to an earlier behaviour.** The 6.6 page redraws a new division view with `Plotly.newPlot`, which discards the graph's event listeners. The dashboard's narrow-screen label and legend adjustments (Section 6.8) therefore stopped after the first division change in a session. The bridge now attaches its after-draw hooks again whenever they are missing; the boundary uses the same hooks.

### 12.4 Tests

The new checks form their own section, 6.8.F, so that the earlier 804 checks are reported unchanged. Two earlier checks were adapted, as documented in the notebook:
- the 6.8.R rendered tract check now reads the map profile instead of the removed box above the map, and accepts "$250,000+";
- the 6.8.8 untracked-file check now also allows the boundary manifest and crosswalk.

| Kind | Tool | What it covers |
|---|---|---|
| Computed | Python (`nova_dashboard/attendance.py`) | Manifest hashes, git-ignore, license text, WGS 84 coordinates inside Fairfax, closed rings, 2026-27 on every feature, the crosswalk one to one, each school inside its own area only, display rounding, explanations for the 35 schools without a boundary, unchanged Phase 3-5 files |
| Rendered | Headless Chrome, `web/dashboard_profile_harness.js`, at 1440 px directly and at 768 and 390 px in an iframe | All 59 schools through four selection paths (map marker click event, map search, dashboard search, dashboard state); the section's position, heading and values against the saved table; top-coded labels; quick double selections; reset; saved view; the collapsed comparison table and its button; the boundary toggle for every school, its layer order, a marker click, a division change, hiding and reset; sideways overflow |
| Scanned | Text and payload scan | Em dashes in the new text and files; the public candidate has no boundary, tract value or new text; the files proposed for tracking hold public ids, URLs and hashes only |

Marker clicks are emitted Plotly events, not pointer input. A real mouse, touch screen, keyboard and screen reader remain manual tests.

### 12.5 Results

- **Checks.** Two full notebook runs from the top (about 13 minutes each) passed every check: Section 6.1 51/51, 6.2 72/72, 6.3 93/93, 6.4 102/102, 6.5 121/121, 6.6 101/101, 6.7 134/134 and 6.8 156/156. The 804 earlier checks are all still present and passing. The 26 new checks are reported separately as section 6.8.F: 9 on the boundary data and 17 on the rendered page, the text and confidentiality.
- **Neighborhood context.** At 1440, 768 and 390 px, all 59 schools showed exactly one section, for the selected school, immediately after School measures. Its tract, jurisdiction, values and margins of error equalled the saved tract table, and the five top-coded medians read "$250,000+". No stale figures appeared after quick double selections from the map and the dashboard. Reset filters removed the section, and a restored saved view showed the saved school. The comparison table is collapsed on load, opens and closes from its summary and from the profile button, and holds 59 rows. Nothing scrolls sideways.
- **Attendance boundaries.** For every school in turn, the 24 Fairfax schools drew their own polygon (as many vertices as built), beneath the markers and outside the legend; the other 35 drew none and showed their explanation. A marker click on another school moved the boundary, it survived a division change, Hide left the zoom unchanged, and Reset removed it.
- **Tour and saved views.** All 12 tour steps and every saved-views behaviour passed at three widths. The tour's outline now also follows the map frame when the frame grows after the profile is drawn. Before this, the outline briefly missed the map at 390 px in one run.
- **Performance.** The local page is 10.62 MB (the boundaries add about 1.5 MB). The fixed timing bounds were met in both runs, so the same-run 10% fallback was not needed; the validation table names the rule that applied.
- **Reproducibility.** Both runs wrote 867 files under `data/processed` and `data/raw`. The 17 that differ are all declared not byte-reproducible in their manifests: net logs, timings, browser records, and the manifests and validation tables that hash or report them. The new profile test record is byte-identical between runs.
- **Preservation.** All 798 processed and raw files fingerprinted before this refinement are byte-identical after both runs, outside the two dashboard output folders. These include every Phase 3-5 file, the canonical Section 6.1-6.6 outputs (the 6.6 map page included) and the tract table. No Phase 5 model was re-estimated, and the analytic dataset is unchanged.
- **Confidentiality.** The tracked-file scan (now including script 12) finds no school name, identifier, displayed value or finding sentence. The page makes no network request (net logs). The public candidate is unchanged in content and NOT approved for release. The boundary files are git-ignored.

## 13. Final wording correction and Phase 6 completion (30 Dec 2026)

### 13.1 Wording correction

The page no longer mentions internal development details such as time limits. The explanations shown in a school's map profile when no attendance boundary is drawn now read:

| Division | Text shown on the page |
|---|---|
| Alexandria City | Verified attendance boundary data is not currently included for Alexandria City Public Schools. |
| Arlington County | Verified attendance boundary data is not currently included for Arlington Public Schools. |
| Loudoun County | Verified attendance boundary data is not currently included for Loudoun County Public Schools. |
| Prince William County | Verified attendance boundary data is not currently included for Prince William County Public Schools. |

The neighborhood-context note (`TRACT_TEXT["zones"]`) now says that verified boundary data is not currently included for the other divisions. It still states the Fairfax-only scope, the 2026-27 vintage after the study period, and the redistribution limit. The magnet-school explanation and the Fairfax vintage, source and student notes are unchanged. The wording does not suggest that boundary data does not exist. The actual reasons for each deferral are kept in §12.3 above and in `reports/data_sources.md` §2.6-2.7, which now also records that the Fairfax layer was added for local use. Only `notebooks/nova_dashboard/registry.py` changed in the dashboard code. No design, feature, data or check changed.

### 13.2 Targeted validation of the correction

The two full runs in §12.5 are the reproducibility evidence for the approved refinement (830/830 checks in each). Because the wording change was small, it was validated proportionately rather than with two more full runs:

- **Regeneration run.** The notebook was executed once to rebuild the dashboard. The first attempt stopped at Section 6.7 with 133 of 134 checks passing. The failing check sends a real mouse event at a map marker's rendered position, and in that attempt no selection was registered at all. The clicked school is in Prince William County. Its marker position cannot depend on a boundary explanation, which only appears after a school is selected. The same check had passed in all four earlier full runs, so this was recorded as an intermittent headless-browser timing failure. The attempt's log and browser record were kept outside the repository. A single rerun (about 17 minutes) passed every check: 6.1 51/51, 6.2 72/72, 6.3 93/93, 6.4 102/102, 6.5 121/121, 6.6 101/101, 6.7 134/134 and 6.8 156/156 (830/830). No check was changed or weakened. The rerun's rendered checks confirm that all 59 school profiles show the correct tract figures; that the 24 Fairfax boundaries draw, follow the selection, survive a division change and reset; that the 35 other schools show their explanation text; and that the tour, saved views and fixed timing bounds pass.
- **Targeted checks** (a separate script, not part of the 830):
  - no internal development phrases in either page or payload;
  - no authored em dash. The only matches are escape codes in the bundled Plotly.js library and a character-folding regular expression in the 6.6 map's search code, which are machine-readable code and never displayed;
  - the approved Alexandria sentence is used, and all four deferred divisions use the same neutral form;
  - 24 boundaries, all labelled 2026-27, with closed rings; 35 schools explained (1 magnet school, 34 in deferred divisions);
  - the vintage and source disclosures are present;
  - the public candidate holds no boundary or tract data (its only data key is `coverage`) and none of the boundary explanations;
  - 59 profiles carry tract context.
- **Preservation.** All 871 files under `data/` were fingerprinted before the run. After it, every file outside the two dashboard output folders was byte-identical. That covers the Phase 3-5 files, the canonical Section 6.1-6.6 outputs, the tract table and the raw sources. The 26 files that changed are the regenerated pages and payloads, which now carry the new wording, and the browser records, timings and manifests that are declared not byte-reproducible.

### 13.3 Phase 6 validation summary

| Section | Checks (passed / total) |
|---|---|
| 6.1 Scatterplots and regression lines | 51 / 51 |
| 6.2 Group comparison bar charts | 72 / 72 |
| 6.3 Correlation heatmaps | 93 / 93 |
| 6.4 Longitudinal trends | 102 / 102 |
| 6.5 Regression coefficient plots | 121 / 121 |
| 6.6 Interactive geographic map | 101 / 101 |
| 6.7 Integrated dashboard | 134 / 134 |
| 6.8 Testing, refinement and validation (including 6.8.F) | 156 / 156 |
| **Total** | **830 / 830** |

These results hold for the two full runs of the approved refinement and for the regeneration run after the wording correction.

### 13.4 Decisions and status

- **Approved:**
  - the school-profile Census integration;
  - the collapsible neighborhood comparison table;
  - the 12-step guided tour;
  - the redesigned saved-views panel;
  - the Fairfax 2026-27 boundaries as present-day context;
  - deferral of the other divisions' boundaries and of attendance-zone socioeconomic estimates;
  - the same-run 10% timing fallback;
  - preservation of the original sources and protected provenance material;
  - tracking the source code, manifests, crosswalks and documentation.
- **Deferred:** real-device, screen-reader, Firefox and Safari testing (manual; see §8).
- **Not approved for release:** the public-data-only candidate. All redistribution restrictions stay in effect.

Phase 6 is complete.
