# Master Data Source Documentation (Section 2.6)

Project: *Socioeconomic Disparities in Northern Virginia High School Athletics*.
Scope: Fairfax County, Loudoun County, Prince William County, Arlington County and Alexandria City; school years 2021-2022 to 2024-2025.
Prepared on 21 December 2026 by inspecting the repository. No dataset was modified.

This file summarises every primary dataset. The full detail is in the reports for each section:

| Topic | Detailed report |
|---|---|
| Athletic sources, permissions, methods | `reports/athletic_data_sources.md` |
| Athletic validation results | `reports/athletic_data_quality.md`, `reports/athletic_data_missing.csv` (0 missing rows) |
| Census SAIPE economic data | `reports/economic_data_sources.md` |
| Variable definitions | `reports/data_dictionary.csv` |
| Read-only quality audit and reproducibility review | `reports/data_collection_audit.md` |

**Verification labels used below.**
- **Verified**: confirmed from the file itself, a download manifest, or a script that fetched the URL.
- **Unverified**: inferred, or recorded nowhere in the repository. Never treat an unverified item as fact.

## 1. Dataset inventory

### 1.1 Primary datasets (inputs to Section 3)

| # | File | Provider | Unit of observation | Rows | Years |
|---|---|---|---|---|---|
| 1 | `data/raw/athletic_performance.csv` | Derived from NOVA Hoops and Hatfield Sports | school × school year × sport | 472 | 2021-22 to 2024-25 |
| 2 | `data/raw/school_total_enrollment.csv` | VDOE | school × school year (plus 4 State rows) | 1,782 | 2021-22 to 2024-25 |
| 3 | `data/raw/school_economically_disadvantaged.csv` | VDOE | school × school year, economically disadvantaged subgroup (plus 4 State rows) | 1,781 | 2021-22 to 2024-25 |
| 4 | `data/raw/school_graduation.csv` | VDOE | school × cohort year, 4-year on-time rate (plus 4 State rows) | 268 | cohorts 2022 to 2025 |
| 5 | `data/raw/school_sol_results.csv` | VDOE | school × school year × SOL test | 3,232 | 2021-22 to 2024-25 |
| 6 | `data/raw/school_enrollment.xlsx` | VDOE | school × school year × grade (blank grade = school total) | 9,397 | 2024-25 to **2026-27** |
| 7 | `data/raw/school_directory.xls` | NCES (ELSI) | school (wide: repeated columns per year) | 2,190 schools (all Virginia) | 2021-22 to 2024-25 |
| 8 | `data/raw/county_economic_indicators.csv` | U.S. Census Bureau SAIPE | county-equivalent × estimate year | 20 | 2021 to 2024 |
| 9 | `data/raw/district_economic_indicators.csv` | U.S. Census Bureau SAIPE | school division (NCES LEA) × estimate year | 20 | 2021 to 2024 |

### 1.2 Supporting files (not primary datasets)

| Type | Files | Role |
|---|---|---|
| Analysis frame (intermediate output) | `data/raw/athletic_sources/eligible_schools.csv` (66 rows: 59 eligible, 7 excluded with reasons) | The study population. Built by script 01 from datasets 2 and 7 |
| Manual inputs (hand-entered, sourced) | `athletic_sources/novahoops/standings_transcribed_<year>.csv` (4 × 59 rows), `standings_nonstudy_district_members.csv`, `athletic_sources/manual/football_records_manual.csv` (1 row), `athletic_sources/manual/exceptional_circumstances.csv` (2 rows), `athletic_sources/independent_crosscheck_sample.csv` (12 rows) | Inputs to script 04 that **no script can recreate** |
| Parsed intermediate outputs | `novahoops_boys_games.csv` (4,911), `novahoops_boys_team_games.csv` (5,690), `novahoops_unparsed_lines.csv` (307), `hatfield_football_regular_season.csv` (1,229), `hatfield_football_ratings_rows.csv` (2,484), `hatfield_football_playoff_games.csv` (725), `hatfield_football_parse_issues.csv` (15) | Built by scripts 03, 04 and 07 from the downloaded snapshots |
| Download manifests | `athletic_sources/novahoops/download_manifest.csv` (27), `athletic_sources/hatfield/download_manifest.csv` (18), `economic_sources/download_manifest.csv` (36) | URL, SHA-256, size and retrieval time for every downloaded file |
| Original source snapshots | NOVA Hoops HTML (9) and standings JPEGs (18); Hatfield PDFs (18) and directory listing HTML; Census SAIPE files (36, in `economic_sources/<year>/`) | Kept for provenance. All are git-ignored (§3) |
| Research design | `reports/research_plan.pdf` | Scope, hypotheses, variables (committed) |

## 2. Dataset documentation

### 2.1 Athletic performance: `data/raw/athletic_performance.csv`

| Field | Value |
|---|---|
| Original providers | **Boys' basketball:** NOVA Hoops (novahoops.com), final results pages and final standings images. **Football:** Hatfield Sports (matthewhatfield.com/Football/), exports of the VHSL weekly football ratings (final week) and VHSL playoff bracket PDFs. Both are third-party compilations, not official VHSL records |
| Source URLs | **Verified.** Every row carries `source_url` and `secondary_source_url`. The base URLs are https://novahoops.com/boys-past-seasons/ and https://matthewhatfield.com/Football/ (all fetched by scripts 02 and 06; hashes in the manifests) |
| Collection method | robots.txt-checked automated download (scripts 02 and 06; 4 s delay). Game logs were parsed automatically (03). Standings images were **transcribed by hand** (no OCR) and then machine-checked. Football tables were parsed from the PDFs with pypdf (07). The dataset was assembled by 04 and validated by 05 |
| Collection date | **Verified:** downloads 2026-12-21 UTC (`retrieved_utc`, manifests). Sources assessed and the dataset built 20-21 Dec 2026 |
| Coverage | 59 eligible traditional public high schools (Fairfax 25, Loudoun 17, Prince William 13, Arlington 3, Alexandria 1); 4 school years; varsity football and boys' basketball |
| Unit / rows | school × school year × sport; 472 rows = 59 × 4 × 2. 471 collected; 1 structural `no_varsity_program` row (Gainesville High 2021-22 football) |
| Identifiers | `nces_school_id` (12-digit), `state_school_id` (VA-ddd-dddssss), plus `school_year` and `sport` |
| Key variables | `wins`, `losses`, `ties` (overall, including postseason), `regular_season_*`, `postseason_*`, `playoff_*`, `district_*`, `vhsl_class`, `vhsl_region`, `athletic_district`, `playoff_qualified`, `points_for/against` (basketball only), `record_consistency_flag`, `sensitivity_flag` |
| Missing values | Football `points_for`/`points_against` are empty in all 236 football rows, because no permitted source exists (the researcher decided on 21 Dec 2026 that they are optional). The Gainesville 2021-22 football row has no outcomes. No outcome is missing in any other collected row |
| Known limitations | The two sports define records differently (game universe and postseason scope). Thomas Jefferson football records are partial (VHSL-rated games only). 3 football conflicts between the ratings and the bracket. 7 football district-years are unbalanced in the source. 70 basketball rows where the standings and game-log recount differ (standings kept). 13 class/region bracket-heading conflicts. `novahoops_flags` was empty in the first build because of a script defect; this was **corrected and rebuilt on 21 Dec 2026**, and only those 40 cells changed (audit §7). Hayfield and Fairfax 2024-25 football are exceptional circumstances (`sensitivity_flag`) |
| Usage and redistribution | NOVA Hoops: robots.txt allows crawling and **no terms of use were found**. Hatfield: no robots Disallow, no terms of use, footer "Copyright 2017 Hatfield Sports. All rights reserved." Only facts (win/loss counts, classification, scores) are extracted and cited. **No explicit permission to redistribute has been obtained from either publisher.** Snapshots are already git-ignored. A courtesy email to both publishers is recommended before publication (§3 and audit) |
| Role | **Dependent variable** (win percentage, to be computed in Section 3) and secondary measures (playoffs, class) |

### 2.2 VDOE school files (datasets 2-6)

These five files have **no provenance record in the repository**. Sections 2.1-2.3 did not save a source report, the URLs or the query parameters. Everything below marked "unverified" must be confirmed by the researcher.

| Field | Value (applies to all five unless stated) |
|---|---|
| Original provider | Virginia Department of Education (VDOE). **Inferred** from the column structure (VDOE division and school numbers, VDOE suppression symbols) and from the research plan, which names VDOE as the source of these measures. The files themselves contain no provider statement |
| Source URL | **Not recorded: the exact tool and filters used for each file cannot be confirmed.** Candidate official pages are listed in §2.2.1 with their verification level |
| Collection method | Manual download from a web tool (inferred; no script exists) |
| Collection date | **Unverified.** File modification times: total enrollment and economically disadvantaged 2026-12-19 17:00; graduation 2026-12-19 17:09; SOL 2026-12-20 19:37; `school_enrollment.xlsx` 2026-12-19 16:51 (its sheet header also shows 2026-12-19). These are local file times, not confirmed download dates |
| Geography | The five study divisions (all their schools, elementary through high), plus 4 statewide rows in the enrollment, economically disadvantaged and graduation files. All 59 eligible high schools appear in every study year of datasets 2-5 |
| Usage and redistribution | VDOE School Quality Profiles Terms & Conditions (https://schoolquality.virginia.gov/terms-conditions, read 21 Dec 2026) allow downloading "for non-commercial purposes only", "provided they retain all copyright and other proprietary notices", and forbid commercial use without written VDOE permission. They say **nothing about redistribution** or republishing in a public repository. The Virginia.gov privacy statement says the Commonwealth owns the website copyright and grants "fair use". **Redistribution permission: unverified** (see §3) |

| Dataset | Unit / rows | Identifiers | Key variables | Missing / suppressed | Role |
|---|---|---|---|---|---|
| **2. `school_total_enrollment.csv`** | school-year; 1,778 school rows + 4 State rows | Division Number + School Number; School Year | FT, PT, Total Count | 1 empty row (Woodbine Pre-School Center 2023-24); PT empty in 1,365 rows | **Control** (enrollment); also the denominator for the economically disadvantaged percentage. Used by script 01 |
| **3. `school_economically_disadvantaged.csv`** | school-year, subgroup Disadvantaged = Y; 1,777 + 4 | same | FT, PT, Total Count (counts, not %) | `<` suppression: Total 23 rows (none for eligible schools); PT 145 | **Independent (essential):** economically disadvantaged % |
| **4. `school_graduation.csv`** | school × cohort year; 264 + 4 | same; Cohort Year | Graduation Rate, Students in Cohort, Total Graduates, Dropout Rate (4-yr on-time only) | `<` in 8 rows; among eligible schools only Gainesville High cohort 2022 | **Independent (essential)** |
| **5. `school_sol_results.csv`** | school × year × test; 3,232 | same; Subject, Test | Pass Count, Total Count, Pass Rate for English Reading, Algebra I, Geometry, Algebra II | `<` counts (240/231); Pass Rate `<50`/`>50` (240); 16 eligible-school rows | **Independent (essential):** math SOL pass rate. Only end-of-course math tests are present |
| **6. `school_enrollment.xlsx`** | school × year × grade; 9,397 | **names only** (Division, School); no school number | Count by grade (PK-12, PG) and school total | none observed | **Not needed (recommendation, §2.2.3).** Only 2024-25 overlaps the study years; 2025-26 and 2026-27 are out of scope. Kept locally, unused |

#### 2.2.1 Official VDOE source pages (verification levels)

How each page below was checked:
- **Search-verified:** the page appeared in web-search results on 21 Dec 2026 with the quoted text. It was **not opened** by any script, because doe.virginia.gov refuses automated access (HTTP 403) and that refusal was respected.
- **Read:** the page was opened normally on 21 Dec 2026.

| Data | Official page | Level | What it says (verbatim or from the search snippet) |
|---|---|---|---|
| Fall membership (enrollment) and subgroup enrollment | VDOE "Enrollment & Demographics", https://doe.virginia.gov/data-policy-funding/data-reports/statistics-reports/enrollment-demographics | Search-verified | VDOE "annually collects statistics on the number of students enrolled in public school on September 30" (fall membership) |
| Fall membership collection timing | VDOE "Student Record Collection", https://www.doe.virginia.gov/data-policy-funding/data-reports/data-collection/student-record-collection | Search-verified | The fall submission "is primarily used to calculate Fall Membership as of 9/30" |
| SOL assessment results | Linked as the "Virginia SOL Assessment Build-A-Table" from VDOE "Superintendent's Annual Report", https://doe.virginia.gov/data-policy-funding/data-reports/statistics-reports/superintendent-s-annual-report | Search-verified (the tool's own URL was not seen) | Points readers to the Build-A-Table for state assessment results |
| Cohort graduation | VDOE "Cohort Graduation and Dropout Reports", https://doe.virginia.gov/data-policy-funding/data-reports/statistics-reports/graduation-completion-dropout-postsecondary-data/virginia-cohort-reports-713 | Search-verified | Annual state-, division- and school-level cohort reports; rates "calculated at the end of each cohort year". A VDOE bulletin says the cohort reports are also on School Quality Profiles under "College and Career Readiness" |
| School-level download form | School Quality Profiles "Download Data", https://schoolquality.virginia.gov/download-data | **Read** | Filter form with reporting level, division, school, data type (Accreditation, Assessments, Enrollment, College and Career Readiness, Finance, School Environment, Teacher Quality, ESSA), indicators, school year, then "Download Spreadsheet" |
| Terms of use | https://schoolquality.virginia.gov/terms-conditions | **Read** | Quoted in the table above |

**Which tool produced which file: unverified.**
- The CSV column sets (`School Year, Level, Division Number, Division Name, School Number, School Name, …, FT Count, PT Count, Total Count`, and `… Pass Count, Total Count, Pass Rate`) fit VDOE's Build-A-Table exports.
- The xlsx sheet title "Enrollment" with a download date fits a School Quality Profiles "Download Spreadsheet" export.
- Neither attribution was confirmed by reproducing the download.

#### 2.2.2 Manual download instructions (reconstructed; confirm on first use)

These steps follow the VDOE tools named above. They were **not** carried out during this review. The researcher should check each one against the original download and record the date and filters used.

1. **Total enrollment** (`school_total_enrollment.csv`): VDOE Enrollment & Demographics → Fall Membership Build-A-Table. School years 2021-2022 to 2024-2025. Report level: School (and State). Divisions: Alexandria City, Arlington County, Fairfax County, Loudoun County, Prince William County. All grades, no subgroup. Export CSV.
2. **Economically disadvantaged** (`school_economically_disadvantaged.csv`): same tool and filters, plus subgroup Disadvantaged = Yes. Export CSV.
3. **Graduation** (`school_graduation.csv`): VDOE Cohort Graduation Build-A-Table (from the cohort reports page). Cohort years 2022-2025, level School (and State), the five divisions, rate type "On-Time Graduation Rate", "4 yr rate". Export CSV.
4. **SOL** (`school_sol_results.csv`): Virginia SOL Assessment Build-A-Table. School years 2021-2022 to 2024-2025, level School, the five divisions, subjects English: Reading and Mathematics, test source SOL, all students. The file contains only the tests English Reading, Algebra I, Geometry and Algebra II, which suggests those tests were selected. Export CSV.
5. **Grade-level enrollment** (`school_enrollment.xlsx`): School Quality Profiles → Download Data → School level, the five divisions, data type Enrollment, years 2024-2025 to 2026-2027. Download Spreadsheet.

Record the actual tool URL, filter settings and download date for each file in a provenance table here. That is the condition for removing the "unverified" labels.

#### 2.2.3 Is `school_enrollment.xlsx` needed?

**No.** It is recommended to leave it out of Section 3 (and keep the file locally; nothing was deleted). Reasons:
- It covers 2024-25 to 2026-27, so it has **only one study year**. The other two years are outside the research scope.
- It has no school number. Linking it requires exact school and division names, and 4 eligible names carry a trailing space.
- Everything it offers is available for **all four** study years elsewhere:
  - **Total enrollment** is in `school_total_enrollment.csv`, all 59 schools × 4 years.
  - **Grade 9-12 enrollment** is in the NCES directory (`Grades 9-12 Students [Public School] <year>`), all 59 schools × 4 years, with no missing values.
- For 2024-25 its grade 9-12 sums differ from NCES by 0-18 students (58 of 59 schools differ slightly), and its Lake Braddock total differs from the CSV by 1. Mixing sources across years would add inconsistencies without adding information.

Enrollment control for Section 3 should be either the VDOE total count (VDOE measure; the snapshot date is not printed in the file) or NCES grades 9-12 (closer to the VHSL enrollment basis). That choice belongs to Section 3. The two sources differ by up to 173 students for 2021-22 (at most 36, 33 and 18 in later years).

### 2.3 NCES school directory: `data/raw/school_directory.xls`

| Field | Value |
|---|---|
| Provider | U.S. Department of Education, National Center for Education Statistics, Common Core of Data, "Public Elementary/Secondary School Universe Survey", 2021-22 v.1a, 2022-23 v.1a, 2023-24 v.1a, 2024-25 v.1a. **Verified** from the file footer |
| Source URL | ELSI table generator, http://nces.ed.gov/ccd/elsi/ (named in the file header; **verified** as the tool). The exact query is not saved; the header records the filter "State(s) (All Years): VIRGINIA" |
| Collection method / date | Manual ELSI export. File time 2026-12-19 16:35 (**unverified** download date) |
| Format note | The `.xls` extension is wrong: the file is xlsx (read with openpyxl). The header is on spreadsheet row 7 and footnotes are at the bottom |
| Coverage / unit | All 2,190 Virginia public schools (484 have a 2024-25 agency in one of the five divisions); one row per school, with repeated columns per school year 2021-22 to 2024-25 (wide format) |
| Identifiers | NCES 12-digit school ID (unique; first 7 digits = NCES LEA ID), State School ID, State Agency ID |
| Key variables | School type, start-of-year status, grade span, total and grade 9-12 enrollment, counts by 7 race/ethnicity categories (per year), **latitude/longitude (2024-25 only)** |
| Missing | `†` not applicable (20,626 cells), `–` missing (726), `‡` below NCES quality standards (24; none for eligible schools). All 59 eligible schools have coordinates and no `–`/`‡` in the key fields |
| Redistribution | U.S. Government work; NCES data are public. Redistributing with citation is appropriate (**low risk**) |
| Role | Source of the eligible-school frame and IDs (script 01); **racial demographics** (explanatory); school coordinates for future mapping |

### 2.4 Census SAIPE: `county_economic_indicators.csv`, `district_economic_indicators.csv`

| Field | Value |
|---|---|
| Provider / URLs | U.S. Census Bureau, Small Area Income and Poverty Estimates. **Verified:** each row's `source_url`, the 8 dataset landing pages and all 36 file URLs are in `data/raw/economic_sources/download_manifest.csv` |
| Method / date | `scripts/08_collect_economic_data.py`, robots.txt-checked download, 21 Dec 2026 (manifest) |
| Coverage / unit | County file: 5 county-equivalents (FIPS 51013, 51059, 51107, 51153, 51510) × 2021-2024. District file: 5 NCES LEAs (5100120, 5100270, 5101260, 5102250, 5103130) × 2021-2024. Estimate year Y is linked to school year Y-(Y+1) |
| Key variables | County: median household income, poverty rate, child (0-17) poverty rate, each with a 90% MOE and the published CI bounds. District: total population, population aged 5-17, children aged 5-17 in poverty (no MOE published) |
| Missing | None |
| Limitations | Model-based estimates; nominal dollars; Prince William County is slightly larger than the PWCS district; district counts are volatile. See `economic_data_sources.md` §5-6 |
| Redistribution | Public-domain U.S. Government work (**low risk**). The derived CSVs and the manifest are already committed |
| Role | **Explanatory (optional):** median household income and area poverty context, at county or division level only, not school level |

### 2.5 School naming and special-status sources (Section 3.2)

These sources support two research decisions recorded on 21 December 2026. No data were downloaded into the repository, and no student-level information was collected.

| Topic | Source | Verification | What it establishes |
|---|---|---|---|
| Woodson rename | FCPS, *FY 2024 Midyear Budget Review* (4 Dec 2023), p. 2, item E "Woodson High School Renaming", https://www.fcps.edu/sites/default/files/2023-12/FY24-Midyear-Agenda-Final-V2.pdf | **Read** (PDF text extracted on 21 Dec 2026; the file was not added to the repository) | "On November 9, 2023, the School Board approved renaming W. T. Woodson High School to Carter G. Woodson High School." |
| Woodson rededication | FCPS news, "Woodson community celebrates new namesake, reflects on history at Carter G. Woodson dedication", https://www.fcps.edu/news/woodson-community-celebrates-new-namesake-reflects-history-carter-g-woodson-dedication | Search-verified (HTTP 403 to automated access; not opened). FCPS school bulletins in search results list the ceremony for 23 Oct 2024 | Rededication in October 2024 |
| TJ regional status | FCPS school profile for TJHSST, https://schoolprofiles.fcps.edu/schlprfl/f?p=108%3A50%3A%3A%3A%3A%3AP0_CURRENT_SCHOOL_ID%3A300 | **Read** | "the regional magnet Governor's School for Science and Technology in Northern Virginia … serves applicants from five different participating school districts: Arlington, Fairfax, Loudoun, and Prince William counties, as well as the City of Falls Church"; "by admission only". One school-wide enrollment total; no breakdown by jurisdiction |
| TJ residency rules | FCPS, "TJHSST Registration and Transportation Information", https://tjhsst.fcps.edu/tjhsst-registration-and-transportation-information | **Read** | Students must live in Arlington, Fairfax, Loudoun or Prince William counties, or the cities of Falls Church or Fairfax, throughout the four years. No enrollment counts |
| TJ participating divisions | FCPS, "TJHSST Eligibility Requirements", https://www.fcps.edu/registration/thomas-jefferson-admissions/eligibility-requirements | **Read** | "the cities of Alexandria, Manassas, and Manassas Park do not currently participate in TJHSST" |

**Search for TJ enrollment by home school division (2021-22 to 2024-25).** No official aggregate counts of **enrolled** students by home division were found.
- **FCPS admissions news releases** report **admission offers** by jurisdiction. Offers are not enrollment and are **not** used as a substitute.
- **The FCPS school profile's "Membership" tab** could not be retrieved (redirect loop).
- **The division tuition contracts with FCPS** (for example, LCPS BoardDocs "TJHSST Contract 2021-2022") refused automated access (HTTP 403) and remain unread.
- **A news report** (Loudoun Now, 15 May 2026) cites "around 400 Loudoun students" with no school year or basis. That is not an official count.

Possible future sources, all unverified:
- FCPS membership reports by jurisdiction;
- the participating divisions' tuition contracts and invoices;
- a request to FCPS for aggregate counts. Only aggregate counts by division and year are acceptable, never student records.

### 2.6 Census tract neighborhood context (Section 6.8 refinement; supplementary, not an analysis input)

| Field | Value |
|---|---|
| Provider / URLs | U.S. Census Bureau. 2024 TIGER/Line census tracts for Virginia (`tl_2024_51_tract.zip`, 2020 tract geography); American Community Survey 2020-2024 5-year table-based Summary File, tables B19013 and B17020 (all geographies); the 2024 5-year table shells. All four URLs, sizes and SHA-256 hashes are in `data/raw/tract_context_sources/download_manifest.csv` |
| Method / date | `scripts/11_collect_tract_context.py`: links discovered from the Census directory listings, robots.txt-checked, at least 4 s between requests, 30 Dec 2026 (UTC, manifest). The Census Data API now requires a registered key, which the project does not have, so the official keyless bulk files are used |
| Coverage / unit | One census tract per school: the tract whose polygon contains the school's NCES 2024-25 coordinate (all 59 schools; 59 distinct tracts). Values are 2020-2024 five-year estimates, not matched to individual study seasons |
| Key variables | Median household income (B19013_001, 2024 dollars, published 90% MOE); poverty rate (B17020_002 / B17020_001) and child poverty rate (under-18 lines of B17020), with approximate 90% MOEs from the Census Bureau's documented formulas. Top-coded medians (250,000 dollars or more) are labelled, not used as numbers |
| Limitations | Characteristics of the tract around the school building, not of the school's students or attendance area; survey estimates with wide margins in small tracts; current coordinates applied to the whole study period |
| Redistribution | Public-domain U.S. Government works (**low risk**). The raw files are git-ignored (re-download with script 11); the manifest is meant to be committed. The derived per-school table stays in the git-ignored `data/processed/visualization/tract_context/` with the other dashboard outputs |
| Role | **Dashboard context only** (Explore Schools page of the local dashboard). Not part of the analytic dataset; no Phase 5 model uses it |

**Attendance-zone boundaries: evaluated and deferred (30 Dec 2026).** Official high school attendance-area layers exist on the county GIS services of Fairfax, Loudoun, Prince William and Arlington; Alexandria has one comprehensive high school and no high school zone layer. All four are current geography (Prince William states 2026-27; Arlington labels its layer 2022-23), with no historical study-period versions. Their terms do not clearly allow redistribution: Fairfax reserves all rights except internal or personal use, Prince William and Loudoun give disclaimers without a redistribution grant, and Arlington's current terms page could not be verified. The NCES School Attendance Boundary Survey ended with 2015-16. Under the project's rules (uncertain permissions, post-study boundaries), no zone layer was added and no tract values were aggregated to zones. *Update (Section 6.8 final refinement):* the Fairfax 2026-27 layer was later added to the local dashboard only, under the county's internal or personal use terms, as present-day context (§2.7). The other divisions remain deferred, and no tract values are aggregated to zones.

## 3. Redistribution summary

| Category | Basis | Recommendation |
|---|---|---|
| Census SAIPE files and outputs | Public domain (U.S. Government) | Commit (outputs already committed; raw files can stay ignored and be re-downloaded by script 08) |
| NCES ELSI export | U.S. Government data | Commit |
| VDOE exports (datasets 2-6) | Non-commercial use allowed; redistribution not addressed; source URL not recorded | **Kept local: git-ignored as of 21 Dec 2026.** Confirm the download source and either get written confirmation from VDOE or record a documented determination that republishing for non-commercial research is allowed. Then remove the ignore lines and commit with attribution |
| Athletic dataset and study-school transcriptions (facts, 59 schools) | Facts extracted with citations; no terms of use; no explicit permission | Low risk, but permission is unresolved, so they are **git-ignored as of 21 Dec 2026**. Commit after the courtesy emails or a recorded decision by the researcher (audit §10) |
| Bulk parsed copies of third-party pages (full game logs with raw text, all-Virginia football tables) | Near-complete reproductions of the publishers' compilations; no permission | **Keep local** (git-ignored) |
| Third-party HTML, JPEG and PDF snapshots | Copyrighted pages; no permission | **Keep local** (already git-ignored) |
| Remaining athletic source files: `eligible_schools.csv`, `independent_crosscheck_sample.csv`, `manual/exceptional_circumstances.csv`, `manual/football_records_manual.csv`, the Hatfield and NOVA Hoops `download_manifest.csv` files, `hatfield_football_parse_issues.csv` | Athletic facts, third-party URLs or study-frame details derived from restricted sources; no explicit permission | **Kept local: git-ignored at the Phase 3 checkpoint (22 Dec 2026).** Files retained unchanged; revisit with the athletic permission decision |
| Processed and final datasets (`data/processed/`, Sections 3.2-3.6) | Derived from the VDOE exports and athletic data, so they inherit the unresolved status | **Keep local** (git-ignored); reports and definitions-only dictionaries are committed |
| BLS CPI-U reference files (`data/raw/economic_sources/bls_cpi_u/`) | Public domain (U.S. Government); unauthenticated API request, no key or personal data | Commit |
| Census tract boundaries and ACS 5-year bulk tables (`data/raw/tract_context_sources/`) | Public domain (U.S. Government) | Commit the manifest; the raw files stay git-ignored and can be re-downloaded by script 11 |
| County attendance-zone layers (Loudoun, Prince William, Arlington, Alexandria; not downloaded) | Terms reserve rights or do not address redistribution | Not used (see §2.6) |
| Fairfax County attendance areas, 2026-27 (`data/raw/attendance_boundary_sources/`) | Internal or personal use granted; all other rights reserved | Local dashboard only; geometry git-ignored, never redistributed; manifest and crosswalk committed (see §2.7) |

### 3.1 Public website determination (Section 8.3, 30 December 2026)

The public website (`docs/`, https://danielduong8.github.io/nova-high-school-athletics-analysis/) shows, for each of the 59 schools and each study season, the economically disadvantaged share, graduation and SOL results (VDOE), enrollment and location (NCES), Census context, and each team's season record and win percentage (compiled from NOVA Hoops and Hatfield Sports). It also shows the figures, findings, report and summary built from those values.

- **Basis.** This is my own determination as the researcher, recorded here after I reviewed the public preview. It rests on three points: the values are facts at the school-season level, shown with source attribution; the site is non-commercial research, which the VDOE School Quality Profiles terms allow; and no source file, game log, ratings table, downloaded page or compiled dataset is published.
- **Not permission.** No written permission has been obtained from VDOE, NOVA Hoops or Hatfield Sports. My approval to publish is not third-party permission. If a provider objects, the affected values will be removed from the website.
- **Unchanged.** Every git-ignore rule above stays in force: the VDOE exports, the athletic dataset and source files, `data/processed/` and the Fairfax attendance-boundary geometry remain local. The public dashboard links to the official FCPS Boundary Locator instead of drawing the Fairfax layer.

## 4. Citations

- NOVA Hoops, "Final <year> Boys Results" and "Final <year> Boys Standings", https://novahoops.com/boys-past-seasons/ (accessed 21 Dec 2026).
- Hatfield Sports, "Virginia High School League Weekly Ratings", "Top Twenty Ranking Teams per Region" and "VHSL Football Playoffs", 2021-2024, https://matthewhatfield.com/Football/ (accessed 21 Dec 2026).
- Virginia Department of Education, school enrollment, economically disadvantaged enrollment, cohort graduation and SOL test results, 2021-22 to 2026-27. *Exact tool and URL to be supplied by the researcher.*
- U.S. Department of Education, National Center for Education Statistics, Common Core of Data, Public Elementary/Secondary School Universe Survey, 2021-22 to 2024-25 (v.1a), via ELSI, http://nces.ed.gov/ccd/elsi/.
- Fairfax County Public Schools, *FY 2024 Midyear Budget Review*, 4 December 2023, p. 2, https://www.fcps.edu/sites/default/files/2023-12/FY24-Midyear-Agenda-Final-V2.pdf (accessed 21 Dec 2026).
- Fairfax County Public Schools, "Woodson community celebrates new namesake, reflects on history at Carter G. Woodson dedication", October 2024, https://www.fcps.edu/news/woodson-community-celebrates-new-namesake-reflects-history-carter-g-woodson-dedication (search-verified, 21 Dec 2026).
- Fairfax County Public Schools, School Profiles: Thomas Jefferson High School for Science and Technology; "TJHSST Registration and Transportation Information"; "TJHSST Eligibility Requirements" (accessed 21 Dec 2026).
- U.S. Census Bureau, Small Area Income and Poverty Estimates, 2021-2024 state/county and school-district estimates, dataset pages https://www.census.gov/data/datasets/<year>/demo/saipe/<year>-state-and-county.html and .../<year>-school-districts.html (accessed 21 Dec 2026).
- U.S. Census Bureau, American Community Survey 2020-2024 5-Year Estimates, table-based Summary File, tables B19013 and B17020, https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/ (accessed 30 Dec 2026); 2024 TIGER/Line Shapefiles, census tracts, Virginia, https://www2.census.gov/geo/tiger/TIGER2024/TRACT/ (accessed 30 Dec 2026).

### 2.7 High school attendance boundaries (Section 6.8 final refinement; local dashboard only, not an analysis input)

| Item | Detail |
|---|---|
| Source | Fairfax County GIS, "High_School_Attendance_Areas" ArcGIS feature layer (Fairfax County Public Schools data), layer 0, queried as GeoJSON with server-side projection to WGS 84 |
| Vintage | 2026-27 school year (`SCH_YR = 2026_27` on all 24 features); after the study period, shown only as present-day context |
| Terms | The item license refers to the Fairfax County GIS disclaimer, which grants reproduction "for internal or personal use" and reserves all other rights. The layer is described as illustrative; official records are kept by FCPS Facilities Planning |
| Use here | Private local research dashboard only. Not committed, not published, not in the public candidate |
| Files | `data/raw/attendance_boundary_sources/2026_27/` (git-ignored); `download_manifest.csv` (URL, bytes, SHA-256, time) and `school_crosswalk.csv` (FCPS school id to NCES id, with the public school names used to check the match) are tracked; they hold no geometry |
| Coverage | 24 of 25 Fairfax study schools; the regional selective magnet school has no attendance area. No other division (see `reports/dashboard_testing_usability_validation.md` §12.3) |
| Script | `scripts/12_collect_attendance_boundaries.py` (downloads once; re-verifies hashes; never overwrites) |
