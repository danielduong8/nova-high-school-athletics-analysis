# Section 7.1: Verify Findings and Hypotheses

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Inputs:** the validated Phase 4-6 outputs (no new model, data or notebook run)
**Local results:** `data/processed/synthesis/findings_verification/` (git-ignored)

> **Confidentiality.** This report follows the Phase 5 method-only rule. It describes how the findings and hypotheses were verified, which evidence was used and which rules turn evidence into conclusions. It does **not** report any numerical result, result direction, significance outcome, hypothesis assessment, robustness category or school-specific value. These depend on VDOE and third-party athletic data whose redistribution permission is unresolved, so they stay in the local results folder. The hypothesis assessments were reviewed and approved by the author on 30 Dec 2026; they remain observational, non-causal interpretations.

---

## 1. Purpose and scope

Section 7.1 is an evidence synthesis and verification step before the research report is written. It:
- recovers the original research question and hypotheses;
- records how the completed methodology differs from the research plan;
- verifies every numerical statement in the Phase 5 synthesis against its source output;
- assesses each hypothesis, by sport, in its original wording;
- consolidates the robustness and sensitivity evidence;
- builds an inventory of defensible, qualified, exploratory and unjustified claims;
- lists the discrepancies found.

**Out of scope.** No model was re-estimated, no data were collected or modified, no notebook was rerun and the dashboard was not changed. No hypothesis was added or reworded, and the full research report is not started.

**Geographic context.** The Census tract context and the Fairfax attendance-boundary overlay are supplementary dashboard context. They were not inputs to any Phase 5 model and are not used in any conclusion.

## 2. Original research question and hypotheses

The research question and the three hypotheses are reproduced from `reports/research_plan.pdf` and checked character for character against the Phase 5 assessment table:

**Research question.** How are socioeconomic conditions, school demographics and academic performance associated with athletic success across Northern Virginia public high schools?

1. Schools with higher rates of economic disadvantage have lower athletic win percentages.
2. Schools with stronger academic performance have higher athletic win percentages.
3. Socioeconomic conditions remain associated with athletic performance after accounting for school enrollment.

For each hypothesis the local report records the dependent variable (overall season win %), the explanatory variables, the expected direction, the sport (football and boys' basketball, assessed separately), the primary and supplementary specifications, and the descriptive evidence used as context.

| Hypothesis | Primary specification (Phase 5 key) | Supplementary evidence |
|---|---|---|
| H1 | ED share with year fixed effects (`M0_F1`), school-clustered CR1 inference | other fixed-effect sets, within-between decomposition, school fixed effects (different estimand), fractional logit, frozen quartiles, exploratory basketball quadratic, combined model (differently conditioned) |
| H2 | academic block: unconditional joint test (`B_ACAD`), block test given ED (`T02`), and sum-of-coefficients direction contrasts | combined-model academic terms; Phase 4 correlations (context only) |
| H3 | ED share with enrollment and year fixed effects (`M1_F1`) | alternative enrollment definitions, other fixed-effect sets, within-between decomposition, fractional logit |

## 3. Differences between the research plan and the completed methodology

Documented, not corrected; none changes a hypothesis.
1. The academic block adds the reading SOL pass rate to the plan's graduation rate and math SOL measure; math is an end-of-course composite.
2. Strength of schedule was not available from permitted sources and is not modelled.
3. VHSL classification enters supplementary models only, because one class level is sparse.
4. Division and year controls are implemented as fixed-effect sets.
5. The plan's secondary outcomes (state ranking, playoff round, strength-adjusted rating) are not modelled; regular-season win % is the only alternative outcome, and playoff qualification is descriptive only.
6. Income and poverty enter only as area-level Census context, never as school-level predictors; housing value, participation and funding were not collected.
7. MaxPreps and VHSL.org were not used; athletic records come from permitted third-party compilations.
8. The unit is school × school year × sport, with school-clustered inference for repeated observations.
9. **Timing.** The hypothesis wording comes from the research plan and predates every result. The classification criteria (the Phase 5 assessment rules and the Section 7.1 category mapping) were established after the results were available. They are an interpretive convention, not a pre-registered test, and the research report must state this limitation.
10. School fixed effects, the within-between decomposition, the wild cluster bootstrap, fractional logit and the exploratory basketball quadratic go beyond the plan's methodology.

## 4. Verification procedure

A read-only script (`verify_7_1.py`, kept in the local folder) reads existing outputs and writes only to that folder. Its checks fall into nine groups:

| Group | What is checked |
|---|---|
| A. Inputs | SHA-256 fingerprints of all Section 5.5 inputs are unchanged; the Phase 5 and Phase 6 validation files pass in full |
| B. Registry | every Section 5.5 registry estimate is re-read from its original source row through its locator; per-10-point scaling; interval symmetry |
| C. Hypotheses | every estimate, interval, CR1, Holm and bootstrap p-value, test statistic and sample size quoted in the hypothesis assessments is compared with the independent Section 5.4 files; wording is compared with the plan |
| D. Supplementary | within-between components, the cross-sport difference, basketball curvature, turning points (recomputed from coefficients) and their support, local slopes, quartile contrasts, the source of the adjusted sign reversal, bootstrap Monte Carlo error |
| E. Practical units | season-win equivalents, differences between quartile cut points and standardized slopes are recomputed |
| F. Rules | the Phase 5 assessment categories are reproduced independently from their written rules |
| G. Claims | every claim references existing registry rows, its quoted numbers match, and it is free of causal language |
| H. Descriptive | Phase 4 correlations quoted as context are compared with the Phase 4 outputs |
| I. Corrections | the approved presentation corrections (§8) resolve to their sources and reproduce the verified values; no Section 5.4 or 5.5 output was modified |

**Result.** 126 of 126 checks passed. No numerical discrepancy was found. The discrepancies listed in §8 concern presentation and traceability only and are corrected in a Section 7.1 copy of the evidence inventory.

## 5. Hypothesis assessment

Section 7.1 uses four categories:
- Supported by the evidence;
- Partially supported;
- Not supported by the evidence;
- Inconclusive.

**Terminology.** Phase 5 used five categories: Supported within the specified model, Partially supported, Mixed evidence, Not supported, Inconclusive. Those labels are preserved unchanged in the Phase 5 outputs and are shown beside the Section 7.1 labels in the local table. "Mixed evidence" has no Section 7.1 counterpart. In Phase 5 it meant that some evidence pointed in the hypothesized direction while the relationship stated in the hypothesis was not established (an interval including zero, or a direction that the coefficients did not establish). Section 7.1 therefore classifies it as Inconclusive. This mapping was approved by the author; it changes terminology only, not any estimate, interval or rule outcome.

**Approved clarifications (30 Dec 2026).**
- Any Supported classification refers to the between-school association in the hypothesis's primary specification and its same-estimand robustness checks. It does not establish causation.
- The enrollment hypothesis (H3) is assessed only on the enrollment-adjusted specification. Results with additional demographic or academic controls (a differently conditioned association) and within-school estimates (a different estimand) are reported separately and do not decide it.
- Exploratory nonlinear evidence is reported separately and is not used to classify an original hypothesis.
- The hypothesis wording predates the results; the classification criteria were set after the results were available (§3, item 9).

Each row of the local hypothesis-verification table records: identifier, original wording, expected relationship, primary statistical evidence, supplementary evidence, effect size in practical units (win-% points per 10 ED points and wins per season), statistical uncertainty, robustness, contradictory or limiting evidence, the Phase 5 label, the provisional Section 7.1 conclusion and source references.

Principles:
- An interval that includes zero is never read as evidence of no relationship.
- Statistical significance is never read as practical importance; effect sizes are always given in practical units and alongside model fit.
- Where specifications disagree (for example baseline and combined models, or between- and within-school estimates), the difference is explained by the question each answers. The most favourable result is not selected.
- Different estimands (within-school, differently conditioned and exploratory specifications) inform but do not replace the primary test.

## 6. Robustness and sensitivity synthesis

The local synthesis consolidates the Section 5.4 scenarios and the Section 5.5 stability categories (both the preserved Section 5.4 label and the estimand-aware label) along these dimensions:
- fixed-effect sets (none, year, division + year, division × year);
- Thomas Jefferson exclusion;
- ED reporting-flag exclusions;
- leave-one-school-out and influential-school deletion;
- disputed athletic records;
- regular-season outcome (basketball uses the local correction variant);
- fractional logit;
- alternative enrollment definitions;
- demographic and combined conditioning;
- between-school and within-school estimates;
- basketball nonlinearity and turning-point support;
- the cross-sport difference.

Each finding is labelled stable, specification-dependent, uncertain or exploratory. Exploratory results are kept apart from the primary hypothesis tests.

## 7. Claims inventory and limitations

The local claims inventory groups proposed statements into strongest defensible findings, qualified findings, exploratory findings, inconclusive results and claims the evidence does not justify. Each statement carries its evidence, caveats and source reference. Every claim is an observational association between schools; none is causal, none ranks schools, and none relies on tract or boundary context.

The nineteen limitations of the Section 5.5 inventory are preserved unchanged (`reports/statistical_interpretation.md` §10). Section 7.1 adds one explicit limitation: the hypotheses predate the results, but the classification criteria were established after the results were available. The unresolved ED reporting shifts, the third-party athletic sources, the missing schedule-strength control, the limited within-school variation and the restricted redistribution permissions remain the main constraints.

## 8. Discrepancies and corrections

No numerical discrepancy was found. Three presentation and traceability points were corrected, as approved by the author. The corrections are made in a Section 7.1 copy of the evidence inventory (`claims_inventory_corrected.csv`, with `*_corrected` columns and a correction note per claim) and apply to the research report. The original Phase 5 outputs, datasets, models and dashboard are not modified.
1. **p-value display.** P-values that the Phase 5 text tables display as "0.000" are restated with threshold notation (p < 0.001); a check confirms that each underlying value is below the threshold.
2. **Source references.** Two claims about the academic block (C-FO-08, C-BO-08) now cite the academic block tests and direction contrasts they rest on (`academic_block_unconditional_tests.csv`, `academic_direction_contrasts.csv`, `block_tests.csv`); the earlier registry rows are kept as context.
3. **Interval.** The enrollment-adjusted football claim (C-FO-02) now states its verified 95% confidence interval alongside the point estimate.

The difference in category vocabulary is explained in §5.

## 9. Outputs (local, git-ignored)

| File | Content |
|---|---|
| `findings_hypothesis_verification_local.md` | full results version of this report: verified findings, approved hypothesis table, robustness synthesis, claims inventory, corrections, key points |
| `claims_inventory_corrected.csv` | the Section 7.1 evidence inventory: a corrected copy of the Phase 5 claims table |
| `hypothesis_verification_table.csv` | the hypothesis-verification table in tabular form |
| `verification_checks.csv` | all 126 checks with expected and observed values |
| `verify_7_1.py` | the read-only verification script |

**To reproduce:** `python data/processed/synthesis/findings_verification/verify_7_1.py` from the project root (requires the local Phase 4-6 outputs).

## 10. Confidentiality and preservation

- No dataset, model output, notebook, dashboard file or earlier report was modified.
- Results are written only to the git-ignored local folder.
- This tracked report contains no registry value, direction or assessment; a leak scan of three- and four-decimal registry values was run on it.
