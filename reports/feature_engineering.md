# Feature Engineering (Section 3.4)

**Project:** Socioeconomic Disparities in Northern Virginia High School Athletics
**Completed:** 2026-12-22. **Notebook:** `notebooks/01_data_cleaning.ipynb`, cells 240-296 (0-based index; Section 3.4 starts at the `<!-- section-3.4-start -->` marker).
**Scope:** 59 schools, 2021-22 to 2024-25, football and boys' varsity basketball: 236 school-years and 472 school-year-sports. The primary sample includes Thomas Jefferson (TJ). The sensitivity sample has 58 schools and 464 athletic rows.

Sections 3.1-3.3 were not changed: the first 240 notebook cells are byte-identical to the previous version. The notebook runs top to bottom without errors (`jupyter nbconvert --execute`). It is saved **without outputs** because the VDOE and athletic data are restricted.

---

## 1. Outputs

| File | Rows | Unit | Contents |
|---|---|---|---|
| `data/processed/features/athletic_features.csv` | 472 | school-year-sport | win percentages, games, postseason, championships, alternatives, quality flags |
| `data/processed/features/enrollment_features.csv` | 236 | school-year | VDOE vs NCES enrollment, chosen size control and alternative, grade-span flags |
| `data/processed/features/socioeconomic_features.csv` | 236 | school-year | economically disadvantaged (ED) share with numerator, denominator and shift flags |
| `data/processed/features/demographic_features.csv` | 236 | school-year | seven NCES race/ethnicity counts and shares, sum checks |
| `data/processed/features/academic_features.csv` | 236 | school-year | graduation, reading SOL, math SOL components and composites |
| `data/processed/features/county_economic_features.csv` | 20 | county-estimate year | SAIPE income (nominal and constant 2024 dollars), poverty rates, CIs |
| `data/processed/features/district_economic_features.csv` | 20 | division-estimate year | SAIPE school-age child poverty share |
| `data/processed/features/school_geography_flags.csv` | 59 | school | IDs, both geographies, 2024-25 coordinates, TJ and sample flags, names and aliases |
| `features/feature_validation.csv`, `feature_coverage.csv`, `feature_column_types.csv`, `effective_sample_sizes.csv`, `enrollment_source_comparison.csv`, `ed_division_year_shares.csv`, `football_bracket_team_games.csv` | | | checks, coverage, column types (read tables back with these types) and audit trails |
| `reports/engineered_variable_dictionary.csv` | 272 | variable | 141 engineered variables plus 131 carried columns; the `approved_decision` column records decisions D1-D5 on the 24 affected variables |
| `data/raw/economic_sources/bls_cpi_u/` | 4 | calendar year | CPI-U annual averages, the raw API response and `PROVENANCE.md` (new supplementary reference) |

All of `data/processed/` stays git-ignored (checked with `git check-ignore`: all 15 feature files are ignored). The CPI files are public-domain U.S. government data and are **not** ignored. The substantive tables stay **separate**; integrating them is Section 3.5.

---

## 2. Athletic performance features (§3.4.1, cells 243-254)

### Definitions

| Variable | Formula | Role |
|---|---|---|
| `games_played` | W + L + T | denominator |
| `overall_win_pct` | 100 × (W + 0.5T) ÷ (W + L + T), **full-season records only** | **primary dependent variable** |
| `overall_win_pct_observed` | same formula, every row with a published record (includes TJ's partial records) | descriptive / sensitivity |
| `regular_season_win_pct` (`_observed`) | same formula on the regular-season record | **alternative dependent variable** |
| `postseason_win_pct` | 100 × postseason W ÷ postseason games; undefined when 0 games | secondary outcome |
| `vhsl_playoff_*`, `district_tournament_*` | VHSL region/state games vs district-tournament games (basketball only) | secondary |
| `playoff_qualified` | 1 = played at least one VHSL region/state game | secondary |
| `district_champion`, `region_champion`, `state_champion` | basketball: NOVA Hoops `(d)/(r)/(s)` markers; football: winner of `region_round_3` / `state_final` | secondary |
| `furthest_playoff_round_number` | football: 0 = did not qualify … 5 = state final | secondary (football) |

**Ties.** These were verified, not assumed. Every collected row reports T = 0. For basketball this is a structural zero, because games cannot be tied. For football it is the published W-L-**T** column of the Hatfield ratings report, and VHSL football uses overtime. Gainesville's no-program row has T = `<NA>`, not 0.

**Season scope.**

| Sport | Regular season | Postseason | Games |
|---|---|---|---|
| Football | VHSL-rated games (Hatfield final-week ratings) | VHSL region + state playoffs | shorter season |
| Basketball | standings minus tournament games (includes holiday tournaments) | **district tournament** + VHSL region + state | longer season (roughly twice as many games) |

Postseason games are earned by winning and are played against strong opponents. The overall percentage therefore partly rewards success twice, which is why the regular-season percentage is kept as the alternative. Basketball's postseason also includes district tournaments, which football does not have. Compare the two sports within sport, or with sport effects.

**Championships and rounds.**

- Football region and state champions and the furthest round come from the Hatfield bracket file. They are matched with the same alias table and class/region rule used in Section 2.4 (`scripts/athletics_common.py`).
- **Validation:** the bracket's scored games reproduce playoff W+L for 235/235 football rows. They also reproduce playoff W for 235/235, and "appears in a bracket" equals `playoff_qualified` for 235/235.
- Totals over the four years match the Section 2.4 checks (basketball district, region and state champions; football region and state champions) (exact values withheld pending redistribution permission).
- Football district titles are not observed, so they are `<NA>`.
- A furthest round for basketball was **not** derived, because the game-log tournament headings were rated "use with caution" in Section 2.4.

### Partial, undefined and conflicting records

| Case | Rows | Treatment |
|---|---|---|
| Gainesville football 2021-22 (no varsity program) | 1 | games and every percentage `<NA>` (`undefined_no_varsity_program`); row kept |
| TJ football (partial VHSL-rated schedule) | 4 | `overall_win_pct` and `regular_season_win_pct` are `<NA>` (`partial_record_not_full_season`). The partial value is kept in `*_observed` with `record_scope = partial_vhsl_rated_games_only`. **It is never presented as a full-season percentage.** |
| Hayfield 2024-25, Stone Bridge 2023-24 and 2024-25 (football: ratings vs bracket) | 3 | primary record kept. The bracket's regular season is kept as `alt_regular_season_*`, and alternative overall = alternative regular season + the same playoff games |
| South Lakes 2024-25 (basketball: NOVA Hoops vs FFXnow, whose report implies two fewer wins) | 1 | primary kept. `alt_overall_*` = the FFXnow-implied record, parsed from `independent_crosscheck_sample.csv`. No alternative regular-season split exists |
| Exceptional circumstance (Hayfield, Fairfax 2024-25), short season (Freedom-Woodbridge 2024-25) | 2 + 1 | percentages computed and flagged |

`record_quality` counts: 461 `verified_full_season` (226 football, 235 basketball), 4 `unresolved_conflict_alternative_kept`, 4 `partial_record`, 1 `exceptional_circumstance`, 1 `short_season_complete_record` and 1 `no_varsity_program`. Every Section 3.3 `qf_*` flag is carried unchanged; they remain the authoritative flags. No football points were added: `points_status` is still `not_collected_no_permitted_source`.

**Note for Section 4.** The primary sample includes TJ, but TJ football has no full-season win percentage. A football model of `overall_win_pct` therefore has 231 rows. Including TJ football's partial record would be a separate, labelled sensitivity choice. TJ basketball (4 rows) is complete.

---

## 3. Enrollment: source comparison and choice (§3.4.2, cells 255-262)

| Measure | Definition | Coverage |
|---|---|---|
| VDOE `enrollment_total_count` | fall membership (VDOE: as of 30 September; the date is not printed in the file), FT + PT, all grades | 236/236 |
| NCES total students | all students excluding adult education, all grades offered | 236/236 |
| NCES grades 9-12 | students in grades 9-12 | 236/236 |
| VDOE grade-level workbook | grade rows + school total | **2024-25 only**: cross-check only, never used to fill earlier years |

**Findings**

- VDOE ≥ NCES in every row, usually by 3-5 students. Part-time students explain only part of this gap, and its cause is not documented.
- The three grades 7-12 secondary schools (Hayfield, Lake Braddock and Robinson) include their grade 7-8 students in their totals, so total enrollment substantially overstates their athletic population.
- At the other schools, NCES total minus grades 9-12 is either 0 or a small preschool program. The 2024-25 workbook's PK rows confirm this, including for Prince William schools that NCES lists as starting at grade 9.
- The workbook (2024-25) totals equal the VDOE CSV totals for 58 of 59 schools. The exception is Lake Braddock (a one-student difference, already known). The workbook's grades 9-12 sums slightly exceed NCES grades 9-12.
- **Lightridge 2021-22.** NCES lists grades 9-11; VDOE reports a higher total and a complete cohort-2022 graduating class. The VDOE-minus-NCES gap is about the size of that senior class, while the gaps at the other schools that year are small. From 2022-23 on, the two sources agree almost exactly (exact values withheld pending redistribution permission). **Inference (unverified):** NCES's 2021-22 record omits a real 12th grade. Both values are kept, and `enrollment_source_conflict_flag` and `nces_grades_9_12_likely_incomplete_flag` are set. The flag rule is |VDOE − NCES| > 50, and only this row meets it.

**Decision** (one rule for all schools and years; no averaging; no picking a source school by school):

| Purpose | Primary | Alternative kept |
|---|---|---|
| ED share denominator | VDOE total enrollment (same collection as the ED count) | VDOE full-time enrollment |
| **Athletic school-size control** | **NCES grades 9-12** (`athletic_size_control_enrollment`): the students eligible for high-school varsity athletics, and the closer match to the VHSL enrollment basis | VDOE total enrollment (`athletic_size_control_alternative`) |
| Demographic share denominator | NCES total students (same record as the race counts) | n/a |

---

## 4. Economically disadvantaged share (§3.4.3, cells 263-267)

`econ_disadvantaged_pct = 100 × econ_disadvantaged_total_count ÷ vdoe_enrollment_total_count`. Numerator and denominator are both kept. A full-time-only version, `econ_disadvantaged_ft_pct`, is kept as an alternative.

**Compatibility and join.** Both counts are VDOE Fall Membership exports at record level "School", for the same school-years, IDs and FT/PT structure. The join was run with `validate="one_to_one"`:

- 236 of 236 rows matched, with **0 unmatched** on either side and 0 duplicate keys.
- ED ≤ enrollment holds in all 236 rows, for both the totals and the full-time counts.
- In 11 rows VDOE suppressed the small part-time ED count but published the total. The total is used, and the hidden part-time value is never derived.

Results: values span most of the 0-100 range across school-years (exact values withheld pending redistribution permission).

**Known reporting shifts (unresolved).**

| Flag | Rule | Result |
|---|---|---|
| `ed_division_shift_flag` | the division's study-school share changed by ≥ 3 points from the previous year | 7 of 20 division-years (69 school-years): Alexandria 2022-23 and 2024-25, Arlington 2022-23, Fairfax 2022-23, Prince William 2022-23 to 2024-25 |
| `ed_large_school_change_flag` | the school's own share changed by more than 15 points (the audit's threshold) | 7 school-years |

Every row also carries `ed_measurement_note`. The most plausible causes are direct certification including Medicaid, CEP rules and VDOE Memo #022-23, but the definition change is **not confirmed**. Division × year fixed effects absorb division-wide rule changes, while within-school designs are the most exposed. See audit §6a and `missing_values_and_duplicates.md` §5.4.

**Not interchangeable.** VDOE ED status, NCES free/reduced-price lunch (FRPL) eligibility and Census SAIPE poverty are different measures of different populations, and they are kept apart. **The collected NCES export has no FRPL columns**, so no FRPL indicator could be built. Adding one would require a new, documented NCES collection.

---

## 5. Demographic features (§3.4.4, cells 268-269)

`<group>_pct = 100 × NCES group count ÷ NCES total students (excl. adult ed.)`, for American Indian/Alaska Native, Asian, Black, Hispanic, White, Native Hawaiian/Pacific Islander and two or more races. Each count is kept next to its share.

- All 7 groups are present in all 236 rows, with no suppression in the study rows. A missing count would give `<NA>`, never 0.
- The groups sum **exactly** to the total in 236 of 236 rows, and the shares sum to 100 within floating-point error. Nothing was renormalized.
- There are 28 published zeros (2 American Indian/Alaska Native and 26 Native Hawaiian/Pacific Islander), which are kept as reported zeros.
- The universe is all grades the school offers, so it includes the small PK programs and grades 7-8 at the three secondary schools.
- The NCES column is labelled "Asian or Asian/Pacific Islander", but because NHPI is reported separately and the groups sum to the total, `asian_pct` covers Asian students only.
- **Multicollinearity:** the seven shares sum to 100. A regression with an intercept cannot include all seven, so one group must be omitted as the reference category.

---

## 6. Academic features (§3.4.5, cells 270-278)

**Graduation.** The published on-time rate, cohort size and graduate count are carried unchanged. The count-based rate matches the published rate within 0.005 points. Gainesville's 2022 cohort is `structurally_missing_no_graduating_class`, not 0%. Lightridge 2021-22 keeps `grade_span_source_conflict_flag`.

**SOL checks before aggregation:**

- 944 rows (236 × 4), one per school-year-test, with test names in the expected set.
- Subject matches test, and the test source is SOL, for all 944 rows.
- Of the 928 rows with both counts, pass ≤ total in all 928, and the published rate matches the counts within 0.01 points in 924.

**TJ rows whose published rate exceeds the count-based rate (4).** In each, the published pass and test counts imply a slightly lower rate than the published one (exact values withheld pending redistribution permission). All other published rates match the counts to two decimals, so two-decimal rounding cannot explain the difference. Rounding to a whole percent could, and so could a different pass definition; neither is confirmed. The published rate is kept, the count-based rate is computed, and `*_sol_rate_count_discrepancy_flag` is set. The composite measures use the counts.

**Measures:**

- **Reading:** `reading_sol_pass_rate_pct` (published) and `reading_sol_count_based_pct`.
- **Math, complete composite:** `math_sol_composite_pct = 100 × ΣP ÷ ΣN` over Algebra I, Geometry and Algebra II. It is filled **only** when all three components have both counts. This is a test-count-weighted, **test-level** rate, not a share of unique students.
- **Math, partial composite:** `math_sol_partial_composite_pct` is filled only when one or two components are suppressed. It carries `math_sol_components_list` and `math_sol_partial_available_test_count`, and it is never substituted for the complete measure.
- No documented policy makes any of the three tests non-applicable, so no exception was made. Censoring bounds and suppression flags are carried for each test. No suppressed count was reconstructed; for example, Gar-Field's pass count was not inferred from its published total and censored rate.

**Coverage (school-years):**

| Measure | Complete | Partial | Unavailable |
|---|---|---|---|
| Math SOL composite | 220 | 16 | 0 |
| Reading SOL | 236 | 0 | 0 |
| Graduation rate | 235 | n/a | 1 (Gainesville 2022, structural) |

The 16 partial school-years are TJ (Algebra I suppressed, 2022-23 to 2024-25), Loudoun Valley (Geometry, 2023-24 and 2024-25) and 11 Prince William school-years with Algebra II suppressed. TJ's Algebra I cell is probably small because most of its students complete Algebra I before high school (an inference, not confirmed), so its partial composite (Geometry + Algebra II) covers a different test mix.

---

## 7. Economic features (§3.4.6, cells 279-282)

**CPI-U reference data.**

- **Series:** BLS `CUUR0000SA0`, CPI-U, U.S. city average, all items, not seasonally adjusted, 1982-84 = 100.
- **Annual average:** the BLS `M13` value, which is the mean of the 12 monthly values. This was re-checked for each year.
- **Source:** BLS Public Data API v2, `https://api.bls.gov/publicAPI/v2/timeseries/data/CUUR0000SA0?startyear=2021&endyear=2024&annualaverage=true`, retrieved 2026-12-22T03:55:06Z with one request. Response status `REQUEST_SUCCEEDED`.
- **Values:** 2021 **270.970**, 2022 **292.655**, 2023 **304.702**, 2024 **313.689**.
- The raw response and its SHA-256 hash are kept in `data/raw/economic_sources/bls_cpi_u/`.

**Real income.**

- Formula: `real_2024 = nominal × CPI_2024 ÷ CPI_Y`. The factors are 1.1577, 1.0719, 1.0295 and 1.0000 for 2021-2024.
- The same positive factor is applied to the estimate, the margin of error and both 90% confidence bounds, so the real intervals still bracket the real estimates in all 20 rows.
- Nominal fields, published poverty rates, child poverty rates and their CIs and MOEs are kept unchanged.

**District child poverty share.**

- Formula: `saipe_relevant_child_poverty_share_pct = 100 × relevant children 5-17 in poverty related to the householder ÷ relevant children 5-17` (SAIPE district file).
- It is a model-based **area** estimate of school-age children in poverty.
- It is not a share of enrolled students, not individual student poverty and not the county child-poverty rate, whose universe is related children under 18.
- Census publishes no uncertainty for it.

County and division tables stay separate, at their own geographic units. Census's own constant-dollar tables use a different price index, so the real values here are not Census-published figures. The adjustment is national and ignores Northern Virginia's price level.

---

## 8. Geographic and sample flags (§3.4.7, cells 283-284)

`school_geography_flags.csv` (59 rows) keeps:

- NCES school and district IDs and the VDOE IDs;
- the **physical location** county FIPS (from the 2024-25 NCES county name) and the **division-assigned** county FIPS (the SAIPE key);
- 2024-25 latitude and longitude, as published text;
- `regional_selective_magnet` (TJ), `include_primary_sample` (59) and `include_tj_sensitivity_sample` (58);
- the canonical name, the source-convention name, former names and known aliases.

"Carter G. Woodson High School" is the canonical name, and `W. T. Woodson High School` / `Woodson High` are kept as aliases. No historical coordinates or student residential geography were constructed. TJ remains in every table. Every school-year and athletic feature table also carries the canonical name and the three sample flags.

---

## 9. Validation (§3.4.8, cells 285-288)

All 30 checks passed (`feature_validation.csv`):

| Check | Result |
|---|---|
| Percentages outside 0-100 | 0 |
| Zero or missing denominators that produced a value | 0 (undefined instead) |
| No-program row: games and percentages undefined | yes |
| Suppressed or structural cells turned into observed values (SOL rate, count-based or composite; graduation; hidden ED part-time) | 0 |
| Win % re-computed from an independent read of the raw athletic file | 472/472 match |
| Partial TJ records excluded from the primary win % but kept in `_observed` | 4/4 |
| Athletic quality flags carried unchanged | 472/472 |
| Alternative records retained | 4 |
| Partial math composites kept out of the complete measure | 16/16 |
| Athletic rows / unique keys / schools / TJ-sensitivity rows | 472 / 472 / 59 / 464 |
| School-year tables: 236 rows = 236 unique keys = the expected key set | 4/4 tables |
| Schools per table; geography rows; primary / sensitivity schools | 59; 59; 59 / 58 |
| Real CI brackets real estimate | 20/20 |
| Raw files (9), earlier processed files (36), supplementary inputs (3) unchanged (SHA-256) | all unchanged |
| Cleaned dataframes and crosswalk unchanged in memory | yes |
| Every feature-table column documented in the dictionary | 0 undocumented |
| Feature tables read back from CSV identically (with their column types) | 8/8 |

### Coverage of major features

| Feature | Non-missing / rows | Why missing |
|---|---|---|
| `overall_win_pct`, `regular_season_win_pct` | 467 / 472 (football 231, basketball 236) | 4 TJ partial, 1 no program |
| `*_win_pct_observed`, `games_played`, `playoff_qualified`, region/state champion | 471 / 472 | no program |
| `postseason_win_pct` | 342 / 472 (football 126, basketball 216) | no postseason games (undefined) |
| `furthest_playoff_round_number` | 235 / 472 | football only |
| `district_champion` | 236 / 472 | basketball only |
| `alt_overall_win_pct` | 4 / 472 | only documented conflicts |
| enrollment controls, ED shares, 7 demographic shares, reading SOL | 236 / 236 | n/a |
| `ed_pct_change_from_prior_year` | 177 / 236 | 2021-22 has no prior year in scope |
| `graduation_rate_pct` | 235 / 236 | Gainesville 2022 (structural) |
| `math_sol_composite_pct` / `math_sol_partial_composite_pct` | 220 / 16 of 236 | component suppression |
| real income, MOE, CIs; district poverty share | 20 / 20 each | n/a |

---

## 10. Remaining limitations

1. **ED comparability.** Possible identification-rule changes by division and year are flagged but unresolved. For the three secondary schools, the ED share covers grades 7-12.
2. **TJ.**
   - Its football records are partial, so it has no full-season percentage.
   - Its SOL math composite is partial in 3 years (Algebra I suppressed), and its 4 published-rate vs count discrepancies are unexplained.
   - It draws students regionally, and no residence-based measure exists.
3. **Four unresolved athletic conflicts.** The alternatives are stored, but neither source has been confirmed.
4. **Lightridge 2021-22.** The NCES grades 9-12 count probably omits the senior class. This affects the primary size control for one row. It is inferred, not verified.
5. **Outcome definition.** Overall win % includes postseason games, and the season structure differs by sport. The regular-season measure is the robustness check.
6. **SOL measures.** These are test-level, not student-level. The complete-composite sample under-represents Prince William and TJ (§11, D3). Course-taking (for example, Algebra I in middle school) changes who is tested. The 16 partial composites are not comparable with the complete composite.
7. **Economic variables.** These are area-level, not student-level. CPI-U is national. SAIPE district counts have no published uncertainty and can swing sharply. The real-income and poverty indicators are county or division values repeated across schools.
8. **Missing measures.** There is no FRPL measure, because it was not in the NCES export; further collection is deferred as a future extension (D6). Football points and football district titles are not available from permitted sources, and a basketball furthest round was not derived.
9. **VDOE provenance and redistribution permission** are still unrecorded, so the processed data stay local.

## 11. Approved methodological decisions (recorded 2026-12-22; notebook §3.4.10, cells 292-295)

These decisions set how existing variables will be **used**. They change no value and remove no observation, and no model was estimated. The notebook confirms that the master data still have 472 athletic rows, 4 × 236 school-year rows and 59 schools; that the 8 TJ athletic rows, 4 partial TJ football values, 236 ED values, 16 partial math composites, 7 demographic shares and the Lightridge flag are all retained; that the 9 raw files are unchanged (SHA-256); and that the 8 feature tables on disk equal the tables in memory.

**D1: Thomas Jefferson.**
- TJ stays in the master data and in the primary sample.
- Its 4 incomplete football outcomes are excluded from models that require a verified full-season win percentage: `overall_win_pct` and `regular_season_win_pct` are `<NA>` for them, with `record_scope = partial_vhsl_rated_games_only`.
- The observed partial results are kept separately in `*_observed`.
- The planned sensitivity analysis is run with and without TJ (59 vs 58 schools).

**D2: Economically disadvantaged reporting.**
- All reported values and both shift flags (`ed_division_shift_flag`, `ed_large_school_change_flag`) are kept.
- Planned specifications: (a) baseline; (b) division and year fixed effects; (c) division × year fixed effects where appropriate; (d) sensitivity analyses excluding flagged observations.
- Division × year fixed effects **absorb any explanatory variable that varies only at the division-year level**, for example the SAIPE division child-poverty share or county/division income. Such variables cannot be estimated in specification (c).
- The reporting-definition changes are **not** conclusively verified and are **not** corrected.

**D3: Math SOL.**
- The complete test-count-weighted composite (`math_sol_composite_pct`) is the primary academic performance measure.
- The partial composite (`math_sol_partial_composite_pct`) is used only in separately labelled sensitivity analyses. Suppression flags are kept, and nothing is imputed or reconstructed.
- **Sample composition differs.** The 16 partial school-years come from 7 schools: 11 in Prince William, 3 in Fairfax (all TJ) and 2 in Loudoun. They contain 3 of TJ's 4 school-years, and these schools are smaller on average (lower mean grades 9-12 enrollment). Their mean ED share is about the same. The complete-composite sample therefore under-represents Prince William and TJ.

**D4: Demographics.**
- All seven shares stay in the master data. They sum to 100, so all seven plus an intercept is perfectly collinear.
- When the full composition is entered, **White share is the planned omitted reference category**, subject to later validation.
- Each remaining coefficient is then the association of a 1-point higher share of that group with a correspondingly 1-point lower White share, holding the other groups fixed. It is a comparison with the reference group, not a stand-alone effect of that group.

**D5: Enrollment.**
- NCES grades 9-12 (`athletic_size_control_enrollment`) is the primary athletic school-size control.
- VDOE total enrollment (`athletic_size_control_alternative`) is kept for sensitivity analysis.
- The Lightridge 2021-22 discrepancy flag is retained.

**D6: FRPL.** FRPL data are not in the existing NCES export. Collecting them is deferred as a possible future extension, and no FRPL variable exists.

### Master rows vs effective sample sizes

Master row counts stay fixed. The effective sample size depends on the specification. The counts below are single-variable availability (`effective_sample_sizes.csv`); the final model n will be the joint availability of all variables in each specification.

| Measure | Master rows | Effective n, primary (59 schools) | Effective n, without TJ (58 schools) |
|---|---|---|---|
| Football `overall_win_pct` (verified full season) | 236 | 231 | 231 |
| Football `overall_win_pct_observed` (incl. TJ partial; labelled sensitivity only) | 236 | 235 | 231 |
| Basketball `overall_win_pct` | 236 | 236 | 232 |
| `math_sol_composite_pct` (complete, primary) | 236 | 220 | 219 |
| `math_sol_partial_composite_pct` (sensitivity) | 236 | 16 | 13 |
| `econ_disadvantaged_pct`, all reported | 236 | 236 | 232 |
| … excluding `ed_division_shift_flag` rows | 236 | 167 | 164 |
| … excluding either ED flag | 236 | 164 | 161 |
| `athletic_size_control_enrollment` | 236 | 236 | 232 |

## 12. Readiness for Section 3.5

All feature tables are built, validated and saved separately, with matching keys: `nces_school_id` + `school_year` (+ `sport` for athletics), `division_county_fips` + `estimate_year`/`school_year` for county economics, and `nces_district_id` + `school_year` for district economics. Every numerator, denominator, status and flag travels with its feature, and the sample flags are on every table.

The open decisions from the first version of this report (TJ football, ED strategy, partial math, demographic reference category) are now settled by D1-D6 (§11). What remains for Section 4 is validating the planned specifications, for example the choice of White share as reference category.

Section 3.5 has **not** been started.
