# Descriptive Statistics (Section 4.1)

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Notebook:** `notebooks/02_exploratory_data_analysis.ipynb` (Section 4.1, cells 1-49; committed with outputs cleared)
**Numerical results:** `data/processed/analysis/descriptive/` (git-ignored, local only)
**Inputs:** the three Phase 3 final datasets, verified against `final_manifest.csv` (SHA-256) before and after the analysis.

> **Confidentiality.** The VDOE exports (ED share, enrollment counts, graduation, SOL) and the athletic compilations (NOVA Hoops, Hatfield Sports) have unresolved redistribution permission (`reports/data_sources.md` §3). This report therefore gives **no statistic computed from them**: their means, medians, extremes, group summaries and TJ comparisons are only in the local output files listed in §9. The values below are either structural counts already documented in Phase 3 or statistics computed only from public-domain federal sources (NCES Common Core of Data; Census SAIPE).

---

## 1. Purpose and scope

Section 4.1 describes the sample and the distribution of every principal research variable before any hypothesis is tested. The section:

- confirms the study design and the samples;
- reports the counts, missingness and distribution of the athletic, socioeconomic, academic, institutional and demographic variables;
- reports frequencies for categorical and binary variables;
- explains the units of observation, the weighting choices and the TJ sensitivity sample;
- locates every documented data-quality limitation in the data.

It does **not** test hypotheses, compare socioeconomic groups (4.2), compute correlations (4.3), analyse trends (4.4), identify outliers (4.5) or estimate models. No observation was deleted, imputed, winsorized or modified.

Hypotheses under study (research plan):

1. Schools with higher rates of economic disadvantage have lower athletic win percentages.
2. Schools with stronger academic performance have higher athletic win percentages.
3. Socioeconomic conditions remain associated with athletic performance after accounting for school enrollment.

---

## 2. Methods

### 2.1 Data loading and integrity

- Each final file was read with `final_column_types.csv` (identifiers as text, nullable `Int64` / `Float64` numbers, only empty fields as missing). This is the reader documented in `reports/final_data_validation.md` §1.
- The SHA-256 fingerprints of the four manifest files matched before and after the analysis, and the in-memory tables were identical to a fresh read at the end. Phase 3 therefore did not need to be re-run.

### 2.2 Statistics

For each continuous variable, `summarize()` (cell 23) reports:

- the total rows, the not-applicable rows, the applicable rows and the nonmissing and missing counts;
- the missingness percentage, **computed over applicable rows**;
- the mean, median, standard deviation (ddof = 1), minimum, 25th percentile, 75th percentile, maximum and IQR.

Percentiles use pandas' default linear interpolation.

Categorical and binary variables (playoff qualification, region / state / district champion, furthest football playoff round, VHSL class and region, record quality) are reported as frequencies and proportions. The denominators exclude missing and not-applicable rows, which are listed separately. No mean or standard deviation of a category code is computed.

### 2.3 Variables (exact final-dictionary names)

| Domain | Variables | Unit |
|---|---|---|
| A. Athletic (each sport separately) | `overall_win_pct` (primary DV), `regular_season_win_pct` (alternative DV), `postseason_win_pct` (secondary), `overall_win_pct_observed` (descriptive; includes TJ's partial record), `games_played`, `regular_season_games`, `postseason_games`, `vhsl_playoff_games` | team-season |
| A. Athletic, categorical | `playoff_qualified`, `region_champion`, `state_champion`, `district_champion` (basketball only), `furthest_playoff_round` (football only), `vhsl_class`, `vhsl_region`, `record_quality` | team-season |
| B. Socioeconomic | `econ_disadvantaged_pct` (D2), `econ_disadvantaged_ft_pct`, `county_median_household_income_real_2024`, `county_poverty_rate`, `county_child_poverty_rate`, `district_saipe_relevant_child_poverty_share_pct` | school-year; area-year for SAIPE |
| C. Academic | `graduation_rate_pct`, `reading_sol_pass_rate_pct`, `math_sol_composite_pct` (complete, D3 primary), `math_sol_partial_composite_pct` (D3 sensitivity, separate) | school-year |
| D. Institutional | `athletic_size_control_enrollment` (NCES grades 9-12, D5 primary), `athletic_size_control_alternative` (VDOE total), `vhsl_class` (frequencies) | school-year / team-season |
| E. Demographic | the seven NCES shares `american_indian_alaska_native_pct` … `white_pct` (D4; White is the planned reference) | school-year |

The definitions are unchanged from `reports/final_data_dictionary.csv`. The notebook recomputes:

- the full-season win %, from W-L-T;
- the complete math composite, from the pass and tested counts;
- the ED share, as ED total ÷ VDOE total enrollment.

All three equal the stored values. The notebook also confirms that the size controls follow D5 and that the seven shares sum to 100.

Labelled **descriptive sensitivity rows** sit beside the primary rows; they never replace them:

- ED excluding the division-shift flag;
- ED excluding either ED flag;
- win % with the alternative records of the four conflicts substituted;
- NCES enrollment excluding Lightridge 2021-22.

---

## 3. Units of observation

| Statistic | Source panel | n rows | Why |
|---|---|---|---|
| School characteristics (ED, enrollment, demographics, graduation, SOL) | `school_year_panel.csv` | 236 | each school-year counted once |
| Athletic outcomes | `nova_high_schools_cleaned.csv` | 236 per sport | football and basketball are reported separately; definitions differ by sport |
| SAIPE area variables | both bases reported | 20 area-years / 236 school-years | the values are area-level, inherited by schools |

**Double counting (cell 31).** The athletic panel repeats every school-year characteristic on both sport rows; cell 13 verifies that the repeated columns are identical copies. Summarizing ED from the 472-row panel gives the same mean but twice the n, so a naive standard error shrinks by a factor of about √2 with no new information.

**Repeated schools.** Each of the 59 schools appears in 4 years. Its characteristics change slowly, so the 236 school-years are correlated observations, not 236 independent schools. Later models must cluster by school.

**Area-level economics (cell 27).** Each division maps to one county and one school district, so the four SAIPE variables are constant within each of the 20 division-years (verified). Several schools sharing one estimate are copies of a single measurement, not independent measurements. Statistics across school-years weight each area by its number of schools, so Fairfax County (25 schools) dominates. Statistics across area-years count each area-year once.

Public-domain SAIPE values on both bases (constant-2024 dollars via national CPI-U):

| Variable | Basis | n | Distinct values | Mean | Median | SD | Min | Max |
|---|---|---|---|---|---|---|---|---|
| County median household income (2024 $) | area-years | 20 | 20 | 143,930 | 141,468 | 21,433 | 113,143 | 179,651 |
| | school-years | 236 | 20 | 153,915 | 154,417 | 18,314 | 113,143 | 179,651 |
| County poverty rate (%) | area-years | 20 | 19 | 6.61 | 6.75 | 1.70 | 3.60 | 9.90 |
| | school-years | 236 | 19 | 5.79 | 6.05 | 1.30 | 3.60 | 9.90 |
| County child poverty rate (%) | area-years | 20 | 16 | 8.20 | 8.15 | 3.26 | 3.70 | 15.10 |
| | school-years | 236 | 16 | 6.65 | 6.75 | 2.14 | 3.70 | 15.10 |
| District school-age poverty share (%) | area-years | 20 | 20 | 7.85 | 7.65 | 3.44 | 3.03 | 14.58 |
| | school-years | 236 | 20 | 6.26 | 6.52 | 2.26 | 3.03 | 14.58 |

The school-year basis shows higher income and lower poverty because the divisions with the most schools are the more affluent counties. Neither basis is "correct". The first describes the five areas; the second describes the context of the typical school.

---

## 4. Sample coverage

| Quantity | Primary sample | TJ-excluded sample |
|---|---|---|
| Schools | 59 | 58 |
| Divisions | 5 | 5 |
| School years | 4 (2021-2022 to 2024-2025) | 4 |
| Sports | 2 | 2 |
| School-year observations | 236 | 232 |
| School-year-sport observations | 472 | 464 |

The divisions contribute 25 (Fairfax County), 17 (Loudoun County), 13 (Prince William County), 3 (Arlington County) and 1 (Alexandria City) schools. Each school contributes 4 school-years and 8 team-seasons. The panel is balanced: every school appears in every year, with one row per sport.

**Rows versus eligible observations (usable counts; structural, as in `final_data_validation.md` §3):**

| Variable | Rows | Not applicable | Usable | Missing (applicable) | Usable, no TJ |
|---|---|---|---|---|---|
| Football `overall_win_pct` / `regular_season_win_pct` | 236 | 1 (no varsity program) | 231 | 4 (TJ partial records) | 231 |
| Basketball `overall_win_pct` / `regular_season_win_pct` | 236 | 0 | 236 | 0 | 232 |
| Football `overall_win_pct_observed` (descriptive only) | 236 | 1 | 235 | 0 | 231 |
| `postseason_win_pct`, both sports combined (per-sport counts are local) | 472 | 130 (no postseason game, or no program) | 342 | 0 | 338 |
| `playoff_qualified`, champions, football / basketball | 236 / 236 | 1 / 0 | 235 / 236 | 0 | 231 / 232 |
| `district_champion` | basketball only | football 236 | 236 | 0 | 232 |
| `furthest_playoff_round` | football only | basketball 236; football 1 | 235 | 0 | 231 |
| ED share; seven demographic shares; reading SOL; both size controls; SAIPE | 236 | 0 | 236 | 0 | 232 |
| `graduation_rate_pct` | 236 | 1 (Gainesville, no graduating class) | 235 | 0 | 231 |
| `math_sol_composite_pct` (complete) | 236 | 0 | 220 | 16 (component suppressed) | 219 |
| `math_sol_partial_composite_pct` | 236 | 220 (complete composite exists) | 16 | 0 | 13 |
| ED excl. division-shift flag / excl. either ED flag | 167 / 164 | n/a | 167 / 164 | 0 | 164 / 161 |

All usable counts reproduce `final_effective_sample_sizes.csv` exactly, for both samples.

**Not zeros.** Gainesville's 2021-22 football row (no varsity program) and TJ's four partial football records never enter the full-season win percentage, and nowhere are they treated as zero-win seasons. Every outcome on the Gainesville row is `<NA>`.

---

## 5. Public-source descriptive statistics (NCES)

School-year panel, primary sample (n = 236; no missing values):

| Variable | Mean | Median | SD | Min | P25 | P75 | Max | IQR |
|---|---|---|---|---|---|---|---|---|
| NCES grades 9-12 enrollment | 2,175 | 2,184 | 577 | 855 | 1,755 | 2,519 | 4,655 | 764 |
| American Indian / Alaska Native % | 0.31 | 0.26 | 0.21 | 0.00 | 0.17 | 0.40 | 1.18 | 0.23 |
| Asian % | 17.94 | 13.77 | 12.92 | 2.79 | 8.65 | 23.70 | 66.40 | 15.05 |
| Black % | 11.75 | 9.56 | 7.92 | 1.54 | 5.94 | 16.06 | 44.88 | 10.13 |
| Hispanic % | 28.16 | 22.43 | 17.86 | 5.68 | 14.40 | 41.50 | 75.51 | 27.10 |
| Native Hawaiian / Pacific Islander % | 0.15 | 0.14 | 0.11 | 0.00 | 0.06 | 0.21 | 0.56 | 0.16 |
| Two or more races % | 5.54 | 5.65 | 1.73 | 1.69 | 4.51 | 6.83 | 9.08 | 2.32 |
| White % | 36.15 | 36.72 | 16.91 | 4.10 | 23.60 | 46.77 | 77.60 | 23.17 |

Observations:

- The Asian, Black and Hispanic shares are right-skewed (mean above median), so the median and IQR describe a typical school better.
- Two groups have very small shares (American Indian / Alaska Native, Native Hawaiian / Pacific Islander; maximum about 1%). They will carry little information as separate regressors, which is relevant to the D4 reference-category validation.
- Excluding the Lightridge 2021-22 row raises the NCES enrollment mean only slightly (to 2,179).
- Excluding TJ changes the NCES statistics only slightly; the largest change is in the Asian share.

The statistics for the VDOE and athletic variables are in `continuous_descriptives.csv`, `categorical_frequencies.csv` and `grouped_summaries.csv` (local).

---

## 6. Grouped summaries and weighting

**Groups.** Summaries by school division and school year (school characteristics), and by sport × division, sport × year and sport × VHSL class (outcomes), are in `grouped_summaries.csv`. Each group reports its rows, not-applicable, usable and missing counts. The group rows add up to the 236 rows of each panel or sport, and the usable counts add up to the overall usable counts (verified).

These are **unweighted** sample descriptions only:

- no socioeconomic comparison groups were formed (Section 4.2);
- no trend was estimated or interpreted (Section 4.4).

Some cells rest on very few observations: Alexandria City has 4 school-years, and VHSL Class 3 has 4 team-seasons per sport.

**Win percentage: team-season mean versus pooled games** (`win_pct_weighting_comparison.csv`).

- The *unweighted mean* averages the team-season percentages, so every team-season counts once.
- The *pooled* percentage divides all wins (plus half the ties) by all games, so every game counts once.

Teams that win earn extra postseason games, so pooling gives more weight to successful teams and sits above the unweighted mean in every sport and division. The study's unit is the team-season, so the unweighted mean is the default.

**ED: school-weighted versus student-weighted** (`ed_weighting_comparison.csv`).

- The *school-weighted* figure is the unweighted mean of the school percentages.
- The *student-weighted* share is total ED students ÷ total enrollment, using only published totals.

The direction of the difference varies by division, because it depends on whether the larger schools in that division have higher or lower ED shares.

---

## 7. Thomas Jefferson sensitivity methodology

- Primary sample: `include_primary_sample` (all 59 schools). Sensitivity sample: `include_tj_sensitivity_sample` (58 schools). Cell 15 verifies that only the regional magnet school is outside the sensitivity sample. TJ remains in every master file.
- Every registry variable was summarized under both flags. The changes in n, mean, median and SD are in `tj_sensitivity_comparison.csv`.
- **Football full-season outcomes do not change.** TJ's football records cover VHSL-rated games only, so its `overall_win_pct` and `regular_season_win_pct` are already `<NA>` in the primary sample (D1). Both samples therefore use the same 231 football rows, and their statistics are identical (verified). Only the descriptive `overall_win_pct_observed`, which includes the partial records, changes (235 → 231 rows). This variable is never a full-season outcome.
- TJ basketball is complete, so basketball counts fall from 236 to 232.
- For school characteristics, the changes in means are small relative to their SDs. The largest relative change is in the 16-row partial math composite, three of whose rows are TJ's: it becomes a 13-row measure without TJ.
- No regression or formal model sensitivity analysis was run.

---

## 8. Missing data, data quality and limitations

All approved decisions D1-D6 are preserved. Rows affected by each documented limitation (`data_quality_flags.csv`):

| Limitation | Flag / column | Rows | Handling |
|---|---|---|---|
| ED division-level reporting shifts | `ed_division_shift_flag` | 69 school-years (7 division-years) | kept; D2 sensitivity rows reported |
| ED large single-school change | `ed_large_school_change_flag` | 7 school-years | kept; D2 sensitivity |
| Partial math SOL composites | `math_sol_composite_status == "partial"` | 16 school-years | D3: separate column, never substituted; complete composite missing for these rows |
| TJ regional population | `regional_selective_magnet` | 4 school-years | D1; sensitivity sample |
| TJ incomplete football records | `record_scope` | 4 team-seasons | full-season win % `<NA>`; partial value labelled |
| Gainesville no varsity football 2021-22 | `record_scope` | 1 team-season | all outcomes `<NA>` |
| Unresolved athletic record conflicts | `qf_unresolved_record_conflict` | 4 team-seasons (3 football, 1 basketball) | primary kept; alternative records summarized as a labelled variant |
| Exceptional circumstance / short season | `qf_exceptional_circumstance`, `qf_short_season` | 3 team-seasons | computed and flagged |
| Lightridge 2021-22 enrollment discrepancy | `nces_grades_9_12_likely_incomplete_flag` | 1 school-year | labelled variant without the row |
| TJ SOL published rate vs counts | `*_sol_rate_count_discrepancy_flag` | 4 test rows in 3 school-years | published rate kept |
| County- and district-level economics | `county_*`, `district_*` | 20 area-years | both bases reported (§3) |
| No FRPL measure | n/a | n/a | D6: deferred |
| Repeated school observations | n/a | 59 schools × 4 years | describe at school-year level; cluster by school later |
| Restricted redistribution | n/a | VDOE and athletic variables | local-only outputs |

**Missingness types.** Every gap falls into one of three groups:

- not applicable: no program, no postseason games, no graduating class, a statistic defined for the other sport only, or a complete composite already existing;
- missing within the applicable population: TJ's partial football records, and the 16 complete math composites that are unavailable because a component test is suppressed;
- deliberately absent: FRPL and football points.

No suppressed value was reconstructed. In particular, ED total − full-time is never computed, and censored SOL rates keep only their published bounds.

**Results flagged for review** (rule-based screens; `review_flags.csv`; not an outlier analysis):

- No percentage lies outside 0-100 and no count is negative.
- **Skewed distributions.** The ED share, the Asian / Black / Hispanic / American Indian shares and basketball postseason games are right-skewed. Graduation rate, reading SOL, basketball regular-season games and football postseason win % are left-skewed. For these, prefer the median and IQR.
- **Boundary seasons.** Some football teams have winless or unbeaten full seasons (counts are local). They are legitimate values, but they bound the outcome scale.
- **Fewest games.** The football team-season with the fewest games is a flagged partial TJ record. The basketball team-seasons with the fewest games are verified full seasons and should be checked in 4.5.
- **Basketball postseason.** Some basketball teams played no postseason game at all, not even a district tournament game, so their postseason win % is not applicable. Confirm in 4.5 that this reflects the district formats.
- **Small cells.** The partial math composite has only 16 rows. Alexandria City (4 school-years) and VHSL Class 3 (4 team-seasons per sport, a single school) give very unstable group statistics. In the local tables, the Class 3 group's football and basketball summaries point in opposite directions.
- **Math coverage.** Missing complete composites are concentrated in Prince William County, so the complete-composite sample under-represents that division (as documented in Phase 3).
- **Win % below 50.** The unweighted mean win % is below the pooled percentage for both sports. This follows from postseason games (§6) and is not an error.

These are descriptive observations only. No difference between groups is interpreted as a causal effect.

---

## 9. Local-only numerical outputs (`data/processed/analysis/descriptive/`)

| File | Content |
|---|---|
| `sample_structure.csv`, `sample_composition.csv` | design counts; schools, school-years and team-seasons by division, year and sport |
| `outcome_availability_by_sport.csv` | outcome counts by status |
| `continuous_descriptives.csv` | the twelve statistics plus applicability counts for all 40 registry rows |
| `area_level_economic_descriptives.csv` | SAIPE variables on both bases |
| `categorical_frequencies.csv` | frequencies and proportions |
| `unit_of_observation_demo.csv` | single versus double counting |
| `grouped_summaries.csv` | by division, year, sport and VHSL class |
| `win_pct_weighting_comparison.csv`, `ed_weighting_comparison.csv` | unweighted versus weighted figures |
| `tj_sensitivity_comparison.csv` | primary versus TJ-excluded |
| `data_quality_flags.csv`, `review_flags.csv` | limitations and screens |
| `validation_results.csv` | 45 checks |

All are matched by the `data/processed/` rule in `.gitignore` (verified with `git check-ignore`).

---

## 10. Validation (45/45 checks passed)

The checks confirm that:

- the inputs are unchanged, both by SHA-256 before and after and by comparing the in-memory tables with a fresh read;
- the design counts hold: 59 schools, 5 divisions, 4 years, 2 sports, 236 and 472 rows, and a balanced panel;
- the keys are unique;
- the repeated school-level columns are identical in both panels;
- the sample flags are intact;
- the definitions are intact: win % formula, ED formula, math composite, D5 size controls, demographic shares summing to 100, and TJ football full-season `<NA>`;
- no complete and partial math composite are both filled;
- every outcome on the no-program row is `<NA>`;
- no stored value lies outside its applicable population;
- the counts reconcile: nonmissing + missing + not applicable = rows for every statistic, the grouped counts add up to the panel totals, and the usable counts equal the Phase 3 effective sample sizes for both samples;
- the SAIPE variables are constant within area-years;
- every output key is unique;
- all outputs are git-ignored.

The notebook was executed successfully from a scratch copy outside the repository (with `NOVA_PROJECT_ROOT` set). The repository copy has no outputs or execution counts.

---

## 11. Implications for Sections 4.2-4.5 and modelling

- **4.2 (socioeconomic comparisons).**
  - Use the school-year panel for school characteristics and the athletic panel within sport.
  - The right skew of the ED share argues for groups defined by quantiles or medians, not by the mean.
  - Report the D2 flagged-row sensitivity.
- **4.3 (correlations).**
  - The skewed variables and the bounded percentages suggest reporting rank (Spearman) correlations beside Pearson.
  - Correlations with the SAIPE variables rest on only 20 distinct area-years.
- **4.4 (geography and time).** The very unequal division sizes (1 to 25 schools) and the ED reporting shifts must be considered before any year-to-year comparison.
- **4.5 (outliers).** Start from the review flags: boundary seasons, short basketball seasons, teams with no postseason, the Class 3 school, TJ, Lightridge 2021-22 and the ED large-change rows.
- **Models.**
  - The maximum n is 231 for football and 236 for basketball, and 220 for any model with the complete math composite.
  - The joint n of each specification will be smaller and must be reported.
  - Model within sport, or include sport effects.
  - Cluster standard errors by school.
  - Division × year fixed effects absorb all SAIPE variables.
  - Treat the two very small demographic groups with care when validating the White reference category (D4).
