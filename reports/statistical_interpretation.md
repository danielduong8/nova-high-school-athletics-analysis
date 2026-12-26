# Section 5.5 — Interpretation of Statistical Results

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Notebook:** `notebooks/03_statistical_modeling.ipynb`, Section 5.5 (saved without outputs)
**Local results:** `data/processed/modeling/statistical_interpretation/` (git-ignored)

> **Confidentiality.** This report follows the stricter Phase 5 method-only rule. It explains how the statistical synthesis was built, which evidence it draws on, which rules turn estimates into interpretations, and how the work was validated. It does **not** report any restricted numerical result or result direction. It also does not report a significance outcome, a hypothesis assessment, a robustness category, a school-specific value or a source-derived record. All of these depend on VDOE and third-party athletic data whose redistribution permission is unresolved, so they stay in the git-ignored output folder and in the authorized local terminal summary.

---

## 1. Purpose and scope

Section 5.5 is the final subsection of Phase 5. It does not fit a new primary model. It brings together the descriptive evidence from Phase 4 and the model results from Sections 5.1–5.4 into one interpretive framework, which:
- assigns every model a role;
- puts every estimate in a common registry, with its estimand type, units and sample;
- applies pre-stated rules to translate estimates into evidence categories;
- assesses each original hypothesis in its original wording;
- links every interpretive claim to the registry rows that support it;
- lists the study's limitations;
- specifies what Phase 6 must visualize.

**Out of scope.** No new regression specifications beyond verification refits of existing Section 5.2/5.4 specifications. No predictive machine learning, final visualizations, map or dashboard. No full rebuild of the basketball master data. No change to the original hypotheses.

**Framing.** Every result is an observational, conditional association. The synthesis distinguishes association from causation throughout, and an automated check rejects causal verbs in its claim text.

## 2. Section 5.4 checkpoint

Before Section 5.5 started, Section 5.4 was committed as its own checkpoint. The diff was reviewed in full and passed a confidentiality review: notebook outputs cleared, no source-derived game lines in notebook code, only structural numbers in Markdown, and git-ignored result folders. Only the reviewed files were staged, each by name.

## 3. Inference housekeeping

Three earlier inference procedures were re-examined before interpretation. None of the three changes an earlier estimate.

**Multiple-comparison adjustments (from 5.4).**
- **Family.** The tested family was traced back to its definition: which coefficients enter it, and which p-values serve as inputs. The inputs are the school-clustered CR1 p-values (t on G − 1 df).
- **Reproduction.** Holm (family-wise) and Benjamini–Hochberg (false discovery rate) adjustments were re-implemented by hand and reproduced against the saved values.
- **Labels.** Columns whose names could be read as unadjusted or bootstrap p-values were relabelled in `multiplicity_family_relabelled.csv`.

**Wild cluster bootstrap (from 5.4).** The procedure was re-verified against the code:
- the target coefficients;
- the restricted null (the tested coefficient set to zero before residuals are formed);
- Rademacher weights drawn at the school-cluster level;
- the number of replications and the fixed seed;
- the two-sided p-value definition (the share of bootstrap |t| at least as large as the observed |t|).

A Monte Carlo standard error is reported for each bootstrap p-value. The size check uses simulated null data, with Clopper–Pearson intervals for the rejection rate at the 5% level. It is described with its limits: a small number of simulations, one data-generating process, and evidence about size only, not power.

**Fractional logit (from 5.4).** Four things were checked:
- **Weights.** The weights were re-checked. A covariance warning in the equal-weight fits came from passing a vector of ones as variance weights; the cluster sandwich itself was unaffected.
- **Re-derivation.** The quasi-likelihood fits and the school-clustered sandwich were re-derived independently: a Newton–Raphson fit, a CR1 sandwich for the weighted estimating equations, and delta-method intervals from a numerical Jacobian. Game-weighted fits were checked against the equivalent grouped-binomial specification.
- **Intervals.** Average marginal effects with missing confidence intervals in 5.4 now have delta-method intervals.
- **Estimands.** Two estimands are kept distinct: ten times the average marginal effect (a local linear approximation) and the exact finite difference for a +10-point change in ED share.

The fits are labelled verified or qualified according to these checks.

**Joint test of the academic block.** The pre-specified Section 5.2 academic-only model (`B_ACAD`, common sample) was refitted from its saved sample identifiers. The refit reproduces the saved coefficients, and its CR1 Wald F equals the F printed in the saved Section 5.2 summary. Joint tests that cannot be computed reliably are listed with the reason in `unavailable_tests.csv`.

**Direction of the academic block.** A joint F-test shows whether a block matters, not in which direction. For H2, the direction is therefore estimated from the coefficients, as a one-degree-of-freedom CR1 contrast: the sum of the three academic coefficients, an equal +1-point change in each measure. It is computed in `B_ACAD` (without ED) and in `M2` (given ED), on the same common sample as the block tests, and saved in `academic_direction_contrasts.csv`. Descriptive correlations from Phase 4 are context only and do not decide the direction.

## 4. Model-role manifest

Every model from Sections 5.1–5.4 is assigned to one of twelve roles (`model_role_manifest.csv`). Each role records the model keys, the section, the estimand, the reporting tier and the hypotheses it informs.

1. Unadjusted descriptive regression
2. Primary year-adjusted socioeconomic model
3. Enrollment-adjusted model
4. Academic-adjusted model
5. Demographic-adjusted model
6. Central combined model
7. Geographic fixed-effects robustness
8. Within-school and within-between analyses
9. Nonlinear basketball analysis
10. Combined sport-interaction model
11. Data-quality and sample sensitivity
12. Alternative outcome and model-family sensitivity

The area-level economic regressions are a supplementary descriptive group outside this hierarchy.

## 5. Descriptive evidence inventory

The Phase 4 findings are catalogued by category in `descriptive_evidence_inventory.csv`. The categories cover descriptive statistics, socioeconomic groups, correlations, geographic and longitudinal patterns, patterns and outliers, and data-quality findings. Each entry records:
- its source table;
- whether it is affected by the basketball classification issue;
- whether it is descriptive or model-based.

## 6. Master statistical registry

`model_registry.csv` holds one row per reported quantity from Sections 5.1–5.4. Each row carries:
- **Identity:** model key, fit identifier, role, sport and term.
- **Estimand type:** pooled slope, within-school slope, between-school slope, within–between contrast, quadratic curvature, turning point, marginal effect, cross-sport difference, fractional-logit AME or finite difference, or quartile contrast.
- **Units**, with a per-10-percentage-point rescaling for linear ED slopes.
- **Uncertainty:** the estimate, CR1 standard error, confidence interval, degrees of freedom and p-value, plus multiplicity-adjusted and bootstrap p-values where they exist.
- **Sample:** a sample identifier and its coverage (observations, schools, seasons).
- **Provenance:** a machine-readable source locator naming the original file and row, and any warnings.

Every registry value is re-read from its source file during validation.

## 7. Interpretation framework

The steps below are interpretive passes over the registry. None of them fits a new primary model.

- **Baseline and enrollment.** Year-adjusted ED slopes are rescaled to a 10-point difference in ED share. They are also expressed as season-win equivalents, using each sport's typical season length from the panel, and compared with the enrollment-adjusted slopes.
- **Academic, demographic and institutional terms.** Coefficients are read at block level and term level. Block-level joint tests are kept apart from individual coefficients, which may be imprecise because of collinearity. The pass also decomposes how the ED slope changes as each block is added, and flags sign reversals of ED or of a covariate between nested models. A sign reversal under adjustment is treated as evidence about conditioning, not as a correction for ED measurement error.
- **Fixed effects.** Pooled, within-school and between-school estimands are compared, together with their contrast. Within-school estimates are read as reflecting limited within-school variation in ED, not as causal effects.
- **Basketball nonlinearity.**
  - Curvature terms are kept separate from turning points. A curvature estimate whose interval excludes zero is not evidence for a precise turning point.
  - Two ranges are distinguished:
    - the *observed ED range* of the estimation sample;
    - the narrower *supported estimation range*: the ED values at which at least five schools lie below, at least five at or above, and at least five within five points.
  - A turning point is called supported only if its point estimate lies inside the observed range **and** meets this school-count rule. A turning point inside the observed range can still be unsupported. Its approximate (delta-method) interval may also extend past the observed range.
  - The registry records both ranges, the school counts and a specific reason for each unsupported turning point. A check confirms that the recomputed rule reproduces the support flags saved in Sections 5.2–5.4.
  - Marginal effects are reported only at ED values with adequate support.
- **Cross-sport differences.** The ED-by-sport interaction is read as a difference between sports, with its own interval. A non-significant difference is not read as equivalence.
- **Robustness.** The Section 5.4 stability categories are kept unchanged. A second, estimand-aware column re-applies the same rule but sets aside comparisons that change the estimand: school fixed effects against pooled slopes, and the alternative interaction specification. The two columns appear side by side in `robustness_categories.csv` and `robustness_matrix.csv`.

## 8. Hypothesis assessment rules

The three hypotheses keep their exact original wording from the approved research plan. For each sport, an assessment uses one of these categories:
- Supported within the specified model;
- Partially supported;
- Mixed evidence;
- Not supported;
- Inconclusive.

The assessments rest on the pre-specified primary models, the direction and precision of the relevant intervals, multiplicity-adjusted evidence, and the robustness categories. For H2, a significant joint block test is never sufficient on its own: a directional assessment also requires a coefficient-based direction whose interval excludes zero. This H2 rule was revised at the Section 5.5 checkpoint review; the earlier draft took the direction from Phase 4 correlations. The assessment rules were written after the Section 5.1–5.4 results existed. They are therefore an interpretive convention, not a pre-registered test, and the notebook says so.

Assessments never use the word "proven". Failure to reject a null hypothesis is never read as establishing the null. The validation checks both conditions.

## 9. Claim traceability

Each interpretive claim in `claims_traceability.csv` records:
- the claim text;
- its primary and supporting registry rows;
- the estimand;
- its causal-language status;
- the conditions under which it holds, such as an interval excluding zero.

The validation checks that every referenced registry row exists and scans the claim text for causal verbs. Claims never rank schools by estimated socioeconomic coefficients, and residuals are not read as measures of school quality.

## 10. Limitations

`limitations_inventory.csv` lists nineteen limitations. For each one it records the evidence, the modelling response, the status and the remaining uncertainty:
1. Observational research design.
2. Omitted variables and potential overadjustment.
3. Unresolved ED reporting shifts.
4. ED sample-composition changes.
5. Basketball classification issues.
6. Unresolved athletic record conflicts.
7. Differences in schedule strength.
8. Dependence between opposing teams.
9. Postseason participation and tournament differences.
10. Limited geographic coverage.
11. Repeated observations and finite cluster counts.
12. Limited within-school variation.
13. Multicollinearity.
14. Sparse VHSL categories.
15. Missing and suppressed academic variables.
16. Area-level economic measurement limitations.
17. Multiple exploratory tests.
18. Nonlinear model support.
19. Restricted source redistribution permissions.

**The ED reporting-shift explanation is still unresolved.** No adjustment or exclusion is described as a definitive correction for ED measurement error.

## 11. Basketball classification status

The Section 5.4 correction variant (v1) remains a sensitivity variant. `basketball_correction_status.csv` records which Phase 4 descriptive categories it affects. A full rebuild of the basketball master data is deferred and still requires separate approval. Unresolved classifications are not inferred or reconstructed.

## 12. Validation and reproducibility

The Section 5.5 validation (`validation_results.csv`, `statistical_validation_summary.csv`) checks the following:
- **Inputs.** The Section 5.1–5.4 validation files exist and pass in full, and the SHA-256 fingerprints of all inputs are recorded.
- **Registry.** Every registry value matches its source row; registry identifiers reconcile with sample identifiers; per-10 rescaling and CR1 interval half-widths are consistent; estimand and role labels are complete.
- **Inference housekeeping.** Multiplicity values are reproduced, and the reasons for unavailable tests are recorded.
- **Interpretation outputs.** Hypothesis wording matches the plan exactly, and only the permitted assessment categories appear. Every claim traces to the registry and passes the causal-language scan.
- **Repository hygiene.**
  - The repository notebook has no saved outputs or execution counts.
  - A leak scan finds no registry value, at three or four decimals, in tracked notebook Markdown, the Phase 5 reports or the README.
  - Every output path is git-ignored.

**Reproducibility run.** The full notebook was executed twice from a scratch copy, with the project root supplied through `NOVA_PROJECT_ROOT`. The Section 5.5 output tables were byte-identical across the two runs, and the Section 5.1–5.4 outputs were unchanged.

**To reproduce:**
```bash
cp notebooks/03_statistical_modeling.ipynb /tmp/nb_run.ipynb
NOVA_PROJECT_ROOT="$PWD" jupyter nbconvert --to notebook --execute /tmp/nb_run.ipynb --output /tmp/nb_run_out.ipynb
```

## 13. Phase 6 handoff

The visualization requirements are documented in `reports/statistical_visualization_handoff.md`.
