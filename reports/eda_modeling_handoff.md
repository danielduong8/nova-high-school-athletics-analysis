# EDA-to-Modelling Handoff (end of Phase 4)

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Basis:** Sections 4.1-4.5 of `notebooks/02_exploratory_data_analysis.ipynb` and their reports (`descriptive_statistics.md`, `socioeconomic_group_comparisons.md`, `correlation_analysis.md`, `geographic_longitudinal_trends.md`, `patterns_and_outliers.md`). Supporting local figures: `data/processed/analysis/patterns_outliers/modeling_considerations.csv` (git-ignored).

> **Status of this document.** These are **considerations for review before Phase 5**, not final model specifications. No regression was estimated in Phase 4. Approved decisions D1-D6 (`reports/feature_engineering.md` §11) remain binding; nothing here changes them. Restricted (VDOE and athletic) results are described by direction only, as in the other Phase 4 reports.

---

## 1. Research questions carried forward

- **H1.** Schools with higher rates of economic disadvantage have lower athletic win percentages.
- **H2.** Schools with stronger academic performance have higher athletic win percentages.
- **H3.** Socioeconomic conditions remain associated with athletic performance after accounting for school enrollment.

Phase 4 described associations; it did not test these hypotheses.

---

## 2. Variables

| Role | Football | Boys' basketball |
|---|---|---|
| **Primary dependent variable** | `overall_win_pct`, full-season records only (TJ's four partial records missing, D1; Gainesville 2021-22 not applicable) | `overall_win_pct` |
| Approved alternative outcome | `regular_season_win_pct` | `regular_season_win_pct` |
| Secondary outcomes (selected samples; see §5) | `postseason_win_pct` (teams with ≥ 1 postseason game), playoff qualification | the same; basketball postseason includes district tournaments |

| Role | Variable | Decision |
|---|---|---|
| **Primary continuous socioeconomic explanatory variable** | `econ_disadvantaged_pct` (school-year) | D2 |
| Size control | `athletic_size_control_enrollment` (NCES grades 9-12); alternative `athletic_size_control_alternative` (VDOE total) | D5: **one at a time** |
| Academic | `graduation_rate_pct`, `reading_sol_pass_rate_pct`, `math_sol_composite_pct` (complete composite); the partial composite is a separate sensitivity measure, never substituted | D3 |
| Demographic | seven NCES shares; White share is the planned reference and is omitted | D4 |
| Area-level economic | county median household income (2024 $), district school-age poverty share | descriptive association only at school level |
| Not available | FRPL | D6 deferred |

---

## 3. Samples

| Sample | Use |
|---|---|
| **S1 primary** (59 schools, TJ included) | main results |
| S2 TJ excluded (58 schools) | D1 sensitivity: changes basketball and playoff indicators only, because TJ football full-season outcomes are already missing |
| S3 excluding `ed_division_shift_flag` rows; S4 excluding either ED flag | D2 sensitivity. **Removes 7 of the 20 division-years** (2022-23 keeps only Loudoun County; Prince William keeps only 2021-22): always report the coverage beside the estimate, and do not read a changed estimate as a pure data-quality improvement |
| S5 regular-season outcome | alternative dependent variable |
| A1 alternative records for the four unresolved conflicts | athletic record sensitivity |
| E1 VDOE enrollment; E2 NCES without Lightridge 2021-22 | D5 sensitivity |

All sensitivity samples should keep the fixed definitions used in Phase 4 (for example the frozen ED quartile cut points if quartile indicators are used) so that a changed result reflects only the rows removed.

---

## 4. Methodological lessons from Phase 4

### 4.1 Overlapping explanatory variables

- ED is very strongly correlated with the Hispanic share, reading SOL and graduation, and strongly with the math composite. ED, academics and demographics partly measure the same school profile. In one model, their separate coefficients will be poorly determined and sensitive to which other variables are present. Check variance inflation factors (VIF) in Phase 5.
- **All seven demographic shares plus an intercept are perfectly collinear.** The shares sum to 100 in every row, so one column is an exact linear combination of the intercept and the other six (verified in 4.5.9: the matrix has rank 7 with 8 columns). The model cannot be estimated without omitting one share. The planned reference is the White share (D4), and every share coefficient is then a contrast with it.
- **Only one enrollment measure should normally enter a model at a time.** NCES grades 9-12 and VDOE total enrollment are very strongly correlated (they measure the same size, differing mainly where a school includes grades 7-8 or where a count is incomplete). Entering both would split one size effect between two nearly identical variables.

### 4.2 Why build models progressively

Entering blocks one at a time (ED alone → + enrollment → + academics → + demographics → + fixed effects) shows how the ED coefficient and the sample change as each block enters. With overlapping variables, a single all-variables model gives one set of coefficients whose instability cannot be traced to a block, and its complete-case sample silently shrinks (the complete math composite is missing where a component is suppressed, concentrated in Prince William County). The progression also matches H1 → H3: H3 is exactly the question of whether the ED association survives the enrollment block.

### 4.3 Fixed effects and what they remove

| Specification | What it removes | Consequence for this study |
|---|---|---|
| Division fixed effects | all time-invariant differences between the five divisions | absorbs nearly all SAIPE variation (county income and district poverty vary about 97% and 92% between divisions on their 20 area-years); identifies ED from differences between schools in the same division, where most ED variation lies |
| Division × year fixed effects | everything common to a division in a year | absorbs **all** area-level SAIPE variables (constant within division-year, verified) and the division-wide ED reporting shifts (the shift flag is a division-year property). Area-level predictors cannot be estimated alongside them |
| School fixed effects | everything time-invariant about a school | identifies ED only from within-school changes: a small share of ED variation (the within-school share is in the *small* band, and smaller still without the flagged rows), partly made of the unresolved reporting shifts. The within-school change association was negligible (football) or weak positive (basketball) in Phase 4. Expect imprecise and fragile ED estimates |

D2 approves baseline, division + year FE and division × year FE models plus flagged-row sensitivity. The between- versus within-school contrast of Section 4.4 should be kept in view when comparing them: they answer different questions.

### 4.4 Repeated observations

Each school contributes up to four seasons per sport, and the school-year characteristics are repeated on both sport rows. Team-seasons are not independent: standard errors should be **clustered by school**, sports modelled separately (different schedules, postseason formats and game universes), and school characteristics never summarized from the 472-row panel.

### 4.5 Nonlinearity in basketball

Basketball's ED-quartile pattern is nonmonotonic (highest in Q3, lowest in Q4), its Spearman coefficient is negligible while Pearson is weak, and the leave-one-school-out analysis shows that a few high-ED schools with low win percentages shape the linear coefficient. A purely linear ED term may misdescribe basketball. Options to review: ED quartile indicators with the fixed 4.2 cut points, a quadratic or spline term, and reporting results with and without the influential schools.

### 4.6 Potentially influential schools

The leave-one-school-out analysis (4.5.7) found no school whose exclusion reverses any direction, but in each sport a small set of schools moves the ED-win statistics most (listed locally in `leave_one_school_out_most_influential.csv`). Football's Pearson coefficient sits at the weak/moderate boundary, so its verbal band is sensitive. These schools are the first candidates for formal influence diagnostics (Cook's distance, leverage, residuals) in Section 5.4. **Being influential is not a reason to exclude a school**; any exclusion would need a documented data reason and would be reported as a sensitivity result.

### 4.7 Missingness and sample size

- Football primary outcome: the 236 football rows minus TJ's four partial records and Gainesville's no-program row (58 schools); basketball: all 236 rows (59 schools).
- With all 15 principal explanatory variables observed, the complete-case samples shrink slightly (mainly the complete math composite). Report the sample of every model.
- Postseason outcomes exist only for teams that played a postseason game (a selected sample: range restriction can weaken or reverse associations). Basketball seasons without any postseason game are concentrated in one division in every year, an **unresolved** format or source-coverage question to settle before postseason outcomes are modelled.
- Five divisions and four years give only **20 area-years** of SAIPE information, however many team-seasons carry those values. Area-level coefficients should be treated as descriptive.

### 4.8 Unresolved data-quality limitations

- Cause of the ED reporting shifts (69 school-years in 7 division-years) and of the large single-school ED changes: unconfirmed.
- Four unresolved athletic record conflicts (alternative records in `alt_*`).
- Lightridge 2021-22 NCES enrollment likely incomplete (inferred).
- Suppressed SOL components (never reconstructed); SOL rates that disagree with their counts.
- TJ's regional student body, described by Fairfax County economics; VHSL Class 3 represented by a single school.
- Athletic records from third-party compilations; VDOE provenance and redistribution permission unresolved.
- No FRPL measure (D6).

---

## 5. Stable versus sensitive exploratory findings

| Finding | Phase 4 status |
|---|---|
| Football: negative ED-win relationship (Q4 below Q1; negative Pearson and Spearman; negative between-school association) | direction **stable** in every scenario and leave-one-school-out iteration; Pearson band sensitive (boundary case, S3/S4) |
| Basketball: Q4 below Q1 and negative between-school association | direction stable |
| Basketball: linear ED-win correlation | weak and fragile: weakens to negligible without ED-flagged rows (S4) or without its most influential school; Spearman negligible throughout |
| Within-school ED-win change associations | small, scenario-dependent, partly reporting artefacts |
| Enrollment-win association | negligible in every version |
| ED variation mostly between schools within divisions; win % almost no between-division variation | stable |

These classifications were made with rules fixed before the results were seen and applied whichever way a result pointed. They are exploratory: none is a test of H1-H3.

---

## 6. Recommendations for review before Phase 5

1. Confirm the dependent variables, samples and blocks above; model the sports separately and cluster by school.
2. Build models progressively and report the sample at each step.
3. Omit one demographic share (White, D4) and use one enrollment measure per model (D5).
4. Decide how area-level SAIPE predictors will be used, given that division × year fixed effects absorb them completely.
5. Report between-school and within-school (school FE) results side by side, without expecting the latter to be precise.
6. Assess basketball nonlinearity explicitly.
7. Run Section 5.4 influence diagnostics on the schools flagged in 4.5.7, without excluding any school by default.
8. Report S2-S5, A1, E1 and E2 for every principal model, with coverage, whichever direction they point.
9. Resolve, or document as limitations, the basketball postseason coverage question and the ED reporting-shift cause.
10. Apply formal inference only in Phase 5; none of the Phase 4 thresholds or verbal bands is a significance test.

---

## 7. Pre-modelling review (23 Dec 2026)

A targeted review after Phase 4 and before Section 5.1. No regression was fitted and no data were changed. Evidence is labelled as follows: **verified observation** (checked directly in the project's own files), **documentary evidence** (an official or authoritative source, with how it was accessed), **plausible explanation** (consistent with the evidence but not confirmed), **unresolved**.

### 7.1 ED reporting shifts: cause unresolved

- **Verified observation.** The shifts flagged in Section 3.4 are division-wide and year-specific. They run in opposite directions in neighbouring divisions. Several large single-school changes sit inside or next to these division-years. The audit (`data_collection_audit.md` §6a) found no file or transcription error.
- **Documentary evidence (search-verified; the full texts could not be opened because doe.virginia.gov refuses automated access).**
  - A USDA-commissioned evaluation (Mathematica, *NSLP Direct Certification 2019-2020 summary*) lists Virginia among the states that began **statewide direct certification with Medicaid in school year 2016-17**. This is before the study period (2021-22 to 2024-25), so the introduction of Medicaid matching **cannot by itself explain** shifts that begin in 2022-23.
  - VDOE Superintendent's Memo #022-23 (10 Feb 2023) states that students matched through monthly direct certification are economically disadvantaged on all VDOE collections, CEP school or not. Schools outside CEP continue to use traditional methods as well.
- **Plausible explanations (not confirmed):**
  - the reporting instruction in Memo #022-23, which applies from 2022-23;
  - the end of universal pandemic free meals after 2021-22, and the expansion of the Community Eligibility Provision (CEP) in individual divisions (reported in division and local news sources);
  - differences in how divisions apply the identification rules;
  - for the gradual rise in one division, a real increase in economic disadvantage, as that division's leadership has stated publicly (a division statement, not a VDOE definition note).
- **Unresolved.** No VDOE data note was found that documents a definition change in the study years. To confirm the cause, read Memo #022-23 and the annual VDOE membership/School Quality Profiles data notes in a browser, or ask the VDOE Office of Data.

### 7.2 Basketball postseason participation: explained by tournament format

- **Verified observation.** The basketball seasons with no postseason game belong to two Prince William County districts and to one school that is the only study member of its district. Every such team was at or near the bottom of its district's regular-season standings in that year. In every other district, every study team played in the district tournament, and the game counts match a complete single-elimination bracket. Game headings in the source log ("play-in", "semifinals", "consolation") match **limited-field district tournaments**.
- **Documentary evidence.** Secondary sources (news and public forum coverage) say the VHSL leaves district and regional qualification formats to each region, and describe seeded district brackets. **No written district rule was found**, so the exact field size each year is unconfirmed.
- **Conclusion.** The pattern reflects tournament structure, not missing source coverage. District-tournament participation is not comparable across districts. Regional playoff qualification is recorded separately (`playoff_qualified`).

### 7.3 Newly identified basketball game-classification defect

- **Verified observation.** A small number of postseason games in the NOVA Hoops game log (district finals and consolation games in two districts, and one season's state semifinals) are labelled `regular_or_in_season`. A small number of basketball team-seasons are affected.
- **Implications.**
  - `overall_win_pct` comes from the published standings, not the game-log classification, so it **is not affected**. ED share is not affected.
  - `regular_season_win_pct` and the postseason and district-tournament fields of the affected team-seasons are slightly misallocated.
- **Status.** Recorded as an outstanding data-maintenance task: an audited correction and rebuild (with a correction log and the original records preserved) before any regular-season basketball sensitivity model. The final datasets are unchanged for Section 5.1.

### 7.4 Agreed Phase 5 modelling decisions

| Decision | Content |
|---|---|
| Outcome | `overall_win_pct` primary; `regular_season_win_pct` robustness (basketball only after the correction in §7.3) |
| Central explanatory variable | continuous `econ_disadvantaged_pct`; original values kept, ED-flagged rows stay in the primary sample |
| Fixed effects | year FE in the primary adjusted specification; division × year FE as an important robustness specification |
| ED-flag sensitivity | exclusion of the flagged rows, always reported with the resulting sample coverage |
| Inference | school-clustered standard errors with a finite-sample correction; two-sided tests, 95% CIs, 5% threshold |
| Sports | separate primary models; a supplementary combined model with sport interactions |
| TJ | included wherever valid athletic outcomes exist; repeated without TJ |
| Demographics | all six non-White shares (White omitted) in the full specification; a reduced block as supplementary sensitivity |
| Samples | common-sample comparisons in the multiple-regression sections |
| Excluded outcomes | basketball postseason win % and district-tournament outcomes are not modelled; regional playoff qualification is kept for supplementary descriptive analysis only |
| Reporting | restricted numerical outputs stay local; no causal claims |
