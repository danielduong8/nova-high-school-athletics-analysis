# 2. Research Questions and Hypotheses

## 2.1 Research question

This is the research question from my research plan (`reports/research_plan.pdf`), quoted exactly:

> How are socioeconomic conditions, school demographics and academic performance associated with athletic success across Northern Virginia public high schools?

## 2.2 Original hypotheses

I wrote these three hypotheses in the research plan before analysing any data. They are quoted exactly and have not been changed:

> 1. Schools with higher rates of economic disadvantage have lower athletic win percentages.
> 2. Schools with stronger academic performance have higher athletic win percentages.
> 3. Socioeconomic conditions remain associated with athletic performance after accounting for school enrollment.

I refer to them as H1 (economic disadvantage and athletic performance), H2 (academic performance and athletic performance) and H3 (economic disadvantage after accounting for enrollment).

## 2.3 Turning the hypotheses into tests

The plan states the hypotheses in general terms, so I had to decide how to test each one. I made these choices before fitting the confirmatory models, but after my exploratory analysis in Phase 4 had already looked at the same data (`reports/eda_modeling_handoff.md` §7.4; `reports/multiple_linear_regression.md` §1).

| | H1 | H2 | H3 |
|---|---|---|---|
| Outcome | full-season win percentage | same | same |
| Main predictor(s) | ED share | academic block: graduation rate, reading SOL pass rate, complete mathematics SOL composite | ED share |
| Expected relationship (plan wording) | higher ED share, lower win percentage | stronger academics, higher win percentage | ED relationship remains after accounting for enrollment |
| Primary specification | ED share with year fixed effects (§3.8.4, model M0 with F1) | the academic block tested jointly, without ED and with ED, plus a direction test based on the coefficients (§3.8.11) | ED share and NCES grades 9-12 enrollment with year fixed effects (M1 with F1) |
| Unit and sports | team-season; football and boys' basketball tested separately | same | same |
| Inference | standard errors clustered by school (CR1), *t* on G − 1 degrees of freedom, two-sided 95% intervals | same, plus cluster-robust joint Wald tests | same |

Three of these choices are worth spelling out:
- **Each sport separately.** The plan does not say whether the sports should be pooled. I test each hypothesis separately for football and basketball because the two sports define seasons and records differently (§3.6.1).
- **"Socioeconomic conditions" in H3.** I measure this with the school-level ED share, my main socioeconomic variable. Census income and poverty appear only in separate exploratory models (§3.8.10).
- **Academic measures in H2.** The plan lists graduation rate and the math SOL pass rate. I added the reading SOL pass rate and measured math with a composite of end-of-course tests (§3.6.4 and §3.10.2, deviation 1).

The README states H2 and H3 in slightly shorter form ("higher win percentages"; "after accounting for enrollment"). The research plan wording above is the official version.

## 2.4 How I evaluate the hypotheses

For each sport, I evaluate each hypothesis using its primary specification, the precision of the relevant confidence interval, and the robustness checks that estimate the same quantity (§3.8 and §3.9). Some models answer different questions: within-school estimates, models with extra demographic or academic controls, and the exploratory nonlinear model. I report them alongside, but they do not decide an original hypothesis.

**When the evaluation rules were written.** The hypothesis wording comes from the research plan and predates every result. The rules I used to classify the evidence for each hypothesis (the Section 5.5 assessment rules and the Section 7.1 category mapping) were written after the statistical results were available (`reports/statistical_interpretation.md` §8; `reports/findings_hypothesis_verification.md` §3, item 9). They are an interpretive convention for this report, not a pre-registered test. The study was not pre-registered. The assessments appear in Chapter 4 [PLACEHOLDER: Section 7.3].

## 2.5 Original hypotheses versus exploratory analyses

Some analyses were not in the original plan and came up during the research. They help with interpretation, but they are not tests of new hypotheses, and I did not add any hypotheses.

| Analysis | Where it came from | Role | Section |
|---|---|---|---|
| H1, H2 and H3 primary specifications | research plan (wording); test choices made before confirmatory modelling | original hypotheses | 3.8.4 |
| Demographic-adjusted and combined models (M3, M5) | Phase 4 handoff | relationships under different controls; a different question from H1 and H3 | 3.8.4 |
| Geographic fixed effects (division + year, division × year) | Phase 4 handoff; Section 5.3 | robustness of the same between-school relationship | 3.8.5 |
| School fixed effects and within-between decomposition | Section 5.3 | a different quantity: change within schools over time | 3.8.6 to 3.8.7 |
| Combined football-basketball model with an ED × sport interaction | Phase 4 handoff; Section 5.3 | supplementary comparison of the two sports | 3.8.8 |
| Basketball quadratic in ED share | patterns seen in the Phase 4 data | exploratory only | 3.8.9 |
| Area-level Census income and poverty models | Section 5.2 | exploratory, geographically limited | 3.8.10 |
| Frozen ED quartile contrasts | Phase 4 groups; Section 5.4 | supplementary check of the straight-line form | 3.9 |
| Fractional logit models | Section 5.4 | alternative method for an outcome bounded between 0 and 100 | 3.9 |
| Regular-season win percentage | data collection design (Section 2.4) | alternative outcome for robustness | 3.9 |
| Wild cluster bootstrap and multiple-testing adjustments | Section 5.4 | supplementary checks on the inference | 3.8.12 |

The basketball quadratic needs a specific warning. I tried it because of patterns I saw while exploring the same data, so its results describe those data. They are not an independent test.
