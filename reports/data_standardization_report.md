# Data Standardization Report (Section 3.2)

Project: *Socioeconomic Disparities in Northern Virginia High School Athletics*.
Prepared on 21 December 2026 from `notebooks/01_data_cleaning.ipynb`, Section 3.2 (subsections 3.2.0-3.2.9).

Section 3.2 standardized column names, school identifiers, school and division names, school years and data structures, and applied the research-scope filters. **Values were not changed.** Specifically:
- No text was converted to numbers.
- Suppression tokens (`<`, `<50`, `>50`, `†`, `–`, `‡`) are still in place.
- Nothing was imputed, de-duplicated or aggregated.
- No win percentages or other features were calculated, and income was not inflation-adjusted.
- No substantive datasets were merged. The only joins are look-ups in the identifier crosswalk.

All work used copies of the Section 3.1 dataframes.

## 1. Outputs

| File | Content | Git |
|---|---|---|
| `notebooks/01_data_cleaning.ipynb` | Section 3.1 (preserved) + Section 3.2 (103 cells) | untracked; saved **without outputs** |
| `data/processed/school_id_crosswalk.csv` | 59 schools × 28 columns | ignored |
| `data/processed/grade_workbook_match_log.csv` | 59 rows: how each school was matched in `school_enrollment.xlsx` (indirect, name-based) | ignored |
| `data/processed/school_name_variants.csv` | 809 records: every spelling of each school, with its source and years | ignored |
| `data/processed/standardized/<dataset>.csv` | 10 standardized, scope-filtered tables (§6) | ignored |
| `reports/column_name_mapping.csv` | 202 rows: original column → standardized column (column names only, no data values) | untracked |
| `reports/data_standardization_report.md` | this report | untracked |

The only Section 3.1 cells that changed are two Markdown status texts: the status table and the "End of Section 3.1" note. The other 81 Section 3.1 cells are identical.

## 2. Column-name standardization

**Method.** Every dataset has an explicit, hand-written mapping. `rename_columns()` stops the notebook if:
- a column has no mapping;
- a mapping names a column that does not exist;
- two columns would get the same name (a collision);
- a new name is not snake_case.

An automatic converter was rejected because it would turn three different concepts into the same name `total_count`: total enrollment, economically disadvantaged students and SOL test takers.

**Result.** 202 columns were mapped: 129 renamed and 73 left unchanged because they were already snake_case. No collisions occurred. Every standardized table has unique snake_case names.

**Conventions:**
- `*_original` is the value exactly as published (school name, division name, year label).
- `vdoe_division_number` and `vdoe_school_number` are the VDOE numbers as published.
- `_count` is a number of students or tests.
- `_pct` is a percentage as published (text).
- `raw_row_number` is the row's position in the imported raw table, for traceability.

### 2.1 VDOE files

| Original | `school_total_enrollment.csv` | `school_economically_disadvantaged.csv` |
|---|---|---|
| School Year / Level / Division Number / Division Name / School Number / School Name | `school_year_original`, `record_level`, `vdoe_division_number`, `division_name_original`, `vdoe_school_number`, `school_name_original` (same in both files) | (same) |
| Disadvantaged | – | `econ_disadvantaged_flag` |
| FT Count | `enrollment_full_time_count` | `econ_disadvantaged_full_time_count` |
| PT Count | `enrollment_part_time_count` | `econ_disadvantaged_part_time_count` |
| Total Count | `enrollment_total_count` | `econ_disadvantaged_total_count` |

| `school_graduation.csv` | | `school_sol_results.csv` | |
|---|---|---|---|
| Cohort Year | `cohort_year` | Subject | `sol_subject` |
| Type of Graduation Rate | `graduation_rate_type` | Test Source | `sol_test_source` |
| Rate Type | `graduation_cohort_length` | Test | `sol_test` |
| Graduation Rate | `graduation_rate_pct` | Pass Count | `sol_pass_count` |
| Students in Cohort | `cohort_student_count` | Total Count | `sol_total_count` |
| Total Graduates | `on_time_graduate_count` | Pass Rate | `sol_pass_rate_pct` |
| Dropout Rate | `dropout_rate_pct` | | |

Graduation has no `School Year` column (its time key is the cohort), and SOL has no `Level` column. All their other identifier columns follow the shared mapping.

`school_enrollment.xlsx`: Year → `school_year_original`, Level → `record_level`, Division → `division_name_original`, School → `school_name_original`, Grade → `grade_level`, Count → `enrollment_count`.

### 2.2 NCES directory (74 columns)

There are 6 single columns:

| Original | Standardized |
|---|---|
| School Name | `school_name_nces_latest_upper` |
| State Name [Public School] Latest available year | `state_name_latest` |
| School ID (12-digit) - NCES Assigned … | `nces_school_id` |
| County Name [Public School] 2024-25 | `county_name_nces_2024_2025` |
| Latitude / Longitude [Public School] 2024-25 | `latitude_2024_2025`, `longitude_2024_2025` |

There are also 68 annual columns: 17 variables × 4 years. The wide name is `<variable>_<yyyy_yyyy>`, for example `white_students_count_2021_2022`. The long variable names are:

| NCES stem | Long variable |
|---|---|
| School Name / Agency Name / School Type / Start of Year Status | `school_name_nces`, `agency_name_nces`, `school_type_nces`, `start_of_year_status_nces` |
| State School ID / State Agency ID | `state_school_id_nces`, `state_agency_id_nces` |
| Lowest / Highest Grade Offered | `lowest_grade_offered`, `highest_grade_offered` |
| Total Students, All Grades (Excludes AE) | `total_students_excl_adult_ed_count` |
| Grades 9-12 Students | `grades_9_12_students_count` |
| American Indian/Alaska Native; Asian or Asian/Pacific Islander; Hispanic; Black or African American; White; Nat. Hawaiian or Other Pacific Isl.; Two or More Races (Students) | `american_indian_alaska_native_students_count`, `asian_or_asian_pacific_islander_students_count`, `hispanic_students_count`, `black_or_african_american_students_count`, `white_students_count`, `native_hawaiian_or_other_pacific_islander_students_count`, `two_or_more_races_students_count` |

### 2.3 Athletic and Census files

These files were already snake_case. Only the label columns changed:
- athletic `school_name`, `school_division` and `school_year` became `*_original`;
- Census `year` became `estimate_year`, and Census `school_year` became `school_year_original`.

The full list is in `reports/column_name_mapping.csv`.

## 3. School identifier crosswalk

### 3.1 Method

| Identifier | Source | Verification |
|---|---|---|
| `nces_school_id` (primary key) | `eligible_schools.csv` | Present in NCES; 12 digits; unique |
| `state_school_id` | eligible frame | Equals the NCES-reported State School ID in **every** study year (236/236 school-years) |
| `vdoe_division_id` (3 digits), `vdoe_school_id` (4 digits) | VDOE numbers, zero-padded | Rebuild the state school ID exactly for all 59 schools (`VA-007-0070450` = `007` + `0450`) |
| `nces_district_id` | first 7 digits of the NCES ID | Equals the SAIPE district ID of the school's division |
| `division_county_fips`, `division_county_name` (the specification's `county_fips`) | division → SAIPE county file (exact name match) | One FIPS per division; set equals the SAIPE county file. Used to assign **division-level economic indicators** |
| `location_county_name_2024_2025`, `location_county_fips_2024_2025` | NCES 2024-25 county name; FIPS by exact name match to the Census SAIPE Virginia county list | **Physical location** (§3.4). FIPS verified for 59/59; left empty if not verifiable |
| `latitude`, `longitude` | NCES 2024-25 | Kept as published text; identical to the raw values; within Northern Virginia bounds |
| `known_name_variants`, `crosswalk_notes` | all sources (§4) | Documentation |

**VDOE records are linked on division number + school number together.** 98 of the 268 VDOE school numbers are used in more than one division (for example, school 100 exists in divisions 7, 29 and 101). The school number alone is therefore not an identifier.

Both forms of each VDOE number are kept:
- as published, in `vdoe_division_number` / `vdoe_school_number` (e.g. `7`, `450`);
- zero-padded, as in the official state ID, in `vdoe_division_id` / `vdoe_school_id` (e.g. `007`, `0450`).

**Year-specific identifier mappings are not needed.** State school IDs and state agency IDs are stable across all four years for all 59 schools. The NCES start-of-year status is "1-Open" in 235 school-years. The exception is Gainesville High 2021-22, which is "3-New" (its opening year). All 236 school-years are "1-Regular school".

### 3.2 Coverage and uniqueness

- **Coverage:** 59/59 eligible schools (Fairfax 25, Loudoun 17, Prince William 13, Arlington 3, Alexandria 1), with no missing identifiers or coordinates.
- **Unique:** `nces_school_id`; `state_school_id`; (`vdoe_division_id`, `vdoe_school_id`); (`school_division`, `canonical_school_name`).
- **Not unique on its own:** `canonical_school_name`. Two different schools are named "Freedom High": Loudoun (053/0120, NCES 510225002447) and Prince William (075/0300, NCES 510313002458).
- **Formats:** all identifiers are strings, leading zeros are kept, and the values were identical after writing and re-reading the CSV.

### 3.3 Linking results: direct identifier matches vs the indirect (name-based) match

Each standardized row records how it was linked, in a `link_method` column.

**Direct identifier matches** (official identifiers; no names involved):

| Dataset | `link_method` | Eligible schools found | Rows linked | Ambiguous |
|---|---|---|---|---|
| VDOE total enrollment, ED, graduation, SOL | direct: VDOE division number + school number | 59 in each | 236 / 236 / 236 / 944 | 0 (`validate="many_to_one"`) |
| NCES annual and static | direct: NCES school ID | 59 | 236 / 59 | 0 |
| Athletic | direct: NCES school ID (state school ID cross-checked, 472/472 agree) | 59 | 472 | 0 |

**Indirect (name-based) match: `school_enrollment.xlsx` only.** The workbook has no school or division number, so no official identifier can be used. All 59 schools (2024-25, 313 rows) were matched as follows:

1. **Division.** The workbook's division strings ("Fairfax County Public Schools", etc.) were translated with an explicit 5-entry dictionary to the canonical divisions. The dictionary was verified against the NCES 2024-25 agency name of every eligible school.
2. **School name.** Only whitespace was normalised: leading and trailing spaces removed, repeated spaces collapsed. Capitalisation, punctuation and wording were **not** altered.
3. **Exact join** on (division, normalised name) to (`school_division`, `canonical_school_name`), with `validate="many_to_one"`. Beforehand, the notebook confirmed that (year, division, normalised name, grade) is unique inside the workbook.
4. **No fuzzy matching, no manual overrides.**

| Result | Schools |
|---|---|
| Exact string match (no change at all) | 55 |
| Match only after removing a trailing space | 4: Briar Woods High, Battlefield High, Freedom High (Loudoun), Freedom High (Prince William) |
| Share a name with another study school, told apart only by the division | 2 (the two Freedom High schools) |
| Fuzzy or manual matches | 0 |
| **Corroboration:** 2024-25 school total identical to the number-linked VDOE total-enrollment CSV | 58 of 59. Lake Braddock Secondary differs by one student, already documented in audit §5 as an extract difference |

The per-school record (exact workbook strings, match type, grade rows, corroboration) is in `data/processed/grade_workbook_match_log.csv`. Because this match rests on names, it is weaker evidence than the direct matches, even though it is exact and corroborated. Any analysis that uses the workbook should say so. `data_sources.md` §2.2.3 already recommends not using the workbook.

**The earlier "58 matched" result (investigated).** An exploratory check counted the workbook's matched rows with `school_name.nunique()` and got 58. This was a counting artefact: there are 58 distinct names but 59 distinct schools. Counting NCES IDs, all 59 are found. A name-only join, without the division, would have matched each of the 10 Freedom High rows to **both** schools. This is why the division is part of the key.

### 3.4 Physical location vs the county-equivalent used for economic indicators

The crosswalk keeps two geographies apart:

| Concept | Columns | Source | Use |
|---|---|---|---|
| Where the school **physically stands** | `location_county_name_2024_2025`, `location_county_fips_2024_2025`, `location_county_fips_source` | NCES 2024-25 county name, plus FIPS from an **exact** name match to the official Census SAIPE Virginia county list (`data/raw/economic_sources/2024/est24-va.txt`). Before use, the file's SHA-256 is checked against the Section 2.5 download manifest, and fields are read at the positions in the Census record layout (FIPS 1-2 and 4-6, name 194-238) | Mapping; school-location questions |
| County-equivalent of the school's **division** | `division_county_fips`, `division_county_name` | Division → SAIPE county file | Assigning division-level economic indicators (SAIPE county income and poverty) |

- **58 schools** stand in their division's county-equivalent, so their two FIPS codes are equal. The notebook asserts this.
- **Fairfax High** is operated by Fairfax County Public Schools but stands in the independent **City of Fairfax**:
  - `location_county_name_2024_2025` = "Fairfax city" and `location_county_fips_2024_2025` = **51600** (verified);
  - `division_county_fips` = **51059** (Fairfax County);
  - `location_differs_from_division_county` = True.
- **Nothing is invented.** Location is available only for 2024-25 (the only year NCES reports it). The location FIPS is filled only through the verified exact match. If the Census file is missing or fails its hash check (e.g. in a fresh clone before running script 08), the notebook leaves the field empty and labels it "not verifiable". Relocations before 2024-25 were not checked.

## 4. School and division names

- **Two name columns.** `source_convention_school_name` is the eligible-frame (VDOE) spelling that the study files use, after removing outer spaces and collapsing repeated spaces; no eligible name needed this fix. It drives every name comparison and the one name-based link (the workbook). `canonical_school_name` is the **display name** (`school_name` in the standardized tables). It equals the source-convention name except for one **verified** official rename: Woodson High → **Carter G. Woodson High School** (§4.1). Original names stay in `school_name_original`; former official names are kept in the crosswalk.
- **Names were compared only after linking by ID**, against the source-convention spelling. Results by row:

| Dataset | identical | whitespace only | capitalization | different wording |
|---|---|---|---|---|
| VDOE total enrollment / ED / graduation | 218 each | 16 each | 0 | 2 each |
| VDOE SOL | 872 | 64 | 0 | 8 |
| VDOE workbook (all years) | 877 | 62 | 0 | 0 |
| NCES annual | 121 | 0 | 109 | 6 |
| NCES latest (upper case) | 0 | 0 | 59 | 0 |
| Athletic | 472 | 0 | 0 | 0 |

- **Whitespace:** trailing spaces in "Briar Woods High ", "Freedom High " (both) and "Battlefield High ".
- **Different wording.** Every distinct pair was reviewed, and all were accepted because the IDs match:
  - "Alexandria City High **School**" in VDOE and NCES, 2022-2023 and 2023-2024 (graduation cohorts 2023-2024);
  - NCES 2021-22 abbreviations: "THOMAS JEFFERSON HIGH", "WASHINGTON LIBERTY HIGH", "JOHN CHAMPE HS", "CHARLES J COLGAN SR HIGH".
- **Division names:** all identical except SOL, where all 944 rows have a trailing space ("Fairfax County "). The workbook's "… Public Schools" spellings are mapped with an explicit dictionary.
- **Name variants:** 809 records (227 distinct school-spelling pairs) are in `school_name_variants.csv`. Sources:
  - the eligible frame, NCES (per year and latest), the four VDOE CSVs, the workbook and the athletic file;
  - the NOVA Hoops and Hatfield team labels documented in Section 2.4 (`scripts/athletics_common.py`), for example "T.C. Williams", "Freedom-South Riding" / "Freedom-Woodbridge", "W.T. Woodson" / "C. G. Woodson".

**Schools needing attention.** These notes are in `crosswalk_notes`:

| School | Note |
|---|---|
| Alexandria City High | Suffix variant in 2022-23 and 2023-24 only. Former name T.C. Williams appears only as a NOVA Hoops label, in no VDOE or NCES file |
| Thomas Jefferson HS for Science and Technology | **Regional selective-admissions magnet** (verified; flagged `regional_selective_magnet`). Kept in the primary sample; excluded in the planned sensitivity sample (§8b). NCES 2021-22 abbreviation. Football records partial (VHSL-rated games only) |
| Carter G. Woodson High School (source spelling "Woodson High") | **Verified rename** (§4.1). Display name changed; identifiers unchanged; "Woodson High" and "W. T. Woodson High School" preserved |
| Freedom High (×2) | Two distinct schools; never combined |
| Washington-Liberty High | NCES 2021-22 drops the hyphen |
| Gainesville High | Opened 2021-22: no 2022 graduation cohort, no varsity football in fall 2021 |
| Fairfax High | Physically in the City of Fairfax (`location_county_fips_2024_2025` = 51600, verified). Economic linkage through its division (`division_county_fips` = 51059). See §3.4 |

### 4.1 Verified name change: Carter G. Woodson High School

| Item | Evidence | Verification |
|---|---|---|
| School Board approval, 9 Nov 2023 | FCPS, *FY 2024 Midyear Budget Review* (4 Dec 2023), p. 2: "On November 9, 2023, the School Board approved renaming W. T. Woodson High School to Carter G. Woodson High School." | **Read** |
| Rededication, October 2024 | FCPS news story (URL in `data_sources.md` §2.5); FCPS bulletins list 23 Oct 2024 | Search-verified (page returned HTTP 403) |

Crosswalk fields:
- `canonical_school_name` = "Carter G. Woodson High School";
- `source_convention_school_name` = "Woodson High";
- `former_official_names` = "W. T. Woodson High School";
- `name_change_status` = "verified", with the evidence in `name_change_evidence`.

NCES 510126000600, state ID VA-029-0291260 and VDOE 029/1260 are unchanged.

The display name applies to all four study years. No year-specific official name was assigned, because the sources read do not state the exact school year in which the new name took effect. Every VDOE and NCES study file prints "Woodson High", so the change affects display only.

The notebook confirms Woodson is the only school whose display name differs from its source spelling. The affected rows are: 4 each in total enrollment, ED, graduation and NCES annual; 16 in SOL; 8 athletic; 1 NCES static; 5 in the 2024-25 workbook. Its original names are preserved in every one.

## 5. School-year rules

| Source | Original | Rule | Basis |
|---|---|---|---|
| VDOE enrollment, ED, SOL | `2021-2022` | already canonical; validated | data dictionary |
| VDOE workbook | `2024 - 2025` | remove spaces around the hyphen | observed format |
| NCES | column suffix `2021-22` | → `2021-2022`; the 2-digit end year must equal start + 1 | ELSI column names and footer |
| Graduation | `Cohort Year` *Y* (graduation year) | → `(Y-1)-Y` (2022 → 2021-2022) | data dictionary ("spring of graduation … cohort 2022 = school year 2021-2022"); audit §6.2 |
| Census SAIPE | estimate year *Y* | → `Y-(Y+1)` (2021 → 2021-2022) | data dictionary and `economic_data_sources.md` §1. Reproduces script 08's `school_year` in 40/40 rows |
| Athletic | `2021-2022` | already canonical; validated | data dictionary. Football: fall year in all 235 Hatfield source URLs = first year. Basketball: the season label in all 236 NOVA Hoops URLs = `school_year`. The one other row (Gainesville 2021-22, `no_varsity_program`) cites a September 2022 article about the school's first varsity win |

The graduation and Census rules run in opposite directions. A single rule for both would misalign one of them by a year. The functions raise an error on any unexpected value.

## 6. Structures, filtering and coverage

**NCES wide → long.** The 68 annual columns were reshaped, using the explicit (variable, year) mapping, into 8,760 rows (2,190 schools × 4 years). A cell-by-cell check confirmed that all 148,920 annual cells match their original wide columns.

The 6 single columns (latest name, state, 2024-25 county, latitude and longitude) are kept separately in `nces_school_static` (one row per school). The 2024-25 coordinates are therefore not presented as historical annual values.

**Scope rules.** Each row receives one reason, with dataset-specific rules, in this priority order:
1. state-level row;
2. outside study years;
3. excluded from study frame (the 7 documented exclusions);
4. other school: highest grade below 12 (based on the NCES highest grade offered).

No rows were removed because of missing or suppressed values. School-total rows (blank grade) in the workbook were kept. No VDOE school offering grade 12 lies outside the 59 + 7 frame.

| Dataset (standardized name) | Unit | Rows before | Removed: state | Removed: years | Removed: excluded 7 | Removed: other schools | Rows after | Schools | School-years |
|---|---|---|---|---|---|---|---|---|---|
| vdoe_total_enrollment | school × year | 1,782 | 4 | 0 | 28 | 1,514 | **236** | 59 | 236 |
| vdoe_econ_disadvantaged | school × year | 1,781 | 4 | 0 | 28 | 1,513 | **236** | 59 | 236 |
| vdoe_graduation | school × year (cohort) | 268 | 4 | 0 | 28 | 0 | **236** | 59 | 236 |
| vdoe_sol_results | school × year × test | 3,232 | 0 | 0 | 60 | 2,228 | **944** | 59 | 236 |
| vdoe_grade_enrollment | school × year × grade | 9,397 | 0 | 6,265 | 0 | 2,819 (not identifiable) | **313** | 59 | 59 (2024-25 only) |
| nces_school_year | school × year | 8,760 | 0 | 0 | 28 | 8,496 | **236** | 59 | 236 |
| nces_school_static | school | 2,190 | – | – | 7 | 2,124 | **59** | 59 | – |
| athletic_performance | school × year × sport | 472 | 0 | 0 | 0 | 0 | **472** | 59 | 236 |
| saipe_county_economics | county × year | 20 | not filtered (5 counties × 4 years) | | | | **20** | – | – |
| saipe_district_economics | division × year | 20 | not filtered (5 divisions × 4 years) | | | | **20** | – | – |

**Breakdown of the NCES "other schools":**
- 6,829 rows: outside the five divisions or not open that year;
- 1,521 rows: highest grade below 12;
- 146 rows: in-division schools whose grade span NCES does not report.

**Notes on the counts:**
- Workbook: the 6,265 rows removed for years are all of its 2025-26 (3,130) and 2026-27 (3,135) rows. The 2,819 "not identifiable" rows are 2024-25 rows of schools outside the study frame. Each row is counted once, under the first applicable reason.
- The athletic file keeps all 472 rows, including the `no_varsity_program` row.
- SOL keeps 4 tests × 4 years × 59 schools; tests were not aggregated.
- The workbook has 5-8 rows per school: grades 9-12 plus the total, grades 7-8 for the three secondary schools, and a PG row at Lake Braddock.

## 7. Validation results

| Check | Result |
|---|---|
| Column names snake_case, unique, every column mapped, no collisions | pass |
| Crosswalk: 59 schools, same set as the eligible frame, all 14 uniqueness and format checks | pass |
| Every eligible school present in every school-level table; none of the 7 excluded schools or other schools remain | pass (0 missing, 0 outside the frame) |
| School years in the study set; graduation cohort *Y* ↔ (Y-1)-Y; Census *Y* ↔ Y-(Y+1) | pass |
| Geographic IDs: division FIPS and LEA IDs in the crosswalk equal the SAIPE files' sets; location FIPS verified for 59/59, equal to the division FIPS for the 58 schools located in their division's county-equivalent | pass |
| Every standardized row has a `link_method` (direct identifier vs indirect name-based) | pass |
| Latitude and longitude identical to the raw NCES text (crosswalk) and present in `nces_school_static` | pass (59/59 and 59/59) |
| Athletic observations: 472, including the 1 `no_varsity_program` row and TJ's 8 rows | pass |
| Planned samples, counted by crosswalk lookup with no master table filtered: primary 59 schools; TJ sensitivity 58 schools (464 athletic rows) | pass |
| Verified rename: Woodson display name changed, identifiers unchanged, original names preserved | pass |
| 236 school-years in each four-year table: total enrollment, ED, graduation, SOL, NCES annual, athletic | pass (236 each); the workbook has 59 (2024-25 only) |
| **Values preserved:** every standardized column equals its raw source column, row by row via `raw_row_number` (VDOE, workbook, athletic, SAIPE); NCES checked cell by cell | pass |
| Suppression tokens still present in the study rows | ED `<` 11 (part-time count only); graduation `<` 1 row (Gainesville 2022); SOL 16 rows (`<` 30 cells, `<50` 3, `>50` 13), matching the audit's 16 eligible-school rows; NCES `†`, `–`, `‡`: none for the study rows |
| Duplicate records (unit key) / fully identical rows | 0 / 0 in all 10 tables |
| Legitimate repeats | 4 rows per school (years), 16 (SOL: years × tests), 8 (athletic: years × sports), 5-8 (workbook grades) |
| Section 3.1 dataframes unchanged (fingerprints) | pass |
| 9 raw files + `eligible_schools.csv` unchanged (SHA-256), and no git diff on tracked raw files | pass |
| Restricted raw and processed files excluded from Git: all of `data/processed/` (crosswalk, match log, name variants, standardized tables), the VDOE exports and the athletic dataset are git-ignored; 0 files under `data/processed/` are tracked | pass (`git check-ignore`) |
| Notebook runs without errors from `notebooks/` and from the repository root | pass |
| Repository notebook saved with 0 outputs | pass |

## 8. Unresolved discrepancies and uncertain cases

1. **Alexandria City High naming years.** Audit §5 said "Alexandria City High School" was used from 2022-23 onward. The data show it **only in 2022-23 and 2023-24**; 2024-25 returns to "Alexandria City High". This only affected documentation, because linking uses IDs. **Corrected in audit §5 on 21 Dec 2026.**
2. **Lake Braddock 2024-25 enrollment:** the workbook and CSV totals differ by one student (known; different extracts).
3. **Fairfax High location vs division county:** both are now kept (§3.4). Later sections must choose deliberately which one a given variable uses.
4. **Thomas Jefferson:** see §8a-8b (regional status verified; enrollment by home division unavailable).
5. **Woodson:** resolved. The rename is verified (§4.1).
6. **`school_enrollment.xlsx`** is the only indirect (name-based) match (§3.3). It is exact and corroborated, but weaker than identifier matches, and it covers one study year only.
7. **146 NCES rows inside the divisions without a reported grade span.** These are non-study schools, so the scope result is unaffected.

## 8a. Methodological limitations carried forward

These are documented, not resolved. They are also recorded in the crosswalk's `crosswalk_notes` and in audit §11.

1. **Thomas Jefferson High for Science and Technology: regional selective-admissions intake** (status verified; see §8b).
   - Every identifier places the school in Fairfax County Public Schools (division 029, NCES LEA 5101260, division county FIPS 51059).
   - Its students come from five participating divisions.
   - Consequences:
     - division- or county-level indicators (SAIPE income and poverty) may describe its student body poorly;
     - its school-level measures (ED share, SOL, graduation) reflect a selective regional intake;
     - its football records cover VHSL-rated games only.
2. **Physical location vs economic linkage** (§3.4). Location is known for 2024-25 only. Division-level economic indicators do not describe any single school's neighbourhood.
3. **The workbook's indirect match** (§3.3).

The Woodson rename is no longer a limitation: it was verified on 21 Dec 2026 (§4.1).

## 8b. Thomas Jefferson: verified status, planned sensitivity analysis and enrollment-data search

**Verified status** (sources read on 21 Dec 2026; see `data_sources.md` §2.5):
- **FCPS school profile:** "the regional magnet Governor's School for Science and Technology in Northern Virginia, the school serves applicants from five different participating school districts: Arlington, Fairfax, Loudoun, and Prince William counties, as well as the City of Falls Church"; "This school is by admission only."
- **FCPS registration page:** students must reside in Arlington, Fairfax, Loudoun or Prince William counties, or the cities of Falls Church or Fairfax, throughout the four years.
- **FCPS eligibility page:** "the cities of Alexandria, Manassas, and Manassas Park do not currently participate in TJHSST".

**Handling in the data:**
- TJ remains in every master table: 4 school-years in each school-year table, 16 SOL rows, 8 athletic rows.
- The crosswalk flags it with `regional_selective_magnet = True`, `include_primary_sample = True` and `include_tj_sensitivity_sample = False`.
- No row was removed.

**Planned analysis** (Phase 4; nothing was estimated in Section 3.2):

| | Primary analysis | Sensitivity analysis |
|---|---|---|
| Schools | 59 (all eligible) | 58 (excluding TJ) |
| School-years | 236 | 232 |
| Athletic observations | 472 | 464 |
| Compare | regression coefficients, correlations, statistical significance, substantive conclusions | same |

If the conclusions differ materially between the two samples, the report will present both and discuss TJ's influence.

**Search for enrolled students by home school division, 2021-22 to 2024-25.** No official, verified, aggregate counts were found:

| Source checked | Result |
|---|---|
| FCPS school profile (TJ) | Read. One school-wide enrollment total only; no breakdown by division |
| FCPS school profile "Membership" tab | Not retrievable (redirect loop) |
| FCPS registration and eligibility pages | Read. Rules and participating divisions only; no counts |
| FCPS admissions news releases (search results) | Report **admission offers** by jurisdiction. Offers are not enrollment: offers can be declined, and enrollment accumulates over four classes. **Not used as a substitute** |
| Division tuition contracts with FCPS (e.g. LCPS BoardDocs "TJHSST Contract 2021-2022") | HTTP 403; unread. They may contain student counts |
| News report (Loudoun Now, 15 May 2026) | "around 400 Loudoun students", with no school year or basis. Not an official count; not used |

**Consequence.** A geographically weighted socioeconomic measure for TJ cannot be built from verified data. None was built, and the planned 58-school sensitivity analysis remains the method for assessing TJ's influence.

Possible future sources, all unverified:
- FCPS membership reports by jurisdiction;
- participating divisions' TJ tuition contracts or invoices;
- an aggregate-data request to FCPS.

Only counts aggregated by division and year would be acceptable. No student records, addresses or other personally identifiable information were collected or sought.

## 9. Items for Section 3.3

- **Type conversion:** remove thousands separators, parse `%` rates, and convert NCES counts and coordinates. Treat `<`, `<50`, `>50`, `†`, `–` and `‡` as missing or censored, **never zero**.
- Decide how suppressed SOL rows (16) and the Gainesville 2022 graduation row (structurally not applicable) are handled.
- Choose the enrollment control: the VDOE total count, or NCES grades 9-12.
- Define the math SOL measure (end-of-course tests only).
- Handle the economically disadvantaged definition breaks (audit §6a).
- Decide whether to use the workbook at all, and how to treat the 2024-25-only coordinates and the static NCES attributes.
- Carry forward the athletic flags (Thomas Jefferson partial schedule, sensitivity rows, the no-program row) and the Census caveats (nominal dollars; the Prince William County vs PWCS boundary).
- Carry the TJ sample indicators (`include_primary_sample`, `include_tj_sensitivity_sample`) into the integrated dataset (§8b).
