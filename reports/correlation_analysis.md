# Correlation Analysis (Section 4.3)

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Notebook:** `notebooks/02_exploratory_data_analysis.ipynb`, Section 4.3 (cells 87-115; the Section 4.4 marker is cell 116). The notebook is committed with outputs cleared.
**Numerical results:** `data/processed/analysis/correlations/` (git-ignored, local only).
**Inputs:** the three Phase 3 final datasets, verified against `final_manifest.csv`, and the Section 4.1-4.2 objects (`read_final`, `REGISTRY`, the applicability rules, the sensitivity samples `SAMPLES`, `check`).

> **Confidentiality.** The ED share, enrollment, graduation and SOL data come from VDOE, and the athletic records come from NOVA Hoops and Hatfield Sports. Both sources have unresolved redistribution permission (`reports/data_sources.md` §3). This report therefore contains **no correlation coefficient, pairwise sample size or structural count computed from them**. Results are described by **direction** and by a fixed **verbal magnitude scale** (§2). The exact figures are in the local files listed in §11. Correlations among the Census SAIPE area-level variables alone (public domain) are reported in full in §7.

---

## 1. Purpose and scope

Section 4.2 compared four ED groups. This section uses the **original continuous variables** to describe how strongly, and in which direction, athletic outcomes move with school characteristics, and how strongly those characteristics move with each other.

All results are **descriptive exploratory statistics**:

- no p-values, confidence intervals or hypothesis tests (the observations are not independent; formal inference is reserved for Phase 5);
- no regressions, no VIF or other formal multicollinearity diagnostics (Phase 5);
- no variable is dropped because it is correlated with another;
- no imputation: missing, suppressed and not-applicable values stay missing;
- no detailed outlier analysis (Section 4.5), no geographic or longitudinal decomposition beyond what is needed to label area-level variables (Section 4.4), and no heatmap (Section 6.3).

Approved decisions D1-D6 and the Section 4.2 conventions are unchanged.

---

## 2. Methods

### 2.1 Coefficients

| | Pearson | Spearman |
|---|---|---|
| Computed from | the values | the ranks (ties get their average rank) |
| Describes | how well a **straight line** fits | how consistently one variable **rises or falls with** the other (monotonic association) |
| Extreme values | sensitive | resistant |

Both run from −1 to +1 and are **unitless**: Pearson works on standardized values and Spearman on ranks, so the units of measurement cancel. The sign gives the **direction** (positive: higher values go together; negative: higher values of one go with lower values of the other). |*r*| gives the **magnitude**.

**Verbal magnitude scale (researcher-selected reading aid, not a test):** |*r*| below 0.10 *negligible*; 0.10-0.29 *weak*; 0.30-0.49 *moderate*; 0.50-0.69 *strong*; 0.70 or more *very strong*. These categories are **descriptive conventions chosen for this project, not universal statistical thresholds**: other fields and authors use different cut-offs, and the practical importance of a given |*r*| depends on the context. The same applies to the 0.70 / 0.90 screening conventions in §6.

**What neither coefficient captures.** A U-shape or a peak in the middle can give near-zero Pearson *and* Spearman values although the variables are clearly related. A weak correlation is therefore **not** evidence that no association exists. A correlation also does not establish causation: other characteristics of schools (size, class, division, schedule, coaching, facilities, feeder programs) may drive both variables.

### 2.2 Samples, pairwise observations and undefined values

- **Pairwise complete observations** are the default: each coefficient uses every row where both of its variables are observed. Different pairs can therefore rest on different subsets of rows. Every coefficient is stored with its own usable n, its number of distinct schools and, for area-level variables, its number of distinct area-years and divisions.
- A **common-sample (complete-case)** alternative recomputes the school-year matrix on the school-years that have all 15 principal variables observed (§4).
- Pearson and Spearman are always computed from **the same row mask**, so their comparison is direct.
- A coefficient is **undefined** (stored as missing with its reason) when fewer than 3 paired observations exist or one variable has zero variance in the rows used. Undefined values are never replaced by 0. Coefficients resting on fewer than 10 distinct schools are flagged.
- The engine is cross-checked against pandas `DataFrame.corr()` for both methods.

### 2.3 Why repeated observations matter

The 236 school-years are 59 schools observed in four years, and each school contributes up to four team-seasons per sport. A school's characteristics change little from year to year, so its four rows are far from four independent pieces of information. Standard p-values and confidence intervals assume independence and would overstate the evidence. Distinct-school counts are therefore reported beside every n, and formal inference with clustering by school is left to Phase 5.

---

## 3. Variables

Exact names and definitions are those of `reports/final_data_dictionary.csv` (checked in the notebook).

| Domain | Variable | Level | Role |
|---|---|---|---|
| Athletic | `overall_win_pct` | team-season | **primary outcome** (full-season records only) |
| Athletic | `regular_season_win_pct` | team-season | alternative outcome |
| Athletic | `postseason_win_pct` | team-season | secondary; teams with ≥ 1 postseason game only |
| Socioeconomic | `econ_disadvantaged_pct` | school-year | key explanatory variable (D2) |
| Socioeconomic | `county_median_household_income_real_2024` | county-year, replicated to schools | area-level |
| Socioeconomic | `district_saipe_relevant_child_poverty_share_pct` | district-year, replicated to schools | area-level |
| Academic | `graduation_rate_pct`, `reading_sol_pass_rate_pct` | school-year | explanatory |
| Academic | `math_sol_composite_pct` | school-year | primary math measure (D3) |
| Academic | `math_sol_partial_composite_pct` | school-year | **alternative**, sensitivity only (D3) |
| Institutional | `athletic_size_control_enrollment` | school-year | NCES grades 9-12, primary size control (D5) |
| Institutional | `athletic_size_control_alternative` | school-year | VDOE total enrollment, **alternative** (D5) |
| Demographic | `american_indian_alaska_native_pct`, `asian_pct`, `black_pct`, `hispanic_pct`, `native_hawaiian_pacific_islander_pct`, `two_or_more_races_pct`, `white_pct` | school-year | explanatory; `white_pct` is the planned reference (D4) |

Identifiers, geographic codes (FIPS, district IDs), the school year and categorical codes (VHSL class, playoff round) are excluded: their numbers are labels, not quantities.

**Outcome samples.** TJ's four partial football records are missing in both win percentages (D1); they are kept aside and never treated as complete seasons. Gainesville's 2021-22 football row (no program) is not applicable, never a zero-win season. Postseason win % exists only for teams that reached the postseason, a selected sample (§5.3).

---

## 4. School-year correlation matrices

Pearson and Spearman matrices for the 16 explanatory variables (15 principal variables plus the partial math composite) were computed on the 236-row school-year panel, each school-year counted once. Pairwise-n and distinct-school matrices accompany them.

- **Undefined coefficient:** the complete and partial math composites never occur in the same school-year (by the D3 definition), so their correlation has no observations and is stored as missing.
- **Pairwise versus common sample:** the complete-case sample drops the school-years lacking a complete math composite (concentrated in Prince William County) or a graduation rate. Almost every pair's sample changes, but no coefficient changes by more than a *negligible* amount (below 0.10). The only sign changes are among pairs whose coefficients are close to zero in both samples. The largest changes involve county income with enrollment. The pairwise results can therefore be read as describing essentially the same population.

---

## 5. Sport-specific correlations (directions and verbal magnitudes)

### 5.1 Football (primary outcome: overall win %)

| Variable | Direction | Magnitude (Pearson / Spearman) |
|---|---|---|
| ED share | negative | moderate / weak (close to the boundary) |
| Reading SOL, graduation rate, complete math composite | positive | weak / weak |
| County income, district child poverty (area-level) | essentially none | negligible / negligible |
| NCES and VDOE enrollment | essentially none | negligible / negligible |
| Hispanic share | negative | weak / weak (Pearson just under the moderate boundary) |
| White share, two-or-more-races share | positive | moderate / moderate |
| Asian, Black, American Indian, Pacific Islander shares | essentially none | negligible / negligible |

Regular-season win % gives the same directions and practically identical magnitudes. Postseason win % (qualifiers only) shows the same signs for ED, reading, Hispanic and White share but only weak or negligible magnitudes, and a weak negative enrollment association.

### 5.2 Boys' basketball (primary outcome: overall win %)

| Variable | Direction | Magnitude (Pearson / Spearman) |
|---|---|---|
| ED share | negative | weak / **negligible** |
| Reading SOL, graduation rate | positive | weak / negligible-to-weak |
| Complete math composite | essentially none | negligible / negligible |
| County income, district child poverty | essentially none | negligible / negligible |
| Enrollment (both measures) | essentially none | negligible / negligible |
| Hispanic share | negative | weak / weak |
| Black share, Pacific Islander share, White share | positive | weak / weak |
| Two-or-more-races share | positive | moderate / moderate |
| Asian, American Indian shares | essentially none | negligible / negligible |

Regular-season win % again matches closely. Postseason win % among postseason teams shows mostly negligible or weak associations. ED and Hispanic share are negligible-to-weak negative in Pearson and essentially zero (slightly positive) in Spearman.

### 5.3 Postseason win %: selection limits

Postseason win % is defined only for teams that reached the postseason. For football that means VHSL playoff qualifiers, a minority of team-seasons from a subset of schools. Basketball includes district tournaments, so most teams qualify. Restricting to qualifiers removes most of the weakest teams (*range restriction*), which tends to weaken correlations and can reverse them. These coefficients describe qualifiers only and are not estimates for all teams.

### 5.4 Partial math composite

The partial composite exists for few school-years from few schools (flagged as resting on fewer than 10 distinct schools in both sports). In football its coefficient with win % has the **opposite sign** to the complete composite's, and in basketball it is moderate and positive where the complete composite is negligible. These coefficients come from a different, small and non-comparable set of school-years and are not evidence about the math-win relationship (§8).

---

## 6. Relationships among explanatory variables

### 6.1 Screening

Pairs with |*r*| ≥ 0.70 in either method are flagged **for review** and pairs with |*r*| ≥ 0.90 as **especially substantial**. These are screening conventions only: they are neither proof of multicollinearity (which depends on all variables jointly) nor rules for dropping variables. All approved variables are kept.

| Relationship | Direction | Screening result |
|---|---|---|
| ED and Hispanic share | positive | **especially substantial** (≥ 0.90 in Spearman; very strong in Pearson) |
| NCES and VDOE enrollment (alternative measures) | positive | **especially substantial** in both methods |
| ED and reading SOL; ED and graduation rate | negative | flagged for review (very strong) |
| ED and the complete math composite | negative | strong (below the review threshold) |
| Graduation rate and reading SOL | positive | flagged for review |
| Reading and graduation with Hispanic share | negative | flagged for review |
| ED with White share; ED with two-or-more-races share | negative | flagged for review (two-or-more-races in Pearson only) |
| ED with Asian share (negative), with Black share (positive) | | moderate (Black: strong in Spearman) |
| ED with American Indian and Pacific Islander shares | | negligible |
| Hispanic share with White and two-or-more-races shares | negative | flagged in Pearson only |
| County income and district child poverty (school-year basis) | negative | flagged for review |
| ED with district child poverty (positive) and county income (negative) | | weak (school-year basis, §7) |
| Enrollment with academic measures | mostly negative | weak or negligible; NCES enrollment with complete math is negligible in Pearson but weak positive in Spearman |
| Partial math composite with several variables | | flagged, but resting on few schools (§5.4) |

### 6.2 Overlapping constructs

- **Socioeconomic disadvantage and academic achievement.** ED, graduation rate and reading SOL are very strongly inter-related, with the complete math composite strongly related. In these data they largely measure one underlying gradient across schools.
- **Disadvantage and demographic composition.** ED is very strongly related to Hispanic share and strongly or very strongly (negatively) to White and two-or-more-races shares. In school-level data the ED share and these demographic shares largely trace the same between-school differences, so their separate associations with win % (§5) cannot be separated descriptively.
- **Two size measures.** NCES grades 9-12 and VDOE total enrollment measure the same construct (they are alternatives by design, D5) and must not be entered together.
- **Area-level economics.** County income and district poverty are very strongly (negatively) related and both vary almost entirely between divisions (§7).

### 6.3 Why the seven demographic shares cannot all enter a model

NCES places every student in exactly one of seven categories, and every share has the same denominator, so the seven shares add to 100% in every school-year (verified). Any one share equals 100 minus the other six. A regression intercept is a column of 1s, and 100 × intercept = the sum of the seven share columns: one column is an exact linear combination of the others (**perfect multicollinearity**), and the model has no unique solution. A matrix-rank check confirms it: the intercept plus seven shares has rank 7 of 8 columns, and leaving out `white_pct`, the approved reference category (D4), restores full rank. Each remaining share coefficient will then compare a school with more of that group and correspondingly less White share. The compositional constraint also forces some negative correlations among the shares (for example Hispanic with White) that are partly arithmetic.

### 6.4 Implications for regression modelling

- ED, the academic measures and the Hispanic and White shares will be strongly collinear when entered together. Their individual coefficients will be estimated imprecisely and may change sign between specifications, even when their joint contribution is stable. Phase 5 should report VIFs and compare nested models (ED alone, ED + academics, ED + demographics) instead of reading single coefficients.
- Only one enrollment measure per model (D5).
- Area-level economics are nearly constant within division-years and so are largely absorbed by division (and division × year) fixed effects (D2).
- The decision to keep all variables stands. The screening identifies where interpretation needs care; it does not remove variables.

---

## 7. Area-level economic variables

The three levels are kept apart: school-year (236 distinct measurements), county-year and district-year (20 each: 5 areas × 4 years). In these five divisions each division coincides with one county or city and one school district, so an area-year is a division-year (checked).

**Relationships solely among the SAIPE variables, on the 20 unique area-years and 5 divisions** (public domain, reported in full):

| Pair | Pearson | Spearman |
|---|---|---|
| County median household income (2024 $) vs district school-age poverty share | −0.888 | −0.854 |
| County income vs county poverty rate | −0.901 | −0.823 |
| County income vs county child poverty rate | −0.903 | −0.858 |
| District school-age poverty share vs county poverty rate | 0.924 | 0.892 |
| District school-age poverty share vs county child poverty rate | 0.991 | 0.980 |
| County poverty rate vs county child poverty rate | 0.940 | 0.893 |

Between-division share of the variance over the 20 area-years: county income 0.974, district school-age poverty 0.915, county poverty 0.902, county child poverty 0.935. Almost all of the area-level variation is **between divisions**; the four years add little.

**Division-year ED share versus SAIPE.** A supplementary division-year ED share (pooled from the study schools; VDOE-derived, local only) is very strongly associated with district child poverty in Pearson (strongly in Spearman) and very strongly (negatively) with county income in both methods, at the area-year level. At the school-year level, the same ED-poverty relationship is only weak. The reason is that most of the variation in school-level ED lies **within** divisions (between-division variance share small; local file), while the SAIPE values do not vary within a division-year at all. Census area poverty and school-reported disadvantage agree about which divisions are poorer, but area-level variables cannot distinguish a high-ED from a low-ED school in the same division.

**Area-level variables with school-level characteristics and athletic outcomes.** These coefficients are computed on school-years or team-seasons but are labelled *descriptive associations*. Each rests on at most 20 area-years from 5 divisions, and replicated values carry no independent information. Both sports show negligible associations between win % and county income or district poverty. With only five divisions, any such coefficient mainly reflects division membership, and division also determines the district and region schedule, so these results cannot separate area economics from competitive context. Section 4.4 examines geography and trends.

---

## 8. Sensitivity analysis

The principal correlations (each sport's overall win % with the 15 principal explanatory variables, primary sample) were recomputed with one change at a time. The **original** coefficient, the **alternative** coefficient, the change, the usable observations and distinct schools in each, and whether the direction changes are stored for both methods in `sensitivity_comparisons.csv`. A sign change between two coefficients that are both below 0.10 in absolute value is flagged as *near zero*. Every scenario is reported, whichever way it points.

| Scenario | Comparison type | Football | Boys' basketball |
|---|---|---|---|
| S2 TJ excluded | restricted sample | **no change** in win % correlations (TJ football is already missing, D1) | negligible changes; no direction change beyond near-zero values |
| S3 excl. ED division-shift rows | restricted sample | negligible changes; the ED association stays negative (Pearson moves from just above to just below the moderate boundary) | ED: Pearson barely changes; Spearman moves from negligible negative to negligible positive (near-zero flip) |
| S4 excl. either ED flag | restricted sample | changes stay negligible; ED stays negative but weakens slightly | ED weakens to negligible in Pearson and becomes negligible positive in Spearman; largest changes of any scenario. Two Spearman sign changes just outside the near-zero rule (reading SOL, Hispanic share), both from near-zero starting values |
| S5 regular-season win % | alternative outcome | practically identical | practically identical |
| S6a partial math (available cases) | alternative variable, disjoint rows | sign reverses relative to complete math; few schools | moderate positive where complete math is negligible; few schools |
| S6b partial vs complete math (common sample) | alternative variable, common rows | **undefined**: no school-year has both | undefined |
| S6c rows with complete math only | same variables, common sample with primary math | negligible changes; ED association slightly stronger | negligible changes |
| S7 VDOE total enrollment | alternative variable, same rows | both negligible; the Pearson sign differs between the two near-zero values | both negligible |

S7 was also applied to enrollment's correlations with ED and the academic measures in the school-year panel: magnitudes stay weak or negligible, with one sign difference between near-zero Pearson values.

**Reading.** The football results are robust to every sample and outcome change. The basketball ED association is weak at most and depends on the ED-flagged rows, which matches Section 4.2 (the basketball gap narrowed, and playoff qualification reversed, without those rows). The partial math composite cannot be compared with the complete composite: the two never share a school-year, and the partial one rests on few schools. The primary math measure is not redefined (D3).

---

## 9. Interpretation and comparison with Section 4.2

- **Is the football relationship negative?** Yes. The ED-win % correlation is negative in both methods and in every sensitivity scenario (moderate, at the boundary, in Pearson; weak in Spearman). This matches the strictly decreasing Q1→Q4 pattern in Section 4.2. Football win % is positively associated with the academic measures, which move with ED (§6).
- **Is basketball weaker?** Yes. The ED association is weak (Pearson) or negligible (Spearman), clearly weaker than in football in both methods.
- **Pearson versus Spearman.** For football, the two methods agree closely for every principal variable (all differences negligible). For basketball, Spearman is noticeably closer to zero than Pearson for ED, Hispanic share and the academic measures. Together with the Section 4.2 pattern (rising from Q1 to Q3, lowest in Q4), this suggests that the basketball association is concentrated among the highest-ED schools rather than being a consistent rank-order gradient: the low win percentages of some high-ED teams pull Pearson, while the rank-based Spearman sees little overall ordering.
- **Nonlinear or nonmonotonic patterns.** The basketball group pattern is nonmonotonic, and correlations summarize it poorly. A weak or negligible basketball coefficient must **not** be read as "no association". Section 4.5 will examine the influential observations, and Phase 5 can consider flexible specifications.
- **Overlap among explanatory variables.** It is substantial: ED, graduation, reading, the Hispanic share and (negatively) the White share describe one between-school gradient. This explains why the demographic correlations with win % mirror the ED correlation in both sports.
- **TJ's influence.** Negligible. TJ's football win percentages are already missing (D1), and removing its basketball seasons changes no coefficient materially.
- **ED reporting flags.** Small for football, but material for basketball's ED association. As in Section 4.2, ED-based basketball results should always be reported with the flagged-row sensitivity (D2).
- **School-level, not individual.** The demographic correlations describe schools, which differ in resources, size, feeder systems, program history and schedules. They are **not** evidence about the inherent athletic ability of any student or group of students.
- **Not causal.** No association here controls for anything. In Section 4.2, high-ED schools were larger and more often Class 6, and enrollment is essentially uncorrelated with win % here. Size therefore does not appear to explain the football ED gradient, which is consistent with the H3 question that Phase 5 will test.

**Alignment with the hypotheses (descriptive only).** H1: football consistent; basketball only weakly and not robustly. H2: weak positive associations of academics with win % in both sports (strongest for reading), but academics and ED are too closely linked to separate descriptively. H3: not assessed; left to the Phase 5 models.

---

## 10. Limitations

- **No inference.** No p-value or interval was computed. Coefficients may partly reflect chance, especially those resting on few schools (partial math, postseason football).
- **Non-independence.** 59 schools supply all observations; distinct-school counts, not row counts, indicate how much information a coefficient carries.
- **Pairwise samples** differ slightly between pairs; the common-sample check shows this matters negligibly here.
- **Linear and monotonic summaries only.** Curved or nonmonotonic relationships (basketball) are summarized poorly by both coefficients.
- **Sensitivity to extreme observations.** Pearson can be pulled by a few schools; Pearson-Spearman differences point to where this may happen. Formal outlier work belongs to Section 4.5.
- **Area-level variables** rest on 20 area-years from 5 divisions, are nearly constant within divisions and are confounded with division and schedule.
- **ED measurement** is affected by division-level reporting shifts (flagged, cause unconfirmed); FRPL is unavailable (D6).
- **Win percentage is relative to the schedule.** Opponents differ by district and class.
- **Selection** in postseason win % (§5.3).
- **Ecological level.** All statements concern schools and areas, not individuals.

---

## 11. Local-only numerical outputs (`data/processed/analysis/correlations/`)

| File | Content |
|---|---|
| `variable_catalogue.csv` | selected variables with dictionary definitions, levels, roles and approved decisions |
| `school_year_pearson_matrix.csv`, `school_year_spearman_matrix.csv` | 16 × 16 coefficient matrices (missing = undefined) |
| `school_year_pairwise_n_matrix.csv`, `school_year_distinct_schools_matrix.csv` | usable school-years and distinct schools for every coefficient |
| `school_year_pairwise_correlations.csv` | long form: both coefficients, difference, n, schools, area-years, divisions, verbal bands, undefined reason |
| `school_year_common_sample_comparison.csv` | pairwise versus complete-case coefficients and changes |
| `football_correlations.csv`, `basketball_correlations.csv` | three outcomes × 16 explanatory variables per sport: Pearson, Spearman, difference, n, schools, area-years, divisions |
| `sport_sample_accounting.csv` | rows, not applicable, partial records kept aside, usable values and schools per sport and outcome |
| `explanatory_correlation_screening.csv` | every explanatory pair with the 0.70 / 0.90 screening flags and the method that triggered them |
| `explanatory_focus_pairs.csv` | the named construct relationships |
| `demographic_compositional_check.csv` | share sums and the matrix-rank check |
| `area_year_values.csv` | the 20 area-years with SAIPE values and the pooled division ED share |
| `area_level_correlations.csv` | area-level correlations on unique area-years and, for contrast, on replicated school-years |
| `area_level_variance_split.csv` | between-division variance shares |
| `area_to_school_and_athletic_associations.csv` | area-level variables with school-level and athletic variables (labelled descriptive) |
| `sensitivity_comparisons.csv`, `sensitivity_summary.csv` | S2-S7: original and alternative coefficients, change, n, schools, direction change |
| `interpretation_summary.csv` | the figures behind the §9 statements |
| `validation_results.csv` | the 67 Section 4.3 checks |

All files are matched by the `data/processed/` rule in `.gitignore`. The notebook verifies this with `git check-ignore` (21/21 files).

---

## 12. Validation (67/67 checks passed)

- **Upstream unchanged:** the Phase 3 final files match their SHA-256 manifest; the panels are unchanged in memory and equal a fresh read; the approved flags, the ED groups and the fixed cut points are unchanged; the Section 4.1 and 4.2 tables and output files are identical before and after Section 4.3; the 45 + 54 earlier checks all passed. Outside the notebook, all 218 pre-existing raw and processed data files were byte-identical after two full scratch runs, and the two runs produced byte-identical Section 4.3 outputs.
- **Approved decisions intact:** TJ in the primary sample (D1), complete math primary and partial math separate (D3), White share as reference (D4), NCES enrollment primary (D5), the 2 pp descriptive convention, and all 16 explanatory variables retained.
- **Matrix properties:** both matrices are symmetric; defined coefficients lie in [−1, +1]; defined diagonal entries equal 1; pairwise n and distinct-school matrices are symmetric and match independent recounts; diagonal n equals each variable's nonmissing count.
- **Undefined values:** undefined coefficients are exactly the missing ones (never 0), with the complete versus partial math pair documented.
- **Agreement:** the engine matches pandas `DataFrame.corr()` for Pearson and Spearman, and a sport-level spot check.
- **Samples:** one row mask per coefficient serves both methods; sport samples are separate; S2, S3 and S4 exclude exactly the TJ, division-shift and either-flag rows; football S2 leaves the win % sample unchanged; restricted samples never add observations; TJ partial records are missing, the no-program row is never a value, and postseason correlations use only postseason teams.
- **Outputs:** every file is git-ignored.

The notebook was executed from a scratch copy outside the repository (with `NOVA_PROJECT_ROOT` set), with no errors. The repository copy has no outputs or execution counts. Cells 1-86 are unchanged except the approved housekeeping text in cell 72 (the 2 pp convention note). Cell 0 changed only in its navigation table, contents list and confidentiality note.

---

## 13. Implications for Sections 4.4-4.5 and modelling

- **4.4 (geography and trends):** separate between-division from within-division variation in ED and win %. Area-level economics are almost entirely between-division, and ED is mostly within-division. Examine the flagged ED reporting shifts over time.
- **4.5 (outliers):** examine the high-ED basketball teams that drive the Pearson-Spearman gap, the football ED-win % relationship for influential schools, and the partial-math school-years.
- **Models:** model each sport separately, cluster by school, use one enrollment measure, use White share as the reference, compute VIFs for ED + academics + demographics, and report the D2 flagged-row sensitivity, especially for basketball.
