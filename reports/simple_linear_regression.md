# Section 5.1 — Simple Linear Regression

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Notebook:** `notebooks/03_statistical_modeling.ipynb`, Section 5.1 (saved without outputs)
**Local results:** `data/processed/modeling/simple_linear_regression/` (git-ignored)

> **Confidentiality.** This report documents the methods, samples and validation. Coefficients, standard errors, p-values, confidence intervals, fit statistics and observation-level values are derived from VDOE and athletic data whose redistribution permission is unresolved, so they stay in the git-ignored output folder. Since Section 5.2 (Dec 2026), the Phase 5 reports follow a stricter **method-only** rule while redistribution permission is unresolved: the directions and significance of the estimated associations are not reported either, only structural counts (rows, schools, years, degrees of freedom). This report was generalized to that rule; earlier commits contain its previous wording.

---

## 1. Research objective

Section 5.1 estimates the **unadjusted** association between a school's economically disadvantaged (ED) share and its athletic success (hypothesis H1), separately for varsity football and boys' basketball. It is the baseline for the adjusted models of Sections 5.2-5.4. It is explanatory: it neither estimates causal effects nor builds a prediction model.

## 2. Model specification

For each sport:

$$\text{overall\_win\_pct}_{i} = \beta_0 + \beta_1\,\text{econ\_disadvantaged\_pct}_{i} + \varepsilon_{i}$$

| Element | Choice |
|---|---|
| Unit | school × school year × sport (school-team season) |
| Estimator | ordinary least squares (`statsmodels.api.OLS`) with an intercept |
| Excluded on purpose | year, division and school effects; enrollment; academic, demographic and area-level variables; sport interactions (Sections 5.2-5.3) |
| Model IDs | `M0_slr_football`, `M0_slr_boys_basketball` |

These models measure **pooled associations** across eligible school-team seasons. Each slope mixes between-school differences with within-school changes, and absorbs every characteristic correlated with ED.

## 3. Variables and samples

| Variable | Definition | Scale |
|---|---|---|
| `overall_win_pct` (dependent) | (W + ½T)/(W + L + T) × 100, verified full-season records only | percent, 0-100 (verified) |
| `econ_disadvantaged_pct` (independent) | VDOE ED count / VDOE total enrollment × 100, school-year; original values, flagged rows retained | percent, 0-100 (verified) |

Both variables are stored in percent, so the slope is in **win-percentage points per ED percentage point**. No conversion was needed.

**Sample `S1_primary_pairwise`:** the primary sample (TJ included, D1), restricted to rows where both variables are observed. No new eligibility rule was created and no outlier was excluded.

| | Football | Boys' basketball |
|---|---|---|
| Panel rows | 236 | 236 |
| Not applicable (no varsity program) | 1 | 0 |
| Excluded from the full-season outcome (TJ partial records, D1) | 4 | 0 |
| Missing ED share | 0 | 0 |
| **Observations used** | **231** | **236** |
| Distinct schools (clusters) | 58 | 59 |
| School years | 4 | 4 |
| Divisions | 5 | 5 |

These sizes reconcile with Phase 3 (`final_effective_sample_sizes.csv`) and Section 4.3. ED-flagged rows are retained, as approved; their sensitivity is examined in Section 5.4, with coverage reported. Basketball regular-season and postseason fields are not used, so the pending game-classification correction (`reports/basketball_classification_correction_plan.md`) does not affect this section.

## 4. Statistical inference

Each sport is fitted **once**. Three covariance estimators are then applied to the same fitted model and the same rows:

| Estimator | Assumptions | Degrees of freedom | Role |
|---|---|---|---|
| Conventional OLS | homoskedastic, independent errors | *n − 2* | instructional comparison |
| HC3 | heteroskedasticity allowed; rows independent | *n − 2* | supplementary |
| **Cluster-robust by school, CR1** | arbitrary correlation within a school, plus heteroskedasticity | ***G − 1*** | **principal inference** |

**statsmodels settings (verified, not assumed).**
- CR1 is `fit(cov_type="cluster", cov_kwds={"groups": …, "use_correction": True, "df_correction": True}, use_t=True)`. It scales the sandwich by *G/(G−1) × (n−1)/(n−k)*.
- p-values and intervals use *t* with *G − 1* df (57 for football, 58 for basketball).
- The notebook rebuilds every covariance matrix by hand and recomputes every p-value and 95% CI from the *t* distribution with the stated df.

**Fixed conventions.** Tests are two-sided (H₀: β₁ = 0) with 95% confidence intervals and a 5% significance threshold.

**Why the coefficients are identical across estimators.** A covariance estimator only re-estimates uncertainty from the residuals of the one least-squares solution. Coefficients, fitted values, residuals and fit statistics therefore cannot change, and the notebook checks this.

**What the alternative estimators do and do not handle.** Conventional and HC3 errors treat a school's four seasons as independent, so they do not address repeated-school dependence.

## 5. Outputs

`regression_results.csv` has one row per sport × estimator. It holds the model and sample IDs, the variables, the intercept, ED coefficient, SE, *t* statistic, two-sided p-value and 95% CI, observations, schools, inference df, R², adjusted R², RSS, in-sample RMSE and MAE, and the covariance estimator with its description. Field definitions are in notebook §5.1.5.

**RMSE and MAE are in-sample fit measures** and say nothing about out-of-sample prediction.

Other tables:
- `coefficients_long.csv` and `covariance_comparison.csv`
- `effect_sizes.csv`: 1-point, 10-point and 1-SD differences with clustered CIs, using the SD of the estimation sample
- `cross_sport_comparison.csv`
- `fitted_values_residuals.csv`: with data-quality flags; fitted values outside 0-100 are flagged, not clipped
- verification tables and full statsmodels summaries

## 6. Validation

All **103 checks passed** (`validation_results.csv`):

- **Inputs.** The final files match the manifest. The in-memory panels are unchanged. Every Phase 4 output file is byte-identical before and after the run.
- **Definitions.** Win % and ED share recompute from their components, and the ED share on the athletic rows equals the school-year panel value.
- **Missing values.** Missing and not-applicable outcomes are never zero. TJ and Gainesville are handled as in D1. Suppressed values are not reconstructed. The sample flags are unchanged.
- **Samples.** The samples reconcile with Phase 3 and Section 4.3, and the cluster codes align with the estimation rows.
- **Simple-regression algebra:**
  - slope = cov/var; intercept = ȳ − β̂₁x̄;
  - fitted values and residuals reproduce;
  - Σe ≈ 0 and Σxe ≈ 0;
  - RSS is finite and equals the library value;
  - TSS = ESS + RSS; R² = 1 − RSS/TSS = r²; adjusted R²; conventional SE formula.
- **Covariance estimators.** Each covariance matrix, p-value and CI reproduces by hand for all three estimators. Coefficients and fitted values are identical across estimators.
- **Section 4.3 cross-check.** On the identical rows, sign(β̂₁)·√R² equals the stored Pearson coefficient to its 4-decimal rounding, with the same n and schools.
- **Effect-size scaling.** The scaled effects and their CIs are internally consistent.
- **Reproducibility.** Every output is git-ignored. The notebook was executed from a scratch copy (`NOVA_PROJECT_ROOT`) twice from an empty output folder, and the outputs were byte-identical.

## 7. Connection to Phase 4

- Directions, significance, magnitudes, CIs and R² for both sports are recorded in the local tables, together with their consistency with the Phase 4 descriptive findings (Sections 4.2-4.5). They are not reported here.
- **Boys' basketball.** Phase 4 exploratory analysis indicated that a straight line may summarize the basketball ED pattern poorly. A weak or non-significant linear slope would therefore **not** be evidence of no relationship. Section 5.2 compares linear and quadratic forms (exploratory).
- The two sports' slopes are **not** formally compared here. A difference in significance status would not show that the slopes differ; the formal test uses the combined ED × sport model in Section 5.3.

## 8. Interpretation guidance

1. The slopes are **unadjusted associations** between school-seasons, not causal effects. Confounding by enrollment, academics, demographics, division and schedule is expected.
2. **Statistical and practical significance are judged separately.** Practical size is expressed in win-% points per 10 ED points and per SD of ED, and in approximate games per season (10 points ≈ 1 football game in a 10-game season, ≈ 2 basketball games in a 20-game season).
3. **A p-value is not the probability that H₀ is true.** Results are not selected or judged by p-values alone. Estimates, CIs, samples and fit are reported together.
4. **The intercept is an extrapolation.** No school-year has 0% ED, so the intercept has no substantive meaning. Comparisons that go beyond the observed ED range are flagged.
5. **R² describes how much variation ED alone accounts for.** A small R² is expected for athletic outcomes and does not make the slope uninformative.

## 9. Limitations

- Unadjusted, pooled specification. There are no time or division controls, and between- and within-school variation are mixed.
- The ED measure contains unresolved division-year reporting shifts (handoff §7.1). Flagged rows are retained, and their sensitivity is pending (Section 5.4).
- The outcome is bounded (0-100) while OLS is not. Bounded-outcome models, where justified, are planned for Section 5.4.
- Win % is not independent across schools in the same district or schedule (shared games). This is documented and not modelled.
- With 58-59 clusters, cluster-robust inference is adequate but not exact. A wild-cluster bootstrap may be used where p-values are near the threshold (Section 5.4).
- Athletic records come from third-party compilations. TJ football is excluded from full-season outcomes, so the TJ-exclusion sensitivity changes only basketball.

## 10. Implications for Sections 5.2-5.5

- **5.2:** add enrollment, academic and demographic blocks progressively (all six non-White shares, White omitted), with year fixed effects in the primary adjusted model. Report available-case and common-sample versions, and track how the ED slope changes.
- **5.3:**
  - division + year and division × year fixed effects;
  - a school fixed-effects contrast;
  - linear versus quadratic ED for basketball with fixed effects (the pooled comparison moved to Section 5.2);
  - a combined model with an ED × sport interaction (the formal cross-sport test).
  - Bounded-outcome alternatives moved to Section 5.4.
- **5.4:**
  - residual diagnostics, leverage and Cook's distance using `fitted_values_residuals.csv`;
  - ED-flag exclusion samples with coverage;
  - S2, S5, A1, E1 and E2;
  - regular-season basketball only after the classification correction.

## 11. Reproducing the local results

```bash
# from the repository root, with the project virtual environment active
mkdir -p /path/outside/repo && cp notebooks/03_statistical_modeling.ipynb /path/outside/repo/
cd /path/outside/repo
NOVA_PROJECT_ROOT=/path/to/repository jupyter nbconvert --to notebook --execute 03_statistical_modeling.ipynb --output executed.ipynb
```

Requirements:
- The validated final datasets in `data/processed/final/` (local, not distributed).
- The Phase 4 correlation outputs in `data/processed/analysis/correlations/`, used for the cross-check.
- The pinned `requirements.txt`. statsmodels 0.15.0 was already listed, so no dependency was added.

Keep the executed copy outside the repository.
