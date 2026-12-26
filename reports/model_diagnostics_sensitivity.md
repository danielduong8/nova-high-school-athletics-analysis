# Section 5.4 — Model Diagnostics and Sensitivity Analysis

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Notebook:** `notebooks/03_statistical_modeling.ipynb`, Section 5.4 (saved without outputs)
**Local results:** `data/processed/modeling/diagnostics_sensitivity/` (git-ignored); basketball correction variant in `data/processed/maintenance/bb_classification_v1/` (git-ignored)

> **Confidentiality.** This report documents methods, specifications, samples, diagnostic procedures, validation and limitations only, following the Phase 5 method-only rule. Every estimate in this section is derived from VDOE and athletic data whose redistribution permission is unresolved, and stays in the git-ignored output folders. That covers coefficients, standard errors, p-values, confidence intervals, diagnostic statistics, influence measures, bootstrap results, stability categories, directions, significance, school-specific results and observation-level values. The basketball classification audit is described here as a procedure; the games, districts, seasons and team-seasons involved are recorded only locally.

---

## 1. Purpose and scope

Section 5.4 assesses the **quality and robustness** of the Section 5.1-5.3 models. It asks three questions:
- whether the models' assumptions are reasonable;
- whether the inference is adequate;
- how much the central estimates depend on influential schools, sample definitions, measurement choices, outcome definitions and functional form.

It is not a search for significant results. No specification is selected by its conclusions, and final conclusions are reserved for Section 5.5.

**Unchanged.**
- Overall season win % is the primary outcome and ED share the central predictor.
- Sports are modelled separately, with the combined sport-interaction model supplementary.
- Inference is school-clustered CR1 with t on G − 1 df, using two-sided 95% intervals and a 5% threshold.
- Predictor blocks are pre-specified, and models are compared on common samples.
- No causal claims are made.

**Out of scope.** Final conclusions and primary reporting recommendations (Section 5.5); predictive machine learning; final visualizations, the geographic map and the dashboard; formal modelling of basketball postseason or district-tournament outcomes.

## 2. Housekeeping recorded in this section

**Validation detail (authorized).** The Section 5.2 and 5.3 validation cells check that the repository notebook has no saved outputs or execution counts. Their detail string reported the total number of notebook code cells, which grows as sections are added. After Section 5.3 was written, the saved Section 5.2 validation file therefore changed in that string alone. No analytical result or pass/fail outcome changed. The detail now reports a fixed section-specific count. The pass condition still inspects every code cell of the whole notebook. The two saved validation files change once, in that detail string only. No Section 5.1-5.3 model, sample or estimate was modified.

**Navigation.** The table of contents, the paths cell and the Section 5.4 start marker were updated. Section 5.4 ends with a Section 5.5 start marker.

## 3. Pre-specified model set

A manifest (`diagnostic_model_manifest.csv`) is written before any Section 5.4 model is fitted. The notebook refuses to continue if a fit already exists.

| Key | Specification | Role |
|---|---|---|
| M0_F1 | ED + year FE | principal year-adjusted baseline |
| M1_F1 | ED + NCES enrollment + year FE | H3 |
| M5_F1 | combined block + year FE | central combined specification |
| M5R_F1 | reduced demographic block + year FE | supplementary |
| M0_F3, M5_F3 | division-by-year FE | robustness |
| SF1 | school + year FE (within transformation) | principal within-school model |
| Q0_F1, Q5_F1 | basketball quadratic (ED centred at 30) + year FE | exploratory |
| I1 | combined ED × sport model, sport-specific year FE | principal cross-sport contrast |
| M2_F1, M3_F1, M3R_F1, Q5R_F1, QRT_F1 | block comparisons; reduced-block quadratic; frozen quartiles | supplementary, new in 5.4 |

Each scenario applies only to the models listed for it. Every model carries one of four labels: principal, robustness, supplementary or exploratory. No model uses the VHSL class indicators: Class 3 is a support problem, recorded in `class_support.csv`.

## 4. Basketball game-classification audit

**Problem** (`reports/basketball_classification_correction_plan.md`). A small number of postseason games in the local game log are labelled as regular-season games. This misallocates wins and losses between the regular-season and postseason fields of a few basketball team-seasons. Overall records come from published standings and are unaffected.

**Counting.** The log has one row per team per game. The audit counts three things separately:
- candidate team-game rows;
- unique games, keyed by date and the game line;
- affected study team-seasons, including study opponents whose own row is missing from the log.

**Verification.** Only evidence already in the project is used, and no new sources are scraped.

| Case | Evidence required |
|---|---|
| District games | an explicit round label; seeded game line; a district-tournament game within the previous week with no regular-season game in between; a bracket position consistent with that game |
| State semifinals | a state-tournament game shortly before; a later state final of the same class; consistent progression |
| Missing opposite sides | the team's published record must exceed its log record by exactly this game's result; the opponent's log key comes from a hand-entered, git-ignored local input file |

Each row receives a verdict, *confirmed* or *undetermined*, with its evidence and reason. The candidate list's own proposed type is corrected where it was wrong.

**Variant v1.** Confirmed corrections move a game from the regular-season counts to the postseason counts, and to either the district-tournament or the VHSL-playoff counts. Original values are kept beside the `_v1` values, and every changed field is logged. Unresolved team-seasons receive missing `_v1` regular-season fields and are excluded from the regular-season models. The validated checks are:
- overall wins, losses and win % are byte-identical;
- regular season + postseason = overall on every resolved row;
- the changed cells are confined to the audited team-seasons;
- identifiers and school-year variables are untouched.

If overall outcomes had changed, the notebook would have stopped and a separate approved rebuild would have been required.

The source log, candidate list, final datasets and Phase 4 outputs are never modified. Phase 4 files that use basketball regular-season or postseason values are listed locally as potentially affected; the originals are kept for reproducibility. The variant is an analytical sensitivity input. It is not a rebuild of the master datasets.

## 5. Residual diagnostics

For each diagnostic model, the notebook saves observed and fitted win %, the raw, absolute and squared residual, leverage, and the standardized and studentized residuals. Studentized residuals are left missing where leverage = 1. It also saves the identifiers, ED share, enrollment and the existing data-quality flags. The arithmetic (observed − fitted = residual) is checked on every row. The school-FE model is diagnosed through its dummy-variable fit, which has the same residuals and its own full leverage.

**Local analytical figures** (git-ignored, titled as diagnostics, not presentation graphics) all use one layout:
- residuals vs fitted values;
- residuals vs ED;
- residuals vs enrollment;
- a residual histogram;
- a normal Q-Q plot;
- a scale-location plot;
- residuals by year and by division.

Residual summaries cover skewness, kurtosis, a Jarque-Bera statistic and the share of fitted values outside 0-100. Normality is not required for unbiased OLS coefficients, and normality tests are descriptive. They do not establish model validity.

## 6. Heteroskedasticity, covariance and dependence

**Breusch-Pagan (Koenker).** Computed with three auxiliary sets: all regressors, the fitted values, and ED. These are supplementary screens. They assume independent observations, so they never replace clustered inference.

**Covariance comparison.** Conventional, HC3 and CR1 standard errors, intervals and SE ratios are compared for the central quantities. HC3 is reported as unavailable where leverage-1 rows exist.

**Residual dependence.** Lag-1 correlations are computed from consecutive-season residual pairs within the same school, using the actual academic-year order. The between-school share of residual variation is also reported, along with the cross-sport residual correlation of a school-year in the combined model. A Durbin-Watson statistic across concatenated school panels is **not** computed.

**Limitation.** School clusters do not capture dependence between schools: competing teams, shared leagues and schedules, and division-level reporting practices. Division-by-year effects absorb part of the common variation.

## 7. Wild cluster bootstrap (supplementary)

A restricted wild cluster bootstrap (WCR) is applied to seven pre-specified targets: the M0_F1, M1_F1 and M5_F1 ED slopes per sport, and the I1 contrast. Its settings are:
- Rademacher weights per school;
- the null hypothesis imposed;
- the same CR1 studentization as `fit_ols`;
- B = 9,999 replications and a fixed seed.

**Validation.**
- The statistic computed on the original data must equal the CR1 t exactly.
- A seeded size simulation (true ED coefficient zero, school-level dependence) must give a 5% rejection rate inside a plausibility band before the bootstrap p-values are treated as reliable.

The bootstrap supplements CR1 inference and does not replace it.

## 8. Multicollinearity and identification

The following are computed for year-FE and division-by-year specifications:
- VIFs, with the fixed-effect columns included in the design;
- generalized VIFs for the academic, demographic, quadratic and fixed-effect blocks, with the df-adjusted GVIF^(1/(2df));
- matrix rank and CR1 covariance rank;
- condition numbers on unit-length columns and on standardized non-constant columns;
- the M5 predictor correlation matrix;
- VHSL class support;
- within-school ED support.

High collinearity (identified but imprecise) is distinguished from exact collinearity (unidentified; reported as unavailable, never as zero). The ED coefficient is compared across predictor blocks on identical common-sample rows: baseline, enrollment, academic, six-share and reduced demographic, combined and reduced combined. The pre-specified models are kept whatever their coefficients. No variable is removed to change a p-value or a sign.

## 9. Observation-level influence

Leverage, internally and externally studentized residuals, Cook's distance, DFFITS and DFBETAS for the focal term are computed with closed-form deletion formulas. The focal term is ED, the squared ED term or the ED × sport term. The screening flags are:
- leverage > 2k/n (k counts every fixed-effect parameter);
- Cook's D > 4/n;
- |studentized| > 3;
- |DFBETAS| > 2/√n.

These flags are **exploratory, not exclusion rules**. Rows alone in a fixed-effect cell have leverage 1. Their deletion statistics are undefined and are left missing and flagged. The results are verified against statsmodels' `OLSInfluence` and against brute-force deletion refits. Large residuals, high leverage and real coefficient influence are reported separately. No school, winless season or unbeaten season is excluded.

## 10. Whole-school leave-one-out

Each school is deleted in turn, with all its seasons and both sports in the combined model, and the model is refitted. The models covered are:
- the year-adjusted baseline and combined models;
- the division-by-year baseline;
- the school + year FE model;
- both basketball quadratics;
- the I1 contrast.

Predictor definitions are fixed. For every deletion, the notebook records the estimate, CI, p-value, the remaining rows and clusters, the change in parameter count and identifiability. The summaries give the range, direction reversals, CI status, the most influential school and its change in reference-SE units. Relative changes are reported only where the reference is at least one SE from zero. The quadratic summaries track curvature and turning-point support. Deletion is never used to choose a final sample.

## 11. Sensitivity scenarios

| Scenario | Definition | Notes |
|---|---|---|
| S2 | Thomas Jefferson excluded (all seasons, both sports) | institutional motivation (regional selective magnet, D1); TJ football is already outside the full-season outcome, so football models are verified identical |
| S3 | rows with `ed_division_shift_flag` excluded | Phase 4 definition; counts verified against Phase 4 |
| S4 | rows with either ED flag excluded | as S3; whole division-years disappear, so coverage is always reported |
| E1 | VDOE total membership replaces NCES grades 9-12 | identical-row comparison; the two measures never share a model |
| E2 | NCES without the documented Lightridge 2021-22 row | grade-coverage anomaly |
| A1 | documented alternative records for the four unresolved conflicts | primary record kept in the main analysis; no averaging or selection by result |
| RS | regular-season win % | football validated record; basketball variant v1 only; compared with an overall-win-% twin on identical rows |

**Composition and measurement.** S3 and S4 change measurement conditions and sample composition at the same time: fewer divisions and years, and for some schools only one remaining season. A changed estimate cannot be attributed to better data alone, and the scenarios are not assumed to recover unbiased coefficients.

**School fixed effects in S3/S4** are fitted only if the Section 5.3 within-school support rule still holds, and are otherwise recorded as not fitted.

**ED × flag diagnostic.** A supplementary interaction of ED with an any-ED-flag indicator is fitted on the full sample with year FE. The flag is not treated as a treatment.

**Regular-season outcomes** reduce dependence on postseason formats but not on schedule strength.

## 12. Nonlinear sensitivity and alternative functional form

**Quadratic basketball models.** ED is centred at 30, and the linear and squared terms are always included. Each model is compared with its linear twin on identical rows under S2, S3, S4, A1, regular-season outcomes (Q0), the exclusion of the single most influential school for the curvature term (a manifest rule), and the reduced demographic block. The comparisons cover:
- curvature direction and CR1 inference;
- adjusted R²;
- marginal effects, computed only inside the observed range and flagged for support;
- turning point and support, with a delta-method SE.

**Frozen quartiles.** Q2, Q3 and Q4 indicators (Q1 reference) use the Section 4.2 cut points read from the Phase 4 file, never recomputed after rows are removed, and are compared without imposing monotonicity. Sparse quartiles are labelled. No new threshold is searched for.

**Fractional logit** (FL0, FL1 and FL5 for each sport; year FE) is fitted as follows:
- **Model.** A binomial-family GLM with a logit link, estimated by quasi-maximum likelihood on win %/100 (computed in a copy). Exact 0 and 1 outcomes are kept, and each team-season is equally weighted.
- **Inference.** CR1 by school, computed by hand and matched against statsmodels; t on G − 1.
- **Comparable effects.** Average marginal effects and average +10-point finite differences (only where ED + 10 stays within the observed range), with delta-method SEs from the full covariance. The analytic gradients are checked numerically.
- **Checks.** Convergence, fitted means strictly inside (0, 1), mean fitted = mean outcome, and an extreme-coefficient screen.
- **Game-weighted versions** (supplementary) are fitted only after verifying that every win % equals wins / (wins + losses + ties), with zero ties.

Logit coefficients are never compared directly with OLS slopes. No nonlinear school-FE model is fitted.

## 13. Robustness comparison framework

`sensitivity_results.csv` holds one row per model, scenario and quantity, with the estimate, SE, CI, p-value, observations, schools, years, divisions, division-years, coverage and identification warnings. `sensitivity_comparison.csv` adds the comparator (the S1 reference, or the identical-row twin for RS and E1), the difference, the difference in SE units, the relative change, direction, CI status, crossings of p = 0.05 and near-boundary markers. Specification alternatives are drawn from the Section 5.3 and 5.4 fits.

**Stability categories** (rules fixed before results were seen; never p-values alone):

| Category | Rule |
|---|---|
| Inconclusive due to limited identification or precision | \|t_ref\| < 1, or fewer than half of the comparisons estimable |
| Sensitive to model specification | direction reverses under an alternative specification or definition |
| Sensitive to sample composition | direction reverses under S2-S4, E2 or A1 |
| Influenced by individual schools | direction reverses only under single-school deletion |
| Direction stable but magnitude-sensitive | no reversal; some change > max(0.5 reference SE, 25% of \|estimate\|) |
| Directionally stable across relevant, estimable scenarios | otherwise |

**Multiplicity.** Holm and Benjamini-Hochberg adjustments are reported as a supplement for one family fixed in the manifest: seven central tests, with the bootstrap p-values beside them. All other p-values are exploratory and are not treated as independent confirmations.

## 14. Validation and reproducibility

Every check is in the notebook and is saved to `validation_results.csv` and `verification_results.csv`. They confirm the following:
- **Inputs untouched.** The final datasets, Phase 4 outputs, Section 5.1-5.3 outputs and local basketball sources are byte-identical before and after the run, and the panels in memory are unchanged.
- **References reproduced.** Every reference model rebuilt by the Section 5.4 engine equals its Section 5.3 fit exactly.
- **Diagnostics and bootstrap.** Residual arithmetic, the influence statistics (statsmodels and brute force), undefined statistics left missing, LOSO exclusion and restoration, and the bootstrap statistic and size check.
- **Scenario samples.** TJ football invariance, the S3/S4 counts against Phase 4, the frozen quartile assignments, and identical rows for the enrollment, regular-season and fractional-logit comparisons.
- **Correction variant.** The identities, and confinement of the changes to the audited team-seasons.
- **Fractional logit.** Covariance and gradients verified, and fitted means inside (0, 1).
- **Independent routes.** Coefficients by numpy least squares, CR1 by the hand sandwich, and formula-interface refits.
- **Bookkeeping.** All failures recorded, no estimate in tracked text, all outputs git-ignored.

The notebook was executed twice from scratch copies. Analytical outputs were compared byte for byte, and PNG figures are written without timestamp metadata.

```bash
mkdir -p /path/outside/repo && cp notebooks/03_statistical_modeling.ipynb /path/outside/repo/
cd /path/outside/repo
NOVA_PROJECT_ROOT=/path/to/repository jupyter nbconvert --to notebook --execute 03_statistical_modeling.ipynb --output executed.ipynb
```

**Requirements:** the final datasets, the Phase 4 outputs, the local basketball game log and candidate list (git-ignored), and the pinned `requirements.txt`. Matplotlib is already a dependency, and no package was added. Keep executed copies outside the repository.

## 15. Limitations

- **Observational design.** Every quantity is a conditional association. Diagnostics and sensitivity checks cannot remove time-varying confounding, reverse causation or overadjustment.
- **Between-school dependence** through competition and shared schedules is not modelled by school clustering.
- **ED measurement.** The cause of the division-level reporting shifts is unresolved. Flag exclusions change composition as well as measurement.
- **Few clusters per division.** Division-level groups are few, and single-school groups (Alexandria City) contribute no within-group variation.
- **Short panel.** Four seasons at most, with small within-school ED variation.
- **Regular-season basketball** depends on the audited variant. Unresolved team-seasons are excluded, and schedule strength still differs.
- **Many exploratory estimates.** Stability categories summarize them. They are not hypothesis tests.
- **Third-party athletic records** with unresolved redistribution permission. The four record conflicts remain unresolved; A1 shows sensitivity only.
