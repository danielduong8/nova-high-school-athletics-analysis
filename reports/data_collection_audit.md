# Data Collection Audit: Quality, Reproducibility and Repository Review (Section 2.6)

Audit date: 21 December 2026, updated the same day after the corrections in §12. Every check was read-only apart from the approved `novahoops_flags` rebuild (§7). **No observation was corrected, removed, imputed or transformed.** No download was repeated.

The study frame is the 59 eligible schools in `data/raw/athletic_sources/eligible_schools.csv`. They are matched to the VDOE files by VDOE division number + school number.

Findings are labelled:
- **CONFIRMED**: a verified defect or fact that needs action.
- **INVESTIGATE**: a potential issue to resolve in Section 3.
- **NOTE**: a known property that is already documented.

## 1. Observation counts and coverage

| Dataset | Rows | Years present | Divisions | 59 eligible schools present |
|---|---|---|---|---|
| athletic_performance.csv | 472 | 2021-22 to 2024-25 | 5 | yes, all 4 years × 2 sports |
| school_total_enrollment.csv | 1,782 (1,778 school + 4 State) | 2021-22 to 2024-25 | 5 | yes, every year |
| school_economically_disadvantaged.csv | 1,781 (1,777 + 4 State) | 2021-22 to 2024-25 | 5 | yes, every year |
| school_graduation.csv | 268 (264 + 4 State) | cohorts 2022-2025 | 5 | yes, every cohort |
| school_sol_results.csv | 3,232 | 2021-22 to 2024-25 | 5 | yes: every school has English Reading, Algebra I, Geometry and Algebra II rows in every year |
| school_enrollment.xlsx | 9,397 | **2024-25, 2025-26, 2026-27** | 5 | 55 of 59 match by exact name in 2024-25 (the other 4 differ only by a trailing space) |
| school_directory.xls | 2,190 (all Virginia) | 2021-22 to 2024-25 (wide) | all VA | yes, 59/59 by NCES ID |
| county_economic_indicators.csv | 20 | 2021-2024 | 5 county-equivalents | n/a (county level) |
| district_economic_indicators.csv | 20 | 2021-2024 | 5 LEAs | n/a (division level) |

- **CONFIRMED: scope mismatch in `school_enrollment.xlsx`.** Only 2024-25 is a study year. The study years 2021-22 to 2023-24 are absent, and 2025-26 and 2026-27 are outside scope. Grade 9-12 enrollment for all four years is available instead from NCES (`Grades 9-12 Students [Public School] <year>`), and total enrollment from `school_total_enrollment.csv`. **Recommendation: not needed.** The reasons are in `data_sources.md` §2.2.3. The file is kept locally and unused.

## 2. Missing and suppressed values

| Dataset | Encoding | Count (all rows) | Affecting the 59 eligible schools |
|---|---|---|---|
| total enrollment | empty cell | 1 row with all counts empty (Woodbine Pre-School Center, 2023-24); PT empty in 1,365 rows | none |
| economically disadvantaged | `<` = suppressed; empty | Total `<` 23, FT `<` 23, PT `<` 145, PT empty 1,609, 1 fully empty row (Woodbine) | **none** (Total Count present for all 236 school-years) |
| graduation | `<` in all four measures | 8 rows (Key Center, Kilmer Center, Gainesville High 2022) | **Gainesville High, cohort 2022** (first-year school with no 12th grade cohort; INVESTIGATE whether this counts as structurally not applicable) |
| SOL | `<` counts; `<50` / `>50` pass rate | 240 suppressed rows | **16 rows**: Algebra II 11 (Brentsville, Freedom-Woodbridge, Unity Reed, Gar-Field, Potomac), Algebra I 3 (Thomas Jefferson 2022-23 to 2024-25), Geometry 2 (Loudoun Valley 2023-24, 2024-25) |
| NCES directory | `†` n/a 20,626; `–` missing 726; `‡` quality 24 | | none in identifiers, coordinates, enrollment or race fields |
| athletic | empty cell | football points 236 empty; 1 structural row | as documented in `athletic_data_quality.md` §4 |
| Census SAIPE | empty (never 0) | 0 | 0 |

**NOTE.** Suppression symbols are stored as text in numeric columns, and VDOE counts carry thousands separators ("2,804"). In Section 3 they must be parsed explicitly. Treat `<` and `<50`/`>50` as missing (or as censored values), **never as zero**.

## 3. Duplicate records

Each file was tested against the key implied by its unit of observation. Repeated school names across years, tests or sports are legitimate.

| Dataset | Unit key tested | Duplicates |
|---|---|---|
| athletic | state_school_id + school_year + sport | 0 |
| total enrollment / econ. disadvantaged | School Year + Division Number + School Number | 0 / 0 |
| graduation | Cohort Year + Division + School + rate type | 0 |
| SOL | School Year + Division + School + Subject + Test Source + Test | 0 |
| enrollment.xlsx | Year + Division + School + Grade | 0 |
| NCES directory | NCES 12-digit ID | 0 |
| SAIPE county / district | FIPS + year / LEA ID + year | 0 / 0 |

Fully identical rows: 0 in every file. **Legitimate repeats to keep:**
- The State rows (4 per VDOE file, one per year).
- Multiple SOL rows per school-year, one per test.
- Multiple grade rows per school in the xlsx.
- Two separate schools named **Freedom High** (Loudoun, VA-053-0530120; Prince William, VA-075-0750300), told apart by division and ID.

## 4. Identifiers

- **Athletic:** `nces_school_id` and `state_school_id` are on every row. There is one name per ID and one ID per name within each division.
- **VDOE CSVs:** Division Number + School Number. These match the state school ID (`VA-ddd-dddssss`) for all 59 schools. **Important:** the SOL file's Division Name carries a trailing space in every row ("Fairfax County "), so join on numbers, not names.
- **`school_enrollment.xlsx`: CONFIRMED identifier weakness.** It has no school number. The division is spelled "Fairfax County Public Schools" (unlike the CSVs), so any link must use exact name + division.
- **NCES:** 12-digit ID (unique). The first 7 digits are the NCES LEA ID, which matches the SAIPE district IDs (verified in Section 2.5).
- **Census:** county FIPS and NCES LEA IDs were verified against the source files (see `economic_data_sources.md` §2).

## 5. School-name inconsistencies (INVESTIGATE; join on IDs to avoid them)

| Issue | Where |
|---|---|
| Trailing spaces: "Briar Woods High ", "Freedom High " (both), "Battlefield High " (plus 10 non-high schools) | economically disadvantaged, total enrollment, SOL, xlsx; graduation (3 high schools) |
| "Alexandria City High" in 2021-22 and 2024-25, but "Alexandria City High School" in **2022-23 and 2023-24 only** (graduation: cohorts 2023 and 2024); same school number 210. *Corrected 21 Dec 2026 (Section 3.2): the original text said "2022-23 onward", but the 2024-25 rows use "Alexandria City High" again* | ED, total enrollment, SOL, graduation; NCES uses the same suffix in 2022-23 and 2023-24. The xlsx and the athletic file use "Alexandria City High" |
| "Douglas Macarthur" vs "Douglas MacArthur Elementary" (not a study school) | VDOE files |
| Upper-case names | NCES (`School Name` column); mixed-case names are in the per-year columns |
| "Woodson High" is used in every VDOE and NCES file and year. **Verified rename (updated 21 Dec 2026):** the Fairfax County School Board approved renaming W. T. Woodson High School to **Carter G. Woodson High School** on 9 November 2023 (FCPS, *FY 2024 Midyear Budget Review*, 4 Dec 2023, p. 2, read). The school was rededicated in October 2024 (FCPS news story; FCPS bulletins list 23 Oct 2024, search-verified because the page refused automated access). The football source labels it "C. G. Woodson" in 2024. Section 3.2 uses "Carter G. Woodson High School" as the display name and keeps "Woodson High" and the former official name | NCES, VDOE, athletic. Same school; IDs unchanged (NCES 510126000600, VDOE 029/1260) |
| Lake Braddock Secondary 2024-25 total enrollment: 4,430 (xlsx) vs 4,429 (CSV) | Different extracts or snapshot dates. The other 54 comparable schools agree exactly |

## 6. Differences in measurement definitions (INVESTIGATE before integration)

1. **Economically disadvantaged:** the file contains counts only. A percentage needs `school_total_enrollment.csv` as the denominator. The shares for the eligible schools range from 3.3% to 97.3% (all 236 school-years are between 0 and 1). **INVESTIGATE: possible definition breaks.** Some high-poverty schools jump or fall sharply between years:

   | School | 2021-22 | 2022-23 | 2023-24 | 2024-25 |
   |---|---|---|---|---|
   | Annandale High (FCPS) | 0.668 | 0.711 | **0.924** | 0.958 |
   | Justice High (FCPS) | 0.673 | 0.744 | **0.963** | 0.973 |
   | Lewis High (FCPS) | 0.627 | 0.684 | 0.731 | **0.951** |
   | Freedom High (PWCS) | 0.728 | **0.549** | 0.512 | 0.472 |
   | Gar-Field High (PWCS) | 0.704 | **0.514** | 0.479 | 0.427 |
   | Unity Reed High (PWCS) | 0.689 | **0.501** | 0.479 | 0.442 |

   Changes this size are more likely due to identification rules than to real changes in poverty. See the investigation in §6a. **No value was changed.**
2. **Graduation:** `Cohort Year` is the year of graduation. Cohort 2022 corresponds to school year 2021-22. Only the 4-year on-time rate is present. Small or special schools are suppressed.
3. **SOL math:** only end-of-course tests are present: Algebra I, Geometry and Algebra II. There are no grade 6-8 math tests. Which students take which test depends on course placement: advanced students take Algebra I in middle school, so a high school's Algebra I takers skew lower-performing. The research plan's "Math SOL pass rate" therefore has to be **defined** in Section 3: one test, or pooled Pass Count / Total Count across tests. Suppressed rows make the choice matter for 16 eligible-school rows.
4. **Enrollment:** three sources disagree slightly:
   - VDOE CSV total count (FT + PT)
   - VDOE xlsx (2024-25 only)
   - NCES total students excluding adult education, plus grades 9-12

   The VDOE snapshot date (e.g. fall membership) is not recorded in the files: **unverified**.
5. **Athletics:**
   - The two sports differ in game universe and postseason scope (`athletic_data_quality.md` §7.5 and §8).
   - Football records cover VHSL-rated games only. This matters most for Thomas Jefferson, whose records are partial.
   - Win percentage has not been computed yet.
6. **Census:**
   - County values are rates with MOEs; district values are counts with no MOE.
   - Incomes are in nominal dollars.
   - Prince William County ≠ PWCS district (18-51 children difference).
   - These are area-level, not school-level, measures.
7. **Time alignment:**
   - VDOE school years.
   - Graduation cohort years, which end in spring.
   - SAIPE calendar years, linked by rule to the school year that begins in that year.
   - Football (fall) vs basketball (winter) seasons.

## 6a. Investigation: abrupt changes in economically disadvantaged shares

**Question.** Are the jumps in §6 item 1 real changes in poverty, definition changes, reporting practices, or data errors?

**Data-quality checks (read-only, all schools in the file).**
- No school's economically disadvantaged count exceeds its enrollment (0 of 1,777 school-years).
- No duplicates.
- The six eligible schools have unsuppressed values in every year.

So there is **no evidence of a file or transcription error**.

**Pattern in the data.** The changes cluster by division and year:

| Division | ED share of all students (2021-22 → 2024-25) | Schools at ≥ 90% ED (2021-22 / 22-23 / 23-24 / 24-25) | Schools with a jump > +15 pts | drop > −15 pts |
|---|---|---|---|---|
| Fairfax County | 0.317 → 0.373 → 0.385 → 0.409 | 0 / 12 / 10 / 27 | 40 | 2 |
| Alexandria City | 0.585 → 0.702 → 0.668 → 0.465 | 0 / 2 / 1 / 0 | 6 | 8 |
| Prince William County | 0.444 → 0.414 → 0.387 → 0.340 | 0 / 0 / 0 / 0 | 0 | 13 |
| Arlington County | 0.323 → 0.285 → 0.278 → 0.256 | 0 | 0 | 4 |
| Loudoun County | 0.224 → 0.241 → 0.244 → 0.246 | 1 / 1 / 0 / 1 | 0 | 0 |

These shares come from all schools in the VDOE files: the ED total divided by the enrollment total.

Changes this large, this concentrated in particular divisions and years, and running in opposite directions in neighbouring divisions are typical of a **change in how students are identified**, not of real economic change.

**Official documentation found.** doe.virginia.gov refuses automated access, so these are search-engine results only, labelled "search-verified". None was opened, and the full texts were **not read**:
- **VDOE Superintendent's Memo #022-23 (10 Feb 2023)** on identifying economically disadvantaged students. Search snippet: for all schools, "enrolled students with a match in the monthly direct certification process are economically disadvantaged" and must be reported that way on all VDOE data collections. Non-CEP schools "are required to continue to use traditional methods" (meal applications). In Community Eligibility Provision (CEP) schools, federal rules bar meal applications, so direct certification is the basis.
- **Earlier guidance:** Memo #104-14 (from 2014-15, CEP schools use direct certification or other data sources) and Memo #153-16 (clarification). Memo #063-23 (7 Apr 2023) requires a new direct-certification determination each year for CEP students.
- **VDOE school-nutrition page:** Virginia uses **Medicaid data for direct certification**, and this "resulted in more Virginia schools also participat[ing] in the Community Eligibility Provision".
- **Division CEP changes (local or division sources, search snippets):**
  - FCPS CEP schools rose from 34 (2022-23) to 44 (2023-24). Annandale High is listed as a CEP school for 2023-24. Justice and Lewis could not be confirmed.
  - PWCS kept free meals at 37 CEP schools in 2022-23, after universal pandemic free meals ended. That rose to 44 in 2023-24 and 68 in 2024-25.

**Assessment.**

| Explanation | Evidence | Verdict |
|---|---|---|
| Real change in student poverty | Not consistent with the size (+20-30 points in one year), the division clustering, or the opposite trends in neighbouring divisions | Unlikely to explain most of it |
| Identification rules (direct certification incl. Medicaid; CEP rules; the February 2023 memo) | Timing matches: the memo is mid-2022-23, Medicaid direct certification expanded, and the Annandale CEP entry matches its 2023-24 jump. The end of universal free meals after 2021-22 matches the Prince William and Arlington drops in 2022-23 | **Most plausible; not confirmed** |
| Division reporting practice (how each division applies the rules to CEP and non-CEP schools) | Fairfax: 27 schools at ≥ 90% in 2024-25, while no Prince William school ever reaches 90%, despite CEP expansion in both | **Plausible; not confirmed** |
| Data or transcription error | No impossible values; values are internally consistent | Not supported |

**Implications for Section 3 (decisions, not done here).**
- The ED share may **not be comparable across divisions or years**.
- Options:
  - Include division × year controls (fixed effects).
  - Flag school-years with large definitional jumps and test sensitivity without them.
  - Run a robustness check with an alternative poverty measure, for example the SAIPE division poverty data, or VDOE's school-level free/reduced-price meal eligibility reports. Those are at https://www.doe.virginia.gov/programs-services/school-operations-support-services/school-nutrition/program-statistics-reports (search-verified, not downloaded); note they use the April 1 count.
- To confirm the explanation, read Memo #022-23 and each year's VDOE data notes in a browser, or ask VDOE (Office of Data). CEP status by school and year should also be confirmed from the FCPS and PWCS CEP lists.

**No socioeconomic value was modified.**

Sources (search results, 21 Dec 2026):
- [VDOE Superintendent's Memos 2023](https://www.doe.virginia.gov/about-vdoe/communications/superintendent-s-memos/2023)
- [VDOE school nutrition: Programs, Promotions and Initiatives](https://www.doe.virginia.gov/programs-services/school-operations-support-services/school-nutrition/programs-promotions-and-initiatives)
- [RPS citing VDOE ED criteria and memos #104-14, #022-23](https://rvaschools.net/students-families/enroll/school-applications/school-application-selection-updates)
- [Burke Connection: 44 FCPS CEP schools for 2023-24](https://m.burkeconnection.com/news/2023/aug/08/forty-four-of-the-nations-highest-poverty-schools-in-fcps/)
- [FCPS CEP page](https://www.fcps.edu/fcps-schools-providing-meals-all-students-through-cep)
- [WTOP: 37 PWCS CEP schools, 2022-23](https://wtop.com/news/2022/07/37-prince-william-schools-to-receive-free-meals-this-school-year)
- [PWCS expands CEP (2024)](https://www.pwcs.edu/news/2024/07/pwcs_expands_cep)

## 7. Athletic performance flags

| Flag / issue | Rows | Status |
|---|---|---|
| `novahoops_flags` (champion markers) | 40 | **RESOLVED 21 Dec 2026.** The field was empty in every row because step 4 read `s.flags`, which is the pandas attribute, not the column. The script now reads `s["flags"]`. 04 and 05 were re-run after backing up the old outputs to `data/backup/2026-12-21_pre_novahoops_flags_fix/`. Comparison with the backup: 472 rows; 0 keys lost or added; same columns; **exactly 40 cells changed, all in `novahoops_flags`**. Each of the 236 basketball rows matches its transcription (school-matched) in flags and W-L. The champion checks now test real observations: 40/40 flags carried over; 19 region/state champions tested, 0 not playoff-qualified; 33 district champions in 33 district-years; 4 state champions in 4 class-years (Hayfield 2021-22 and 2022-23, South Lakes 2023-24 and 2024-25). All PASS, and they now FLAG if nothing is tested. `athletic_data_missing.csv` and `novahoops_boys_team_games.csv` are byte-identical to the backups |
| bb_standings_log_diff_1 / _gt1 | 63 / 7 | Standings kept as primary; the recount is a secondary check |
| fb_partial_vhsl_schedule (Thomas Jefferson) | 4 | Analysis decision: exclude or flag |
| fb_bracket_record_conflict | 3 | Ratings value kept |
| fb_unplayed_playoff_game; exceptional_circumstance (Hayfield, Fairfax 2024-25) | 2 (`sensitivity_flag` = 1) | Sensitivity analysis |
| fb_short_season (Freedom-Woodbridge 2024-25, 6 games) | 1 | Analysis decision |
| Class/region bracket-heading conflicts | 13 | Standings value kept. VHSL alignment PDFs must be downloaded manually to confirm |
| Pre-2023 district-header class tags | n/a | Manual check against the VHSL 2019-23 alignment is recommended (that document's URL is not found) |
| Football district wins ≠ losses in source | 7 district-years | Published values; limitation |
| South Lakes 2024-25 basketball: 27-4 (NOVA Hoops) vs 25-4 (FFXnow) | 1 | Unresolved; documented |
| Gainesville High 2021-22 football | 1 | `no_varsity_program` (structural, not missing) |
| Football points for/against | 236 | Not collected (no permitted source) |

## 8. Latitude and longitude

The NCES directory has `Latitude` and `Longitude` for **2024-25 only**. All 59 eligible schools have values; none are missing or suppressed. They can be joined by `nces_school_id` for future mapping. The coordinate datum is not stated in the export (**unverified**; NCES typically publishes WGS84/NAD83 geocodes). No school relocations were checked, so treat the coordinates as 2024-25 locations.

## 9. Reproducibility review

### 9.1 Execution order and dependencies

```
Manual inputs (not scriptable):
  data/raw/school_directory.xls          NCES ELSI export
  data/raw/school_total_enrollment.csv   VDOE export
  (school_economically_disadvantaged.csv, school_graduation.csv, school_sol_results.csv,
   school_enrollment.xlsx: VDOE exports, used by no script yet)
  athletic_sources/novahoops/standings_transcribed_<year>.csv (hand transcription)
  athletic_sources/manual/*.csv, athletic_sources/independent_crosscheck_sample.csv

01_build_eligible_schools.py   needs NCES directory + VDOE total enrollment  -> eligible_schools.csv
02_collect_novahoops.py        network (novahoops.com)                       -> html/, images/, manifest
03_parse_novahoops_results.py  needs 02                                      -> novahoops_boys_games.csv, unparsed lines
06_collect_hatfield_football.py network (matthewhatfield.com)                -> pdf/, manifest
07_parse_hatfield_football.py  needs 06 (+ pypdf)                            -> hatfield_*.csv
04_build_athletic_dataset.py   needs 01, 03, 07, transcriptions, manual/     -> athletic_performance.csv
05_validate_athletic_dataset.py needs 04 and the files above                 -> athletic_data_quality.md, missing.csv
08_collect_economic_data.py    independent; network (census.gov) + reads NCES directory -> SAIPE CSVs
```

Run from `scripts/` (scripts 01-07 import `athletics_common.py`). Order: 01 → 02 → 03 → 06 → 07 → 04 → 05; 08 can run at any time.

### 9.2 Dependencies

- `requirements.txt` matches the project `.venv` exactly; `pip check` reports no broken requirements.
- **pypdf 7.4.2**, which 07 needs for the football PDFs, is listed in `requirements.txt`. *Updated 21 Dec 2026 (Section 3.1):* this line was committed in `fbf8876` together with scripts 06/07, so a clone can run step 07.
- **xlrd** (optional) is not in `requirements.txt`. Without it, script 08 skips only the county `.xls` cross-check and says so; the Section 2.5 check was run once with a temporary install, 60/60 matched. Recommendation: leave it optional and document it, or add `xlrd` to requirements if the cross-check should run on every clone. This is the researcher's choice; nothing was changed.
- `openpyxl` (listed) reads `school_directory.xls`, which is really xlsx.
- The Python version is not recorded anywhere. The venv uses **Python 3.14.4** and the pins (e.g. pandas 3.1.2) require a recent Python. Recommendation: state it in the README (done).

### 9.3 What prevents full reproduction from GitHub

| Blocker | Effect | Mitigation |
|---|---|---|
| VDOE exports have no recorded URL, filters or date | No one can re-download the same files | The researcher should record the tool, filters and date for each file (template in `data_sources.md` §2.2) |
| VDOE files may stay local (permission unverified) | Script 01 cannot run from a clone | Commit them once redistribution is confirmed, or document the exact manual download |
| Standings transcriptions are manual | Basketball records cannot be regenerated by script | Commit the 4 transcription CSVs (59 rows each; facts) |
| Third-party snapshots are git-ignored | 03 and 07 need re-downloads (02, 06) from third-party sites that may change or disappear. The manifests' SHA-256 hashes show whether a re-download matches | Keep the manifests committed. A changed file must be reported, not silently used |
| Scripts 01, 03, 04, 05 and 07 overwrite their outputs without asking | Re-running replaces `eligible_schools.csv`, the parsed tables, `athletic_performance.csv` and the quality reports | Run them only on purpose, and compare with git before committing |

## 10. GitHub organisation and redistribution review

*Updated 21 Dec 2026 (Section 3.1).* Current state: four commits (latest `fbf8876`). Committed: the Section 2.5 economic files, `data/raw/school_directory.xls`, scripts 01-08 with `athletics_common.py`, `requirements.txt` (including pypdf), `.gitignore`, the README and all Section 2.4-2.6 reports. Untracked: `data/raw/athletic_sources/` (its non-ignored files, e.g. `eligible_schools.csv`, the manifests and `manual/`, are still to be committed per §10.1), `notebooks/` and `reports/data_import_summary.md`. Ignored: the VDOE exports, the athletic dataset and transcriptions, the bulk parsed tables, `data/backup/` and `data/processed/` (see §10.3 and below). *Original text, which described the state before `fbf8876`:* three commits; untracked academic raw files, athletic dataset and sources, scripts 01-07 and athletic reports; modified `requirements.txt`. Ignored already: `.venv/`, `scripts/__pycache__/`, the SAIPE raw files (`economic_sources/20*/`), and every third-party PDF, HTML and JPEG under `athletic_sources/`. Nothing temporary or cached is outside `.gitignore`. At the time of the audit the `data/processed/`, `notebooks/` and `visuals/` folders were empty (git does not track empty folders).

### 10.1 Recommended to commit

| Files | Basis |
|---|---|
| `scripts/01`-`07_*.py`, `scripts/athletics_common.py` | Own code |
| `requirements.txt` (pypdf line) | Needed by 07 |
| `.gitignore` | Keeps third-party and unresolved-permission data local |
| `reports/athletic_data_sources.md`, `athletic_data_quality.md`, `athletic_data_missing.csv` | Own documentation |
| `reports/data_sources.md`, `data_dictionary.csv`, `data_collection_audit.md`, updated `README.md` | Section 2.6 documentation |
| `data/raw/school_directory.xls` | NCES / U.S. Government data, cited |
| `data/raw/athletic_sources/eligible_schools.csv` | Own derived frame (NCES and VDOE IDs, names, enrollment totals). Depends on the VDOE decision only through its `vdoe_enrollment_*` columns. Low risk: 59 schools, 4 numbers each |
| `data/raw/athletic_sources/novahoops/download_manifest.csv`, `hatfield/download_manifest.csv` | URLs and hashes only (as already planned in `.gitignore`) |
| `data/raw/athletic_sources/manual/*.csv`, `independent_crosscheck_sample.csv`, `hatfield/hatfield_football_parse_issues.csv` | Own records with citations; short factual notes |

### 10.2 Commit after a researcher decision (permission not explicitly granted; low risk). Now git-ignored

| Files | Issue | Recommendation |
|---|---|---|
| `data/raw/athletic_performance.csv` | Facts (W-L counts, classes) from NOVA Hoops and Hatfield, with citations. Facts are not copyrightable and neither site has terms of use, **but no explicit permission exists** | Send the courtesy emails recommended in `athletic_data_sources.md` §5.1, then commit. If publishing before a reply, record that decision and its basis in the sources report |
| `novahoops/standings_transcribed_<year>.csv`, `standings_nonstudy_district_members.csv` | Study-school rows transcribed from NOVA Hoops images (W-L, PPG); needed to reproduce step 04 | Same as above |

### 10.3 Keep local until permission is resolved

| Files | Reason |
|---|---|
| `data/raw/school_total_enrollment.csv`, `school_economically_disadvantaged.csv`, `school_graduation.csv`, `school_sol_results.csv`, `school_enrollment.xlsx` | VDOE terms allow non-commercial use with notices kept, but do not address redistribution; the source URL is unrecorded. Confirm with VDOE (the Virginia.gov statement directs permission requests to virginiawebmaster@vita.virginia.gov) or record a documented determination. Until then, publish manual download instructions instead |
| `novahoops/novahoops_boys_games.csv` (4,911 games incl. `raw_line` text), `novahoops_boys_team_games.csv`, `novahoops_unparsed_lines.csv` (verbatim page lines) | Near-complete copies of the publisher's results pages, including verbatim text, for all of Northern Virginia, far beyond the 59 study schools |
| `hatfield/hatfield_football_regular_season.csv`, `hatfield_football_ratings_rows.csv`, `hatfield_football_playoff_games.csv` | Complete Virginia-wide tables extracted from copyrighted PDFs ("All rights reserved"), far beyond the study schools |
| All `athletic_sources/**` PDFs, HTML (incl. `hatfield/football_directory_listing.html`) and JPEGs | Copyrighted third-party pages. Already ignored |

**Updated 21 Dec 2026:** `.gitignore` now excludes every file in §10.2 and §10.3, plus `data/backup/`. **Updated again (Section 3.1):** `data/processed/` is also ignored, because processed files derived from the VDOE exports or the athletic dataset inherit their unresolved redistribution status. A processed file derived only from public sources (NCES, SAIPE) can be published later by adding an explicit exception after recording the decision in `data_sources.md` §3. No tracked file became ignored. The ignore lines carry comments explaining each reason. Remove a line only after the permission decision is recorded in `data_sources.md` §3.

### 10.4 Do not commit

`.venv/`, `scripts/__pycache__/` (both ignored), and the scratch or temporary files outside the repository.

## 11. Readiness for Section 3

The data are **ready for Section 3 with conditions**. All primary datasets cover the five divisions and the 59 eligible schools for every study year (except `school_enrollment.xlsx`), with no duplicates and documented missingness. Before or at the start of Section 3:

1. ~~Fix and rebuild `novahoops_flags`~~: done 21 Dec 2026 (§7).
2. Record the VDOE download provenance (tool, filters, date) for the five VDOE files.
3. Resolve or document the VDOE redistribution question before pushing those files.
4. Define the math SOL measure and the treatment of suppressed values.
5. Choose how to handle the likely economically disadvantaged definition breaks (§6a), and confirm the explanation from VDOE documentation.
6. ~~Decide on `school_enrollment.xlsx`~~: recommended not needed (`data_sources.md` §2.2.3).

**Methodological limitations carried into the analysis (added in Section 3.2, 21 Dec 2026).** These are documented, not resolved:
- **Thomas Jefferson High for Science and Technology: regional selective-admissions magnet (verified, updated 21 Dec 2026).**
  - It is operated by Fairfax County Public Schools (division 029), and all its identifiers place it there.
  - The FCPS school profile calls it "the regional magnet Governor's School for Science and Technology in Northern Virginia", serving "applicants from five different participating school districts: Arlington, Fairfax, Loudoun, and Prince William counties, as well as the City of Falls Church", with admission by application only. Alexandria, Manassas and Manassas Park do not participate (FCPS eligibility page).
  - Division- and county-level context (SAIPE income and poverty, Fairfax County FIPS) may therefore describe its student body poorly. Its football records also cover VHSL-rated games only (`fb_partial_vhsl_schedule`, §7).
  - **Decision:** TJ stays in the complete dataset and the primary analysis (59 schools). A sensitivity analysis excludes it (58 schools), comparing coefficients, correlations, significance and conclusions.
  - No official aggregate counts of enrolled students by home division were found for 2021-22 to 2024-25. Admission-offer statistics are not used as a substitute (`data_standardization_report.md` §8b).
- ~~Woodson High rename unverified~~: **verified on 21 Dec 2026** (§5). It is no longer a limitation.
- **Physical location vs economic linkage:** Fairfax High is operated by FCPS but located in the City of Fairfax (NCES county "Fairfax city", Census FIPS 51600). Division-level economic indicators are assigned through the division's county-equivalent (Fairfax County, 51059). The crosswalk keeps both (`data/processed/school_id_crosswalk.csv`; `reports/data_standardization_report.md` §3.4).

## 12. Corrections log (21 Dec 2026, after the initial audit)

| Change | Files |
|---|---|
| Fixed `novahoops_flags` column access (`s["flags"]`) | `scripts/04_build_athletic_dataset.py` |
| Champion checks now report counts tested, FLAG on zero, plus a new flags carry-over check | `scripts/05_validate_athletic_dataset.py` |
| Backed up pre-fix outputs (SHA-256 recorded below) | `data/backup/2026-12-21_pre_novahoops_flags_fix/` (git-ignored) |
| Rebuilt athletic dataset and quality report (only `novahoops_flags` changed) | `data/raw/athletic_performance.csv`, `reports/athletic_data_quality.md`; `athletic_data_missing.csv` and `novahoops_boys_team_games.csv` rewritten byte-identical |
| ED investigation (no data changed) | this report §6a |
| VDOE source pages, download instructions, enrollment recommendation | `reports/data_sources.md` §2.2.1-2.2.3 |
| Ignore rules for unresolved-permission data and backups | `.gitignore` |
| Documentation updates | `reports/athletic_data_sources.md`, `reports/data_dictionary.csv`, `README.md` |
| Section 3.1 housekeeping: corrected the stale pypdf (§9.2) and repository-state (§10) statements; recorded the new `data/processed/` ignore rule (§10.3). No data changed | this report, `.gitignore` |
| Section 3.2: corrected the Alexandria City High naming years (§5); marked the Woodson rename as unverified (§5); added the methodological limitations for Thomas Jefferson, Woodson and Fairfax High's location (§11). No data changed | this report |
| Section 3.2 research decisions: Woodson rename recorded as **verified** from FCPS sources (§5); TJ verified as a regional selective-admissions magnet, kept in the dataset, with a planned 58-school sensitivity analysis; enrollment-by-home-division data not found (§11). No data changed | this report, `data_sources.md` §2.5, `data_standardization_report.md` §8a-8b |

Backup hashes (pre-fix):
- `athletic_performance.csv`: 075135ad1a8fede0eef7402cd409fb28d572182077e37ea3b50f9ecc49608e7b
- `athletic_data_quality.md`: dd00ee1d83c4020c214d94ee6df475af62d6bb54c5a5439bfcfd2d1f1ef8687c
- `athletic_data_missing.csv`: 728700385610e33b71c97a198367229a9dfcc1a0b53b1a1c33453ff40a3b5116
- `novahoops_boys_team_games.csv`: 778c2f084d75f138f8cdba0616c198e3caa920cc3ac48c025ef907b31219636e
