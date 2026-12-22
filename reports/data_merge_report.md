# Data Merge Report (Section 3.5)

**Project:** Socioeconomic Disparities in Northern Virginia High School Athletics
**Completed:** 2026-12-22. **Notebook:** `notebooks/01_data_cleaning.ipynb`, cells 297-322 (0-based index; Section 3.5 starts at the `<!-- section-3.5-start -->` marker).
**Scope:** 59 schools, 5 divisions, 2021-22 to 2024-25, football and boys' varsity basketball: 236 school-years and 472 school-year-sports. Thomas Jefferson (TJ) is in the primary sample; the sensitivity sample has 58 schools.

Sections 3.1-3.4 were not changed: the first 297 notebook cells are identical to the previous version. The whole notebook (Sections 3.1-3.5) runs top to bottom without errors (`jupyter nbconvert --execute`). It is saved **without outputs** because the VDOE and athletic data are restricted.

**Status:** these are **intermediate** merged datasets for the Section 3.6 review. They are not yet approved for publication.

---

## 1. Outputs

All files are in `data/processed/merged/`, which is git-ignored with the rest of `data/processed/` (checked with `git check-ignore`: 13/13 files are ignored).

| File | Rows × columns | Unit of observation |
|---|---|---|
| `school_year_panel.csv` | 236 × 172 | school × school year |
| `athletic_panel.csv` | 472 × 236 | school × school year × sport |
| `school_locations.csv` | 59 × 16 | school |
| `merged_column_types.csv` | 424 | **schema:** one row per column per file, with dtype, measurement level, source table and source column |
| `merge_audit.csv` | 10 | one row per join |
| `merge_collisions.csv` | 30 | each shared column that was compared, and how it was resolved |
| `merge_missingness_checks.csv` | 1,096 | missing values before and after, per column per join |
| `merge_key_inventory.csv` | 10 | unit of observation and key checks of every input |
| `merge_value_comparison.csv` | 458 | each panel column compared with its source |
| `merge_validation.csv` | 42 | validation checks (all passed) |
| `location_checks.csv` | 13 | school-location checks (all passed) |
| `merged_effective_sample_sizes.csv`, `master_vs_usable_rows.csv` | 9, 4 | usable observations vs master rows |

### Reading the files back

Missing values are written as empty fields. Always read with the schema:

```python
schema = pd.read_csv("data/processed/merged/merged_column_types.csv")
types = schema[schema["file"] == "school_year_panel.csv"].set_index("column")["dtype"]
as_text = {c: "string" for c, t in types.items() if t in ("str", "string", "object")}
df = pd.read_csv("data/processed/merged/school_year_panel.csv", dtype=as_text,
                 keep_default_na=False, na_values=[""])
df = df.astype({c: t for c, t in types.items() if t not in ("str", "string", "object")})
```

This is the notebook's `read_merged()`. A plain `pd.read_csv()` would turn identifiers such as `division_county_fips` or `vdoe_division_id` into numbers and lose leading zeros. It would also read nullable counts as floats.

---

## 2. Join keys (§3.5.1, cell 301)

| Input table | Unit of observation | Unique key | Rows |
|---|---|---|---|
| `school_geography_flags` (feature) | school | `nces_school_id` | 59 |
| `school_id_crosswalk` (notes only) | school | `nces_school_id` | 59 |
| `socioeconomic_features` | school-year | `nces_school_id` + `school_year` | 236 |
| `enrollment_features` | school-year | `nces_school_id` + `school_year` | 236 |
| `demographic_features` | school-year | `nces_school_id` + `school_year` | 236 |
| `academic_features` | school-year | `nces_school_id` + `school_year` | 236 |
| `nces_school_year` (cleaned; 4 annual characteristics) | school-year | `nces_school_id` + `school_year` | 236 |
| `athletic_features` | school-year-sport | `nces_school_id` + `school_year` + `sport` | 472 |
| `county_economic_features` | county-year (SAIPE county = division-assigned county) | `county_fips` + `school_year` | 20 |
| `district_economic_features` | school-division-year | `nces_district_id` + `school_year` | 20 |

For every table the checks were:

- the row count equals the design;
- there are no duplicate or missing key values;
- every identifier is stored as pandas `string`;
- every identifier has the right format: 12-digit school ID, 7-digit district ID, `51xxx` FIPS, `YYYY-YYYY` year and the two sport codes;
- the school years are exactly the four study years;
- the SAIPE `estimate_year` equals the first year of `school_year`.

**School names are never used as join keys.** They are carried only as display and comparison data.

---

## 3. Merge order and results (§3.5.2-3.5.6, cells 303-313)

Every join was made with `audited_merge()`. That function checks the keys, compares any shared columns, runs `pd.merge(validate=..., indicator=True)`, and checks matching, row counts, missing values and data types. If any check fails it raises `MergeStop` instead of continuing.

| Step | Left | Right | Keys | Type | Cardinality | Rows before → after | Matched | Unmatched | Shared columns (identical) | Columns added |
|---|---|---|---|---|---|---|---|---|---|---|
| SY1 | school-year frame (59 × 4) | socioeconomic_features | school + year | left | 1:1 | 236 → 236 | 236 | 0 | 0 | 21 |
| SY2 | panel | enrollment_features | school + year | left | 1:1 | 236 → 236 | 236 | 0 | 7 | 18 |
| SY3 | panel | demographic_features | school + year | left | 1:1 | 236 → 236 | 236 | 0 | 8 | 19 |
| SY4 | panel | academic_features | school + year | left | 1:1 | 236 → 236 | 236 | 0 | 4 | 56 |
| SY5 | panel | nces_school_year (annual characteristics) | school + year | left | 1:1 | 236 → 236 | 236 | 0 | 0 | 5 |
| ST0 | school_geography_flags | crosswalk notes | school | left | 1:1 | 59 → 59 | 59 | 0 | 0 | 2 |
| SY6 | panel | static school attributes (ST0) | school | left | m:1 | 236 → 236 | 236 | 0 | 5 | 18 |
| EC1 | panel | county_economic_features | `division_county_fips` + year | left | m:1 | 236 → 236 | 236 | 0 | 0 | 25 |
| EC2 | panel | district_economic_features | `nces_district_id` + year | left | m:1 | 236 → 236 | 236 | 0 | 1 | 8 |
| AT1 | athletic_features | school_year_panel | school + year | left | m:1 | 472 → 472 | 472 | 0 | 5 | 165 |

In all 10 joins the right-hand table had no duplicate keys and no right-hand key went unused, so there was no identifier conflict with the research frame. No join created a suffixed (`_x`/`_y`) column, and no join changed a data type or a missing-value count beyond what the source implied (1,096 column checks, 0 unexpected).

**Shared columns.** 30 shared columns were found: canonical name, division, the three sample flags, the VDOE enrollment counts that the ED share uses as its denominator, the NCES grade span and total, and the district's division. Each one was compared row by row on the matched keys. All 30 were identical in every row. The left copy was kept and the right copy dropped. No column with differing values was ever coalesced. Two labels that look alike were **kept as separate columns** because they differ in letter case: `division_county_name` from the crosswalk ("Alexandria city") and the SAIPE `county_name` ("Alexandria City").

**Renamed columns (values unchanged).**

- The county economic columns carry a `county_` prefix, for example `county_median_household_income_real_2024` and `county_child_poverty_rate`. `county_fips` was renamed `division_county_fips`, which is what it is.
- The district columns carry a `district_` prefix, for example `district_saipe_relevant_child_poverty_share_pct`.
- The cleaned NCES `raw_row_number` is renamed `nces_school_year_raw_row_number`.
- The prefixes resolve real name clashes (`estimate_year`, `school_year_original`, `raw_row_number`) and keep the measurement level visible in each name. `merged_column_types.csv` maps every column back to its source table and source column.

---

## 4. What each panel contains

### `school_year_panel` (236 rows)

| Block | Source | Examples |
|---|---|---|
| Identity and samples | frame, geography | `nces_school_id`, `school_year`, `canonical_school_name`, `school_division`, `nces_district_id`, both FIPS codes, `regional_selective_magnet`, `include_primary_sample`, `include_tj_sensitivity_sample` |
| Economically disadvantaged | socioeconomic_features | counts, `econ_disadvantaged_pct`, full-time share, part-time suppression flag, `ed_division_shift_flag`, `ed_large_school_change_flag`, measurement note |
| Enrollment | enrollment_features | VDOE and NCES counts, grade-span flags, `athletic_size_control_enrollment` (NCES 9-12, primary) and `athletic_size_control_alternative` (VDOE total), Lightridge flags |
| Demographics | demographic_features | 7 counts and 7 shares, sum checks, universe |
| Academics | academic_features | graduation (reported and count-based) with statuses; reading and the three math SOL tests with counts, statuses, suppression flags and censoring bounds; complete and partial math composites in separate columns |
| Annual NCES characteristics | nces_school_year (cleaned) | `school_name_nces`, `agency_name_nces`, `school_type_nces` (all "Regular"), `start_of_year_status_nces` (one "3-New": Gainesville 2021-22) |
| Static school attributes | geography flags + crosswalk | VDOE IDs, source-convention and former names, aliases, physical and division geography, 2024-25 coordinates, `crosswalk_notes` |
| County economics | county_economic_features | nominal and real-2024 median household income with MOE and 90% CI, poverty and child-poverty rates with MOE and CI, CPI-U factors |
| District economics | district_economic_features | SAIPE population counts and the school-age child-poverty share |

### `athletic_panel` (472 rows)

All 71 athletic columns come first:

- overall and regular-season win percentages and their `_observed` partial versions;
- postseason, VHSL-playoff and district-tournament measures;
- playoff qualification, champions and the furthest round;
- the `alt_*` records;
- `record_scope`, `outcome_status`;
- all `qf_*` flags, `record_quality` and `raw_row_number`.

The 165 school-year columns follow.

### `school_locations` (59 rows)

| Requested field | Column |
|---|---|
| NCES school ID | `nces_school_id` |
| Canonical name | `canonical_school_name` ("Carter G. Woodson High School" for Woodson) |
| Division | `school_division`, `nces_district_id` |
| Physical location FIPS | `location_county_fips_2024_2025`, with name and source |
| Division-assigned economic FIPS | `division_county_fips`, with name |
| Latitude / longitude | `latitude`, `longitude` (published text, full precision) |
| Coordinate reference year | `coordinates_school_year` = `2024-2025` |
| TJ flag | `regional_selective_magnet` (and the two sample flags) |

---

## 5. Geography and area-level measures

- **Two geographies.** `location_county_fips_2024_2025` is where the building stands. `division_county_fips` is the county or city of the operating school division, and it is the key for the county economic indicators. They differ only for **Fairfax High**: it is physically in the City of Fairfax (51600) but operated by FCPS, so its economic values are Fairfax County's (51059). The notebook asserts this.
- **Area-level, not student-level.** County and district indicators are Census SAIPE model-based estimates for the whole county or school district. They are the same for every school in a division-year: 20 distinct county-years and 20 distinct district-years lie behind the 236 school-years. They are not measurements of students, and the `measurement_level` column in the schema labels them as area estimates.
- **TJ's regional enrollment.** TJ admits students from several divisions, so the Fairfax County and FCPS economic values may describe its students poorly. No residence-based measure exists. The limitation is carried in `crosswalk_notes` and `regional_selective_magnet`, and handled by the 58-school sensitivity sample.

---

## 6. Validation (§3.5.7-3.5.9, cells 315-321)

All 42 panel checks, 13 location checks and the final integrity checks passed.

| Check | Result |
|---|---|
| School-year panel: rows / unique keys / schools / years | 236 / 236 / 59 / 4 |
| Athletic panel: rows / unique keys / schools / years / sports | 472 / 472 / 59 / 4 / 236 football + 236 basketball |
| TJ-excluded frames: school-year / athletic | 232 / 464 |
| TJ rows kept in the master panels: school-year / athletic | 4 / 8 |
| Duplicate keys in the three outputs | 0 |
| Joins with row gain or loss; unmatched rows; unused right keys | 0; 0; 0 |
| Every athletic row matched exactly one school-year; every school-year has exactly 2 sport rows | yes |
| Panel cells differing from their source (458 column comparisons through the keys, including repeated m:1 values) | 0 |
| Cells **filled** in the panel but missing in the source (reconstructed or imputed) | 0 |
| Cells **missing** in the panel but present in the source (lost) | 0 |
| School-year values that differ between the two sport rows of a school-year | 0 |
| `overall_win_pct` undefined (4 TJ partial + Gainesville no program) | 5, none stored as 0 |
| Zero values across all win-% columns, panel vs source | identical |
| TJ partial football kept only in `*_observed` | 4 |
| Unresolved conflicts / alternative records | 4 / 4 |
| `postseason_win_pct` undefined (no postseason games) | 130 (same as source) |
| Suppressed SOL rows that gained a value | 0 |
| `graduation_rate_pct` missing (Gainesville 2022, structural) | 1 |
| ED part-time suppressed rows | 11 (same as source) |
| School locations: complete, inside the N. Virginia box, no duplicate points, equal to the crosswalk and the cleaned NCES text | 59 / 59 / 0 / 59 / 59 |
| Merged files read back identically with the schema (values and dtypes) | 3/3 |
| Raw files unchanged (SHA-256) | 9/9 |
| Earlier processed files unchanged (in-notebook SHA-256: features, cleaned, standardized, crosswalk; 51 files) | 51/51 |
| All 164 pre-existing raw and processed files, hashed before the run and checked after it | all byte-identical |
| Section 3.3-3.4 dataframes and crosswalk unchanged in memory | yes |

### Approved decisions D1-D6 are preserved

| Decision | How it appears in the merged data |
|---|---|
| D1 TJ | All 4 TJ school-years and 8 TJ athletic rows are in the master panels (`include_primary_sample` = True, `include_tj_sensitivity_sample` = False). Its 4 partial football outcomes are `<NA>` in `overall_win_pct` and kept in `overall_win_pct_observed`. |
| D2 ED | All 236 ED values, `ed_division_shift_flag` (69 school-years in 7 division-years) and `ed_large_school_change_flag` (7) are carried. Nothing is corrected. |
| D3 Math | `math_sol_composite_pct` (220) and `math_sol_partial_composite_pct` (16) stay separate and never overlap. |
| D4 Demographics | All 7 shares are kept. `white_pct` is the planned reference category for Section 4. |
| D5 Enrollment | `athletic_size_control_enrollment` (NCES 9-12, primary) and `athletic_size_control_alternative` (VDOE total), both 236/236. The Lightridge 2021-22 flag is kept. |
| D6 FRPL | No FRPL or lunch column exists. |

No regression-specific exclusion was applied.

### Master rows vs usable observations

The master panels keep every row. The number of usable observations depends on each model's variables. The single-variable counts, recomputed from the merged panels, **equal Section 3.4's `effective_sample_sizes.csv` exactly**:

| Measure | Master rows | Usable, 59 schools | Usable, 58 schools (no TJ) |
|---|---|---|---|
| Football `overall_win_pct` (verified full season) | 236 | 231 | 231 |
| Football `overall_win_pct_observed` (incl. TJ partial; sensitivity only) | 236 | 235 | 231 |
| Basketball `overall_win_pct` | 236 | 236 | 232 |
| `math_sol_composite_pct` (complete, primary) | 236 | 220 | 219 |
| `math_sol_partial_composite_pct` (sensitivity) | 236 | 16 | 13 |
| `econ_disadvantaged_pct` | 236 | 236 | 232 |
| … excluding `ed_division_shift_flag` rows | 236 | 167 | 164 |
| … excluding either ED flag | 236 | 164 | 161 |
| `athletic_size_control_enrollment` | 236 | 236 | 232 |

The athletic panel has 472 master rows, and 467 have an `overall_win_pct`. A model's final n is the **joint** availability of all its variables, so it can be smaller than any of these counts.

### Repetition across sport rows is intentional

In the athletic panel, every school-year variable (ED, enrollment, demographics, academics, location, county and district economics) appears on both the football and the basketball row of that school-year. This is required, because each sport's outcome needs its school's characteristics on the same row. It does **not** add independent socioeconomic information. There are still only 236 school-year measurements and 20 county-year and 20 district-year values. Section 4 models should treat the rows as clustered, for example by clustering standard errors by school, and must not count the repeated values as separate observations.

---

## 7. Remaining limitations

1. **Intermediate, unpublished data.** VDOE provenance and redistribution permission are still unrecorded, so the merged files stay local and git-ignored.
2. **ED comparability (D2).** The reporting-shift flags are carried, but the cause is unresolved and nothing is corrected.
3. **TJ.** Partial football records, partial math composites in 3 years, unexplained SOL published-rate vs count discrepancies, and a regional student body that the Fairfax County and FCPS economic values may describe poorly.
4. **Four unresolved athletic conflicts.** Both versions are kept (`alt_*`); neither source is confirmed.
5. **Lightridge 2021-22.** The NCES grades 9-12 count probably omits the senior class. This is inferred, and the row is flagged.
6. **Area-level economics.** These are national-CPI-adjusted SAIPE values that are constant within a division-year. Division × year fixed effects would absorb them (D2).
7. **Coordinates** are 2024-25 NCES reference locations. They were not independently verified for 2021-22 to 2023-24.
8. **Missing measures.** No FRPL (D6), no football points, no football district titles and no basketball furthest round.

---

## 8. Readiness for Section 3.6

The three merged datasets, their schema and the complete merge audit are saved and validated. Section 3.6 can review them directly with `read_merged()`, or with the schema snippet in §1.

Section 3.6 has **not** been started.
