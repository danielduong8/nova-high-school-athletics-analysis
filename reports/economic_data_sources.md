# Supplementary Economic Data: Sources and Data Quality (Section 2.5)

Collected on 21 December 2026 by `scripts/08_collect_economic_data.py`. The data are supplementary. They have **not** been merged with the athletic or academic datasets. No inflation adjustment, feature engineering or analysis has been done.

| Output | Rows | Unit |
|---|---|---|
| `data/raw/county_economic_indicators.csv` | 20 | county-equivalent × estimate year |
| `data/raw/district_economic_indicators.csv` | 20 | school division (NCES LEA) × estimate year |
| `data/raw/economic_sources/` | 36 files + manifest | original Census files, landing pages, record layouts |

## 1. Source

**U.S. Census Bureau, Small Area Income and Poverty Estimates (SAIPE).** These are model-based estimates that combine American Community Survey (ACS) single-year data with administrative records (IRS tax data and SNAP) and population estimates. SAIPE files are public-domain U.S. Government works.

| Estimate year | School year | County landing page | District landing page | File release tag |
|---|---|---|---|---|
| 2021 | 2021-2022 | [2021 state & county](https://www.census.gov/data/datasets/2021/demo/saipe/2021-state-and-county.html) | [2021 school districts](https://www.census.gov/data/datasets/2021/demo/saipe/2021-school-districts.html) | 30 Nov 2022 / 30 Nov 2022 |
| 2022 | 2022-2023 | [2022 state & county](https://www.census.gov/data/datasets/2022/demo/saipe/2022-state-and-county.html) | [2022 school districts](https://www.census.gov/data/datasets/2022/demo/saipe/2022-school-districts.html) | 03 Dec 2023 / 03 Dec 2023 |
| 2023 | 2023-2024 | [2023 state & county](https://www.census.gov/data/datasets/2023/demo/saipe/2023-state-and-county.html) | [2023 school districts](https://www.census.gov/data/datasets/2023/demo/saipe/2023-school-districts.html) | 27 Nov 2024 / 27 Nov 2024 |
| 2024 | 2024-2025 | [2024 state & county](https://www.census.gov/data/datasets/2024/demo/saipe/2024-state-and-county.html) | [2024 school districts](https://www.census.gov/data/datasets/2024/demo/saipe/2024-school-districts.html) | 07 Jan 2026 / 17 Feb 2026 |

The release tags are the date stamps printed in each record (`source_file_tag`).

### Files used (per year, in `data/raw/economic_sources/<year>/`)

The script finds every file link on the official landing page. No URL is guessed. The pages also link other years' files, so links are filtered to the matching year.

| File | Role |
|---|---|
| `est<yy>-va.txt` | **Primary, Part A.** Virginia state and county estimates (fixed width) |
| `est<yy>all.xls` | Cross-check, Part A. National U.S./state/county workbook |
| `<yyyy>-estimate-layout.txt` | Official record layout for the `est` files |
| `sd<yy>-va.txt` | **Primary, Part B.** Virginia school-district estimates (fixed width) |
| `ussd<yy>.txt` | Cross-check, Part B. All U.S. school districts |
| `ussd<yy>.xls` | Preserved (same content as `ussd<yy>.txt`, Excel 97 format) |
| `<yyyy>-district-layout.txt` | Official record layout for the `sd` files |
| `landing_*.html` | Snapshot of each landing page, for provenance |

`data/raw/economic_sources/download_manifest.csv` records each file's URL, local path, size, SHA-256 hash and retrieval time. A re-run never downloads or overwrites a file already on disk. It checks the file's hash against the manifest instead. The output CSVs are not overwritten if their content would change, unless `--overwrite` is passed.

### Access permissions

- `www.census.gov/robots.txt`: `Crawl-delay: 3`. It disallows only `/cgi-bin/`, `/libs/`, `/tmp/`, `/etc/`, `/search-results.html` and some QuickFacts paths. The dataset pages are allowed.
- `www2.census.gov/robots.txt`: blocks only named crawlers and has no rule for other agents.
- The script checks robots.txt before every request, waits 4 seconds between requests and identifies itself as non-commercial research. All 36 files downloaded without error, so no manual download steps were needed.

**Manual fallback, if a download is ever blocked:** open the landing page for the year. From the state-and-county page, download "Virginia" (`est<yy>-va.txt`), the "All" workbook (`est<yy>all.xls`) and the file layout. From the school-districts page, download "Virginia" (`sd<yy>-va.txt`), the U.S. text and Excel files (`ussd<yy>.txt`, `ussd<yy>.xls`) and the file layout. Save them under `data/raw/economic_sources/<year>/` with those exact names, then re-run the script. Files added by hand are recorded in the manifest as `pre-existing`.

## 2. Identifiers (verified)

### County-equivalents (Part A)
Each code was checked against the state and county FIPS fields and the name field of every year's `est<yy>-va.txt`. Alexandria is an independent city: Virginia county-equivalent code 510, printed "Alexandria city" by Census.

| county_fips | Census name | Study label |
|---|---|---|
| 51013 | Arlington County | Arlington County |
| 51059 | Fairfax County | Fairfax County |
| 51107 | Loudoun County | Loudoun County |
| 51153 | Prince William County | Prince William County |
| 51510 | Alexandria city | Alexandria City |

### School divisions (Part B)
The NCES LEA ID is the 2-digit state FIPS code followed by the 5-digit SAIPE district ID. Each ID was checked three ways: (a) the Census name in every year's `sd<yy>-va.txt`; (b) the same record in the national `ussd<yy>.txt`; (c) the first 7 digits of the NCES 12-digit school IDs for that agency in the existing ELSI export `data/raw/school_directory.xls`, which was only read. All three agreed for all four years.

| nces_district_id | Census / NCES name |
|---|---|
| 5100120 | Alexandria City Public Schools |
| 5100270 | Arlington County Public Schools |
| 5101260 | Fairfax County Public Schools |
| 5102250 | Loudoun County Public Schools |
| 5103130 | Prince William County Public Schools |

## 3. Variable definitions

The official record layouts are byte-identical in their record-position sections across 2021-2024. The script checks the key layout lines each year before parsing.

### County file
| Column | Definition (SAIPE layout) |
|---|---|
| `median_household_income` | Estimate of median household income, in **nominal dollars of the estimate year** (not adjusted) |
| `median_household_income_moe` | Half-width of the published 90% confidence interval: (upper − lower) / 2 |
| `poverty_rate` | Estimated percent of people of all ages in poverty |
| `poverty_rate_moe` | Half-width of its 90% CI (percentage points) |
| `child_poverty_rate` | Estimated percent of people **age 0-17** in poverty |
| `child_poverty_rate_moe` | Half-width of its 90% CI (percentage points) |
| `*_ci90_lower`, `*_ci90_upper` | The published 90% CI bounds, kept unchanged (extra columns) |
| `census_name`, `source_file_tag` | Name and creation tag exactly as printed in the record (extra columns) |
| `year` / `school_year` | Estimate (calendar) year Y, mapped to school year "Y-(Y+1)" |

**About the MOE columns.** SAIPE publishes 90% confidence intervals, not margins of error. The `_moe` values are the 90% half-widths, which follows the Census/ACS convention that MOE is the 90% interval half-width. The script checked that every interval is symmetric around its estimate, within rounding (1 dollar for income, 0.1 point for rates). All 60 intervals passed. The original bounds are kept, so no information is lost.

Rates are percentages (7.1 means 7.1%), as published. They are not proportions.

### District file
| Column | Definition (SAIPE layout) |
|---|---|
| `total_population` | Total population of the school district |
| `population_age_5_17` | Population of relevant children 5 to 17 years of age |
| `related_children_age_5_17_in_families_in_poverty` | Estimated number of relevant children 5 to 17 years old in poverty who are related to the householder |
| `census_district_name`, `source_file_tag` | As printed in the record (extra columns) |

- **Terminology.** The research plan asked for a column named `related_children_age_5_17_in_families_in_poverty`. Census's current wording is "relevant children ... in poverty related to the householder". "Relevant" means children whom the district is responsible for educating, given the grades it serves. The column keeps the requested name and holds the published value without change.
- **No uncertainty measures.** SAIPE school-district files publish no confidence intervals or MOEs, so none can be reported.
- **No published rate.** The district files contain counts only. A district child-poverty rate would be a derived variable, so it was **not** calculated (no feature engineering at this stage).

## 4. Validation results

| Check | Result |
|---|---|
| All 5 jurisdictions present in each dataset | PASS |
| All 4 years (2021-2024) present in each dataset | PASS |
| 20 rows per dataset; no duplicate geography × year | PASS |
| Income > 0, and lower bound ≤ estimate ≤ upper bound | PASS |
| Rates between 0 and 100 | PASS |
| 0 ≤ children in poverty ≤ children 5-17 ≤ total population | PASS |
| Names in source records match expected names (county and district) | PASS (40/40) |
| District values: state file = national file | PASS (80/80 comparisons: name + 3 values × 20 rows) |
| County values: VA text file = national `est<yy>all.xls` (income, poverty %, child poverty %) | PASS (60/60). This ran with `xlrd` installed in a temporary location. The project venv has no `xlrd`, so a normal run reports this one check as *skipped*; all other checks still run. |
| NCES LEA IDs agree with the ELSI school directory | PASS (5/5) |
| 90% CIs symmetric (MOE definition valid) | PASS (60/60) |

**Missing values:** 0 in both datasets. Census marks missing values with a non-numeric code such as `.`. The parser turns any blank or non-numeric field into a missing value, **never zero**, and integer columns use a nullable type. No field in the 40 study rows was missing or suppressed.

**Income** is stored exactly as published (whole nominal dollars). Nothing is deflated, rounded or rescaled.

## 5. Geographic boundary differences (counties vs school districts)

The county and district layers were compared using the one variable both publish: related children 5-17 in families in poverty (county layout columns 92-99, district columns 101-108).

| Division | County vs district count, 2021 / 2022 / 2023 / 2024 | Interpretation |
|---|---|---|
| Arlington | identical every year | District boundary matches county 51013 |
| Fairfax County | identical every year | District matches county 51059. The independent cities of **Fairfax City (51600)** and **Falls Church (51610)** are not in the county. Census treats them as separate LEAs: Fairfax City Public Schools 5101230 and Falls Church City Public Schools 5101290. FCPS does educate Fairfax City students under contract, but SAIPE assigns those children to the Fairfax City LEA, not to FCPS |
| Loudoun | identical every year | District matches county 51107 |
| Alexandria | identical every year | District matches independent city 51510 |
| **Prince William** | county higher by **51 / 21 / 21 / 18** | Part of Prince William County is **not** in the PWCS district. The most likely explanation is Marine Corps Base Quantico, which is served by DoDEA schools, not PWCS. **This is not confirmed.** It should be checked against the Census school-district boundary or relationship files before the two layers are used together. Manassas (51683) and Manassas Park (51685) are independent cities outside county 51153, with their own LEAs (5102360 and 5102390) |

Other boundary notes:
- The district files use **school-year boundaries**. The year-Y file uses the boundaries for school year Y-(Y+1), from Census's school district mapping survey as of 1 January of Y+1. This matches the study's school-year mapping.
- The district population counts include **all residents** of the district boundary, whatever school they attend: public, private, home-schooled, or another division by contract. They are not school enrollment.
- County `poverty_rate` uses the poverty universe (people for whom poverty status is determined). District `total_population` is the total resident population. The two denominators are different.

## 6. Methodological limitations

1. **Model-based estimates.** SAIPE values are modelled estimates with sampling and model error, not counts. County MOEs are large compared with the year-to-year changes. For example, Alexandria's child poverty rate has an MOE of about ±4 points. Many year-to-year changes are not statistically significant.
2. **District counts can swing sharply.** FCPS poor children aged 5-17 go 17,656 → 10,383 → 13,369 → 11,871. That is a 41% fall from 2021 to 2022, which is probably larger than any real change. Census publishes no uncertainty for district estimates.
3. **2021 data and the pandemic.** The 2021 SAIPE models use ACS 2021 inputs and pandemic-period administrative records (for example, changes in SNAP and tax filing). Compare 2021 with later years carefully.
4. **Nominal dollars.** Income is in each year's own dollars. Comparing incomes across years needs an inflation adjustment, which is out of scope for Section 2.5.
5. **Calendar year vs school year.** Estimate year Y covers calendar-year Y income or poverty conditions (ACS period estimates). It is linked by rule to school year Y-(Y+1), which runs from September of Y to June of Y+1. This is a convention, not an exact match in time.
6. **Ecological level.** County and division figures describe all residents. They are not the economic profile of a particular high school's attendance zone, and certainly not of its athletes. School-level measures, such as `data/raw/school_economically_disadvantaged.csv`, measure something different.
7. **Layers are not interchangeable.** The county and district datasets have different variables and, for Prince William, slightly different geography (§5). They should not be swapped for each other or combined without stating that choice.

## 7. Reproduction

```bash
python scripts/08_collect_economic_data.py              # downloads missing files, validates, writes outputs
pip install xlrd && python scripts/08_collect_economic_data.py   # optional: also runs the county .xls cross-check
```

The run is idempotent. With all files present it makes no downloads and reports the outputs as `unchanged`.
