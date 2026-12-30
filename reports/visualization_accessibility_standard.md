# Phase 6 Visualization Accessibility Standard

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Applies to:** every Phase 6 figure. Sections 6.1-6.5 were revised to meet it. Sections 6.6 (interactive geographic map), 6.7 (integrated dashboard) and 6.8 (dashboard testing and usability validation) must meet it from the start.
**Status:** method-only. This document contains no numerical results, school identifiers or confidential data.

## 1. Audience and purpose

The figures are written for readers with limited statistical training: recruiters, educators, athletic administrators and members of the public. A reader should be able to tell what a figure compares, what each mark means and what the figure cannot show, without the report beside it.

The standard changes presentation only. It never changes an estimate, an interval, a sample, a group assignment, a weighting or the encodings that carry meaning. When an existing figure is revised, its plotted values are compared before and after (§10).

## 2. Titles and subtitles

- **Title.** A short research question ("Is school economic disadvantage related to how often football teams win?") or a plain description. It never states a finding and never uses causal verbs.
- **Subtitle.** One to three sentences saying what is compared, on what sample and how to read the main marks. Sample sizes may appear, computed from the data.
- **Panel titles.** The sport or the comparison in words, prefixed (a), (b) when the note refers to panels.
- **Placement.** Title and subtitle sit at fixed distances from the top of the figure and are wrapped to its width. The plotting area starts below them.

## 3. Axes

- Every axis title gives the quantity and its unit, for example "Win percentage, full season (%)" or "Change from the previous year (percentage points)".
- Percentages carry the % sign on the ticks. Changes carry a sign and "pp". Negative numbers use a true minus sign.
- Level axes for win % run from 0 to 100%, unless the section's approved design records otherwise. Axes are never truncated to exaggerate a difference.
- Labels under category ticks give the counts behind each point (team-seasons, schools), with the unit written out ("team-seasons", "schools"), not a bare "n".
- Directional cues (for example "← lower win % than the lowest group") are added where the sign of a difference must be read.

## 4. Legends and direct labels

- Legend entries describe marks in words: "Each dot: one team's season", "Average team (mean of team-seasons)", "95% confidence interval for the group average (not the range of teams)".
- Lines are labelled directly at their ends where space allows, repeating the legend.
- Legends are centred below the plotting area. Legends and notes are placed automatically below the lowest drawn text, not at hand-tuned positions.
- Legends list only marks that appear in the figure.

## 5. Terminology

Abbreviations are written out on the figures. Code identifiers stay in the code, the figure-source tables, the manifest, the notebook and the report.

| Technical term | Wording on figures |
|---|---|
| ED share | share (%) of enrolled students classified as economically disadvantaged |
| SOL | Virginia Standards of Learning state tests |
| Frozen ED quartiles Q1-Q4 | Lowest, Lower-middle, Upper-middle and Highest groups, each with its share range; each group is a quarter of the reference school-years, not an equal-width range |
| Sample and scenario codes (S1-S5, AC_M0, CS_central and similar) | descriptive names, for example "Main sample" or "Without the regional magnet school" |
| Model codes (M0, M0_F1, QRT_F1 and similar) | what the model does, for example "allowing for differences between seasons" |
| Pearson r / Spearman ρ | straight-line association / rank-based association (any steady rise or fall); the symbols are kept |
| VIF | kept as a term, explained as a predictor's overlap with all the other predictors |
| Balanced panel | the same schools in every season |
| Fixed cohort | schools kept in the group set by their starting share, as distinct from groups re-formed every season |
| Team-season mean / game-weighted / median | average team / all games pooled / middle team |
| Area-level variable (‡) | measured for the whole county or school district, repeated for every school in that area and year |
| ED reporting-shift flag | flagged reporting change: an unusual jump in the reported share, cause unknown |

## 6. Uncertainty

- Every interval is named in words, with its level and what it describes. An interval for an average is distinguished from the spread of individual teams.
- Notes say that an interval including zero is inconclusive, not evidence of no relationship.
- Overlapping or separate intervals are not presented as tests. Formal tests are named where they exist.
- No significance stars are drawn. Correlations carry no significance marks, because seasons of the same school are not independent.
- A turning point or peak is described as a summary of a fitted curve, never as an optimal level or threshold. It is drawn only within its approved support range.

## 7. Essential qualifications

Notes are short, but each figure keeps the qualifications that apply to it:

1. Associations only: the figure does not show that one factor causes another.
2. Coverage: thin support, missing data (never filled in), reduced samples and single-school divisions.
3. Flags: a flagged reporting change is an observation, not an explanation. Its cause is unresolved.
4. Win % is relative: regional averages are tied to 50% by games between study schools and do not measure absolute athletic quality.
5. Comparisons by eye are not statistical tests.
6. "Local research figure: not for publication", until public release is approved.

## 8. Typography, layout and colour

- **Fonts.** Titles about 12 pt bold; subtitles, axis titles, ticks and legends about 8-10 pt; notes about 8 pt; nothing below 7 pt at the figure's full size.
- **Layout audit.** Every rendered figure passes the Section 6.1 audit: no text outside the figure, no overlapping text, no legend collision and a smallest font of at least 7 pt. Exports use a tight bounding box.
- **Colour.** The validated palette is kept: football, boys' basketball, accent and neutral colours, the one-hue quartile ramp and the diverging correlation scale. Data colours keep at least 3:1 contrast on white and text at least 4.5:1. Series pairs are checked under simulated colour-vision deficiencies.
- **Non-colour encodings.** Line style, marker shape, fill, hatching and direct labels carry every distinction that colour carries, so figures stay readable in greyscale.

## 9. Numbers on figures

- Every number on a figure is computed from data in code. No number is typed by hand.
- Rounding follows the section's tables, and the rounded display never replaces the stored value.
- Tracked documentation (this standard, the section reports, notebook markdown and README) contains no estimates, intervals, p-values or other results.

## 10. Revising an existing figure

1. Fingerprint the upstream data and every existing output before changing anything.
2. Change only display text, fonts, layout and display-only dictionaries. Source-table vocabulary and series identifiers stay unchanged.
3. Compare every plotted artist (point and line coordinates, bar geometry, interval endpoints, cell colours and values, axis limits) before and after. Only text, legend and layout may differ.
4. Rerun every section's validation and the layout audit. Inspect each figure at its display size.
5. Confirm that the non-presentation tables are byte-identical and that the run is reproducible in clean copies.

## 11. Application to Sections 6.6-6.8

- **6.6 map.** Legend titles in words with units. School values and area values are distinguished in the symbology and the legend. Missing data are shown as a labelled pattern, never as a colour on the data scale. No ranking colour scales based on model coefficients.
- **6.7 dashboard.** Page titles are questions. Tooltips use the plain terms of §5 and show counts. Filters name samples in words. Every view keeps the qualifications of §7 visible, not hidden behind a click. Identifiers may appear only in a technical-details panel.
- **6.8 testing.** Usability checks confirm that readers can say what is compared, what an interval means and that the results are associations. The checks also test colour-vision accessibility, keyboard and screen-reader access to the dashboard, text alternatives for figures, and legibility at the intended display sizes. Section 6.8 applied these checks and added the interactive rules in §12. The tests that still need people, devices and screen readers are listed in `reports/dashboard_testing_usability_validation.md` §8.

## 12. Interactive dashboard rules (added in Section 6.8)

These rules extend §2-§9 to the interactive dashboard. Like the rest of the standard, they change presentation only.

- **Two viewing modes, one set of results.** A simple view (the default) and an advanced view draw exactly the same data. The simple view uses plain language. It keeps every qualification of §7 and each finding's limiting results and caveats visible. The advanced view adds the full filter rules, model identifiers, the sample filter, original technical wording and static reference figures. The chosen mode persists, and returning to the simple view is one click.
- **Plain-English texts are derived, not rewritten.** Simple-view texts are produced by phrase rules from the source wording and checked for remaining technical terms and causal wording. The source wording stays available in the advanced view.
- **Kinds of result are labelled.** Descriptive values, baseline, adjusted and within-school estimates, predictions and exploratory results carry distinct badges. An exploratory result stays in its own section.
- **Options that do not apply are disabled or explained.** An option that does not exist for the current selection (for example a sport-specific model line) is disabled. A saved or scripted choice of it falls back to the nearest valid option, with a visible message. A comparison that cannot be drawn shows an explanation in place of the chart. A filter never silently hides a valid line or interval.
- **Comparison lines.** Lines are told apart by colour, marker and line style, with direct end labels and a legend. At most five individual schools are compared at once. A reference line (for example a regional benchmark) is neutral and dashed, labelled with measure, sport, scope, weighting and sample, and drawn from actual values. Counts go in tooltips, tables and one coverage sentence, not at every point.
- **Layout.** No page scrolls sideways at widths from 360 px up. On narrow charts, long legend entries and axis titles wrap or shorten, and tick labels drop redundant words. Navigation becomes an off-canvas menu below 900 px. Its focus moves into it, Escape closes it, and its animation respects reduced-motion settings.
- **Controls.** Interactive controls on phone and tablet widths are at least 44 px tall. Every control shows a visible focus outline. There is no positive tabindex, and a skip link leads to the content. Icon-only buttons have accessible names. Removing an item (a chosen school, a saved view) is a labelled button with a confirmation message.
- **Contrast.** Text, including disabled controls, meets 4.5:1 on its background (3:1 for large text). Text on gradients or images is checked by eye on screenshots.
- **Announcements and alternatives.** Status messages, chart summaries and notices are live regions. Every interactive chart has a descriptive label and a data table as its text alternative.
- **Addresses and storage.** Page addresses carry page and filter choices only, never a chosen school or an observation. Saved views and preferences stay in browser storage and hold choices only, never data.
- **Testing vocabulary.** Reports say which checks were rendered (a real browser drew the page), simulated (for example focus moved by script, contrast computed from styles) or not done. They do not claim full compliance without tests by people, on real devices and with screen readers.

## 13. Writing convention: no em dashes (added in the Section 6.8 refinement)

This is a permanent project convention for all authored text, not only Phase 6.

- **Rule.** Do not use the em dash (U+2014) in authored, user-facing text. That covers dashboard text, chart titles and labels, tooltips, instructions, finding explanations, reports, README prose, notebook Markdown and other project documentation.
- **Replacements.** Use natural punctuation that keeps the grammar and the statistical meaning: a period, a comma, a colon, a semicolon or parentheses. A heading that once joined a section number and its title with a dash now reads "Section 6.3: Correlation Heatmap". A table cell or display value that means "no value" says "n/a" (or states the reason) instead of showing a dash.
- **Exceptions.** Original source data, exact quotations from sources, identifiers and machine-readable values are never edited just to remove punctuation. The en dash (U+2013) is a different character and may still appear in source values and ranges.
- **Checks.** The Section 6.8 validation scans the dashboard package, the tracked reports, the README and the notebooks' Markdown cells for the character, and scans the rendered dashboard text outside quoted source fields.

