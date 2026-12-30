# Final Data Validation and Export (Section 3.6)

**Project:** Socioeconomic Disparities in Northern Virginia High School Athletics
**Completed:** 2026-12-22. **Notebook:** `notebooks/01_data_cleaning.ipynb`, cells 323-342 (0-based index; Section 3.6 starts at the `<!-- section-3.6-start -->` marker).
**Status:** **Phase 3 (Data Cleaning and Integration) is complete.** All 226 Section 3.6 checks passed. The final datasets are analysis-ready for Phase 4. They stay **local and git-ignored** because the VDOE and athletic redistribution permissions are unresolved (§9).

Sections 3.1-3.5 were not changed: notebook cells 0-322 are identical to the previous version. The notebook runs from top to bottom without errors and is saved **without outputs**.

---

## 1. Final datasets

All files are in `data/processed/final/` (git-ignored).

| File | Rows × columns | Unit of observation | Unique key | Supports |
|---|---|---|---|---|
| `nova_high_schools_cleaned.csv` | 472 × 236 | school × school year × sport | `nces_school_id` + `school_year` + `sport` | **primary analytical panel:** statistical modelling of football and basketball outcomes (Section 4), sport-level exploratory analysis |
| `school_year_panel.csv` | 236 × 172 | school × school year | `nces_school_id` + `school_year` | exploratory analysis of school characteristics (each school-year counted once), school-level descriptive statistics |
| `school_locations.csv` | 59 × 16 | school | `nces_school_id` | geographic mapping (Section 5): coordinates, physical and economic FIPS, TJ flag |

**Supporting metadata** (also in `data/processed/final/`, git-ignored):

| File | Contents |
|---|---|
| `final_column_types.csv` | **schema:** 424 rows, one per column per file. Gives dtype, unit, observational or geographic level (with a note for area-level measures), identifier flag, source table and column, definition, missing-value treatment, quality flags, analytical role, limitations, approved decision |
| `final_manifest.csv` | SHA-256, bytes, rows and columns of the three datasets and the schema |
| `final_provenance.json` | inputs (Section 3.5 merged files and the 9 raw files, with SHA-256), environment, export conventions, generation timestamp (metadata only) |
| `final_validation_results.csv` | all 226 checks with actual and expected values |
| `final_variable_availability.csv`, `final_effective_sample_sizes.csv`, `final_source_anomalies.csv`, `final_division_coverage.csv` | availability, usable n, documented anomalies, coverage |

**Data dictionary** (committable; definitions only, no data values): `reports/final_data_dictionary.csv`, with 236 distinct column names. For each column it lists the files containing it, dtype, unit, level, source, definition, missing-value rule, flags, role and approved decision.

### Export conventions

- Every merged column is kept, in the Section 3.5 order. No variable was dropped.
- Rows are in deterministic order, sorted by the key columns.
- Missing values are written as **empty fields**, never `nan`, `NA` or `0`.
- UTF-8 without a byte-order mark, `\n` line endings, no index column.
- Identifiers are text: 12-digit NCES school IDs, 7-digit district IDs, 5-digit FIPS codes, zero-padded VDOE IDs.
- Coordinates are kept as the published text.

### How to read the final files

```python
import pandas as pd
schema = pd.read_csv("data/processed/final/final_column_types.csv")

def read_final(name):
    types = schema[schema["file"] == f"{name}.csv"].sort_values("position").set_index("column")["dtype"]
    as_text = {c: "string" for c, t in types.items() if t in ("str", "string", "object")}
    df = pd.read_csv(f"data/processed/final/{name}.csv", dtype=as_text, encoding="utf-8",
                     keep_default_na=False, na_values=[""])
    return df.astype({c: t for c, t in types.items() if t not in ("str", "string", "object")})

panel = read_final("nova_high_schools_cleaned")
```

---

## 2. Validation results (226/226 passed)

| Group | Checks | What was verified |
|---|---|---|
| Structure | 26 | For each dataset: rows, missing key cells, duplicate keys, **expected keys absent and unexpected keys present** (against the full crosswalk-derived key set: 236 / 472 / 59), missing primary identifiers, 59 schools. Also: the 4 study years, the 2 sports, 236/236 school-years with exactly one row per sport, all 5 divisions with full coverage. |
| Ranges | 6 | No percentage or rate outside [0, 100]; no negative count; no ±infinity in any float column (both panels) |
| Athletic recomputation | 13 | games = W+L+T; observed and primary overall and regular-season win % (100 × (W + 0.5T) ÷ games; primary only for full-season records, D1); postseason games and win % (undefined at 0 games); W = regular + postseason; playoff games and qualification; both alternative win % |
| Socioeconomic recomputation | 9 | ED % and full-time ED % from the compatible VDOE numerator and denominator; ED total ≥ full-time and ≤ enrollment; division-year ED share; school and division year-on-year changes; both shift-flag rules |
| Enrollment recomputation | 6 | D5 primary (NCES 9-12) and alternative (VDOE total); the two difference columns; the conflict flag (> 50) and the likely-incomplete flag |
| Demographic recomputation | 11 | 7 shares = 100 × count ÷ NCES total; count sum; sum minus total; share sum; shares sum to 100 exactly where the counts add up (all 236) |
| Academic recomputation | 15 | count-based graduation and four SOL rates; the four discrepancy-flag rules; components available; complete composite (D3; all 3 tests); partial numerator, denominator and composite; never both composites; status agreement |
| Economic recomputation | 16 | CPI-U values equal the documented BLS annual averages; factor = CPI₂₀₂₄ ÷ CPIᵧ; real income, MOE and both CI bounds = nominal × factor; 90% CIs bracket the estimates (nominal, real, poverty, child poverty); MOE = CI half-width; district child-poverty share; estimate year = school-year start |
| Documented source anomalies | 10 | counted from their flags (§4), kept and not corrected |
| Documentation | 2 | 424 schema rows; every column has a definition and a unit |
| Missingness / flags | 33 | the preserved cases in §3, documented missing-value rules for every column with `<NA>`, the availability categories, and the Section 3.4 effective sample sizes reproduced (9/9) |
| Sample | 16 | primary and TJ-excluded rows and schools for each file; only TJ is excluded; TJ is retained; flags equal the crosswalk cell by cell; the magnet flag is set only for TJ |
| Geography | 22 | §6 |
| Round trip | 36 | §7 |
| Integrity | 5 | 9/9 raw files and 64/64 earlier processed files (features, cleaned, standardized, merged, crosswalk) unchanged; Section 3.5 tables unchanged in memory; all final outputs git-ignored; the dictionary in `reports/` is not ignored |

**Recomputation tolerance.** Recomputed values must have the same missing pattern and agree within `rtol = atol = 1e-9`. The largest difference found was 2.9 × 10⁻¹¹ on a six-figure dollar income, which is floating-point rounding. Counts and flags matched exactly.

**One validator correction during development.** The first version of the partial math-composite check added a lone published count when its partner was suppressed. The stored values correctly follow the Section 3.4 definition: a test is used only when **both** its pass count and its tested count are published. The **check** was corrected; no data or definition was changed. Likewise, 2 suppressed Algebra II rows carry a VDOE-published tested count with the pass count suppressed. That is the source as published, and no pass count or rate was reconstructed.

---

## 3. Missingness and quality flags preserved

| Case | Verified in the final data |
|---|---|
| Suppressed SOL | 16 suppressed test rows (Algebra I 3, Geometry 2, Algebra II 11, reading 0). None has a pass count or count-based rate. Censored rates have no point value but keep their bounds. 16 complete composites are unavailable because of component suppression. |
| Gainesville class of 2022 | `graduation_rate_pct` is `<NA>` only for this row, with `no_graduating_class_flag` and a structural status |
| Gainesville 2021-22 football (no varsity program) | 1 row is kept. Every outcome, from W-L-T to the champions, is `<NA>`, never 0. `record_scope = no_varsity_program`. |
| TJ football | 4 rows, partial VHSL-rated schedule. Primary and regular-season win % are `<NA>`; the partial value is in `overall_win_pct_observed`. TJ basketball (4 rows) is complete. |
| Athletic conflicts | 4 unresolved conflicts, each carrying an alternative record and its source. No alternative exists outside these rows. |
| ED reporting shifts | `ed_division_shift_flag` 69 school-years (7 division-years) and `ed_large_school_change_flag` 7, the same as Section 3.4. 11 suppressed part-time ED counts are flagged and **not** re-derived. |
| Lightridge 2021-22 | the enrollment-conflict and likely-incomplete flags are on that row only |
| Football points | `points_status = not_collected_no_permitted_source` (235 football rows; 1 no-program row). No points columns exist in the data. |
| Documented reasons | every column that contains `<NA>` has a missing-value rule in the dictionary |

### Variable availability (single-variable; `final_variable_availability.csv`)

| Variable | Rows | Usable | Missing | Suppressed / censored | Structural | Undefined | Incomplete | Not applicable / blank | Usable, no TJ |
|---|---|---|---|---|---|---|---|---|---|
| Football overall win % (primary outcome) | 236 | 231 | 5 | 0 | 1 | 0 | 4 | 0 | 231 |
| Basketball overall win % (primary outcome) | 236 | 236 | 0 | 0 | 0 | 0 | 0 | 0 | 232 |
| Football overall win %, observed | 236 | 235 | 1 | 0 | 1 | 0 | 0 | 0 | 231 |
| Football / basketball regular-season win % | 236 / 236 | 231 / 236 | 5 / 0 | 0 | 1 / 0 | 0 | 4 / 0 | 0 | 231 / 232 |
| Postseason win % | 472 | 342 | 130 | 0 | 1 | 129 | 0 | 0 | 338 |
| Playoff qualified; state champion | 472 | 471 | 1 | 0 | 1 | 0 | 0 | 0 | 463 |
| District champion (basketball only) | 472 | 236 | 236 | 0 | 236 | 0 | 0 | 0 | 232 |
| Furthest playoff round (football only) | 472 | 235 | 237 | 0 | 237 | 0 | 0 | 0 | 231 |
| Alternative overall win % | 472 | 4 | 468 | 0 | 0 | 0 | 0 | 468 | 4 |
| ED share; ED full-time share | 236 | 236 | 0 | 0 | 0 | 0 | 0 | 0 | 232 |
| ED part-time count | 236 | 3 | 233 | 11 | 0 | 0 | 0 | 222 (blank) | 3 |
| ED change from prior year | 236 | 177 | 59 | 0 | 0 | 59 | 0 | 0 | 174 |
| Size controls (NCES 9-12; VDOE total) | 236 | 236 | 0 | 0 | 0 | 0 | 0 | 0 | 232 |
| Seven demographic shares | 236 | 236 | 0 | 0 | 0 | 0 | 0 | 0 | 232 |
| Graduation rate | 236 | 235 | 1 | 0 | 1 | 0 | 0 | 0 | 231 |
| Reading SOL rate | 236 | 236 | 0 | 0 | 0 | 0 | 0 | 0 | 232 |
| Algebra I / Geometry / Algebra II published rate | 236 | 233 / 234 / 225 | 3 / 2 / 11 | 3 / 2 / 11 | 0 | 0 | 0 | 0 | 232 / 230 / 221 |
| Math composite, complete (D3 primary) | 236 | 220 | 16 | 16 | 0 | 0 | 0 | 0 | 219 |
| Math composite, partial (D3 sensitivity) | 236 | 16 | 220 | 0 | 0 | 0 | 0 | 220 | 13 |
| County real income, poverty, child poverty; district child poverty | 236 | 236 | 0 | 0 | 0 | 0 | 0 | 0 | 232 |

Every missing cell falls in exactly one category; 0 are unexplained. The Section 3.4 effective sample sizes were reproduced exactly from the final data: football 231 / 231, basketball 236 / 232, complete math 220 / 219, ED 236 / 232, ED excluding either flag 164 / 161, NCES size control 236 / 232.

**These are not model sample sizes.** The final datasets keep every row, which gives the *master* size: 472 and 236 rows. A model can only use rows where **all** of its variables are present. For example, a football model with the complete math composite uses at most the rows that have both. So the effective n of each Section 4 specification will be at most the smallest of the counts above, and it must be reported with each model.

---

## 4. Documented source anomalies (flagged and kept; not pipeline errors)

| Anomaly | Flagged rows |
|---|---|
| VDOE published SOL rate disagrees with its own counts (TJ rows) | 4 |
| VDOE vs NCES enrollment conflict (Lightridge 2021-22; NCES probably omits seniors, inferred) | 1 |
| Graduation grade-span source conflict (Lightridge) | 1 |
| ED division-level reporting shift | 69 school-years (7 division-years) |
| ED large single-school change (> 15 points) | 7 |
| Unresolved athletic record conflict (alternative kept) | 4 |
| Partial TJ football record | 4 |
| Exceptional circumstance / short season (complete record, flagged) | 3 |
| NOVA Hoops standings vs game-log difference | 70 |
| Race counts not adding up to the NCES total | 0 |

A **pipeline error** would be a stored value that does not follow from its inputs under the documented formula. None was found (§2). The anomalies above are properties of the published sources. Earlier sections documented them, and they are carried with their flags so that Section 4 can run sensitivity analyses.

---

## 5. Sample definitions

| Sample | Flag | School-years | Athletic rows | Locations | Schools |
|---|---|---|---|---|---|
| Primary (includes TJ) | `include_primary_sample` | 236 | 472 | 59 | 59 |
| TJ-excluded sensitivity | `include_tj_sensitivity_sample` | 232 | 464 | 58 | 58 |

- TJ stays in all three master files: 4 school-years, 8 athletic rows and 1 location.
- Only TJ is outside the sensitivity sample.
- The flags equal the verified crosswalk cell by cell.
- No regression-specific exclusion was applied.

Division coverage: Fairfax County 25 schools, Loudoun County 17, Prince William County 13, Arlington County 3, Alexandria City 1. Each division has 4 school-year rows and 8 athletic rows per school.

---

## 6. Geographic information

- **Identifiers.** 12-digit NCES school IDs that begin with their 7-digit district ID; one district ID per division; `state_school_id` = `VA-<division>-<division><school>`; all identifiers are text with leading zeros kept.
- **Two geographies.** The physical-location FIPS (`location_county_fips_2024_2025`) and the division-assigned economic FIPS (`division_county_fips`) both match the expected division mapping: Alexandria 51510, Arlington 51013, Fairfax 51059, Loudoun 51107, Prince William 51153. Each physical FIPS has a single county name.
- **Fairfax High** is the only school whose two geographies differ: physical 51600 (City of Fairfax), economic 51059 (Fairfax County).
- **Coordinates.** All 59 schools have latitude and longitude, kept as published text, inside Northern Virginia. `coordinates_school_year = 2024-2025`. The coordinates in both panels agree with the location lookup.
- **These are 2024-25 NCES reference locations.** They were not independently verified for 2021-22 to 2023-24, and no historical locations or student residential data exist.
- **TJ's regional enrollment.** The limitation is documented on every TJ row (`crosswalk_notes`, `regional_selective_magnet`). Fairfax County and FCPS economic values may describe TJ's students poorly.
- **Woodson.** The canonical display name "Carter G. Woodson High School" is kept.

---

## 7. Round-trip export validation

Each final file was read back using **only** `final_column_types.csv` and compared with its Section 3.5 merged source:

| File | Rows × columns | Missing cells (empty fields) | Numeric cells | Bit-for-bit identical |
|---|---|---|---|---|
| `nova_high_schools_cleaned.csv` | 472 × 236 | 14,421 | 52,673 | 52,673 |
| `school_year_panel.csv` | 236 × 172 | 3,999 | 20,031 | 20,031 |
| `school_locations.csv` | 59 × 16 | 0 | n/a | n/a |

For all three files the following matched exactly:

- row and column counts, column names and order, dtypes;
- composite keys and their order;
- identifier cells, including leading zeros;
- the missing-value pattern of every column;
- flag and boolean cells;
- text and geography cells.

Numbers were required to agree within `rtol = 1e-12`, and in fact every numeric cell was identical. The raw text is UTF-8 without a BOM with `\n` endings, contains no stray missing-value spellings (`nan`, `NA`, `<NA>`, `None` and so on), and has exactly one empty field per missing value.

### SHA-256 manifest (`final_manifest.csv`)

| File | SHA-256 |
|---|---|
| `nova_high_schools_cleaned.csv` | `16aacb21ac4ffff63bf685e751273b334e0da9bf3ed53f2e5ff0e390e0154292` |
| `school_year_panel.csv` | `6091fee75cb7a2d507875e33005dda68ed9931e57416fe1c8eb67c6ccf14f925` |
| `school_locations.csv` | `0ec873f14415212e6467d6f894c589b0a9523da3809c638c39ff20cd0a657442` |
| `final_column_types.csv` | `d7be832f9a6bfb91f8e060286a70740cb1a65e32f66f5bc10fd96ea480ce9600` |

**Provenance chain:** 9 raw files → standardized (3.2) → cleaned (3.3) → features (3.4) → merged (3.5) → final (3.6). `final_provenance.json` records the SHA-256 of the raw and merged inputs.

---

## 8. Reproducibility

**Verified on 2026-12-22.** The notebook was executed twice in full (Sections 3.1-3.6), each time with `jupyter nbconvert --to notebook --execute`, in about 20 seconds per run.

- Both runs produced **byte-identical** final datasets, schema, manifest, dictionary and validation tables.
- The **only** difference between runs is `final_provenance.json`, whose `generated_at_utc_metadata_only` timestamp changes by design. Data equivalence is shown by the manifest hashes, not by file timestamps. Re-running rewrites the earlier processed files with identical bytes, so their modification times change but their content does not.
- All 177 pre-existing raw and processed files were byte-identical after both runs, checked against a SHA-256 snapshot taken before Section 3.6.
- The notebook makes **no network requests**. The CPI-U values are read from the saved BLS response in `data/raw/economic_sources/bls_cpi_u/`.

### Environment

- **Python 3.14.4**, in a virtual environment built from `requirements.txt` (pinned: pandas 3.1.2, numpy 2.5.5, openpyxl 3.1.5, jupyter 1.1.1, nbconvert 7.18.0, …).
- The NCES `school_directory.xls` file is read with `engine="openpyxl"` (Section 3.1). No extra dependency such as `xlrd` is needed.

### External inputs (not all in the public repository)

| Input | In Git? | How to obtain |
|---|---|---|
| NCES directory `school_directory.xls`; SAIPE CSVs; BLS CPI files | yes | committed (public domain) |
| VDOE exports: total enrollment, ED, graduation, SOL, `school_enrollment.xlsx` | **no** (redistribution unresolved) | manual download following `reports/data_sources.md` §2.2.2 |
| `athletic_performance.csv` and athletic source files | **no** | rebuild with scripts 02-07 (polite, cached downloads). The basketball standings were **hand-transcribed** from images and cannot be regenerated by script. |

**A fresh public clone cannot reproduce the final datasets** without the restricted VDOE exports and the locally held athletic files. With those inputs in `data/raw/`, the files can be checked against the raw-input hashes in `final_provenance.json`. Re-downloaded files can also be checked against the download manifests: the Census one is in the repository, the athletic ones are held locally.

### Instructions

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
# place the 9 raw inputs in data/raw/ (see table above)
jupyter nbconvert --to notebook --execute notebooks/01_data_cleaning.ipynb \
    --output-dir /tmp --output executed.ipynb      # keep the executed copy outside the repo
sha256sum data/processed/final/*.csv               # compare with final_manifest.csv
```

Keep the executed copy outside the repository, because its outputs contain restricted data. The repository notebook is stored with outputs cleared.

---

## 9. Data-quality limitations and unresolved issues

1. **Redistribution (unresolved).**
   - VDOE terms allow non-commercial use but say nothing about redistribution, and the download URLs are not recorded.
   - The athletic data are third-party compilations without explicit permission.
   - So all processed and final datasets stay **local**, and nothing derived from them is published through outputs, logs or reports.
   - Recommended: a VDOE confirmation, plus courtesy emails to NOVA Hoops and Hatfield Sports (`reports/data_sources.md` §3).
2. **ED comparability (D2).** The division reporting shifts are flagged; their cause is unconfirmed and nothing is corrected.
3. **TJ.**
   - Its football records are partial.
   - Its math composite is partial in 3 years, and its SOL published-rate vs count discrepancies are unexplained.
   - Its student body is regional, and no residence-based economic measure exists.
4. **Four unresolved athletic conflicts.** Both versions are kept; neither source is confirmed.
5. **Lightridge 2021-22.** The NCES grades 9-12 count probably omits the senior class (inferred). This affects the primary size control for one row.
6. **Outcome definitions differ by sport.** Overall win % includes postseason games, and basketball's postseason includes district tournaments. Compare within sport or with sport effects. The regular-season percentage is the robustness check.
7. **SOL measures are test-level.** Course-taking patterns change who is tested. The complete-composite sample under-represents Prince William and TJ.
8. **Economic variables are area-level.** They are SAIPE model-based estimates, adjusted with the national CPI-U, and constant within a division-year (20 distinct values each for county and district).
9. **Missing measures.** No FRPL (D6), no football points, no football district titles, no basketball furthest round.
10. **Coordinates** are 2024-25 reference locations only.

---

## 10. Approved methodological decisions (carried into the final data)

| # | Decision | In the final data |
|---|---|---|
| D1 | TJ stays in the primary sample. Its partial football outcomes are excluded from full-season models. Sensitivity analysis with and without TJ. | 4 TJ football `overall_win_pct` = `<NA>`; `include_tj_sensitivity_sample` |
| D2 | ED models: baseline; division and year FE; division × year FE (which absorb division-year variables); sensitivity analyses excluding flagged rows | both ED flags carried, not corrected |
| D3 | The complete math composite is primary; the partial composite is sensitivity only | separate columns, never both filled |
| D4 | All 7 shares are kept; White share is the planned reference category (to be validated in Section 4) | 7 `*_pct` columns, summing to 100 |
| D5 | NCES grades 9-12 is the primary size control; VDOE total is the alternative | `athletic_size_control_enrollment` / `_alternative`; Lightridge flag |
| D6 | FRPL is deferred | no FRPL column |

---

## 11. Recommendations for Sections 4 and 5

**Section 4 (exploratory analysis and modelling)**

- Use `nova_high_schools_cleaned.csv` for outcome models and `school_year_panel.csv` for descriptive statistics of school characteristics. In the athletic panel each school-year's characteristics appear twice, and they must not be double-counted.
- Model **within sport**, or include sport indicators. Cluster standard errors by school: four years × two sports per school are not independent, and the area-level economic variables repeat across schools in a division-year.
- Filter by `include_primary_sample` / `include_tj_sensitivity_sample`. Never delete rows from the master files.
- Report the joint effective n of every specification.
- Follow D1-D6. Remember that division × year fixed effects absorb the county and district economic variables. Validate the White-share reference category.
- Run labelled sensitivity analyses for:
  - the regular-season outcome;
  - excluding the ED-flagged rows;
  - the alternative records of the 4 conflicts;
  - excluding the exceptional or short seasons;
  - the partial math composite.

**Section 5 (mapping and visualization)**

- Use `school_locations.csv`, joined by `nces_school_id` only.
- Parse `latitude` and `longitude` to numbers at plot time.
- Label the coordinates as 2024-25 reference locations.
- Map economic context by `division_county_fips`, not by physical location, and note Fairfax High.
- Annotate TJ as a regional school.
- Show school-level results only in aggregated or permitted form until the redistribution questions are settled.

---

## 12. Section 3.6 notebook cells

| Cells | Content |
|---|---|
| 323-325 | introduction; setup, input hashes, schema-based reading, `record()` |
| 326-327 | structure and composite keys |
| 328-329 | ranges, recomputation of engineered features, source anomalies |
| 330-331 | final schema and data dictionary |
| 332-333 | missingness, flags, availability, effective sample sizes |
| 334-335 | sample definitions |
| 336-337 | geography |
| 338-339 | export, round trip, manifest, provenance |
| 340-342 | integrity checks, overall summary, end of Phase 3 |
