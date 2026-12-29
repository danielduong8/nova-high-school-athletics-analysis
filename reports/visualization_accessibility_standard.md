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
- **6.8 testing.** Usability checks confirm that readers can say what is compared, what an interval means and that the results are associations. The checks also test colour-vision accessibility, keyboard and screen-reader access to the dashboard, text alternatives for figures, and legibility at the intended display sizes.
