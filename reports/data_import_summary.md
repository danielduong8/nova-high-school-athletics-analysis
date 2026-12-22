# Data Import Summary (Section 3.1)

Project: *Socioeconomic Disparities in Northern Virginia High School Athletics*.
Prepared on 21 December 2026 from `notebooks/01_data_cleaning.ipynb`, Section 3.1.

The nine primary datasets were imported into pandas and inspected. **Nothing was cleaned, renamed, converted, de-duplicated, imputed, merged or derived.** No raw file was modified: the notebook records the SHA-256 hash of every raw file before importing and checks it again at the end.

## 1. Import summary

| # | Python variable | File | Rows | Columns | Unit of observation | Status |
|---|---|---|---|---|---|---|
| 1 | `nces_school_directory` | `school_directory.xls` | 2,190 | 74 | school (wide; one column per variable per year) | loaded |
| 2 | `vdoe_grade_enrollment` | `school_enrollment.xlsx` | 9,397 | 6 | school × year × grade (blank grade = school total) | loaded |
| 3 | `vdoe_total_enrollment` | `school_total_enrollment.csv` | 1,782 | 9 | school × school year (1,778 school rows + 4 State rows) | loaded |
| 4 | `vdoe_econ_disadvantaged` | `school_economically_disadvantaged.csv` | 1,781 | 10 | school × school year, economically disadvantaged subgroup (1,777 + 4 State rows) | loaded |
| 5 | `vdoe_graduation` | `school_graduation.csv` | 268 | 12 | school × cohort year, 4-year on-time rate (264 + 4 State rows) | loaded |
| 6 | `vdoe_sol_results` | `school_sol_results.csv` | 3,232 | 11 | school × school year × SOL test | loaded |
| 7 | `athletic_performance` | `athletic_performance.csv` | **472** | 51 | school × school year × sport | loaded |
| 8 | `saipe_county_economics` | `county_economic_indicators.csv` | 20 | 19 | county-equivalent × estimate year | loaded |
| 9 | `saipe_district_economics` | `district_economic_indicators.csv` | 20 | 10 | school division (NCES LEA) × estimate year | loaded |

All nine datasets loaded. The athletic dataset still has 472 observations (59 schools × 4 years × 2 sports).

## 2. How each file was read

| Dataset | Format found | Reader and options | Why |
|---|---|---|---|
| NCES directory | **xlsx bytes behind an `.xls` extension** (ZIP signature `PK`); sheet `ELSI Export` | `read_excel(engine="openpyxl", header=6, nrows=2190, dtype=str)` | Header is on spreadsheet row 7 under 6 title rows. The 7 rows below the data (2 blank, 1 source citation, 3 footnotes defining `†`, `–`, `‡`) are excluded. The notebook finds this boundary from the first empty row and confirms the rest are footnotes, so the count isn't hard-coded |
| VDOE grade enrollment | xlsx; sheet `Enrollment` | `read_excel(engine="openpyxl", header=3, dtype=str)` | Header is on row 4, under the title and an export date (2026-12-19) |
| VDOE CSVs (4) | UTF-8/ASCII CSV, header on line 1 | `read_csv(dtype=str)` | Counts have thousands separators (`"1,234"`), rates have `%`, and some cells hold suppression symbols |
| Athletic, SAIPE (3) | ASCII CSV built by project scripts | `read_csv` with pandas type inference; identifiers (`nces_school_id`, `state_school_id`, `county_fips`, `nces_district_id`, `school_year`) forced to text | These files contain clean numbers |

All imports use `keep_default_na=False, na_values=[""]`. With these options only a truly empty cell becomes `NaN`. Strings such as `NA` or `None` aren't silently turned into missing values, and the suppression tokens stay as text.

**Dependencies.** No new dependency was needed. `openpyxl` (already in `requirements.txt`) reads both workbooks because the `.xls` file is really xlsx. `xlrd` is **not** required. `requirements.txt` was not changed.

## 3. Missing and suppressed values (kept as published)

| Dataset | Encoding | Count |
|---|---|---|
| NCES directory | `†` not applicable / `–` missing / `‡` below quality standard | 20,626 / 726 / 24 cells; 0 empty cells |
| VDOE grade enrollment | blank `Grade` = school-total row (structural, not missing) | 1,320 rows |
| VDOE total enrollment | empty | PT Count 1,365; 1 row with no counts at all (Woodbine Pre-School Center, 2023-24); 4 State rows have no division or school fields |
| VDOE econ. disadvantaged | `<` suppressed; empty | Total `<` 23, FT `<` 23, PT `<` 145; PT empty 1,609; Woodbine row empty; 4 State rows |
| VDOE graduation | `<` in all four measures | 8 rows (Key Center ×3, Kilmer Center ×4, Gainesville High cohort 2022) |
| VDOE SOL | `<` counts; `<50` / `>50` pass rate | 240 rows: Pass Count `<` 240, Total Count `<` 231, Pass Rate `<50` 21 and `>50` 219 |
| Athletic | empty | Mostly structural: sport-specific columns (basketball `log_*`, `standings_*`; football `bracket_*`), football points (236, not collected), optional flags; 1 `no_varsity_program` row (Gainesville High 2021-22 football) |
| SAIPE county / district | empty | 0 / 0 |

A scan for any other symbol-only or `<`/`>`-prefixed values found **no undocumented tokens** in any file.

## 4. Structural differences that matter for Section 3.2+

| Issue | Detail |
|---|---|
| **Wide vs long** | Only the NCES directory is wide: 17 variables repeat once per year (`... [Public School] 2021-22` to `2024-25`), plus 3 single-year columns (county name, latitude and longitude, 2024-25 only) and 3 undated columns. The other eight files are long |
| **Geographic scope** | NCES covers all of Virginia (2,190 schools; 484 in the five study divisions by 2024-25 agency). The VDOE files cover all schools in the five divisions, elementary to high (447 schools in the enrollment files; 434 in SOL; 66 in graduation). The athletic file covers only the 59 study schools. SAIPE is at county or division level |
| **Time keys** | `School Year` "2021-2022" (VDOE CSVs, athletic) vs `Year` "2024 - 2025" with spaces (xlsx) vs `Cohort Year` = graduation year (graduation) vs calendar `year` (SAIPE, already mapped to `school_year`) vs year as a column-name suffix "2021-22" (NCES) |
| **Identifiers** | VDOE CSVs: `Division Number` + `School Number`, no leading zeros in the raw text, kept as text. NCES: 12-digit ID (unique, all 12 digits) and `State School ID` per year (`VA-ddd-ddddddd`). Athletic: both IDs, 59 unique each. **xlsx: names only** |
| **Name formatting** | SOL `Division Name` has a trailing space in all 3,232 rows. 267 xlsx rows have leading or trailing spaces in school names. NCES has an upper-case `School Name` plus mixed-case per-year names. The xlsx spells divisions "… Public Schools" |
| **Rows that are not schools** | 4 State rows each in total enrollment, ED and graduation |
| **Measures stored as text** | VDOE counts with commas, `%` rates and suppression symbols. NCES numbers stored as text cells |
| **Multiple rows per school-year** | SOL has one row per test (English Reading 1,730, Algebra I 595, Geometry 531, Algebra II 376). The xlsx has one row per grade |

No duplicates were found on any dataset's unit key.

## 5. Comparison with the Section 2.6 audit

The notebook compares its results with `data_collection_audit.md` (§1, §2), `data_sources.md` §1.1 and `data_dictionary.csv`:

- **Row counts:** all 9 match the audit.
- **Column names:** every column in each file has an entry in the data dictionary, and every dictionary entry exists in its file (0 differences).
- **Suppression and missing counts:** all 11 checked counts match audit §2 (ED `<` 23/23/145, ED PT empty 1,609, enrollment PT empty 1,365, graduation 8 rows, SOL 240 rows, NCES `†` 20,626 / `–` 726 / `‡` 24, Census 0).

**Discrepancies and clarifications.** None of these affects the data values.

1. **xlsx "missing: none observed"** (`data_sources.md` §2.2). The file has 1,320 blank `Grade` cells. They are the documented school-total rows, so they are structural. The wording should say "no missing counts" rather than "none observed".
2. **xlsx trailing spaces.** The audit counts 4 eligible high-school names with a trailing space (§1, §5). The import finds 267 affected rows in the whole file, because it counts every school, grade and year. These are the same issue at different scopes, not a conflict.
3. **Stale repository statements in the audit.** Audit §9.2 said the `pypdf` line in `requirements.txt` was not committed yet, and §10 said the repository had three commits. Both were out of date: `requirements.txt` was committed in `fbf8876`, and the history has four commits. This only affected the documentation. **Corrected in the audit on 21 Dec 2026** (§9.2, §10, §12).
4. **Not re-checked in 3.1:** the audit's checks that all 59 eligible schools appear in every VDOE and NCES file, and that the xlsx matches 55 of 59 names exactly. These are cross-dataset matching checks, which belong to integration (3.2+).

## 6. Publication concerns

- **Notebook outputs.** Outputs from the VDOE files and the athletic dataset would embed restricted rows in the `.ipynb`. The repository copy of `notebooks/01_data_cleaning.ipynb` is therefore saved with **no outputs** (46 code cells, 0 outputs, no execution counts). It was run end to end, separately, from both the repository root and `notebooks/`, into scratch copies outside the repository. Before committing a re-run notebook, clear outputs first (Jupyter: *Edit → Clear Outputs of All Cells*, or `jupyter nbconvert --clear-output --inplace notebooks/01_data_cleaning.ipynb`).
- **`data/processed/` is now git-ignored (added 21 Dec 2026).** Any processed file derived from the VDOE exports or `athletic_performance.csv` carries the same unresolved redistribution status as its source (`data_sources.md` §3; audit §10). Files derived only from NCES or SAIPE are low risk. To publish one later, record the decision in `data_sources.md` §3, change the rule to `data/processed/*` and add an explicit `!data/processed/<file>` exception.
- **Restricted inputs unchanged:** the five VDOE files and the athletic dataset remain git-ignored. `notebooks/` is currently untracked.

## 7. Section 3.1 status

**Complete.** All nine primary datasets import reproducibly, and the counts match the audit. Nothing has been transformed. Open decisions for later sections (from audit §11) are unchanged: VDOE provenance and permission, the math SOL definition, handling of suppressed values, ED definition breaks and the enrollment source. The `data/processed/` ignore rule is in place.
