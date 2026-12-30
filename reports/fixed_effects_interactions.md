# Section 5.3: Fixed Effects, Repeated School Observations and Sport Interactions

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Notebook:** `notebooks/03_statistical_modeling.ipynb`, Section 5.3 (saved without outputs)
**Local results:** `data/processed/modeling/fixed_effects_interactions/` (git-ignored)

> **Confidentiality.** This report documents methods, specifications, samples, inference conventions, validation and limitations only, following the Phase 5 method-only rule. Every estimate in this section is derived from VDOE and athletic data whose redistribution permission is unresolved. That covers coefficients, standard errors, p-values, confidence intervals, fit statistics, test results, turning points, directions, significance and observation-level values. They stay in the git-ignored output folder. Only structural counts (rows, schools, years, parameters, degrees of freedom) are reported.

---

## 1. Purpose and scope

Section 5.3 asks how the association between a school's economically disadvantaged (ED) share and its overall season win percentage changes when the comparison is restricted:
- within academic years;
- within divisions and years;
- within division-years;
- within schools over time.

It also asks whether the football and basketball ED slopes differ, using one formal test in a combined model. The analysis is explanatory. It estimates conditional associations, not causal effects, and it does not optimize prediction.

| In scope | Deferred to Section 5.4 |
|---|---|
| Fixed-effects sequence F0-F3 for M0, M1, M5 (+ M5R comparison) | ED-flag exclusion and sample-composition sensitivity (S2-S5, A1) |
| School fixed effects (targeted, with a support rule) | alternative enrollment measurement (E1, E2); TJ exclusion |
| Within-between decomposition of ED | regular-season outcomes (after the audited basketball classification correction) |
| Basketball linear vs quadratic with fixed effects | residual, heteroskedasticity, influence and leave-one-school-out diagnostics |
| Combined football + basketball sample; ED × sport interaction test (available and matched school-years) | extended collinearity, frozen quartiles and other nonlinear sensitivity |
| Identification, absorption, covariance-convention diagnostics | alternative covariance methods; bounded-outcome models where justified |

**Unchanged.**
- The outcome is overall season win %. It is unaffected by the pending basketball game-classification correction, which is **not** applied in this section.
- The central explanatory variable is the continuous ED share, with ED-flagged rows retained.
- Sport-specific primary models, school-clustered CR1 inference with *t* on G − 1 df, two-sided tests and 95% CIs.
- The TJ and Gainesville rules (D1).
- VHSL classification models stay supplementary (Section 5.2's single-school Class 3 level) and are not carried into the fixed-effects sequence.

## 2. Panel structure

| Identifier | Definition |
|---|---|
| school | 12-digit NCES ID (the cluster variable) |
| academic year | ordered categorical, 2021-2022 < … < 2024-2025 (never a numeric trend) |
| sport | football, boys' basketball |
| school division | the validated operating division (5 divisions) |
| division-year | division × year (20 levels) |
| school-year, school-year-sport | concatenated keys; school-year-sport is unique (472 rows) |

- **Geography.** County income and district poverty are attached through the operating division (division county and school district), never through physical location. The 8 rows whose physical location lies outside the division county are checked explicitly. TJ is assigned to Fairfax County, its operating division.
- **Balance.** The eligible basketball rows form a balanced panel (59 schools × 4 years). Eligible football is unbalanced (58 schools: TJ's partial seasons are excluded and one Gainesville season is not applicable). The common samples are unbalanced: some Prince William County schools keep one or two seasons where the complete math composite is unavailable.
- **Single-school groups.** Alexandria City has one school. Its four division-years are singleton groups in every sample.

`panel_structure.csv` records, for every sample, the rows, schools, years, divisions and division-years, the seasons per school, balance, singleton schools and division-years, and the retained ED-flagged, TJ and Gainesville rows.

## 3. Estimation samples

| Sample | Rows (football / basketball) | Schools | Definition |
|---|---|---|---|
| `AC_M0` = `AC_M1` | 231 / 236 | 58 / 59 | Section 5.1/5.2 eligible rows (enrollment never missing) |
| `CS_central` | 218 / 219 | 58 / 59 | Section 5.2 common sample |
| `MATCH_M0` | 231 / 231 | 58 | school-years with a valid outcome in both sports |
| `MATCH_CS` | 218 / 218 | 58 | common-sample school-years present in both sports |
| `COMB_AV_M0` | 467 stacked | 59 | football + basketball `AC_M0` |
| `COMB_MATCH_M0` | 462 stacked | 58 | stacked `MATCH_M0` |
| `COMB_CS` / `COMB_CS_MATCH` | 437 / 436 stacked | 59 / 58 | stacked common samples |

**Rules.**
- Pooled and fixed-effects versions of a specification use **identical observation identifiers** (verified).
- No observation is removed silently. Matched samples remove only school-years without a valid outcome in both sports.
- The rows that are **in** a regression are distinguished from those that **identify** a coefficient. Singleton schools contribute nothing to school-FE slopes, and singleton division-years contribute nothing to division-by-year slopes. Both are counted.

## 4. Fixed-effects specifications

| Code | Fixed effects | Reference | Status |
|---|---|---|---|
| F0 | none | n/a | pooled; reproduces Sections 5.1/5.2 exactly |
| **F1** | 3 year indicators | 2021-2022 | **principal year-adjusted specification** |
| F2 | 3 year + 4 division indicators (additive) | 2021-2022; Fairfax County | geographically adjusted comparison |
| F3 | 19 division-year indicators (no separate year or division indicators) | Fairfax County 2021-2022 | central robustness specification |

These are crossed with:
- M0 (ED);
- M1 (ED + NCES enrollment in hundreds);
- M5 (ED + enrollment + graduation, reading, complete math + six non-White shares);
- M5R, the reduced demographic block (supplementary).

M0 and M1 are fitted on both their available-case sample and the common sample; M5 and M5R on the common sample. That gives 6 specification-sample pairs × 4 fixed-effect sets × 2 sports = 48 models.

**What each set identifies from.**
- F1 compares schools within the same year: separate annual intercepts with a common slope.
- F2 also removes stable division differences, assuming the division gap is the same each year.
- F3 compares only schools in the same division and year.

**What F3 does and does not handle in ED measurement.**
- It absorbs any reporting shift common to all schools in a division-year.
- It does not absorb school-specific shifts, changes in reporting scale, or other measurement errors.

**Joint tests of fixed-effect families** (cluster-robust Wald F on (q, G − 1) df):
- **Year indicators:** reported for every F1 and F2 model.
- **Division indicators (F2) and division-year indicators (F3):** unavailable. Indicators identified by a single school have no cluster information, so the relevant covariance submatrix is not estimable. They are recorded as unavailable with a reason.
- **Multi-school divisions:** a supplementary joint test of these division indicators is reported.
- Failing to reject year effects is not taken as evidence that year adjustment is unnecessary.

## 5. Absorbed variables

| Variable | Absorbed by | Verified |
|---|---|---|
| county income, district poverty | division-by-year FE (constant within division-year) | yes, every sample and the 20 public area-years |
| year indicators | division-by-year FE | yes |
| division indicators, TJ indicator | school FE (constant within school) | yes |
| ED | none (varies within division-years and schools) | yes |

**Area-level coefficients are not fitted with fixed effects.**
- Under F3 they are not identified.
- Under F2 they rest only on the residual variation of 20 division-year values. School-clustered inference would treat about 58 clusters as independent evidence about those few values and would inflate significance.
- Section 5.2's exploratory area-level models remain the only area-level estimates.

## 6. School fixed effects

| Model | Predictors | Fixed effects | Sample | Status |
|---|---|---|---|---|
| SF0 | ED | school | `AC_M0` | pre-specified |
| **SF1** | ED | school + year | `AC_M0` | **principal school-FE specification** |
| SF2 | ED, enrollment | school + year | `AC_M1` | supplementary, support rule |
| SF5 | M5 predictors | school + year | `CS_central` | supplementary, support rule |

**Support rule (fixed before fitting).** A supplementary specification is fitted only if every predictor varies within at least 10 schools and has a within-school VIF below 10. SF2 and SF5 met the rule in both sports and are reported as supplementary. The support table (`school_fe_support.csv`) records, for each predictor:
- schools with within variation;
- within-school SD and its share of the total variance;
- within-residualized SD;
- within VIF;
- within-school ranges.

**Two parameterizations.**
- **LSDV:** k = 1 + p + (G − 1).
- **Within transformation:** demeaned by the school means of the exact estimation rows, k = 1 + p.

Both have identical slopes and residuals (verified).

**Covariance convention.**
- The school effects are nested within the school clusters. Following Cameron and Miller (2015) and Stata's `xtreg, fe vce(cluster)`, the **principal** CR1 does not count them in k: *G/(G − 1) × (n − 1)/(n − k_within)*, with *t* on G − 1 df.
- Two alternatives are recorded:
  - the LSDV CR1, which counts the school indicators (like `areg`, conservative);
  - a within CR1 with singleton schools removed from n and G (like `reghdfe`).
- The notebook verifies $V_{\text{LSDV}} = V_{\text{within}} \times (n - k_{\text{within}})/(n - k_{\text{LSDV}})$ exactly. It does **not** assume the two parameterizations share a finite-sample correction.

**Reported per model.** `school_fixed_effects.csv` records:
- observations and schools;
- schools with two or more rows, and singleton schools;
- schools with within-school ED variation, and the observations contributing identifying variation;
- the within-school ED SD, before and after year effects;
- the LSDV rank, parameters and residual df, and the within parameters;
- the cluster df;
- the ED coefficient with its CI under each convention;
- the overall and within R²;
- the pooled coefficient on identical rows.

**Interpretation.**
- These are within-school associations over at most four seasons.
- Within-school ED changes are small and partly reflect unresolved reporting shifts, so the estimates are imprecise and can be attenuated by measurement error.
- They are not causal effects.

## 7. Within-between decomposition (supplementary)

- **Components.** For each sport, ED is split into the school's mean over **its rows in the estimation sample** (between) and the deviation from that mean (within). Both enter with year indicators (WB1). WB2 decomposes enrollment the same way.
- **Readings.** The between coefficient describes differences in schools' average ED. The within coefficient describes deviations from a school's own average. Their difference is tested as a linear contrast with the full clustered covariance.
- **Relation to school FE.** In a balanced panel the WB1 within coefficient equals the SF1 coefficient. In an unbalanced panel it differs slightly, and equality is restored by adding the school means of the year indicators (Mundlak terms; a maximal linearly independent subset is entered). Both properties are verified numerically and recorded per case.
- **Not the same model.** The decomposition is a pooled model with ordinary parameters. Its CR1 correction counts all parameters, so its standard errors need not match school FE.
- No random-effects model is fitted.

## 8. Basketball: linear versus quadratic with fixed effects (exploratory)

**Specification.**
- The Section 5.2 form is reused: ED centred at 30, hierarchical.
- The pairs M0/Q0 (`AC_M0`) and M5/Q5 (`CS_central`) are fitted on identical rows with F0 (which reproduces Section 5.2), F1, F2 and F3.

**Reported for each pair and fixed-effect set:**
- the clustered squared-term test;
- the quadratic slope at 30 and the average marginal effect;
- marginal associations at ED = 10, …, 90, inside the observed range only, using the full covariance matrix, with thin-support flags;
- delta-method turning points under the Section 5.2 support rule.

**Reading.** Turning points are never presented as thresholds. Frozen-quartile and wider nonlinear sensitivity analyses are left to Section 5.4.

## 9. Combined football-basketball model and the cross-sport test

**Data and design.**
- **Stacked data.** Basketball indicator = 1 for basketball (football = reference). Units are unchanged. The verified properties:
  - unique school-year-sport rows;
  - correct outcome eligibility;
  - identical ED and school characteristics on both sports of a school-year;
  - TJ entering only through basketball;
  - Gainesville's 2021-22 football absent;
  - unchanged quality flags.
- **Clusters.** One per school, spanning both sports (G = 59 available, 58 matched). This allows dependence between a school's football and basketball rows. The models are not clustered by sport or by school-sport.

| Model | Specification | Samples |
|---|---|---|
| I0 | ED + basketball + ED × basketball | available, matched |
| **I1** | I0 + sport-specific year effects | available (**principal**), matched |
| I3 | I0 + sport-specific division-year effects | available, matched |
| I5F | fully interacted M5 + sport-specific year effects | common, common matched |
| I5R | M5 controls common to both sports (restricted, supplementary) | common |

**Test.** H0: the ED slope is equal for football and basketball, that is β(ED × basketball) = 0. It is tested with a school-clustered *t*-contrast on G − 1 df (equivalently Wald F = t²). The standard error comes from the full covariance matrix. Its equality with √(V_fb + V_bb − 2 Cov) is checked, so the two sport estimates are never treated as independent.

**Reconciliation.**
- Each fully interacted model is matched to separate single-sport models with the same predictors, fixed effects and rows. Its implied sport-specific coefficients equal theirs for every term.
- Each sport's clustered slope variance equals the separate-model variance × the ratio of the two CR1 finite-sample factors. That ratio differs from 1 because the combined model has more rows, more parameters and possibly one more cluster.
- Point estimates therefore coincide, while standard errors, *t* df and p-values differ slightly.

**Formula check.** The principal model is reproduced with the formula interface.

**Matched sample.** The available and matched versions are compared, to show whether unequal sport coverage (TJ, Gainesville) affects the interaction.

**Scope.** The test compares **linear** slopes only. It does not compare complete nonlinear relationships. A nonlinear cross-sport test is reserved for a justified supplementary specification in Section 5.4.

## 10. Inference and identification quality

| Setting | Value |
|---|---|
| Estimator | OLS via the unchanged Section 5.1 `fit_ols()` (fixed effects as indicator columns or demeaned columns) |
| Principal covariance | school-clustered CR1, `use_correction=True`, `df_correction=True`; *t* on G − 1 df (57 or 58) |
| School FE | within CR1 (nested school effects not counted in k); LSDV and singleton-removed variants recorded |
| Combined models | CR1 with school clusters spanning both sports |
| Secondary | conventional and HC3; HC3 is undefined (stored as unavailable) when a row has leverage 1 |
| Tests | two-sided, 95% CIs, 5% threshold; joint tests only when R V R' is estimable |

**Recorded for every model:**
- design rank, parameters, residual df and clusters;
- parameters not nested in clusters;
- the condition number;
- the clustered-covariance rank and the parameters without cluster information (fixed-effect nuisance parameters only, never ED);
- leverage-one rows;
- cluster-code alignment;
- singleton schools and division-years;
- library warnings.

Unidentified or unavailable quantities are stored as missing with a reason, never as zero.

**What clustering does not handle.** Clustering by school allows within-school (and, in the combined models, cross-sport) dependence. It does not address dependence between opponents, shared division or district schedules, or division-level reporting practices. Five divisions are too few for reliable cluster-robust inference at that level. Alternative covariance methods are left to Section 5.4.

## 11. Comparisons and practical significance

`ed_coefficient_comparisons.csv` covers:
- pooled vs year FE;
- year vs division + year;
- additive vs division-by-year;
- pooled vs school FE;
- within vs between;
- linear vs quadratic (average marginal effect);
- separate vs combined;
- available vs matched;
- fully interacted vs restricted.

All comparisons except available vs matched are made on identical rows (verified).

**Units.**
- Linear ED effects are reported per 1 and per **10** percentage points, with CIs.
- Quadratic models are reported through marginal effects and average marginal effects.
- Ten points is roughly one game in a ten-game football season, or two in a twenty-game basketball season.

**Fit measures.**
- Overall R².
- R² of the fixed effects alone.
- **Within-FE R²:** 1 − RSS/RSS(fixed effects only).
- ED partial R².

A model with one intercept per school can have a high overall R² even when ED adds little. Pooled R² and within R² measure different quantities and are not compared directly.

`adjusted_sign_reversal_check.csv` sets M0, M1, M5 and M5R side by side across F0-F3 on the common sample, and SF5 alongside. It records whether the sign of the adjusted ED coefficient differs from the baseline's on identical rows, and whether that pattern is stable across the fixed-effect sets.

**Reporting rules.**
- Every pre-specified model is reported regardless of significance or direction.
- An adjusted ED coefficient, whatever its sign, is a conditional association among strongly overlapping predictors, never a causal (beneficial or harmful) effect of disadvantage.

## 12. Validation

All Section 5.3 checks pass (`validation_results.csv`), together with an independent re-derivation for every fitted model (`verification_results.csv`):

**Reproduction.**
- Every F0 model reproduces its Section 5.2 fit exactly (coefficients, SEs and p-values for three estimators), and M0 F0 reproduces Section 5.1.
- The Section 5.2 fits are unchanged in memory.

**Algebra.**
- Coefficients, residuals and normal equations reproduce with `numpy` for every fit.
- R² reproduces, and every CR1 covariance matrix is rebuilt by hand with the fitted k; p-values follow *t*(G − 1).
- Joint Wald statistics reproduce by hand.

**Encoding and identification.**
- Fixed-effect indicators equal an independent `pandas` encoding with the documented references.
- Every fixed-effects ED coefficient equals its Frisch-Waugh-Lovell residualized slope.
- LSDV and within school-FE estimates and residuals agree, and their covariance ratio is exact. Singleton schools have all-zero demeaned rows.
- The within-between components are internally consistent, and the Mundlak (and balanced-panel) equivalence with school FE holds.
- The area-level absorption is confirmed.

**Interactions.**
- Manual interaction columns equal term × basketball, and the formula interface reproduces the principal model.
- The combined models reproduce the separate fits.
- Contrast SEs use the full covariance, and Wald F = t².
- 10-point effects are exact rescalings.

**Samples.**
- Matched identifiers reconcile, and every fit uses rows of its named sample.
- Flags, ED and outcomes equal the final panel, and no missing value becomes zero.

**Files.**
- The final datasets, the Phase 4 outputs and the Section 5.1 and 5.2 outputs are byte-identical after the run.
- Every new output is git-ignored, and the repository notebook has no outputs.
- No Section 5.3 estimate appears in the notebook Markdown, the Phase 5 reports or the README.

**Reproducibility.** The notebook was executed twice from a scratch copy (`NOVA_PROJECT_ROOT`), each time with an empty Section 5.3 output folder, and the two runs gave byte-identical outputs.

## 13. Limitations

- **Observational.** Fixed effects remove only the confounding that is constant within the fixed-effect groups. Time-varying school changes (coaching, transfers, schedules, programmes) remain, as do reverse causation and overadjustment (Section 5.2).
- **Short window, small within variation.** At most four seasons per school, and within-school ED changes are a small share of ED variation. School-FE and within estimates are imprecise and may be attenuated.
- **ED measurement.** The unresolved division-year reporting shifts are absorbed by F3 only if they are additive and common within a division-year. ED-flag exclusions are examined in Section 5.4.
- **Single-school groups.** Alexandria City (one school) contributes no within-group variation to F3, and its indicators have no cluster information.
- **Unequal sport coverage.** The available combined sample differs by sport (TJ, Gainesville); the matched sample addresses this.
- **Linear cross-sport test.** It compares linear slopes only, while the basketball relationship may be curved.
- **Dependence between schools** through shared games and schedules is not modelled.
- **Record sources.** The data are third-party compilations. The basketball classification correction is pending; it does not affect overall win %.

## 14. Reproducing the local results

```bash
# from the repository root, with the project virtual environment active
mkdir -p /path/outside/repo && cp notebooks/03_statistical_modeling.ipynb /path/outside/repo/
cd /path/outside/repo
NOVA_PROJECT_ROOT=/path/to/repository jupyter nbconvert --to notebook --execute 03_statistical_modeling.ipynb --output executed.ipynb
```

**Requirements:**
- the validated final datasets in `data/processed/final/` (local, not distributed);
- the Phase 4 correlation outputs (used by Section 5.1);
- the pinned `requirements.txt`. No dependency was added: the formula check uses `statsmodels.formula.api`.

The notebook runs Sections 5.1-5.3 in order. Keep the executed copy outside the repository.
