# Section 5.2: Multiple Linear Regression

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Notebook:** `notebooks/03_statistical_modeling.ipynb`, Section 5.2 (saved without outputs)
**Local results:** `data/processed/modeling/multiple_linear_regression/` (git-ignored)

> **Confidentiality.** This report documents the methods, specifications, samples, inference and validation. Every estimate is derived from VDOE and athletic data whose redistribution permission is unresolved. That covers coefficients, standard errors, p-values, confidence intervals, fit statistics, test results, turning points and observation-level values. They stay in the git-ignored output folder, and so do the directions and significance of the Section 5.2 associations. Only structural counts (rows, schools, years, parameters, degrees of freedom) are reported here.

---

## 1. Purpose and scope

Section 5.2 describes how the association between a school's economically disadvantaged (ED) share and its overall season win percentage changes when other school characteristics are held constant. It also describes how much variation those characteristics account for. Football and boys' basketball are modelled separately. The analysis is explanatory: it estimates conditional associations, not causal effects, and it is not a prediction model.

| In scope | Deferred |
|---|---|
| Pooled OLS with an intercept, central specifications M0-M6 | all fixed effects: year (the approved primary adjusted specification), division + year, division × year, school (Section 5.3) |
| Available-case and fixed common-sample versions of every central model | the ED × sport interaction model (5.3); bounded-outcome models where justified (5.4) |
| Block-only models; joint cluster-robust block tests | influence diagnostics; sensitivity samples S2-S5, A1, E1, E2; collinearity sensitivity (5.4) |
| Preliminary multicollinearity and identification diagnostics | frozen-quartile and wider nonlinear sensitivity (5.4) |
| Exploratory area-level (SAIPE) models | regular-season basketball models (after the audited classification correction) |
| Exploratory linear-versus-quadratic basketball comparison | charts, maps and dashboards (Phase 6) |

**Changes from the earlier plan.**
- The Section 5.1 notes placed year fixed effects in 5.2 and the quadratic basketball comparison in 5.3. For this section, all fixed effects move to 5.3, and the quadratic comparison is done here as an exploratory analysis.
- The approved decision that the primary adjusted specification includes year fixed effects (handoff §7.4) is unchanged. It is implemented in Section 5.3.

**Status of the hypotheses.** H1-H3 come from the research plan. Phase 4 explored the same observations, so these models describe conditional associations relevant to the hypotheses. They do **not** confirm them independently.

## 2. Variables

| Predictor | Model term | Source | Level | Unit | Role |
|---|---|---|---|---|---|
| ED share | `econ_disadvantaged_pct` | VDOE | school-year | percentage points | central explanatory variable (D2) |
| NCES grades 9-12 enrollment | `nces_enrollment_100` | NCES CCD | school-year | hundreds of students | primary size control (D5) |
| Graduation rate | `graduation_rate_pct` | VDOE | school-year (cohort) | percentage points | academic block |
| Reading SOL pass rate | `reading_sol_pass_rate_pct` | VDOE | school-year | percentage points | academic block |
| Complete math SOL composite | `math_sol_composite_pct` | VDOE | school-year | percentage points | academic block (D3) |
| Asian, Black, Hispanic, American Indian/Alaska Native, Native Hawaiian/Pacific Islander, Two or more races shares | `*_pct` | NCES CCD | school-year | percentage points | demographic block (D4) |
| White share | omitted | NCES CCD | school-year | n/a | demographic reference |
| VHSL classification | `vhsl_class_3`, `_4`, `_5` | athletic dataset | school-year-sport | indicators | institutional block; reference Class 6 |
| County median household income | `county_income_10k` | Census SAIPE (constant 2024 $) | county-year | $10,000 | exploratory area-level |
| District school-age poverty | `district_poverty_pct` | Census SAIPE | school-district-year | percentage points | exploratory area-level |

**Not used in 5.2.**
- VDOE total enrollment: the alternative size control. It is never entered together with NCES; Section 5.4 (E1).
- The partial math composite: sensitivity only. It is never combined with, or substituted for, the complete composite (D3).

**Scales.**
- **Enrollment.** Phase 3 chose the measure (D5) but no transformation. A linear term in hundreds of students was documented before fitting. Rescaling changes only the coefficient's units.
- **Percentages.** All percentage variables stay in percentage points (0-100).

The full manifest, with each predictor's observed range and missingness per sport, is in `model_design_manifest.csv`.

## 3. Specifications

| Model | Predictors (every model has an intercept) | Status |
|---|---|---|
| M0 Baseline | ED | central; reproduces Section 5.1 |
| M1 Enrollment | ED, enrollment | central (H3) |
| M2 Academic | ED, graduation, reading, complete math | central (H2 conditional on ED) |
| M3 Demographic | ED, six non-White shares | central (descriptive adjustment) |
| M4 Institutional | ED, enrollment, VHSL class | supplementary (sparse class level, §5) |
| **M5 Combined** | ED, enrollment, academic block, six shares | **central combined specification** |
| M6 Extended combined | M5 + VHSL class | supplementary (sparse class level, §5) |
| B_ACAD, B_DEM, B_INST | the academic, demographic and institutional blocks without ED | descriptive; restricted models for the ED tests |
| M3R, M5R | as M3 and M5, with the Asian, Black and Hispanic shares only | supplementary sensitivity (pre-specified in handoff §7.4) |
| G1-G4 | county income; ED + income; district poverty; ED + poverty | exploratory, area-level |
| Q0, Q1, Q5 | M0, M1 and M5 with ED replaced by (ED − 30) and (ED − 30)² | exploratory, basketball only |

**Structure.**
- **Parallel blocks.** M1, M2 and M3 are not nested in one another, and neither are M2 and M4 or M3 and M4. Their nested relations are derived from the term lists (`model_relations.csv`).
- **Pre-specified set.** No other specification was fitted, and no variable was added or removed after seeing results.
- **Identification.** Every planned design was checked for rank, residual degrees of freedom and clusters before fitting (`model_identification.csv`). All were identified.

## 4. Samples

**Eligibility.** The rules are Section 5.1's:
- the row is in the primary sample (TJ included, D1);
- it has a verified full-season `overall_win_pct`. TJ's four partial football seasons are excluded, and Gainesville's 2021-22 football season is not applicable.

**Selection.** Each model's rows are selected by an explicit Boolean mask: eligible, and every required source column observed. statsmodels receives only those rows, with `missing="raise"`. Nothing is imputed, zero-filled, reconstructed or excluded as an outlier.

| | Football | Boys' basketball |
|---|---|---|
| Eligible rows (= Section 5.1) | 231 (58 schools) | 236 (59 schools) |
| Available case: M0, M1, M3, M4, G1-G4 | 231 | 236 |
| Available case: M2, M5, M6 | 218 | 219 |
| **Common sample** (every central variable observed) | **218 (58 schools)** | **219 (59 schools)** |
| Rows lost to the common sample | 13 (complete math composite unavailable) | 17 (16 complete math composite unavailable; 1 graduation rate not applicable: no graduating class) |
| Schools lost entirely | 0 | 0 |

**Where the rows are lost.**
- The common sample keeps all four years and all five divisions.
- The lost rows are concentrated in Prince William County, where suppressed math components are most frequent (Phase 4).
- The single Class 3 school keeps fewer seasons in the common sample than among the eligible rows.

**Files.**
- `estimation_sample_accounting.csv`, `estimation_sample_exclusions.csv` and `common_sample_lost_rows.csv`: counts by division, year and reason.
- `estimation_sample_ids.csv`: the exact estimation rows of every model.

**Comparison logic.**
- Each central model is fitted on its available-case sample and on the common sample.
- The same model on two samples isolates sample composition. Different models on the common sample isolate specification.
- An exact accounting identity splits each available-case change in the ED coefficient into a model-specific sample part, a specification part on identical rows, and a baseline sample part. It is arithmetic, not a decomposition of causes.

## 5. Demographic and categorical encoding

**Demographic shares.**
- The seven shares sum to 100 on every row. With an intercept, all seven are exactly collinear: the matrix has rank one below its column count, which was verified.
- The White share is omitted, and the six-share design has full rank.
- Each share coefficient is a **compositional contrast** with the White share, holding the other predictors constant. These are school-level associations. They are not statements about individual students or groups.
- The American Indian/Alaska Native and Native Hawaiian/Pacific Islander shares each span less than 2 percentage points, so their per-point coefficients are flagged as extrapolations.

**VHSL classification.**
- It enters as indicators with Class 6 as the reference; the numeric class code is never used.
- The pre-specified rule treats a level with fewer than five distinct schools as **sparse**.
- Class 3 has one school, so M4 and M6 (and B_INST) are reported in full but labelled supplementary, and the Class 3 coefficient is not interpreted.
- For a level identified by one school, that school's residuals sum to zero. The cluster-robust "meat" then holds no information on that coefficient. Its clustered SE is unreliable, and the clustered covariance matrix of these models is rank-deficient (recorded per model).
- Classes were not merged and the school was not removed.

## 6. Inference

| Setting | Value |
|---|---|
| Estimator | OLS (`statsmodels`), one fit per model, using the unchanged Section 5.1 `fit_ols()` |
| Principal covariance | cluster-robust by school, CR1 (`use_correction=True`, `df_correction=True`) |
| Reference distribution | *t* with G − 1 df: 57 (football) and 58 (basketball) |
| Tests | two-sided; 95% CIs; 5% threshold |
| Secondary | conventional and HC3 estimators, stored for comparison only |
| Joint block tests | cluster-robust Wald, F = W/q on (q, G − 1) df, only for nested models fitted on identical rows (the common sample) |

**Verification.** Every clustered covariance matrix, p-value and Wald statistic was recomputed by hand. Conventional nested-model F-tests are not used for inference.

**What clustering does not handle.**
- Clustering by school allows any correlation among a school's seasons.
- It does not address dependence between schools that share a division, a district schedule or the same games. That dependence remains a limitation.

**Pre-specified block tests (T01-T15, per sport, on the common sample):**
- enrollment, academic, demographic and class blocks against M0 or M1;
- each block added to the combined model;
- ED given each standalone block;
- the three smallest shares (supplementary).

## 7. Multicollinearity and identification (preliminary)

For every fitted model the notebook records:
- design rank, n, k, residual df and clusters;
- the VIF of each predictor and the generalized VIF of each block (academic, demographic, class, quadratic terms);
- condition numbers on three scales (raw, unit-length scaled, correlation);
- the rank of the clustered covariance matrix.

VIF thresholds of 5 and 10 are descriptive screening conventions. No variable was removed for a high VIF, a sign change or a large p-value.

**Where overlap is expected.** ED, the Hispanic share and the academic measures were already known from Phase 4 to overlap substantially, so imperfect collinearity is expected in the models that combine them. Exact collinearity occurs only in the deliberately checked seven-share case.

**Files.** The values are in `multicollinearity_*.csv` and `predictor_correlations.csv`. Collinearity sensitivity analysis is deferred to Section 5.4.

## 8. Area-level socioeconomic predictors

**Why they are treated separately.**
- County income and district poverty are SAIPE estimates for 5 divisions × 4 years = **20 area-years**, repeated across 1-25 schools per division-year.
- Their variation is almost entirely between divisions. On the 20 area-years, the between-division share of the variance is about 97% for county income and about 92% for district poverty; these are public Census statistics.
- The two measures are strongly negatively correlated with each other on the 20 area-years.

**What was fitted.**
- G1-G4 enter each measure separately, with and without ED. They never enter the central models, and the two measures never appear together.
- Their school-clustered results treat about 58 clusters as independent evidence about a variable with only 5 (or 20) distinct sources. They are therefore labelled **exploratory and geographically limited**, not definitive.
- The notebook also records the unweighted slope on the 20 division-year means. The row-level slope equals the division-year-size-weighted slope, which was verified.

Geographic fixed effects and the limited area-level identifying variation are treated in Section 5.3.

## 9. Basketball: linear versus quadratic (exploratory)

**Specification.**
- **Motivation.** Phase 4 exploratory analysis indicated that a straight line may describe the basketball ED pattern poorly. The comparison is exploratory because it was motivated by the same data.
- **Form.** Hierarchical: the linear and squared ED terms always enter together.
- **Centring.** ED is centred at **30 percentage points**, a round value inside the observed range, fixed before fitting. The linear term is then the slope at ED = 30%.
- **Pairs.** M0/Q0, M1/Q1 and M5/Q5. Each pair is fitted on identical rows (the linear model's available-case sample, and the common sample) with the same CR1 settings.

**Reported for each pair:**
- the linear and quadratic coefficients and CIs;
- the clustered test of the squared term;
- R², adjusted R², in-sample RMSE and MAE;
- n and schools, and the observed ED support.

**Marginal associations.**
- The derivative β₁ + 2β₂(ED − 30) is evaluated at ED = 10, 20, …, 90, only inside the observed range.
- Its uncertainty comes from the full clustered covariance matrix. These calculations agree with statsmodels' `t_test` on the same contrast.
- Values with fewer than five schools within ±5 points are flagged as thin support.

**Finite differences.**
- The exact fitted differences for 10-point ED changes are reported separately from derivatives.
- For a quadratic, each finite difference equals 10 × the derivative at the midpoint (verified).

**Turning points.**
- The turning point is 30 − β₁/(2β₂), with a delta-method CI (approximate).
- The support rule, fixed in advance, requires the point to lie inside the range, with at least five schools on each side and at least five within ±5 points.
- A turning point is never presented as an established threshold.
- A higher R² for the quadratic model is not, by itself, evidence that it is better.

## 10. Model comparison principles

1. **Incremental fit.** Changes in R², adjusted R² and RSS are read as incremental only between nested models fitted on identical rows. Every other comparison is descriptive (`model_fit_comparison.csv` states the rule for each row).
2. **Fit is not a test.** R² never falls when predictors are added on the same rows (verified for every nested pair). Adjusted R² charges for parameters. Neither is a test.
3. **Coefficient changes are not mediation.** A change in the ED coefficient after a block enters is a change in the conditional association. It is not mediation, confounding "explained" or an effect "removed".
4. **No model is selected by fit or significance.** No model is chosen by maximizing R², minimizing p-values or counting significant predictors. M5 is the central combined specification by design.
5. **Significance and explanatory importance are different.** Practical size is expressed as the win-% difference per 10 ED points, with its CI. That is about one game in a ten-game football season, or two in a twenty-game basketball season.

## 11. Outputs

All are in `data/processed/modeling/multiple_linear_regression/` (git-ignored). The full catalogue is in notebook §5.2.18:
- design: the manifest and specifications;
- samples: accounting, exclusions, IDs and coverage;
- tidy coefficients (available-case and common-sample, all three estimators, with units, references and warnings);
- fit statistics and the ED coefficient comparison;
- block Wald tests and collinearity diagnostics;
- area-level support;
- the quadratic comparison, marginal effects, finite differences, turning points and fitted curves;
- observation-level fitted values, residuals and leverage, with data-quality flags. Values outside 0-100 are flagged, never clipped;
- plot- and dashboard-ready tables, verification results and validation results.

## 12. Validation

**All 136 Section 5.2 checks passed** (`validation_results.csv`), together with an independent re-derivation for every fitted model (`verification_results.csv`).

**Inputs and earlier sections.**
- The final datasets match their manifest, and the in-memory panels are unchanged.
- The Phase 4 outputs and the Section 5.1 output files are byte-identical before and after the run.
- The eligible rows are exactly Section 5.1's.
- M0 on its available-case sample reproduces Section 5.1 exactly, for all three estimators and against the saved file.

**Definitions and encoding.**
- The derived terms equal their source definitions.
- The class indicators are correct, with Class 6 all zero, and rows without a class have missing indicators (never 0).
- The shares sum to 100, and the rank checks behave as expected.
- The complete and partial math composites never co-occur, and suppressed values are never reconstructed.

**Samples.**
- Every model uses exactly its mask-selected rows.
- The common sample equals the intersection of the central available-case samples, and every common-sample model uses identical identifiers.
- Cluster codes align with the estimation rows, and no missing or not-applicable value became 0.

**Algebra.**
- Coefficients equal `numpy` least squares, and the fitted values, residuals and normal equations reproduce.
- R² and adjusted R² follow their formulas, and the CR1 covariance and *t*(G − 1) p-values match the hand calculations.
- The Wald F and p reproduce by hand, and R² never decreases across a nested pair.
- VIFs equal auxiliary-regression values, and the GVIF equals the VIF for single terms.

**Nonlinear analysis.**
- Each linear and quadratic pair uses identical rows.
- Marginal effects and CIs equal statsmodels' contrasts, finite differences equal prediction differences, and the turning point zeroes the derivative.

**Outputs and tracked files.**
- Every output is git-ignored, and only the expected files are written.
- The repository notebook has no outputs or execution counts.
- No principal estimate appears in the notebook Markdown or in this report.

**Reproducibility.** The notebook was run twice from a scratch copy (`NOVA_PROJECT_ROOT`), each time from an empty output folder, and the two runs gave byte-identical outputs.

## 13. Limitations

- **Pooled models without fixed effects.** Between- and within-school variation are mixed, and division and year differences are not removed (Section 5.3).
- **Observational and confounded.** Important characteristics are unmeasured (coaching, facilities, feeder programmes, transfers, schedule strength). Some included predictors may lie on the pathway from economic conditions to athletic success, so their inclusion changes the question (overadjustment).
- **ED measurement.** ED contains unresolved division-year reporting shifts. Flagged rows are retained, and their sensitivity is examined in Section 5.4.
- **Common-sample composition.** The common sample depends on the availability of the complete math composite, which is concentrated in one division. Common-sample results describe that subset.
- **Overlapping predictors.** ED, demographic and academic predictors overlap, so individual partial coefficients in the combined models are imprecise and sensitive to the specification.
- **Sparse classification.** The Class 3 level makes the classification-adjusted models supplementary.
- **Area-level predictors.** They rest on 20 area-years in five divisions.
- **Unbounded outcome.** OLS is unbounded while win % lies in 0-100. Bounded-outcome alternatives, where justified, are in Section 5.4.
- **Dependence between schools.** Shared schedules and games create dependence that school clustering does not model.
- **Record sources.** Athletic records come from third-party compilations, and the basketball game-classification correction is pending. It does not affect `overall_win_pct`.

## 14. Reproducing the local results

```bash
# from the repository root, with the project virtual environment active
mkdir -p /path/outside/repo && cp notebooks/03_statistical_modeling.ipynb /path/outside/repo/
cd /path/outside/repo
NOVA_PROJECT_ROOT=/path/to/repository jupyter nbconvert --to notebook --execute 03_statistical_modeling.ipynb --output executed.ipynb
```

**Requirements:**
- the validated final datasets in `data/processed/final/` (local, not distributed);
- the Phase 4 correlation outputs (used by Section 5.1's cross-check);
- the pinned `requirements.txt`. No dependency was added; `variance_inflation_factor` comes from statsmodels.

The notebook runs Sections 5.1 and 5.2 in order. Keep the executed copy outside the repository.
