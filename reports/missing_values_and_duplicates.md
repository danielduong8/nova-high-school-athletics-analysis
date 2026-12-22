# Missing Values and Duplicates (Section 3.3)

**Notebook:** `notebooks/01_data_cleaning.ipynb`, Section 3.3 (cells 3.3.0-3.3.9). The repository copy is saved without outputs because the VDOE and athletic data are restricted.
**Inputs:** the standardized tables and the school crosswalk from Section 3.2.
**Outputs:** cleaned working tables and logs in `data/processed/cleaned/` (git-ignored).
**Date:** 21 Dec 2026.

Section 3.3 converts the standardized text values to numbers and gives every cell a status that records its meaning. It also flags known data-quality issues, checks valid ranges and duplicates, and sets the missing-data policy.

Nothing was imputed, zero-filled or deleted. No percentages, win percentages, poverty rates or composite SOL measures were created, and no datasets were merged.

---

## 1. Outputs

| File (in `data/processed/cleaned/`) | Contents |
|---|---|
| `vdoe_total_enrollment.csv`, `vdoe_econ_disadvantaged.csv`, `vdoe_graduation.csv`, `vdoe_sol_results.csv`, `vdoe_grade_enrollment.csv`, `nces_school_year.csv`, `nces_school_static.csv`, `athletic_performance.csv`, `saipe_county_economics.csv`, `saipe_district_economics.csv` | Cleaned working tables: same rows as Section 3.2, numeric measures, plus status and flag columns |
| `cleaned_column_types.csv` | Type of every column. Use it when reading the tables, so identifiers stay text and counts stay nullable integers (the notebook's `read_cleaned()` does this) |
| `cleaning_log.csv` | One row per cell that is not an ordinary number: VDOE tokens and blanks, plus athletic structurally missing and not-collected cells (891 cells), each with its key, `raw_row_number`, original text and status |
| `conversion_rules.csv` | Parsing rule, stored type, scale and counts for each converted column |
| `token_meanings.csv` | Each source token or empty-cell convention, with its status and documentation |
| `missingness_before.csv`, `missingness_after.csv` | Missingness profiles before and after cleaning |
| `range_check_results.csv`, `range_check_flagged_rows.csv` | 67 range and consistency rules, and the rows they flagged |
| `duplicate_check_results.csv` | Exact and unit-key duplicate checks for each table |
| `athletic_quality_flags.csv` | The athletic rows that carry any `qf_*` flag, with conflict details |
| `sol_suppressed_rows.csv` | The 16 suppressed SOL rows (token pattern only) |
| `missing_data_policy.csv`, `selection_bias_examples.csv` | Policy statements, and what complete-case deletion would remove |

Rows: 236 in each school-year table (total enrollment, ED, graduation, NCES), 944 SOL school-year-tests, 472 athletic school-year-sports, 313 grade-level rows (2024-25 only), 59 static NCES rows, and 20 county-years and 20 district-years of SAIPE data. These are exactly the Section 3.2 row counts.

---

## 2. What a missing cell can mean

Each assessed cell has exactly one status. The statuses fall into these groups:

| Group | Status | Source token or convention | Meaning |
|---|---|---|---|
| value | `reported` | number | Ordinary published value |
| genuine zero | `reported_zero` | `0`, `0.00%` | The source published zero (for example 0 wins in a completed season) |
| suppressed / censored | `suppressed_small_cell` | VDOE `<` | Withheld to protect a small group. A true value exists (not zero). The threshold is not stated in the exports |
| | `censored_below_50` / `censored_above_50` | VDOE `<50` / `>50` | SOL pass rate withheld, but its side of 50 is published |
| | `suppressed_quality` | NCES `‡` | Below NCES quality standards (none in study rows) |
| missing | `not_reported_blank` | VDOE empty part-time count; NCES `–` | No value given. **Not assumed to be zero** |
| | `not_collected` | empty football points | No permitted source; not collected |
| not applicable / structural | `not_applicable_by_design` | empty sport-specific field; NCES `†` | The field cannot apply (basketball-only fields on football rows; bracket fields for teams without a playoff game) |
| | `structurally_missing` | empty record on the `no_varsity_program` row | The team did not exist, so no record can exist |
| annotation | `no_annotation` | empty note or flag | Nothing to note; not missing data |
| invalid / unexpected | `unexpected_value_review` | anything else | Reported for review (**none found**) |

Sources for the token meanings: `reports/data_dictionary.csv` (`missing_value_encoding`), audit §2, the NCES ELSI legend (`data_sources.md`), and `athletic_data_quality.md` §4 and §5.4.

---

## 3. Missingness before cleaning

All 223 standardized columns were profiled; 171 of them are completely filled. Identifiers, names, school years, coordinates, the NCES counts, the grade-level counts and all Census SAIPE values have no empty cells or tokens.

**VDOE columns with empty cells or tokens:**

| Dataset | Column | Rows | Not a value | % | Empty | `<` | `>50` | `<50` |
|---|---|---|---|---|---|---|---|---|
| total enrollment | `enrollment_part_time_count` | 236 | 116 | 49.2 | 116 | 0 | 0 | 0 |
| econ. disadvantaged | `econ_disadvantaged_part_time_count` | 236 | 233 | 98.7 | 222 | 11 | 0 | 0 |
| graduation | `graduation_rate_pct`, `cohort_student_count`, `on_time_graduate_count`, `dropout_rate_pct` | 236 | 1 each | 0.4 | 0 | 1 each | 0 | 0 |
| SOL | `sol_pass_count` | 944 | 16 | 1.7 | 0 | 16 | 0 | 0 |
| SOL | `sol_total_count` | 944 | 14 | 1.5 | 0 | 14 | 0 | 0 |
| SOL | `sol_pass_rate_pct` | 944 | 16 | 1.7 | 0 | 0 | 13 | 3 |
| grade workbook | `grade_level` | 313 | 59 | 18.8 | 59 | 0 | 0 | 0 |

The empty `grade_level` cells are the 59 **school-total rows**, one per school; they are not missing grades (§5.5).

**Athletic columns with empty cells** (472 rows):

| Column type | Columns | Empty cells |
|---|---|---|
| Core record (wins, losses, ties, district, regular-season, postseason and playoff parts, class/region/district, record type, source fields) | 22 | 1 each: the Gainesville 2021-22 no-program row |
| Football points (`points_for`, `points_against`) | 2 | 236 each: every football row |
| Basketball-only (`log_*`, `standings_*`, `record_check`) | 10 | 236 each: every football row |
| Football bracket (`bracket_regular_season_record`, `regular_season_record_conflict`) | 2 | 346 each: basketball rows and football teams without a playoff game |
| Annotations (`notes`, `record_consistency_flag`, `exceptional_circumstance`, `novahoops_flags`, `playoff_region_from_brackets`, `unscored_lines_in_log`) | 6 | 152-470 each |

### Where the missingness is concentrated (not random)

| Pattern | Evidence | What it implies |
|---|---|---|
| SOL suppression is concentrated by division and test | 11 of 16 rows are Prince William **Algebra II**; 3 are Thomas Jefferson **Algebra I**; 2 are Loudoun Valley **Geometry**. There are none in English Reading and none in 2021-22. Only 7 schools are affected | Suppression depends on how few students took a test, and possibly on the value itself: **not missing at random** |
| Graduation | 1 row: Gainesville cohort 2022, a first-year school | Structural |
| ED part-time `<` | 11 rows (Prince William 5, Fairfax 4, Loudoun 2) | A minor field; the ED **total** count is complete in all 236 school-years |
| Part-time blanks | Spread evenly across years (27-30 per year in total enrollment) | Reflects VDOE reporting of part-time students |
| Football record | 1 row (Gainesville 2021-22) | Structural |
| Points | All 236 football rows, 0 basketball rows | Depends entirely on sport (not collected) |

---

## 4. Numerical conversion rules

| Rule | Pattern accepted | Treatment | Stored as |
|---|---|---|---|
| `count` | `1234` or `1,234` (commas only in correct thousands positions) | Remove commas | `Int64` (nullable integer) |
| `percent_sign` | `12.34%` | Remove `%`; value kept on the **0-100 scale** | `float64` |
| `decimal` | `12.34` | Kept on the **0-100 scale** | `float64` |

* Whitespace is stripped first and counted. There were 0 such cells.
* Known tokens become `NaN` with their status. **No token becomes 0.**
* Any other text is reported as `unexpected_value_review`. There were **0** such cells. `pd.to_numeric(errors="coerce")` was deliberately not used, because it would silently turn unexpected text into `NaN`.
* Exactness: every converted number equals its original digits exactly (checked with `Decimal`).
* Identifiers (NCES IDs, state school IDs, zero-padded VDOE IDs, FIPS codes, `cohort_year`) and coordinates stay **text**, unchanged.
* Census SAIPE values were already numeric and complete. They were verified, not converted. Incomes are nominal dollars; `poverty_rate` and `child_poverty_rate` and their bounds are on the 0-100 scale.
* Athletic game counts that are whole numbers (26 columns) were changed from decimals such as `10.0` to `Int64`; nothing was rounded. `standings_ppg` and `standings_ppga` remain decimals.

**Converted columns:** 23.

| Dataset | Columns | Converted cells | Commas removed | `%` removed | Token or blank |
|---|---|---|---|---|---|
| total enrollment | full-time, part-time, total counts | 592 | 464 | 0 | 116 |
| econ. disadvantaged | full-time, part-time, total counts | 475 | 134 | 0 | 233 |
| graduation | rate, cohort, graduates, dropout rate | 940 | 4 | 470 | 4 |
| SOL | pass count, total count, pass rate | 2,786 | 26 | 0 | 46 |
| grade workbook | enrollment count | 313 | 0 | 0 | 0 |
| NCES | 9 enrollment and race/ethnicity counts | 2,124 | 0 | 0 | 0 |

**Companion columns** (added only where a column has a non-numeric cell): `enrollment_part_time_count_status`, `econ_disadvantaged_part_time_count_status`, the four graduation `*_status` columns, and the three SOL `*_status` columns. Every other converted column is entirely `reported`/`reported_zero` (recorded in `missingness_after.csv`).

---

## 5. Specific known issues

### 5.1 The 16 suppressed SOL rows

| School | Division | Test | Years | Pass count / total / rate |
|---|---|---|---|---|
| Thomas Jefferson | Fairfax | Algebra I | 2022-23, 2023-24, 2024-25 | `<` / `<` / `>50` |
| Loudoun Valley | Loudoun | Geometry | 2023-24, 2024-25 | `<` / `<` / `>50` |
| Brentsville District | Prince William | Algebra II | 2022-23, 2023-24, 2024-25 | `<` / `<` / `>50` |
| Unity Reed | Prince William | Algebra II | 2022-23, 2023-24, 2024-25 | `<` / `<` / `>50` |
| Freedom (PWCS) | Prince William | Algebra II | 2022-23 | `<` / `<` / `>50` |
| Freedom (PWCS) | Prince William | Algebra II | 2023-24 | `<` / `<` / `<50` |
| Potomac | Prince William | Algebra II | 2023-24 | `<` / `<` / `>50` |
| Gar-Field | Prince William | Algebra II | 2023-24, 2024-25 | `<` / **published** / `<50` |

Treatment:

* All suppressed cells are `NaN` with status, never 0. `sol_suppressed = True` marks the 16 rows.
* The censoring is kept as bounds: `sol_pass_rate_pct_lower_bound`/`_upper_bound` are 0/50 for `<50` and 50/100 for `>50`, filled only on these rows. VDOE does not say on which side exactly 50 falls, so the bounds are approximate at 50.
* **No reverse engineering.** For the two Gar-Field rows, a pass count could in principle be narrowed from the published total and the censored rate. This was not done.
* Building a math measure from these tests is deferred to modelling.

### 5.2 Gainesville High, graduation cohort 2022

All four measures are `<`. NCES shows that Gainesville was new in 2021-22 (status `3-New`) and offered grades 9-11 only. The status stays `suppressed_small_cell`, because the token means a small cell and students without a 12th grade can still be assigned to a cohort. The row also gets `no_graduating_class_flag = True` and a `structural_note`: the measure is **substantively not applicable**, not a low or zero rate. It is the only graduation row with any suppressed value.

**New finding: Lightridge High (Loudoun), 2021-22.** NCES also lists grades 9-11 only for that year. Yet VDOE publishes a complete cohort-2022 graduation record, with a cohort much smaller than the following year's. VDOE's enrollment that year is also higher than NCES's by roughly the size of that cohort (exact values withheld pending redistribution permission). The likeliest explanation is that NCES left out a small first senior class, but this is **unverified**. Values are kept, and the row carries `grade_span_source_conflict_flag = True`. This matters for the choice between VDOE and NCES enrollment.

### 5.3 Athletic data

| Flag (boolean, `athletic_performance`) | Rows | Treatment |
|---|---|---|
| `qf_no_varsity_program` | 1 (Gainesville football 2021-22) | Row kept. Record = `structurally_missing`; `outcome_status = structurally_missing_no_varsity_program` |
| `qf_partial_vhsl_schedule` | 4 (TJ football, all years) | Kept. Records cover VHSL-rated games only (4-7 games) |
| `qf_bracket_record_conflict` | 3 (Hayfield 2024-25; Stone Bridge 2023-24, 2024-25) | Ratings-report regular season kept; bracket value shown in `qf_conflict_detail` |
| `qf_external_source_conflict` | 1 (South Lakes basketball 2024-25) | NOVA Hoops record kept. FFXnow's report before the state final implies a final record with two fewer wins (exact values withheld pending redistribution permission). Read from `independent_crosscheck_sample.csv` |
| `qf_unresolved_record_conflict` | 4 (the two rows above combined) | **Unresolved; neither source is chosen** |
| `qf_exceptional_circumstance` | 2 (Hayfield, Fairfax 2024-25; = `sensitivity_flag`) | Sensitivity analysis |
| `qf_unplayed_playoff_game` | 2 (same rows) | Walkover not counted as a game |
| `qf_short_season` | 1 (Freedom-Woodbridge 2024-25) | Kept |
| `qf_bb_standings_log_difference` | 70 basketball rows | Standings are the primary record; the game-log recount is secondary |

* **Zero versus unavailable:** 14 rows have a verified zero in wins or losses (13 football, 1 basketball). All are collected records with status `reported_zero`. The only empty record is the no-program row.
* **Ties** are 0 in every collected row. This is a published value: basketball games cannot be tied, and VHSL football uses overtime.
* **Football points** stay empty: `points_status = not_collected_no_permitted_source`. Basketball rows have `published_standings`.
* The original `record_consistency_flag` text is unchanged.

### 5.4 Economically disadvantaged counts: possible comparability problems

The counts are converted and **kept exactly as reported**. The audit (§6a) found division-wide shifts, and they are visible in the study-school totals: Fairfax ED counts rise each year while Prince William's fall, with little change in enrollment. A change in identification rules is the most plausible explanation: direct certification including Medicaid, CEP rules, and VDOE Memo #022-23. It is **not established**.

Consequences for later regressions:

1. **Attenuation:** measurement error in a predictor biases its coefficient toward zero. Error that differs by division can bias it in either direction.
2. **Fixed effects help:** division × year effects absorb rule changes that apply to a whole division in a given year. The ED coefficient then comes from differences *within* a division and year.
3. **Within-school designs are the most exposed:** school fixed effects rely on year-to-year change, which is the variation most affected.
4. **Robustness checks:** use an alternative poverty measure (SAIPE division indicators, or VDOE free/reduced-price meal reports if obtained), or exclude the division-years with the largest shifts.
5. **Report the caveat** with every ED result.

### 5.5 Enrollment

* `grade_row_type` separates the 59 `school_total` rows from the 254 `grade` rows. Each school has exactly one total, and **all 59 totals equal the sum of their grade rows**.
* Grades PK, 7, 8 and PG belong to secondary or combined schools; they are legitimate rows.
* The workbook (`data/raw/school_enrollment.xlsx`) is preserved locally and unchanged (SHA-256 verified). It covers 2024-25 only and was **not** used to fill earlier years.
* School-level enrollment is complete in both full-period sources: VDOE total count and NCES (236/236 each). The choice of enrollment control is deferred. Note the Lightridge 2021-22 difference (§5.2) and Lake Braddock 2024-25 (the workbook and CSV totals differ by one student; see the Section 3.2 report).

---

## 6. Valid ranges and internal consistency

67 rules were checked, each only on reported values; suppressed and structurally missing cells were skipped and counted. Failing rows are **flagged** in `range_check_flag`, never corrected.

| Dataset | Kind | Rules | Values checked | Skipped (not reported) | Violations |
|---|---|---|---|---|---|
| athletic | range | 15 | 6,595 | 485 | 0 |
| athletic | consistency | 4 | 1,648 | 240 | 0 |
| NCES | range / consistency | 9 / 2 | 2,124 / 472 | 0 | 0 |
| SAIPE county | range / consistency | 3 / 9 | 60 / 180 | 0 | 0 |
| SAIPE district | consistency | 1 | 20 | 0 | 0 |
| total enrollment | range / consistency | 3 / 2 | 592 / 472 | 116 / 0 | 0 |
| econ. disadvantaged | range / consistency | 3 / 3 | 475 / 697 | 233 / 11 | 0 |
| graduation | range / consistency | 4 / 3 | 940 / 705 | 4 / 3 | 0 |
| grade workbook | range | 1 | 313 | 0 | 0 |
| SOL | range | 3 | 2,786 | 46 | 0 |
| SOL | consistency | 2 | 1,856 | 32 | **4** |

Rules include:

* **Ranges:** counts ≥ 0, rates in [0, 100], VHSL class 1-6, `playoff_qualified` ∈ {0, 1}, basketball ties = 0.
* **VDOE counts:** total = full-time + part-time; graduates ≤ cohort; graduation + dropout ≤ 100; pass count ≤ tests taken; ED count ≤ enrollment for the same school-year (a check only; no merged table kept).
* **Rates against counts:** published graduation and SOL rates match their counts to within 0.01 points. The rate is computed inside the check only and is not stored.
* **NCES:** race/ethnicity counts sum to the total; grades 9-12 ≤ total.
* **Athletic:** wins = regular season + postseason; football postseason = playoffs; district games ≤ regular-season games; no playoff games unless qualified.
* **SAIPE:** lower ≤ estimate ≤ upper for each 90% interval; MOE = (upper − lower)/2; intervals symmetric; children in poverty ≤ children aged 5-17 ≤ total population.

**The one flagged rule:** 4 **Thomas Jefferson** SOL rows (Algebra II 2021-22, 2022-23 and 2023-24; English Reading 2021-22). In each, the published pass rate is higher than the rate implied by the published pass and test counts (exact values withheld pending redistribution permission). Every other comparable row matches to within rounding (median difference 0.003 points). The cause is undocumented and **unverified**: possibly a rounding or reporting convention, or a rate computed on a slightly different set of tests. Both values are kept.

---

## 7. Duplicates

| Table | Unit (key) | Rows | Exact duplicate copies | Rows sharing a key | Conflicting rows | Rows per school |
|---|---|---|---|---|---|---|
| total enrollment | school-year | 236 | 0 | 0 | 0 | 4 |
| econ. disadvantaged | school-year | 236 | 0 | 0 | 0 | 4 |
| graduation | school-year (+ rate type, cohort length) | 236 | 0 | 0 | 0 | 4 |
| SOL | school-year-test (+ subject, source) | 944 | 0 | 0 | 0 | 16 |
| NCES school-year | school-year | 236 | 0 | 0 | 0 | 4 |
| NCES static | school | 59 | 0 | 0 | 0 | 1 |
| athletic | school-year-sport | 472 | 0 | 0 | 0 | 8 |
| grade workbook | school-year-grade | 313 | 0 | 0 | 0 | 5.31 |
| SAIPE county | county-year (`county_fips` + `estimate_year`) | 20 | 0 | 0 | 0 | n/a |
| SAIPE district | district-year (`nces_district_id` + `estimate_year`) | 20 | 0 | 0 | 0 | n/a |

The exact-duplicate test ignores `raw_row_number`. **No rows were removed.** The repeated school IDs are legitimate: years, tests, sports and grades. The two separate Freedom High schools have different IDs. The four unresolved athletic conflicts are single rows with the competing value recorded, not duplicate rows.

---

## 8. Missingness after cleaning

Cells by status group, across all assessed columns:

| Table | Value | Genuine zero | Suppressed / censored | Missing | Not applicable / structural | Annotation empty |
|---|---|---|---|---|---|---|
| athletic | 18,249 | 3,325 | 0 | 472 | 3,074 | 2,256 |
| NCES school-year (counts) | 2,096 | 28 | 0 | 0 | 0 | 0 |
| SAIPE county | 240 | 0 | 0 | 0 | 0 | 0 |
| SAIPE district | 60 | 0 | 0 | 0 | 0 | 0 |
| econ. disadvantaged | 475 | 0 | 11 | 222 | 0 | 0 |
| grade workbook | 313 | 0 | 0 | 0 | 0 | 0 |
| graduation | 930 | 10 | 4 | 0 | 0 | 0 |
| SOL | 2,786 | 0 | 46 | 0 | 0 | 0 |
| total enrollment | 592 | 0 | 0 | 116 | 0 | 0 |

Notes:

* Athletic counts cover all 70 columns. Its "genuine zero" includes structural zeros such as ties and `sensitivity_flag = 0`.
* Athletic "not applicable / structural" = 3,052 not-applicable-by-design cells plus 22 structurally missing cells on the no-program row.
* NCES zeros: 2 American Indian/Alaska Native and 26 Native Hawaiian/Pacific Islander counts.
* Graduation zeros: 10 published dropout rates of 0.00%.

**Before versus after.** For all 23 converted columns, the number of missing values after cleaning equals the number of empty cells plus tokens before cleaning. No value was filled in and none was lost.

---

## 9. Missing-data policy

1. **No blanket mean or median imputation.**
2. **No replacing unknown or suppressed values with zero.**
3. **No complete-case deletion across the master research sample.**
4. **All expected combinations are preserved:** 236 school-years per table and 472 school-year-sports, including the no-program row and the suppressed SOL rows.
5. **Model-specific exclusions and sensitivity analyses are deferred to the modelling phase.** Each model will state which rows it uses and why.
6. Censoring information (`<50`/`>50`) is kept as bounds, for interval or censored-data methods.
7. Conflicts are flagged, never resolved by choosing a source arbitrarily. Robustness checks can drop `qf_*` or `range_check_flag` rows.

### Selection bias if rows are later excluded

| If a model required... | Rows lost | Concentrated in |
|---|---|---|
| all four SOL tests unsuppressed | 16 school-years | Prince William 11, Fairfax 3 (TJ), Loudoun 2 |
| an unsuppressed Algebra II result | 11 school-years | Prince William 11 |
| a graduation rate | 1 school-year | Gainesville 2021-22 |
| football points | all 236 football rows | every football row |
| a full football record | 5 football rows | TJ (4 seasons), Gainesville 2021-22 |

These exclusions are not random. Dropping suppressed SOL rows removes mostly Prince William schools, whose division ED share is higher than Loudoun's or Arlington's. It also removes TJ, the most selective school. Exclusion would therefore be related to the main predictor and could bias the estimated socioeconomic gradient. Any such exclusion must be explicit and tested with a sensitivity analysis.

---

## 10. Validation (notebook cell 3.3.9)

| Check | Result |
|---|---|
| 9 raw files unchanged (SHA-256) | 9/9 ✔ |
| Grade-level workbook preserved locally, unchanged | ✔ |
| Section 3.2 files unchanged (SHA-256; 10 standardized tables, crosswalk, name variants, workbook match log) | 13/13 ✔ |
| Section 3.1 and 3.2 dataframes and crosswalk unchanged (fingerprints) | ✔ |
| All 59 schools in every school-level table; IDs equal the crosswalk | ✔ |
| 236 rows in each school-year table; 944 SOL rows | ✔ |
| 472 athletic rows with 472 unique school-year-sport keys; no-program row kept | ✔ |
| TJ: 8 athletic rows; crosswalk `include_primary_sample = True`, `include_tj_sensitivity_sample = False`; samples 59 / 58 schools; 464 athletic rows in the sensitivity sample | ✔ |
| Geographic identifiers identical to Section 3.2 in all 10 tables; coordinates identical to the raw NCES text (59/59) | ✔ |
| Suppressed, missing or structural cells stored as 0 | **0** ✔ |
| Zeros in converted columns: before = after | ✔ |
| Every cleaned table read back from CSV with `cleaned_column_types.csv` is identical to memory | ✔ |
| All 22 output files git-ignored (`data/processed/`) | ✔ |

The notebook ran end to end from Section 3.1 through 3.3 with no errors. Executed copies were written to a scratch folder only; the repository notebook has no outputs.

---

## 11. Unresolved issues carried forward

1. **Four athletic record conflicts:** Hayfield 2024-25 and Stone Bridge 2023-24 and 2024-25 (ratings report vs bracket), and South Lakes 2024-25 basketball (NOVA Hoops vs FFXnow).
2. **TJ SOL published rates vs counts** (4 rows; §6), and **Lightridge 2021-22 grade span** (NCES vs VDOE; §5.2). Both are new in Section 3.3.
3. **ED comparability** across divisions and years (§5.4): the cause is plausible but unconfirmed.
4. **Decisions for Section 4 or later:** the enrollment control (VDOE vs NCES), the math SOL measure, and how censored SOL rows enter it.
5. Carried from earlier sections: TJ's partial football schedule and regional intake; the exceptional-circumstance rows; the VDOE redistribution permission (the data stay local).

## 12. Readiness for Section 3.4

The cleaned tables are ready. Every measure is numeric with documented units, every non-ordinary cell has a status, all quality flags are boolean, and the units, keys and sample flags are unchanged. Nothing in Section 3.4 has been started.
