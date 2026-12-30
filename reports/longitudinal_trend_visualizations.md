# Section 6.4: Longitudinal Trend Visualizations

**Notebook:** `notebooks/04_data_visualization.ipynb`, cells `s64-000` to `s64-034` (saved without outputs)
**Local outputs:** `data/processed/visualization/longitudinal_trends/` (git-ignored)

> **Confidentiality.** This report describes methods only. It contains no annual values, no group or division results, no directions of change and no school-level data. Every figure and table in Section 6.4 is built from VDOE and athletic data whose redistribution permission is unresolved, so all of them stay local. Nothing here approves publication.

---

## 1. Purpose and scope

Section 6.4 meets the Phase 6 handoff row *Annual trends by division and sport*. That row requires three things:
- reporting-shift years marked;
- the single-school division flagged;
- school counts shown.

It requires no inferential intervals. The section draws the four observed academic years (2021-22 to 2024-25) for:
- overall season win % in football and boys' basketball;
- the reported economically disadvantaged (ED) share;
- the frozen ED quartiles;
- the five included divisions;
- a balanced panel;
- the approved sensitivity scenarios.

The research objective stays explanatory and associational. Section 6.4 fits no model, runs no hypothesis test, and draws no trend line, moving average or forecast.

## 2. Longitudinal panel data

The data form a **panel**: the same schools are observed once per academic year. The section uses two units and keeps them apart.

| Unit | Key | Used for |
|---|---|---|
| team-season | school + year + sport | athletic outcomes, one sport at a time |
| school-year | school + year | predictors (ED share, reporting flags, quartiles) |

A school-year's ED share is copied into both of its sport rows. Predictor trends are therefore computed from the school-year population, where each school-year counts once. Computing them from stacked team-season rows would count every school-year twice. The notebook verifies three things:
- the identifiers are unique;
- every team-season carries its school-year's ED values;
- the observed outcomes are exactly the Phase 5 AC_M0 rows.

## 3. Annual sample coverage

For each sport, division and year, a coverage table records:
- eligible team-seasons and schools;
- observed outcomes;
- not-applicable outcomes (no varsity program) and missing outcomes (partial records under decision D1, kept separate);
- ED and enrollment missingness;
- ED-flagged rows;
- the schools entering or leaving the observed sample, with the reason.

A matching table covers the school-year population. All counts reconcile cell by cell with Section 4.4, and the per-year totals with Section 5.3.

**Coverage versus measurement.** A school entering the sample changes an annual mean even when no school's record changes. Coverage is therefore checked before any annual difference is read as a change in outcomes.

## 4. Reproduction before visualization

Before any figure is drawn, a shared aggregation engine reproduces the stored Section 4.4 statistics within their four-decimal rounding:
- annual and division-year means, medians, standard deviations, quartiles and ranges;
- observation and school counts;
- the division weighting table;
- the handoff source tables (`viz_annual_trends`, `viz_division_year_trends`, `viz_sport_longitudinal_trends`, `viz_ed_shift_summary`);
- the matched-school trends and within-school change summaries.

Where Phase 4 and Phase 5 use different units or rows, the difference is documented in `population_distinctions.csv` and neither is forced to match the other. For example, Section 4.4 counts sensitivity coverage in school-years, while Section 5.4 counts it in team-seasons with an outcome.

## 5. Weighting conventions

| Statistic | Each ... counts once | Note |
|---|---|---|
| team-season mean | team-season | the Phase 4/5 convention for win % |
| school-weighted mean | school | identical to the team-season mean within one year (one team-season per school and sport-year); differs only when years are pooled |
| game-weighted win % | game | (wins + ½ ties) / games, pooled over team-seasons |
| unweighted school mean (ED) | school-year | the Phase 4 `mean` |
| student-weighted share (ED) | student | pooled published counts; equals the enrollment-weighted mean of school shares |
| median | n/a | the middle school-year or team-season |

These are different estimands and are never combined in one line. The identities in the table are verified numerically.

## 6. Annual trends and percentage-point changes

An annual trend is the sequence of one statistic across the four years. Changes in a percentage are expressed in **percentage points**, the arithmetic difference between two percentages, not relative change. Missing years are never interpolated or extrapolated.

## 7. Schedule-related limitations

Win % is relative. In a game between two included teams, one win and one loss enter the data, and these cancel in a pooled total. If every game were between included teams, the game-weighted win % would be exactly 50%. Its distance from 50% therefore reflects games against opponents outside the included set, and the schedule each team played. Regional and division averages are not measures of absolute athletic quality (limitations L07 schedule strength and L08 dependence between opposing teams).

## 8. Within-school and between-school variation

A change in an annual mean can come from the same schools changing (within-school variation) or from different schools being observed (between-school composition). Three quantities are kept distinct:

| Quantity | Estimand |
|---|---|
| change in annual means | difference between two cross-sections; mixes within-school change and composition |
| average within-school change | mean of each school's own change, over schools observed in both consecutive years |
| school fixed-effects / within-between slope (Section 5.3, cited) | regression slope on a school's deviations from its own mean; an association, not a causal effect |

For the same schools, the mean within-school change equals the change in balanced-panel means exactly, and the notebook verifies this identity. Descriptive within-school changes do not establish causal effects.

## 9. Balanced and unbalanced panels

The primary sample remains the available-case (unbalanced) S1 sample. A **balanced panel** keeps only schools observed in all four years. It is defined separately for each sport's win % and for the school-year ED share, and reconciled with Sections 4.4 and 5.3. No school leaves the primary sample because its panel is unbalanced.

A balanced panel is not automatically more representative. It drops schools for reasons that may relate to performance, so it can introduce selection of its own.

## 10. Dynamic socioeconomic groups and fixed cohorts

The groups are the Section 4.2 ED quartiles:
- the cut points are computed once from the pooled primary school-years, at full precision (Section 6.2);
- intervals are right-closed;
- the cut points are never recomputed by year, sport, division or scenario.

| | Dynamic (time-varying) quartiles | Fixed cohort |
|---|---|---|
| membership | each school-year by its own ED share | each school by its 2021-22 ED share, kept in every year |
| a group line changes when | the same schools' records change, or schools move between groups | only the same schools' records change |
| caution | group composition changes yearly and is tabulated | membership rests on one year's ED share (regression toward the middle) |

No baseline year was fixed in the handoff. The cohort therefore uses the first study year, which is also the only year that cannot carry a reporting-shift flag. Schools without a valid baseline ED share would be listed and left out; there are none. Each change in a group line is split into:
- the change among schools that stayed in the group;
- the schools entering and leaving the group;
- the matching cohort change.

## 11. Sample-composition effects and reporting discontinuities

**Reporting-shift flags (Phase 3).**
- A division-year is flagged when the reported ED share of its included schools changed by 3 points or more from the previous year.
- A school-year is flagged for a large single-school change.

The first study year cannot carry a flag. A flag documents an unusual reported change. It is neither proof of a change in poverty nor proof of a reporting error, and its cause remains unresolved (L03). Flagged division-years are shaded in the division figure, and flagged school-years are drawn hollow.

**Sensitivity scenarios.** The scenarios are the approved Section 4.2/5.4 definitions, and the notebook verifies that they select the same rows as Sections 6.2 and 5.4:

| Scenario | Removes |
|---|---|
| S1 | nothing (primary) |
| S2 | the regional magnet school |
| S3 | flagged division-years |
| S4 | as S3, plus large single-school changes |

S3 and S4 remove whole division-years, so some years are represented by only one or a few divisions. Such scenario-years are marked as different-sample comparisons and are not joined by lines. A coverage grid shows the school-years retained in each division-year. Omitted rows are not treated as erroneous. S5 changes the outcome rather than the sample and is not drawn. The deferred basketball master-data rebuild is not implemented; overall win % is unaffected by the classification issue.

## 12. Uncertainty

No inferential intervals are drawn in Section 6.4. This follows the handoff and four further reasons:
- **Repeated schools.** Annual means are dependent because the same schools recur. A valid interval needs the school-clustered covariance used in Phase 5.
- **Pointwise intervals are not tests of change.** Overlap or non-overlap of pointwise intervals for two years is not a test of change. A formal test would add a hypothesis-test family that the handoff does not request.
- **Few schools.** Many division-year and group-year cells have few schools, and one division has a single school.
- **Short series.** Four years give little information about long-run trends. An abrupt change is not a statistically established structural break.

Every summary carries a support status: *not observed*, *single school*, *fewer than five schools*, or *five or more schools*. Model-based uncertainty for the ED associations is reported in Phase 5 and displayed in Section 6.5.

## 13. Figures

| Figure | Content | Role |
|---|---|---|
| F6.4-01 | annual overall win % by sport: team-season mean, game-weighted value and median; counts; 50% reference | primary |
| F6.4-02 | annual ED share (three estimands) on deduplicated school-years; within-school adjacent-year changes; flagged school-years hollow | primary |
| F6.4-03 | annual mean win % by time-varying frozen ED quartile; group counts per year | primary |
| F6.4-04 | annual mean win % by fixed 2021-22 ED cohort | supplementary |
| F6.4-05 | division × measure small multiples (ED share, football, basketball); flagged division-years shaded; single-school division labelled | primary (handoff core) |
| F6.4-06 | available-case vs balanced-panel annual means | supplementary |
| F6.4-07 | annual means in S1-S4 with different-sample markers; school-year coverage retained in S3/S4 | supplementary |

**Design.**
- **Colours.** The Section 6.1 sport colours are used throughout. The ED series uses the project accent colour. The quartiles use a one-hue ordinal ramp (light for the lowest ED, dark for the highest), checked for monotone lightness, step separation and contrast. Every quartile line also carries a marker shape and a direct label.
- **Line styles and markers.** These separate the weighting conventions and the scenarios.
- **Axes.** Every level axis runs from 0 to 100%, with years in chronological order and school counts under each year.
- **Never drawn.** There are no dual axes, no smoothing and no extrapolation.
- **Lines.** A line segment joins two adjacent years only when both are observed, so a missing year leaves a gap and is never drawn as zero.
- **Audience and wording.** The figures follow the Phase 6 accessibility standard ([`visualization_accessibility_standard.md`](visualization_accessibility_standard.md)):
  - The balanced panel is described as the same schools in all four seasons. Fixed cohorts are described as schools kept in the group set by their 2021-22 share, as distinct from groups re-formed every season.
  - The team-season mean, game-weighted value and median are named average team, all games pooled and middle team. Flagged reporting changes and limited coverage are explained in plain language, and scenario codes are replaced by descriptive names.
  - The notes keep the qualification that regional average win % is tied to 50% by games between study schools and does not measure absolute athletic quality.
  - The revision changed wording, fonts and layout only. Gaps, disconnected points, rings, shading, group assignments and plotted values are unchanged.

## 14. Dashboard compatibility

The section keeps sample preparation, aggregation, quartile assignment, cohort construction, coverage, scenario selection, rendering and metadata in separate functions and tables. `longitudinal_long.csv` is a tidy table with one value per row. Each row records:
- year, sport, division, group and group type, scenario and sample;
- variable, metric and weighting;
- the value with its counts;
- support status, reporting-shift status, different-sample marker, cohort definition and value role.

A dashboard filter that changes the population must recompute through `recompute_trend()`, which selects rows first and summarizes second. Values shown beside a filtered view must be labelled as full-sample references. The notebook verifies that the filtered recomputation reproduces every full-table value. The frozen cut points are preserved, and a time-varying group is never displayed as a fixed cohort. The dashboard itself is Section 6.7.

## 15. Validation and reproducibility

The notebook's validation table checks:
- the identifiers, year ordering, counts and missing or non-applicable treatment;
- that no school-year predictor is duplicated;
- agreement with Section 4.4, Section 5.3 and Section 5.4;
- the frozen quartiles, balanced-panel and cohort membership, matching and flag alignment;
- the scenario definitions and weighting identities;
- that every plotted value matches an independent recomputation from the raw rows;
- that no line crosses an unobserved or different-sample year;
- the manifest, export paths, rendered layout and confidentiality;
- that all Phase 3-5 inputs and the Section 6.1-6.3 outputs are unchanged.

The notebook runs from a clean kernel, and repeated runs from scratch copies of the project produce byte-identical outputs. Figures are exported as PNG at 300 dpi, SVG and PDF, with creation dates removed.

## 16. Limitations carried forward

- L01 observational design;
- L03 unresolved ED reporting shifts;
- L04 composition changes under S3/S4;
- L05 basketball classification (overall win % unaffected);
- L07 schedule strength;
- L08 dependence between opposing teams;
- L09 postseason differences;
- L10 limited geography and the single-school division;
- L12 limited within-school variation;
- L19 restricted redistribution.
