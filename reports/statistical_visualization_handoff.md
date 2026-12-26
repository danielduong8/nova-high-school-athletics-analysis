# Phase 6 Handoff — Statistical Visualization Requirements

**Prepared in:** Section 5.5, `notebooks/03_statistical_modeling.ipynb`
**Local specification tables:** `data/processed/modeling/statistical_interpretation/visualization_requirements.csv` and `dashboard_page_plan.csv` (git-ignored)

> **Confidentiality.** This handoff is method-only. It says what each Phase 6 product must show and which local tables feed it. It contains no estimates, directions, assessment outcomes or school-specific values. Whether any visualization can be published depends on the unresolved VDOE and athletic-data redistribution permissions. Until those are resolved, every visualization built from restricted data is a local product, and nothing in this handoff approves public release.

---

## 1. General rules for every Phase 6 product

- **Framing.** Present associations, never causal effects. Captions must not use causal verbs.
- **Uncertainty.** Show 95% confidence intervals (school-clustered CR1) with every model estimate. Label the estimand type and units, for example per 10 percentage points of ED share.
- **Sample.** Show sample coverage (observations, schools, seasons) and the sample identifier from the master registry.
- **Missing data.** Show missing or suppressed values as missing. Never impute them in a figure.
- **No rankings.** Do not rank schools by estimated socioeconomic coefficients, and do not present residuals as measures of school quality.
- **Data-quality markers.** Mark the ED reporting-shift division-years and the basketball classification sensitivity wherever they affect a display.
- **Geography.** Distinguish school-level values from county or district area-level values.
- **Hypotheses.** Show hypothesis assessments as provisional, in their exact original wording and with their permitted categories, alongside the limitations.

## 2. Visualization requirements by Phase 6 subsection

| Phase 6 | Visualization | Informs | Key requirements |
|---|---|---|---|
| 6.1 | ED share vs overall win %, by sport | H1 | separate sport panels; fitted line with CI band; ED reporting-shift markers |
| 6.1 | Academic measures vs win % | H2 | block-level vs individual-term distinction; suppression shown as missing |
| 6.2 | Win % by frozen ED quartile | H1 | fixed quartile cut points from Phase 4.2; group sizes shown |
| 6.3 | Correlation heatmap | context for H1–H3 | pairwise sample sizes; no coefficients presented as causal |
| 6.4 | Annual trends by division and sport | longitudinal context | reporting-shift years marked; single-school division flagged |
| 6.5 | Regression coefficient plot | H1–H3, cross-sport | estimand type, units, CI and sample id per estimate; principal and sensitivity models visually distinguished |
| 6.5 | Robustness matrix display | sensitivity | Section 5.4 categories and estimand-aware categories shown side by side |
| 6.6 | Interactive geographic map | geographic context | school vs area values distinguished; missing indicators; no ranking colour scales based on model coefficients |
| 6.7 | Integrated dashboard | all | page plan below |
| 6.8 | Dashboard testing and usability validation | communication quality | checks that caveats, uncertainty and non-causal framing are visible |

For each row, the local `visualization_requirements.csv` also records:
- the source tables;
- the variables and units;
- the sport and year filters;
- the uncertainty information;
- the sample-coverage requirements;
- the missing-data behaviour;
- the data-quality caveats;
- the publication eligibility;
- a suggested plot type or interaction.

## 3. Dashboard page plan (Phase 6.7)

| Page | Primary local inputs | Must show |
|---|---|---|
| Research overview | hypothesis assessments; claims traceability | provisional status and non-causal framing |
| Geographic explorer | Phase 4 linked school locations | school vs county/district values distinguished; missing indicators |
| School profiles | final panel; Phase 4 school geographic summary | no rankings or residual-based quality scores |
| Socioeconomic comparisons | Phase 4 socioeconomic groups; practical effect sizes | fixed quartile cut points |
| Sport comparisons | sport interaction evidence | difference CI; not equivalence |
| Academic and institutional relationships | academic and institutional terms; block tests | block-level vs individual coefficients |
| Longitudinal trends | Phase 4 geographic and longitudinal tables | ED reporting-shift markers |
| Statistical models and robustness | master registry; robustness matrix | estimand type, units, CI, sample id |
| Methodology and limitations | limitations inventory; model-role manifest | all nineteen limitations |

## 4. Open items that constrain Phase 6

- **Permissions.** VDOE and athletic-data redistribution permissions are unresolved. This decides whether any restricted-data figure can be published.
- **Basketball master data.** The rebuild is deferred. Basketball displays that use regular-season or postseason splits must carry the classification caveat.
- **ED reporting shifts.** Their explanation is unresolved and must be presented as unresolved.
