# Section 6.5 — Regression Coefficient Plots

**Notebook:** `notebooks/04_data_visualization.ipynb`, cells `s65-000` to `s65-037` (saved without outputs)
**Local outputs:** `data/processed/visualization/regression_coefficients/` (git-ignored)

> **Confidentiality.** This report describes methods only. It contains no coefficients, intervals, p-values, directions of association, stability results or school-level data. Every figure and table in Section 6.5 is built from VDOE and athletic data whose redistribution permission is unresolved, so all of them stay local. Nothing here approves publication.

---

## 1. Purpose and scope

Section 6.5 meets two Phase 6 handoff rows:
- *H1-H3, cross-sport*: a forest plot grouped by model role, with 95% CR1 intervals; counts in the tooltip; unavailable estimates shown as "not estimable", never as zero; different estimands in separate panels; unsupported turning points excluded;
- *sensitivity*: a tile matrix of robustness status per dimension, with "not applicable" and "not estimable" distinguished and different-estimand rows kept separate.

The research objective stays explanatory and associational. Section 6.5 fits no new model and defines no new test or test family. It also does not refit a model to obtain a value already in the validated Section 5.5 registry. A small set of models is refitted only to *verify* stored values, and nothing from those refits is drawn.

## 2. Sources

- **Primary source.** The Section 5.5 master registry (`model_registry.csv`) holds one row per stored quantity. Each row records:
  - model, fit, role, sport, sample and fixed effects;
  - estimand and quantity;
  - estimate, CR1 standard error and interval, per-1-point and per-10-point;
  - p-values and counts;
  - a source locator naming the Phase 5 file and row.
- **Verification on load.** Every registry row is re-read from its source locator, and every model role is checked against the Section 5.5 role manifest. Rows are identified by fit, estimand, sport and quantity, and figure code reads an estimate only through a lookup that fails unless exactly one row matches. No coefficient is written into the notebook.
- **Scenarios not in the registry.** Section 5.4 scenarios (role 11) come from `sensitivity_results.csv`, one stored row per fit.
- **Other Section 5.4-5.5 tables.** The robustness matrix and categories, the basketball marginal-effects table and the fractional-logit verification are used the same way.

## 3. Scaling and units

- **ED slopes.** Phase 5 stores ED slopes per 1 percentage point of ED share. The figures show them per 10 points: the estimate, standard error and both interval limits are multiplied by the same factor, and the unscaled values are kept in every table.
- **Checks.** The scaled values must equal the registry's per-10 columns, and every interval must equal estimate ± t × SE, where t is the two-sided 95% critical value of the t distribution with G − 1 degrees of freedom and G is the number of school clusters.
- **Quantities not on the slope axis.** Curvature terms, turning points and quartile contrasts are not drawn on the slope axis. The fractional-logit exact +10-point change is already a 10-point quantity (multiplier 1).
- **Control terms.** Enrollment stays per 100 students and academic or demographic terms stay per 1 point, as in Phase 5.
- **No standardization.** No coefficient is standardized.

## 4. Coefficient-plot design

- **Form.** Horizontal forest plots: one row per estimate, a point and a whisker for its 95% interval, and a zero reference line.
- **Ordering.** Rows follow the model hierarchy or the scenario plan, never estimate size.
- **Whiskers.** Each whisker is drawn from its stored lower and upper limits, so asymmetric intervals are drawn correctly. A unit test with a deliberately asymmetric interval confirms this.
- **Colour.** Colour identifies sport: football #17365D and boys' basketball #C56B26. The cross-sport difference and the within-minus-between contrast use the accent #147D80, and reference rows use the neutral #64748B. Every colour pair that shares a figure is checked for separation under simulated colour-vision deficiency, and every mark colour for at least 3:1 contrast on white.
- **Roles.** Each model role (principal, counterpart, comparison, conditioned, supplementary, sensitivity, twin, and so on) has one encoding of marker shape, fill and line style. Encodings are checked to be distinct within each figure.
- **Missing estimates.** A missing estimate is written as text in its row, for example "not applicable: no enrollment term". It is never drawn at zero.
- **Axes.** Panels answering the same question share an x-axis across sports. Every interval is checked to lie inside its axis, so nothing is clipped silently.
- **Counts.** A count column shows observations and schools, plus division-years where coverage changes.
- **Not drawn.** There are no significance stars and no p-values on the figures. There are no dual axes.
- **Audience and wording.** The figures are written for readers without statistical training, such as educators, athletic administrators and the public.
  - Titles are posed as research questions, and subtitles say what each figure compares.
  - Row labels describe models in words. Model, fit, sample and scenario identifiers (for example M0_F1, CS_central, S3) do not appear on the figures; they are kept in the code, the figure-source and dashboard tables and the manifest.
  - Axis titles state the quantity and its units, and arrows below the axis mark which side means lower or higher win %. The arrows are worded for each estimand: slopes, the cross-sport difference, or local curve slopes.
  - Robustness statuses use plain names (consistent, size varies, sign flips, not tested, could not run, different question). The source status strings stay in the tables.
  - Notes keep the essential qualifications: associations only; what an interval crossing zero means; reduced coverage under the reporting-shift scenarios; and the difference between a local slope and an exact change.
  - Fonts are at least about 8 pt in the forest plots and 7 pt in the tile matrix at full size.

## 5. Figures

| Figure | Content | Role |
|---|---|---|
| F6.5-01 | ED slope (year FE) from baseline through enrollment, academic, demographic and combined adjustment; available-case and common-sample blocks; restricted variants supplementary | primary |
| F6.5-02 | each Section 5.2 model on its available-case rows and on the common sample | supplementary |
| F6.5-03 | ED slope under fixed-effect sets F0-F3 for three reference models; contributing division-year groups under F3 | supplementary |
| F6.5-04 | pooled, between-school, within-school (two parameterizations) and the within-minus-between contrast | primary |
| F6.5-05 | sport-specific slopes and the basketball-minus-football difference from stacked interaction models | primary |
| F6.5-06 | three reference models under the Section 5.4 scenarios, with same-row twins and the LOSO range | primary (handoff row 2) |
| F6.5-07 | robustness tile matrix with the preserved Section 5.4 and the estimand-aware Section 5.5 categories | primary (handoff row 2) |
| F6.5-08 | basketball quadratic models: local derivatives at the approved ED points, average marginal effect and linear reference | supplementary |
| F6.5-09 | fractional-logit average marginal effect and exact +10-point change versus the OLS slope | supplementary |

**Declined variants**, with their reasons recorded in the notebook:
- academic, demographic and institutional coefficient plots;
- raw quadratic terms and turning points;
- standardized coefficients;
- significance stars;
- per-school LOSO or influence rows;
- area-level models;
- repeated quartile contrasts;
- raw log-odds coefficients.

## 6. Estimands and reading rules

- **Conditioning.** Adding controls changes the estimand from a pooled to a conditional association. A change of size or sign along the adjustment sequence describes a different conditional association. It does not identify a mechanism, and it does not show that the baseline was spurious. Some controls may themselves reflect disadvantage.
- **Available case versus common sample.** Available-case comparisons change rows and controls at once. The common sample fixes the rows, and the Section 5.5 decomposition separates the two parts.
- **Fixed effects.** Each FE set removes a different source of variation: year shifts, stable division differences, or everything common to a division-year. Under division-by-year effects, single-school groups contribute nothing, so the contributing groups are shown. Joint tests are cited only where Section 5.3 found them valid.
- **Within and between.** Within-school and between-school slopes are separate estimands, and their contrast is a third. Within-school variation is small, spans at most four seasons and is partly reporting shifts.
- **Cross-sport difference.** The difference is estimated in one stacked model with school-clustered covariance across both sports. An interval including zero means insufficient evidence of a difference, not equivalence.
- **Local derivatives.** A local derivative × 10 is a linear extrapolation of an instantaneous slope, not the exact change over ten points. The approved evaluation points are shown with their support (at least five schools within ±5 points). Turning points are not thresholds and are not drawn.
- **Fractional logit.** The average marginal effect and the exact average finite change are different quantities and are drawn as separate rows. Equal-weight fits are verified; game-weighted fits are qualified and supplementary.

## 7. Sensitivity and robustness

**Scenario groups** (pre-specified in Section 5.4):
- sample composition: S2, S3, S4, E2;
- outcome definition: A1, the regular-season outcome and its twin;
- predictor definition: E1 and its twin;
- individual schools: the LOSO range.

**Twins** refit the reference model on the altered scenario's exact rows, which separates the row change from the definition change. S3 and S4 remove whole flagged division-years, so they also reduce geographic coverage. Division-years are therefore counted, and a shift under S3/S4 is not read as a data-quality improvement. The LOSO bar is the range of point estimates over one-school deletions, not an interval.

The **tile matrix** copies the status, estimable-of-scenario counts and share of scenario intervals excluding zero. It also keeps both category columns side by side without recomputing them. Where the two columns differ, the difference comes only from the estimand-aware rule that sets different-estimand comparisons aside. The categories are not collapsed into a score.

## 8. Uncertainty

- **Intervals.** Every interval drawn is a pointwise 95% CR1 interval with t on G − 1 degrees of freedom (delta method where noted).
- **Other inference labels.** Conventional and HC3 standard errors are not drawn.
- **Seven-test family only.** Wild cluster bootstrap p-values and Holm/BH adjustments exist only for the Section 5.4 seven-test family. They appear in the supporting table and the dashboard tooltip, never on other rows and never on the figures.
- **No bootstrap intervals.** No bootstrap intervals were computed.
- **Scanning rows.** Placing many intervals side by side does not form a new test family, and scanning rows for intervals that exclude zero is itself a multiple comparison.

## 9. Control terms

Academic, demographic and institutional coefficients are tabulated, not drawn. For each Section 5.2 model with a control block, the table lists each term with:
- its units and reference category (White share for demographic shares; Class 6 for VHSL class);
- its CR1 interval and counts;
- the relevant block test;
- a reading rule.

Demographic coefficients are conditional associations with enrollment shares relative to the omitted category. They are not effects of race or ethnicity. The Class 3 level rests on one school and is flagged as sparse.

## 10. Dashboard compatibility

`coefficient_dashboard.csv` holds every figure row and every control term. Each row records:
- model, fit, role, estimand, sport, sample, fixed effects and scenario;
- estimate and interval in display and original units, with the multiplier;
- inference method, p-values for the tooltip, counts and warnings;
- an estimate status: estimated, range, or not available with its reason.

Filters select stored rows by sport, role, estimand, sample, fixed effects and scenario. Division, year and school subsets are refused, because they would require refitting a model, and a subset refit is a new estimate that Phase 5 never validated. The dashboard itself is Section 6.7.

## 11. Validation and reproducibility

The notebook's validation table checks:
- registry integrity, source agreement, roles and units;
- interval reconstruction and non-negative whisker lengths;
- figure-specific identities: identical common-sample rows, the sample decomposition, FE support, within = school-FE equivalence, difference = basketball − football, scenario coverage and tile counts;
- independent refits of selected models from the estimation rows with a hand-built CR1 sandwich, including the stacked interaction's formal covariance (a naive independent standard error is recorded for comparison and not used);
- every drawn marker and whisker read back from the plotted artists against its stored value;
- zero lines and no clipping;
- palette separation and contrast;
- displayed counts against the saved estimation identifiers;
- the manifest, export paths, rendered layout and confidentiality;
- that all Phase 3-5 inputs and the Section 6.1-6.4 outputs are unchanged.

The notebook runs from a clean kernel, and repeated runs from scratch copies of the project produce byte-identical outputs. Figures are exported as PNG at 300 dpi, SVG and PDF, with creation dates removed.

## 12. Limitations carried forward

- L01 observational design;
- L03 unresolved ED reporting shifts;
- L04 composition changes under S3/S4;
- L05 basketball classification (Section 5.4 analytical variant only);
- L07 schedule strength;
- L08 dependence between opposing teams;
- L10 limited geography and the single-school division;
- L12 limited within-school variation;
- L19 restricted redistribution.
