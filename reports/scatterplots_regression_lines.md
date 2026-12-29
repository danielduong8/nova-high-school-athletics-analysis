# Section 6.1 — Scatterplots and Regression Lines (method report)

**Notebook:** `notebooks/04_data_visualization.ipynb` (cells `s61-000` to `s61-037`, saved without outputs)
**Local outputs:** `data/processed/visualization/scatterplots_regression/` (git-ignored)

> **Confidentiality.** This report is method-only. It describes what each figure shows and how it is built. It contains no estimates, directions, significance results, turning-point locations, sample-specific ranges or school-specific values. All figures and figure-source tables contain restricted VDOE and athletic data. They stay local until the redistribution permissions are resolved, and nothing here approves their publication.

---

## 1. Figure objectives

Section 6.1 visualizes the Phase 5 evidence on the association between a school's economically disadvantaged (ED) share and its athletic performance, measured by overall season win percentage (H1). It also covers the handoff's academic-measures display (H2). The figures describe associations; they do not estimate causal effects, and they introduce no new statistical specification.

| Figure | Content | Phase 5 models | Sample |
|---|---|---|---|
| F6.1-01 | Football: ED vs overall win %, unadjusted line with CR1 band | `M0_slr` = `M0` = `M0_F0` | `S1_primary_pairwise` = `AC_M0` |
| F6.1-02 | Basketball: identical design | as above | as above |
| F6.1-03 | Two-panel sport comparison on identical axes | as above; formal contrast `I1` cited | as above |
| F6.1-04 | Year-adjusted predicted mean, both sports | `M0_F1` (principal year-adjusted) | `AC_M0` |
| F6.1-05 | Basketball linear vs quadratic, without and with year fixed effects | `M0`/`Q0`, `M0_F1`/`Q0_F1` (exploratory) | `AC_M0` |
| F6.1-06 | Academic measures vs win %, small multiples by sport | none drawn; `B_ACAD` block test cited | `S1`, complete case per measure |

The approved handoff lists two Section 6.1 products: *ED share vs win % by sport* and *academic measures vs win %*. F6.1-01 to F6.1-05 implement the first and F6.1-06 the second. The figure identifiers are new, because the handoff names products by subsection.

## 2. Variables

| Role | Variable | Unit |
|---|---|---|
| Outcome | `overall_win_pct`, the primary full-season overall win percentage | percent, 0-100 |
| Predictor | `econ_disadvantaged_pct`, the VDOE economically disadvantaged share | percentage points, 0-100 |
| Quadratic terms | `ed_c30` = ED − 30 and `ed_c30_sq` = (ED − 30)², centring fixed in Section 5.2 | ED points; squared ED points |
| Year effects | indicators for 2022-23, 2023-24 and 2024-25 (reference 2021-22) | 0/1 |
| Academic measures (F6.1-06) | on-time graduation rate, reading SOL pass rate, complete math SOL composite | percent |

## 3. Sample selection

- The sample rule is the one used in Section 5.1, applied to the final athletic panel:
  - the row is in the primary sample (59 schools, Thomas Jefferson included);
  - the row has a full-season overall win %;
  - the row has an ED share.
- Rows without an outcome are counted, never imputed:
  - *not applicable* (no varsity programme);
  - *partial record* (decision D1: Thomas Jefferson football).
- ED-flagged rows (division reporting shifts and large single-school changes) stay in the sample and are marked as hollow points.
- Thomas Jefferson's basketball rows are drawn as diamonds and not named.
- The basketball game-classification issue does not affect the overall win %. The corrected local variant is not read, and the deferred master rebuild is not attempted.
- For every fit drawn, the plotted `(school, school year)` identifiers are compared, set for set, with the identifiers saved by Section 5.1, 5.2 or 5.3. The observation and school counts are compared with the master model registry.
- The figure-source table records the exact rows drawn in each panel.

## 4. Plotting methods

- **Points.** One per team-season, equally weighted, 55% opaque so that overplotting shows as darker areas, and never jittered.
- **Lines.**
  - Drawn only across the observed ED range of the model's own estimation rows.
  - Solid where at least 5 distinct schools lie within ±5 ED points (the Phase 5 support rule).
  - Dashed, with a lighter band, where support is thin.
- **Rug.** Ticks along the horizontal axis show where ED values fall.
- **Axes.** Both percentage axes run from 0% to 100% with ticks every 20 points. One vertical range, widened only if a confidence limit leaves 0-100, is shared by every ED-vs-win figure. Comparison panels use `sharex`/`sharey`.
- **No school names, no rankings, no residual displays.**

## 5. Regression prediction methods

- **Refits.** Each displayed model is refitted with the unchanged Section 5.1 `fit_ols()` on the verified rows, so that the full coefficient vector and covariance matrix are available. Phase 5 saved standard errors but not covariance matrices.
- **Agreement with Phase 5.** Each refit must reproduce the saved Phase 5 coefficients, CR1 standard errors and degrees of freedom.
- **Fitted means.** For a grid of ED values, the notebook builds the model's design rows and computes $\hat\mu = x_0^\top\hat\beta$.
- **Year-adjusted display (`M0_F1`, `Q0_F1`).** The principal line is the **year-standardized** predicted mean.
  - The year indicators are set to their estimation-sample shares, so the design vectors are averaged *before* the variance is computed.
  - This equals the year-share-weighted average of the four parallel year-specific lines, which are exported for the dashboard.
  - The adjusted slope is never combined with the unadjusted intercept.
  - Raw points behind an adjusted line are grey and labelled as unadjusted.
- **Quadratic display (`Q0`, `Q0_F1`).** Design rows are rebuilt from the original centring constant (ED − 30). The turning point is $30 - \hat\beta_1/(2\hat\beta_2)$, with a delta-method standard error that uses the covariance of the two ED terms.

## 6. Confidence-band construction

- $\operatorname{se}(\hat\mu) = \sqrt{x_0^\top \hat V x_0}$, using the **full** school-clustered CR1 covariance matrix:
  - small-sample factor $\frac{G}{G-1}\cdot\frac{n-1}{n-k}$;
  - limits $\hat\mu \pm t_{0.975,\,G-1}\,\operatorname{se}$.
- The bands are **pointwise 95% confidence intervals for the mean**. They are not prediction intervals for new team-seasons and not simultaneous bands.
- Ordinary OLS intervals and seaborn bootstrap bands are not used, because both ignore repeated observations of the same school.
- statsmodels' `get_prediction()` gives the same mean and standard error, but its interval uses n − k degrees of freedom. The bands are therefore computed explicitly with the Phase 5 G − 1 convention.
- Fitted values and confidence limits are **never clipped** to 0-100. Values outside that range are flagged in the prediction table, and the axis is widened instead.

**Verification.**
- The CR1 covariance is recomputed by hand from the sandwich formula.
- Representative predictions and limits are recomputed independently.
- The no-fixed-effects basketball grids reproduce the Section 5.2 saved predictions.
- Turning points and their support columns reproduce the master registry.

## 7. Visual design principles

- **Palette:** football `#17365D`, basketball `#C56B26`, accent `#147D80` (quadratic), neutral `#64748B` (raw points behind models, rug, support shading).
- **Colour checks:**
  - Pairs that identify series were checked in OKLab space under simulated protanopia, deuteranopia and tritanopia.
  - Every data colour has at least 3:1 contrast against white.
  - A model line drawn over neutral raw points is distinguished by mark type, not colour.
- **Non-colour encodings:** hollow points (ED-flagged), diamonds (magnet school), dashed lines (thin support), dash-dot line (quadratic), hatching (unsupported or unobserved ED ranges).
- **Background and layout:** white background, light major gridlines, no top or right spines, legend centred below the plot area in every figure, and a short plain-language note with the sample and the essential qualifications. Model and covariance details stay in this report.
- **Rendered-layout check:** every rendered figure is checked automatically for text outside the figure, overlapping text and legend collisions, and was also inspected at its intended size.
- **Audience and wording.** The figures follow the Phase 6 accessibility standard ([`visualization_accessibility_standard.md`](visualization_accessibility_standard.md)):
  - Titles are research questions, and subtitles say what each figure compares.
  - The ED share is written out as the share of enrolled students classified as economically disadvantaged, and the academic measures write out the test names (SOL = Virginia Standards of Learning).
  - Legends name points, lines, year-adjusted lines, bands and flagged rows in words. The band is described as uncertainty about the average, as distinct from the spread of individual teams, and dashed lines as limited school coverage.
  - A turning point is described as the peak of a fitted curve, not an optimal level or threshold.
  - Model identifiers (for example M0_F1, Q0_F1) do not appear on the figures; they stay in the code, the figure-source tables and the manifest.
  - The revision changed wording, fonts and layout only. Every observation, prediction grid, band, turning point and support boundary is unchanged.

## 8. Nonlinear visualization methodology

F6.1-05 compares each linear model with its quadratic twin on **identical rows with identical other predictors**. Model fit is compared only on those rows.

**Three ED ranges are distinguished:**
1. **The observed range.** Nothing is drawn outside it.
2. **The supported turning-point range** (Section 5.5 rule: at least 5 schools below, 5 above and 5 within ±5 points). It is shaded where it differs from the observed range.
3. **Thin-support stretches.** These are drawn dashed.

**Rules for the turning point and the curves:**
- A turning point is drawn, with its 95% delta-method interval, only when the support rule is met.
- Even then, the turning point is labelled exploratory and is not a threshold.
- The fully adjusted quadratic, whose turning point is unsupported, is not drawn.
- Neither curve is preferred because it looks interesting or because its squared term is significant. The linear models remain the principal specifications.

## 9. Academic-measures display (H2)

- **Layout.** F6.1-06 is a 2 × 3 grid of small multiples, one row per sport and one column per measure.
- **Complete case per measure.** Suppressed or unavailable values are missing: never imputed, never placed at a bound.
- **Counts.** Plotted and missing counts are printed under each panel. The local coverage table gives counts by status and division.
- **No fitted lines.** H2 is assessed in Phase 5 as an academic **block** (a joint CR1 Wald test and a sum-of-coefficients direction contrast), not term by term. The block test is cited in the local footnote.
- **Bivariate panels.** An individual panel is not the conditional coefficient of that measure.

## 10. Empirical support requirements

- Prediction grids never extend beyond a model's observed ED range.
- Thinly supported stretches are visibly marked, and the rug shows the ED distribution.
- The local `ed_support_summary.csv` records the distribution quantiles and the thin-support locations by sport.
- The turning-point supported range and the observed range are stored separately (`turning_points.csv`) and drawn separately.

## 11. Limitations

These figures inherit the Phase 5 limitations (`statistical_interpretation/limitations_inventory.csv`). The most relevant are:

| ID | Limitation |
|---|---|
| L01 | observational design |
| L02 | omitted variables |
| L03 | unresolved ED reporting shifts (flagged rows are hollow) |
| L05 | basketball classification issues (overall win % unaffected) |
| L07 | schedule strength |
| L11 | repeated observations and finite clusters |
| L13 | multicollinearity of the academic measures |
| L15 | missing and suppressed academic variables |
| L18 | nonlinear model support |
| L19 | restricted redistribution permissions |

Comparing the sport panels by eye is not a test of the sport interaction. An interval that includes zero is inconclusive, not evidence of no relationship.

## 12. Reproducibility

- **Execution.** The notebook runs from the repository root or a scratch copy (`NOVA_PROJECT_ROOT`). It empties and rewrites only its own output folder, and it uses no random step (a seed is fixed for later Phase 6 use).
- **Deterministic files.** Figures are saved without creation dates or software-version metadata, and SVG element ids use a fixed salt.
- **Repeat runs.** Two runs from clean scratch copies produced byte-identical tables and figure files (`output_hashes.csv`).
- **Unchanged inputs.** The notebook fingerprints the final datasets, the Phase 4 and Phase 5 outputs and the basketball variant at start and end, and confirms that none of them changed.

## 13. Dashboard integration plan (Section 6.7; not implemented)

- **Separate layers.** Data preparation (`prepare_points`), prediction (`predict`, `prediction_table`), rendering (`draw_points`, `draw_model`, `draw_rug`, `scatter_panel`), styling (`STYLE`, `apply_style`) and metadata (`figure_manifest.csv`) are kept apart.
- **Reusable tables.** The tidy `figure_source_observations.csv` and `prediction_grid.csv` can feed an interactive renderer without re-running any model.
- **Sport filter.** It selects the sport's observations and that sport's separately fitted model.
- **Season filter.** It changes the displayed observations only. The model line is either the full-sample line or the exported year-specific prediction of the same pooled model, labelled as such. A filtered subset is never shown with a line implied to have been fitted on that subset.
- **Restricted outputs.** Interactive outputs built from restricted data belong in the git-ignored `data/processed/visualization/` folder and in the full local research version of the dashboard only.
