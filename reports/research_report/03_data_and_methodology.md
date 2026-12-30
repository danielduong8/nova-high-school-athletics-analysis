# 3. Data and Methodology

This chapter explains how I built the dataset and analysed it: which schools are included, where the data come from, how each variable is defined, how I cleaned and checked the data, which statistical methods I used, how I tested the robustness of the results, and where the study's limits are. It summarises the completed project. The full procedures and validation records are in the method reports cited in each subsection. Results come in Chapter 4 [PLACEHOLDER: Section 7.3].

---

## 3.1 Research design

This is an **observational panel study**. "Panel" means I follow the same schools over several years. The study covers every eligible traditional public high school in five Northern Virginia school divisions over four academic years. I linked school-level education data, Census area estimates and varsity season records, and analysed them in two stages:
1. **Exploratory data analysis** (Phase 4): summary statistics, comparisons between socioeconomic groups, correlations, geographic and over-time patterns, and an outlier screen.
2. **Statistical modelling** (Phase 5): a planned sequence of linear regression models with standard errors clustered by school, fixed-effects and within-school models, a comparison between the two sports, diagnostics and sensitivity analyses.

The goal is to describe relationships, not to predict outcomes or estimate causal effects. I look at how school characteristics relate to athletic outcomes and how those relationships change with different controls, samples and model choices. Nothing in the design (no intervention, no random assignment, no natural experiment) would support a causal reading, so I avoid causal language throughout.

## 3.2 Study population

### 3.2.1 Which schools are included

I built the list of schools with a script (`scripts/01_build_eligible_schools.py`; `reports/athletic_data_sources.md` §1) using the National Center for Education Statistics (NCES) school directory and the VDOE enrollment file. A school is included if:
1. its NCES school district is one of the five study divisions;
2. it offers grade 12 in at least one study year;
3. NCES classifies it as a "Regular school", which removes alternative, special-education, career-centre and adult high schools;
4. it is a VHSL athletic member. I removed two regular-type programs by hand because they are not VHSL members.

The starting list had 66 schools. Seven were excluded with recorded reasons (five by the school-type rule and two by the VHSL rule), leaving **59 eligible schools**. Private schools, which the research plan also excludes, are not in the NCES public school directory. Every eligible school appears in every study year of the VDOE files, so no school enters or leaves during the study period.

### 3.2.2 Schools by division

| School division | Eligible high schools |
|---|---|
| Fairfax County Public Schools | 25 |
| Loudoun County Public Schools | 17 |
| Prince William County Public Schools | 13 |
| Arlington Public Schools | 3 |
| Alexandria City Public Schools | 1 |
| **Total** | **59** |

My research plan estimated 50 to 65 schools per year, and the final count of 59 falls in that range.

### 3.2.3 Special cases

A few schools needed specific decisions:

| Case | Issue | What I did |
|---|---|---|
| **Thomas Jefferson High School for Science and Technology (TJ)** | A regional selective-admissions magnet (Governor's School) run by Fairfax County Public Schools. It admits students from several participating divisions, so its students do not come from a neighborhood attendance area. Its football team plays a partial VHSL schedule and cannot qualify for the playoffs, so its football records cover VHSL-rated games only (`reports/athletic_data_sources.md` §5.3; `reports/data_sources.md` §2.5) | Decision D1: TJ stays in the main sample of 59 schools. I left its four partial football seasons out of every full-season outcome model; its basketball seasons are complete and included. A planned sensitivity analysis drops TJ entirely (58 schools; scenario S2, §3.9). For area-level context, TJ belongs to Fairfax County, the division that runs it. I found no official counts of its students by home division, so I did not build a residence-weighted measure |
| **Gainesville High School (Prince William)** | No varsity football program in 2021-22 and no graduating class in the 2022 graduation cohort | I kept the 2021-22 football row with outcomes marked "not applicable" (never zero). Its first graduation rate is marked as structurally missing |
| **Three grade 7-12 secondary schools** | Their total enrollment includes grades 7 and 8 | The size control counts only grades 9 to 12 (§3.6.5) |
| **Lightridge High School (Loudoun), 2021-22** | NCES lists grades 9 to 11 for that year while VDOE reports a full graduating class, so the NCES grades 9-12 count probably leaves out the seniors (an inference, not confirmed) | I kept and flagged both values. A sensitivity analysis drops this row from the NCES size control (scenario E2) |
| **Carter G. Woodson High School (Fairfax)** | Renamed from W. T. Woodson High School by School Board approval on 9 November 2023 (Fairfax County Public Schools, 2023) | Treated as one school with unchanged identifiers. The new name is the display name, and older names are kept as aliases |
| **Two schools named Freedom High** | One in Loudoun and one in Prince William | Told apart by division and identifier, never by name |
| **Alexandria City High School** | The only school in its division, and its name varies across source years | Linked by identifiers. Because its division has one school, its division and division-year indicators have no variation inside the group (§3.8.5) |

## 3.3 Study period

The study covers the **2021-22 through 2024-25** academic years. I chose this period to look at recent high school athletic performance while avoiding the most severe early disruptions of the COVID-19 pandemic. Four consecutive years also let me compare schools with each other and look at changes over time. These years were not untouched by the pandemic, though, and some of its effects may still show up in the data. For example, the 2021 Census Small Area Income and Poverty Estimates (SAIPE) rely on pandemic-period inputs, so I compare 2021 with later years carefully (`reports/economic_data_sources.md`).

Football is played in the fall of the first calendar year of each academic year, and basketball in the winter that spans both calendar years. I link Census estimates for calendar year Y to academic year Y-(Y+1), and graduation cohort year Y to academic year (Y-1)-Y (`reports/data_standardization_report.md`).

## 3.4 Unit of observation, panel structure and sample sizes

### 3.4.1 Units

The data have three levels:

| Unit | Definition | Rows | Use |
|---|---|---|---|
| **Team-season** (school × academic year × sport) | one varsity team's season | 472 (59 × 4 × 2) | the unit of observation in every outcome model |
| School-year (school × academic year) | one school in one year | 236 (59 × 4) | school characteristics; each school-year counted once in descriptive work |
| School | one school | 59 | the cluster for standard errors; location for maps |

School characteristics such as the ED share, enrollment and test results are measured once per school-year. That means the same values appear on a school's football row and its basketball row for that year. A school's team-seasons are therefore not independent: they repeat across years, and in the combined model across sports. This is why I cluster standard errors by school (§3.8.12).

### 3.4.2 Sample sizes

Not every school contributes to every model. This table shows the actual estimation samples (`reports/multiple_linear_regression.md` §4; `reports/fixed_effects_interactions.md` §3).

| Sample | Football | Boys' basketball | Notes |
|---|---|---|---|
| All team-seasons | 236 (59 schools) | 236 (59 schools) | |
| **Eligible for full-season outcome models** (M0, M1, M3, M4) | **231 (58 schools)** | **236 (59 schools)** | football leaves out TJ's four partial seasons and Gainesville's 2021-22 season |
| Available case, models with the academic block (M2, M5, M6) | 218 | 219 | |
| **Common sample** (every central variable observed) | **218 (58 schools)** | **219 (59 schools)** | lost: 13 football and 16 basketball rows without a complete math composite, and 1 basketball row with no graduating class; mostly in Prince William County; no school lost entirely |
| Matched school-years (valid outcome in both sports) | 231 / 231 (58 schools) | | |
| Combined football + basketball, available | 467 stacked rows (59 schools) | | |
| Combined, matched | 462 stacked rows (58 schools) | | |
| Combined, common sample / matched common sample | 437 / 436 stacked rows (59 / 58 schools) | | |
| Without TJ (S2) | same as the eligible sample (TJ football is already excluded) | 232 (58 schools) | |
| Regular-season outcome | validated football regular-season records on the eligible rows | 234 (audited correction variant; 2 unresolved team-seasons excluded) | §3.7.6 |

**Balance.** The eligible basketball rows form a balanced panel: all 59 schools in all 4 years. Eligible football and both common samples are unbalanced, and some Prince William schools keep only one or two seasons in the common samples. The samples that drop ED-flagged rows (S3, S4) remove whole division-years, which leaves some schools with a single season. I record the coverage (rows, schools, years, divisions and division-years) for every sensitivity scenario.

**Degrees of freedom.** With one cluster per school, tests use a *t* distribution with G − 1 = 57 degrees of freedom for football and 58 for basketball (§3.8.12).

## 3.5 Data sources

I only used data I was allowed to collect: either automated downloads that the site's rules permit, or files downloaded by hand from public tools. I did not scrape sites whose robots rules or terms prohibit automated collection, including MaxPreps and VHSL.org (`reports/athletic_data_sources.md` §2). The full documentation, with how well each detail is verified, is in `reports/data_sources.md`.

| Source | Provider | What I used | Level | Years | Role | Provenance and permission |
|---|---|---|---|---|---|---|
| School enrollment, economically disadvantaged enrollment, cohort graduation, SOL test results | Virginia Department of Education (VDOE) | total and full-time enrollment; ED counts; 4-year on-time graduation rate, cohort and graduates; pass counts, tested counts and pass rates for English reading, Algebra I, Geometry and Algebra II | school-year (school × test for SOL) | 2021-22 to 2024-25 (cohorts 2022 to 2025) | main explanatory variable; academic controls; ED denominator; alternative size control | downloaded by hand in December 2026; the exact tool, filters and download dates were **not recorded** (see §3.7.1); the terms allow non-commercial use but say nothing about redistribution, so the files stay local |
| School directory and membership | NCES Common Core of Data, through ELSI | school and district IDs, school type, grade span, grades 9-12 and total membership, race and ethnicity counts, coordinates | school-year | 2021-22 to 2024-25 | identifiers; main size control; demographic shares; locations | public domain |
| Boys' basketball records | NOVA Hoops (third-party compilation) | final standings (overall win-loss, transcribed by hand from images) and game-by-game results (parsed) | team-season | 2021-22 to 2024-25 | outcomes | permitted automated download with a SHA-256 manifest; no terms found; no explicit redistribution permission, so kept local |
| Football records | Hatfield Sports exports of the VHSL weekly football ratings (final week) and playoff brackets (third-party compilation) | regular-season win-loss-tie records and playoff results | team-season | 2021-22 to 2024-25 | outcomes; VHSL classification | permitted automated download with a manifest; facts taken from copyrighted PDFs, which are not redistributed |
| County economic indicators; school-district poverty | U.S. Census Bureau, SAIPE | county median household income and poverty rates with 90% intervals; district population aged 5-17 and children aged 5-17 in poverty | county-year; district-year (5 areas × 4 years) | estimate years 2021-2024 | supplementary area-level context only | public domain; manifest committed |
| Consumer Price Index (CPI-U) | U.S. Bureau of Labor Statistics | annual averages 2021-2024 | national | 2021-2024 | converts income to 2024 dollars | public; raw response and hash committed |
| School names and special status | Fairfax County Public Schools documents | Woodson rename; TJ's regional status and participating divisions | school | n/a | classifying schools | read and cited; no data downloaded (`reports/data_sources.md` §2.5) |
| Division boundaries (Phase 6) | U.S. Census Bureau cartographic boundary file, 2024 | unified school district boundaries | division | 2024 | maps only | public domain |
| Census tract context (Phase 6) | U.S. Census Bureau ACS 2020-2024 5-year estimates and 2024 TIGER/Line tracts | median household income, poverty and child poverty for the tract containing each school | census tract | 2020-2024 | **dashboard context only; not used in any model** | public domain |
| Attendance boundaries (Phase 6) | Fairfax County GIS, 2026-27 layer | Fairfax high school attendance areas | attendance area | 2026-27 (after the study period) | **local dashboard context only; not used in any model** | internal or personal use only; never redistributed |

My research plan also listed MaxPreps (records, rankings and ratings) and VHSL (classifications and postseason results). I did not use either because their rules do not allow automated collection (§3.10.2).

## 3.6 Variables and measurement

### 3.6.1 Outcome variables

**Full-season win percentage (main outcome, `overall_win_pct`).** For a team-season with W wins, L losses and T ties, including postseason games:

$$
\text{Win\%} = 100 \times \frac{W + 0.5\,T}{W + L + T}
$$

This is the formula from my research plan. I compute it only for verified full-season records. Every row I collected has T = 0: basketball games cannot end in a tie, and the published football records contain no ties (`reports/feature_engineering.md` §2).

**Regular-season win percentage (alternative outcome, `regular_season_win_pct`).** The same formula, using only games played before a team's first official tournament game. In football that means every game before the region playoffs. In basketball it means every game before the district tournament (holiday and non-district tournaments count as regular season). Postseason games are earned by winning and are played against strong opponents, so the full-season number partly rewards success twice. The regular-season number removes that dependence on postseason formats, though not on schedule strength.

**The two sports keep records differently.** So I compare outcomes within each sport, or in the combined model with sport-specific terms:

| | Football | Boys' basketball |
|---|---|---|
| Source of the overall record | Hatfield ratings (regular season) plus playoff bracket games | NOVA Hoops final standings (every game) |
| Regular season | VHSL-rated games | standings minus district, region and state tournament games |
| Postseason | VHSL region and state playoffs | district tournament plus VHSL region and state |
| Typical length | about ten regular-season games | roughly twice as many games |

**Outcomes I did not model.** Postseason win percentage, district tournament results and championships are kept as descriptive variables, and playoff qualification is used descriptively only. Basketball postseason formats vary by district (two districts run limited-field tournaments), so those outcomes are not comparable across schools (`reports/eda_modeling_handoff.md` §7.4).

### 3.6.2 Variable roles

| Role | Variable | Model term | Source | Level | Unit |
|---|---|---|---|---|---|
| Outcome | full-season win percentage | `overall_win_pct` | athletic records | team-season | percentage points (0-100) |
| Alternative outcome | regular-season win percentage | `regular_season_win_pct` | athletic records | team-season | percentage points |
| **Main explanatory variable** | ED share | `econ_disadvantaged_pct` | VDOE | school-year | percentage points |
| Size control (H3) | NCES grades 9-12 enrollment | `nces_enrollment_100` | NCES | school-year | hundreds of students |
| Academic block (H2) | 4-year on-time graduation rate | `graduation_rate_pct` | VDOE | school-year (cohort) | percentage points |
| Academic block (H2) | reading SOL pass rate | `reading_sol_pass_rate_pct` | VDOE | school-year | percentage points |
| Academic block (H2) | complete math SOL composite | `math_sol_composite_pct` | VDOE | school-year | percentage points |
| Demographic block | Asian, Black, Hispanic, American Indian or Alaska Native, Native Hawaiian or Pacific Islander, and two or more races shares (White share left out as the reference) | `*_pct` | NCES | school-year | percentage points |
| Institutional block (supplementary) | VHSL classification indicators (Class 6 reference) | `vhsl_class_3`, `_4`, `_5` | athletic records | team-season | indicators |
| Fixed effects | academic year; school division; division-year; school | indicators | identifiers | n/a | n/a |
| Alternative measures (sensitivity only) | VDOE total enrollment; partial math composite | | VDOE | school-year | |
| Supplementary area-level context | county median household income (2024 dollars, per $10,000); district school-age child poverty share | `county_income_10k`, `district_poverty_pct` | Census SAIPE | county-year; district-year | |
| Supplementary geographic context (Phase 6, not modelled) | census tract income and poverty; Fairfax attendance boundaries | n/a | ACS; Fairfax County GIS | tract; attendance area | |

All percentages are on a 0-100 scale. Every column is defined in `reports/final_data_dictionary.csv` and `reports/engineered_variable_dictionary.csv`.

### 3.6.3 Economic disadvantage share

$$
\text{ED share}_{it} = 100 \times \frac{\text{ED students (total)}_{it}}{\text{VDOE total enrollment}_{it}}
$$

Both counts come from the same VDOE fall membership collection, and the two files match one to one for all 236 school-years. I kept the numerator and denominator, plus a full-time-only version as an alternative. When VDOE hid a small part-time count but published the total, I used the total and never worked backward to the hidden number (`reports/feature_engineering.md` §4).

**Reporting shifts.** The ED share jumps sharply in some divisions and years. In Phase 3 I defined two flags and never changed them:
- `ed_division_shift_flag`: the division's study-school share changed by at least 3 percentage points from the year before (7 of 20 division-years; 69 school-years);
- `ed_large_school_change_flag`: a school's own share changed by more than 15 points (7 school-years).

I still do not know the cause. Possible but unconfirmed explanations include a VDOE guidance memo (Memo #022-23, February 2023), the end of universal pandemic school meals, expansion of the Community Eligibility Provision, and differences in how divisions report. Virginia's statewide Medicaid direct certification started before the study period, so it cannot explain the shifts on its own. The flagged rows stay in the main sample, and I test their influence with division-by-year fixed effects and samples that drop them (§3.9). I do not treat any of these steps as a fix for the measure.

**Different poverty measures are not interchangeable.** VDOE's ED status, free or reduced-price lunch eligibility and Census poverty measure different things for different populations. The NCES export I collected has no lunch-eligibility columns, so I could not build that measure (decision D6).

### 3.6.4 Academic measures

- **Graduation rate.** VDOE's published 4-year on-time rate for the class graduating at the end of the academic year. Cohort size and graduate count are kept alongside it.
- **Reading SOL pass rate.** VDOE's published pass rate for the English reading test.
- **Math SOL composite.** The VDOE files only include end-of-course math tests (Algebra I, Geometry and Algebra II). The composite pools the three tests, weighting each by the number of students tested:

$$
\text{Math}_{it} = 100 \times \frac{\sum_{k} P_{ikt}}{\sum_{k} N_{ikt}}, \quad k \in \{\text{Algebra I}, \text{Geometry}, \text{Algebra II}\}
$$

Here P is the pass count and N the number tested. I compute it only when all three tests have both counts published (220 of 236 school-years). It is a pass rate per test taken, not a share of individual students. For the 16 school-years with a hidden component, a partial composite sits in its own column. I use it only in sensitivity checks and never swap it in for the complete measure (decision D3).

**Suppressed values.** VDOE hides small counts and replaces some rates with "<50" or ">50". I record these with a status and never reconstruct them. In four TJ rows the published rate is slightly higher than the rate implied by the published counts. I kept the published rate, computed the count-based rate as well, and flagged the rows (`reports/feature_engineering.md` §6).

### 3.6.5 Enrollment and institutional characteristics

- **Main size control: NCES grades 9-12 enrollment** (decision D5). It counts the students who can actually play varsity high school sports, so it leaves out grades 7 and 8 at the three secondary schools and small preschool programs. Models use it in hundreds of students. My research plan says "student enrollment" without naming a source; `reports/feature_engineering.md` §3 explains the choice.
- **Alternative size control: VDOE total enrollment** (fall membership, all grades). I use it only in one sensitivity check (E1) and never in the same model as the NCES measure.
- **VHSL classification.** The VHSL class of each team-season; Classes 3 to 6 occur in the study. It enters only supplementary models, as indicators with Class 6 as the reference, because Class 3 has just one school (§3.8.4).
- **School division** and **academic year**, which the plan lists as controls, enter as fixed effects (§3.8.5).

### 3.6.6 Demographic measures

I computed seven NCES race and ethnicity shares, each as the group count divided by NCES total students: American Indian or Alaska Native, Asian, Black, Hispanic, Native Hawaiian or Pacific Islander, two or more races, and White. They add up to exactly 100 on every row. That creates a problem in a regression with an intercept: the seven shares are perfectly collinear, meaning any one can be computed from the other six. So I left out the White share. Each remaining coefficient then compares a school's composition with the White share, holding the other predictors constant (decision D4). These are school-level comparisons of composition, not statements about individual students or groups. The American Indian or Alaska Native and Native Hawaiian or Pacific Islander shares each vary by less than two percentage points, so a per-point coefficient for them extrapolates far beyond the data. A smaller block with only the Asian, Black and Hispanic shares is a supplementary sensitivity check.

### 3.6.7 Area-level economic context

County median household income and the district school-age child poverty share are SAIPE estimates from a statistical model, for **5 divisions × 4 years = 20 area-years**. They describe everyone living in a county or school district, not the students at a school. I converted income to 2024 dollars with the national CPI-U annual average, which ignores Northern Virginia's higher price level. Both measures are attached through the division that runs each school, not the school's physical location, and I checked the rows for schools located outside their division's county. On the 20 public area-years, about 97% of the variance in income and 92% in poverty lies between divisions (`reports/multiple_linear_regression.md` §8). These measures therefore say almost nothing about differences between schools in the same division, and I use them only in separate exploratory models (§3.8.10).

### 3.6.8 Extra geographic context from Phase 6

In Phase 6 I added two kinds of geographic context to the interactive dashboard: Census tract income and poverty for the tract that contains each school building (ACS 2020-2024 5-year), and, for Fairfax schools only, the county's 2026-27 attendance boundaries. **These are supplementary geographic context for exploring the data. They were not used in any Phase 5 statistical model and play no part in any result or conclusion in this report.** A tract describes the neighborhood around a school building, not the school's students, and the attendance boundaries come from after the study period.

## 3.7 Data preparation and quality control

I built the analysis datasets in Phases 2 and 3. Every step is in a script or notebook, and I never edited a source file. The details are in the reports cited below.

### 3.7.1 Collecting the data (Phase 2)

- **Athletic records.** Scripts downloaded the basketball results pages and standings images (NOVA Hoops) and the football ratings and bracket PDFs (Hatfield Sports). They checked each site's robots rules, waited between requests, and logged each file's URL, size, download time and SHA-256 hash in a manifest (`scripts/02_collect_novahoops.py`, `scripts/06_collect_hatfield_football.py`). Game logs were parsed automatically. I transcribed the standings images by hand and checked them with code. Football tables were parsed from the PDFs (`scripts/03`, `scripts/07`). `scripts/04` and `scripts/05` assembled and validated the athletic dataset (`reports/athletic_data_sources.md`; `reports/athletic_data_quality.md`).
- **VDOE files.** I downloaded these by hand from VDOE web tools. I did not record the exact tool, filters or download dates at the time, and I could not recover them later. What is known: the CSV column layouts match VDOE's Build-A-Table exports, the enrollment workbook carries a sheet title and download date that match a School Quality Profiles export, and the local file dates are 19 and 20 December 2026. These are consistent with VDOE as the source but do not confirm the exact tool, so the provenance stays labelled unverified (`reports/data_sources.md` §2.2).
- **NCES directory.** Exported from ELSI.
- **Census SAIPE.** Downloaded by a script that checks robots rules and keeps a manifest (`scripts/08_collect_economic_data.py`; `reports/economic_data_sources.md`). I retrieved the CPI-U figures once from the BLS public API and saved the raw response and its hash.
- Before cleaning, I ran a read-only audit of quality, reproducibility and redistribution status (`reports/data_collection_audit.md`).

### 3.7.2 Identifiers, standardization and name changes (Section 3.2)

- **One key per school.** Every school is keyed on its 12-digit NCES ID. VDOE division and school numbers are zero-padded and combined, because 98 VDOE school numbers repeat across divisions. I always link on division and school together.
- **No fuzzy matching.** All joins use identifiers. The only name-based link (the 2024-25 VDOE grade workbook, used only as a cross-check) is logged school by school.
- **Name changes.** I verified the Woodson rename from an FCPS source. I resolved Alexandria City High School's name variants and the two Freedom High schools by identifier. Both the display name and the name used in each source are kept.
- **Year rules.** Academic years, graduation cohorts and Census years are mapped with documented rules (§3.3).
- **Two geographies.** Each school carries both the county code of the division that runs it (used for Census data) and the county where the building is.

Source: `reports/data_standardization_report.md`; `reports/column_name_mapping.csv`.

### 3.7.3 Merging (Section 3.5)

Ten joins combine the school-year tables (ED, enrollment, demographics, academics, NCES characteristics), the school table, the county and district Census tables, and the athletic table. Each join ran through an audited merge function that stops if anything unexpected happens: shared columns that disagree or were not declared, unused keys, a changed row count, a changed data type or new missing values. All ten joins finished with zero unmatched rows, and every shared column was identical across tables (`reports/data_merge_report.md`).

### 3.7.4 Duplicates (Section 3.3)

I checked every table for exact duplicates (ignoring row numbers) and for duplicates on its unit key. No rows were removed. Repeated school IDs are expected because of years, tests, sports and grades. The unresolved athletic record conflicts are single rows with the competing value stored beside them, not duplicate rows (`reports/missing_values_and_duplicates.md` §7).

### 3.7.5 Missing data (Section 3.3)

- Every non-numeric cell got a status from a fixed list (for example: reported, suppressed small cell, censored below or above 50, not applicable by design, structurally missing, not collected).
- I did **no imputation, no zero-filling, no reconstruction of hidden values and no deletion of rows**. "Not applicable" (such as Gainesville's first football season and first graduation class) is kept separate from "missing".
- Each model uses the rows where all of its variables are observed, picked with an explicit filter. This is called available-case analysis. I also fit every central model on one fixed common sample, so that comparisons between models use exactly the same rows (§3.8.4).
- Most missing values in the models come from the complete math composite, whose hidden components are concentrated in Prince William County. Common-sample results describe that subset (§3.10.1).

Source: `reports/missing_values_and_duplicates.md`.

### 3.7.6 Checking the athletic records

- **Internal consistency.** For every football row, the overall record equals the regular season plus the postseason. Basketball regular-season records (standings minus tournament games) never drop below zero and add up (`reports/athletic_data_quality.md` §3).
- **Standings versus game logs.** Where the basketball standings and a recount of the game log disagree, I kept the published standings as the main record and stored the recount for reference.
- **Independent cross-check.** I checked a sample of records against independent public reports (`reports/athletic_data_quality.md` §6).
- **Record quality labels.** Each team-season is labelled as a verified full season, a partial record (TJ football), an exceptional circumstance, a short but complete season, an unresolved conflict, or no varsity program (`reports/feature_engineering.md` §2).
- **Unresolved conflicts.** Four records disagree between sources: three football records (ratings report versus bracket) and one basketball record (standings versus a news report). All main analyses use the primary record. The documented alternative is used in a sensitivity check (A1). I did not settle conflicts by averaging or by picking whichever record fit the results.
- **Exceptional circumstances.** Two football seasons affected by a 2024-25 playoff dispute, and one shortened season, are computed as recorded and flagged.
- **Basketball game labels.** Before modelling, I found that a few postseason games in the basketball game log are labelled as regular-season games. This does not change overall records, which come from the published standings, but it puts a few games on the wrong side of the regular-season and postseason split. I applied an audited correction only in a separate local version of the data (variant v1), which is used for the regular-season sensitivity models. Two team-seasons could not be resolved from the evidence I had, so they are left out of those models. The master datasets were not rebuilt (`reports/basketball_classification_correction_plan.md`; `reports/model_diagnostics_sensitivity.md` §4).

### 3.7.7 Economic disadvantage flags

I defined the two ED flags (§3.6.3) in Phase 3, before any modelling, using documented thresholds, and carried them unchanged into every later dataset. Each row also has a measurement note. The flags define sensitivity samples S3 and S4. They are not corrections and not a treatment variable.

### 3.7.8 Final datasets and sample rules (Section 3.6)

Phase 3 produced three validated final datasets (`reports/final_data_validation.md`):

| Dataset | Unit | Rows × columns |
|---|---|---|
| `nova_high_schools_cleaned.csv` (main analysis panel) | team-season | 472 × 236 |
| `school_year_panel.csv` | school-year | 236 × 172 |
| `school_locations.csv` | school | 59 × 16 |

All 226 final validation checks passed, saving and reloading the CSVs gives identical data, and repeated runs produce byte-identical files. Samples are selected with flags, and no row is ever deleted. The approved decisions D1 to D6 (`reports/feature_engineering.md` §11) set the sample rules:
- **Main sample:** all 59 schools, including TJ (D1).
- **Full-season outcome models:** rows with a verified full-season win percentage, which leaves out TJ football and Gainesville's 2021-22 football season.
- **Complete measures:** the complete math composite only (D3), and NCES grades 9-12 as the size control (D5).
- **ED-flagged rows** stay in the main sample (D2); samples that drop them are sensitivity checks.

### 3.7.9 Reproducibility and record-keeping

- **Notebooks.** Phases 3 to 6 are in four notebooks (`notebooks/01` to `04`), saved without outputs. Each section runs validation checks: it confirms that inputs are unchanged (by SHA-256 hash), reproduces key numbers in an independent way, and makes sure outputs go only to git-ignored folders. Running the notebooks twice from fresh copies produced byte-identical analysis outputs.
- **Provenance.** Download manifests with hashes, a source URL on every athletic row, original row numbers carried through standardization, and a manifest and provenance file for the final datasets.
- **Versions.** Python 3.14 with pinned package versions in `requirements.txt`.
- **Confidentiality.** Files derived from the VDOE exports or the athletic compilations stay local and out of version control, because their redistribution permission is unresolved. The tracked reports contain methods and structural counts only. This also means a fresh copy of the repository cannot rerun the pipeline without the locally held data.

### 3.7.10 How the final workflow differs from the collection plan

- Athletic records come from permitted third-party compilations (NOVA Hoops, Hatfield Sports) instead of MaxPreps or VHSL.org, whose terms or robots rules prohibit automated collection. They are not official VHSL records.
- I could not get strength-of-schedule measures, state rankings or strength-adjusted ratings from a permitted source. Football points scored and allowed are also unavailable.
- I did not record the VDOE download details at the time, and they remain unverified.
- Census income and poverty are only available at county and school-district level. I did not collect housing value, athletic participation or athletic funding.
- The VDOE grade-level enrollment workbook only overlaps 2024-25, so it is used only as a cross-check.
- The basketball game-label correction exists only as a local analysis version; the master datasets were not rebuilt.

## 3.8 Statistical analysis

### 3.8.1 Overview

| Phase | Methods | Notebook | Method report(s) |
|---|---|---|---|
| 4 | summary statistics, socioeconomic groups, correlations, geographic and over-time patterns, outliers and leave-one-school-out checks | `02_exploratory_data_analysis.ipynb` | `descriptive_statistics.md`, `socioeconomic_group_comparisons.md`, `correlation_analysis.md`, `geographic_longitudinal_trends.md`, `patterns_and_outliers.md` |
| 5 | simple and multiple regression, fixed effects, within-school and cross-sport models, diagnostics and sensitivity, interpretation | `03_statistical_modeling.ipynb` | `simple_linear_regression.md`, `multiple_linear_regression.md`, `fixed_effects_interactions.md`, `model_diagnostics_sensitivity.md`, `statistical_interpretation.md` |

What I learned in Phase 4 shaped the Phase 5 models, which I fixed in a review before modelling started (`reports/eda_modeling_handoff.md` §7). Both phases use the same observations, so the Phase 5 models describe relationships relevant to the hypotheses but do not confirm them independently of the exploratory work.

### 3.8.2 Exploratory methods (Phase 4)

- **Summary statistics.** I summarised every variable from a list of variable definitions that separates "not applicable" from "missing". School characteristics are summarised over the 236 school-years (each counted once) and outcomes over team-seasons. Census variables are also summarised over their 20 distinct area-years.
- **Socioeconomic groups.** I split school-years into quartiles (four equal-sized groups) of the ED share across the 236 school-years. The cut points are frozen and reused, never recomputed, in every sensitivity scenario: S1 main sample; S2 without TJ; S3 without division-shift rows; S4 without either ED flag; S5 regular-season outcome. A school can move between quartiles from year to year. I compare group averages descriptively. A difference within 2 percentage points counts as "approximately similar", which is my own descriptive convention, not a significance test.
- **Correlations.** Pearson and Spearman coefficients on the same rows, with pairwise counts and at least three pairs. Pearson measures straight-line association; Spearman uses ranks, so it is less sensitive to extreme values. I describe strength with bands at 0.10, 0.30, 0.50 and 0.70. These are project conventions, not universal thresholds. I also flagged strong overlap between predictors (0.70 and 0.90) for the later collinearity checks.
- **Geographic and over-time comparisons.** Changes within each school between endpoint years (only where both years are observed), pooled shares weighted by students using published counts, and a three-level variance decomposition that splits each variable into differences between divisions, between schools in the same division, and within a school over time.
- **Patterns and outliers.** I screened for unusual values with a 1.5 × interquartile-range rule plus a robust z-score based on the median absolute deviation (flagging |z| > 3.5). Each unusual value was classed as a known source problem, a documented circumstance or unresolved. I also recomputed the ED-outcome correlations leaving out one school at a time. I fixed the stability labels before looking at the results, and I did not remove any outliers.

### 3.8.3 Notation

| Symbol | Meaning |
|---|---|
| *i* | school (the cluster), *i* = 1, …, G |
| *t* | academic year (2021-22 is the reference) |
| *s* | sport (football is the reference in combined models) |
| *d(i)* | the school's division (Fairfax County is the reference) |
| $Y_{it}$ | win percentage of school *i* in year *t* in the sport being modelled |
| $ED_{it}$ | ED share, percentage points |
| $E_{it}$ | NCES grades 9-12 enrollment, hundreds of students |
| $\mathbf{A}_{it}$ | academic block: graduation rate, reading SOL pass rate, complete math composite |
| $\mathbf{D}_{it}$ | demographic block: six non-White shares (White left out) |
| $\mathbf{C}_{it}$ | VHSL Class 3, 4 and 5 indicators (Class 6 left out) |
| $\lambda_t,\ \delta_{d},\ \eta_{d t},\ \mu_i$ | year, division, division-year and school fixed effects |
| $\beta$ | coefficient on the ED share: the difference in expected win percentage, in percentage points, for a school with a one-point higher ED share, holding the other terms constant |

Each sport is modelled separately unless I say otherwise. All models use ordinary least squares (OLS) with an intercept, except the fractional logit models in §3.9.

### 3.8.4 The sequence of regression models

The central models add groups ("blocks") of predictors step by step. I fixed this list before fitting anything (`reports/multiple_linear_regression.md` §3). I did not fit any other central model, and I did not add or drop variables after seeing results.

| Model | Predictors (all with an intercept) | What it estimates | Status |
|---|---|---|---|
| M0 Baseline | ED | the overall relationship between ED share and win percentage across schools | central (H1) |
| M1 Enrollment | ED, E | the ED relationship among schools of the same size | central (H3) |
| M2 Academic | ED, **A** | the ED relationship given academic performance, and the academic block given ED | central (H2) |
| M3 Demographic | ED, **D** | the ED relationship given racial and ethnic composition | central (descriptive adjustment) |
| M4 Institutional | ED, E, **C** | adds VHSL classification | supplementary (sparse Class 3) |
| **M5 Combined** | ED, E, **A**, **D** | the ED relationship holding all central blocks constant | central combined model |
| M6 Extended | M5 + **C** | | supplementary (sparse Class 3) |
| B_ACAD, B_DEM, B_INST | each block without ED | how each block relates to the outcome; restricted models for tests | descriptive |
| M3R, M5R | M3 and M5 with only the Asian, Black and Hispanic shares | smaller demographic block | supplementary sensitivity |

With year fixed effects, the baseline, enrollment and combined models are:

$$
\text{M0:}\quad Y_{it} = \alpha + \beta\, ED_{it} + \lambda_t + \varepsilon_{it}
$$

$$
\text{M1:}\quad Y_{it} = \alpha + \beta\, ED_{it} + \theta\, E_{it} + \lambda_t + \varepsilon_{it}
$$

$$
\text{M5:}\quad Y_{it} = \alpha + \beta\, ED_{it} + \theta\, E_{it} + \mathbf{A}_{it}'\boldsymbol{\gamma} + \mathbf{D}_{it}'\boldsymbol{\pi} + \lambda_t + \varepsilon_{it}
$$

M2 and M3 swap the enrollment term for the academic or demographic block alone. I first fit each model without fixed effects (F0, Section 5.2) and then with the fixed-effect sets in §3.8.5. The **primary year-adjusted models** for the hypotheses are M0 and M1 with year fixed effects (F1).

**Different models answer different questions.** M1, M2 and M3 each add a different block; they are parallel, not nested inside each other. When the ED coefficient changes after a block is added, that tells me how the relationship looks under different controls. It is not mediation, and it does not mean the block "explains" or "removes" an effect. ED, the Hispanic share and the academic measures overlap substantially, so the demographic and combined models estimate the ED relationship among strongly correlated predictors, which is a different question. Some of those controls may also sit on a path between economic conditions and athletic outcomes, so controlling for them changes what is being measured (this is called overadjustment). I never picked a model based on fit or significance.

**Available-case and common samples.** I fit each central model on its own available-case sample and on the common sample (§3.4.2). Comparing the same model on two samples shows the effect of which rows are used. Comparing different models on the common sample shows the effect of the specification. An accounting identity splits each change in the ED coefficient into a sample part and a specification part. It is arithmetic, not an explanation of causes.

**Classification.** I treat any VHSL class level with fewer than five schools as sparse. Class 3 has one school, so its clustered standard error is unreliable. M4, M6 and B_INST are therefore supplementary, and I do not interpret the Class 3 coefficient. I did not merge classes or drop the school.

### 3.8.5 Fixed effects

A fixed effect is a separate intercept for each group, such as each year. Adding one means the model only compares schools within the same group (`reports/fixed_effects_interactions.md` §4):

| Code | Fixed effects | Comparison | Role |
|---|---|---|---|
| F0 | none | all schools and years pooled | reproduces Sections 5.1 and 5.2 |
| **F1** | year ($\lambda_t$) | schools in the same academic year | **primary year-adjusted specification** |
| F2 | year + division ($\lambda_t + \delta_{d(i)}$) | schools in the same year and division, assuming the gap between divisions stays constant | geographically adjusted comparison |
| F3 | division-year ($\eta_{d(i)t}$) | only schools in the same division and year | main robustness specification |

For example, with F3 the model is:

$$
Y_{it} = \beta\, ED_{it} + \mathbf{X}_{it}'\boldsymbol{\phi} + \eta_{d(i)t} + \varepsilon_{it}
$$

Year effects soak up anything that changes for all schools in a year, such as league-wide changes. Division-year effects soak up anything shared by all schools in a division in a given year. That includes a division-wide shift in ED reporting, as long as it moves every school by the same amount, but not a shift at a single school. Census area measures do not vary within a division-year, so they cannot be estimated under F3, and I do not fit them with fixed effects. Alexandria City's division-years each contain one school, so they add no comparison under F3. This is how I implemented the plan's division and year controls.

### 3.8.6 Comparing within schools: school fixed effects

School fixed effects compare each school with itself over time:

$$
\text{SF1:}\quad Y_{it} = \beta_W\, ED_{it} + \mu_i + \lambda_t + \varepsilon_{it}
$$

Here $\beta_W$ describes how a school's win percentage differs, on average, in years when its own ED share is higher than usual, after removing year effects. That is a **different quantity** from the comparison across schools in M0 and M1. Each school has at most four seasons, and its ED share changes only a little over that time (partly because of the unresolved reporting shifts). So these estimates are imprecise and may be biased toward zero by measurement error. I fit supplementary school fixed-effects models with enrollment (SF2) or the combined block (SF5) only if every predictor varied within at least 10 schools and had a within-school variance inflation factor below ten, a rule I set before fitting. For the main standard errors I follow Cameron and Miller (2015) and do not count the school effects in the small-sample correction, because they are nested inside the school clusters. Two more conservative versions are recorded as alternatives (`reports/fixed_effects_interactions.md` §6).

### 3.8.7 Splitting within-school and between-school variation

I also split each school's ED share into its average over the estimation years and its year-to-year deviation from that average:

$$
\text{WB1:}\quad Y_{it} = \alpha + \beta_B\, \overline{ED}_i + \beta_W\, (ED_{it} - \overline{ED}_i) + \lambda_t + \varepsilon_{it}
$$

$\beta_B$ compares schools with different average ED shares, and $\beta_W$ looks at a school's deviations from its own average. I test whether they differ with a linear contrast that uses the full clustered covariance matrix. In a balanced panel $\beta_W$ equals the school fixed-effects estimate. In unbalanced samples, adding school averages of the year indicators (called Mundlak terms) restores that equality, which I verified numerically. I did not fit a random-effects model.

### 3.8.8 Comparing the two sports in one model

To compare the sports directly, I stacked the football and basketball rows and added a basketball indicator $BB_s$:

$$
\text{I1:}\quad Y_{its} = \alpha + \beta\, ED_{it} + \kappa\, BB_s + \psi\, (ED_{it} \times BB_s) + \lambda_{ts} + \varepsilon_{its}
$$

$\lambda_{ts}$ are year effects for each sport. The cross-sport test asks whether ψ = 0, meaning the straight-line ED slope is the same in both sports. Clusters are schools spanning both sports, so the model allows a school's football and basketball rows to be related. The standard error of the difference uses the full covariance matrix, so the two sport estimates are never treated as independent. Variants drop the year effects (I0), use sport-specific division-year effects (I3), interact the full combined block with sport (I5F), or use common controls for both sports (I5R), each fitted on the available, matched or common samples set for it (`reports/fixed_effects_interactions.md` §3). The fully interacted models reproduce the separate sport models exactly. The test compares straight-line slopes only (`reports/fixed_effects_interactions.md` §9).

### 3.8.9 An exploratory curved model for basketball

Phase 4 suggested that a straight line might not describe the basketball pattern well, so I compared the basketball models M0, M1 and M5 with quadratic versions (Q0, Q1, Q5) on the same rows:

$$
Y_{it} = \alpha + \beta_1 (ED_{it} - 30) + \beta_2 (ED_{it} - 30)^2 + \cdots + \varepsilon_{it}
$$

I centred ED at 30 percentage points, a value fixed before fitting, so $\beta_1$ is the slope at an ED share of 30%. The slope at any point is $\beta_1 + 2\beta_2(ED - 30)$, and I report it only inside the observed ED range. The curve's turning point is $30 - \beta_1 / (2\beta_2)$, with an approximate (delta-method) interval. I call a turning point **supported** only if it lies inside the observed range with at least five schools below it, five at or above it, and five within five points. I never present a turning point as an established threshold, and a higher R² alone does not show that the curve is better. Because the idea came from the same data, this analysis is exploratory and I do not use it to evaluate an original hypothesis.

### 3.8.10 Area-level models (exploratory)

County income and district poverty go into separate models (G1 to G4), each with and without ED. They never enter the central models and never appear together. School-clustered standard errors would treat about 58 schools as independent evidence about a variable that has only 20 distinct values across five divisions. So I label these models exploratory and geographically limited (`reports/multiple_linear_regression.md` §8).

### 3.8.11 Joint tests and the direction of the academic block (H2)

To test a group of coefficients at once, I use cluster-robust Wald tests, $F = W/q$ on $(q,\ G-1)$ degrees of freedom. I only run them for nested models fitted on the same rows (the common sample). The planned tests (T01 to T15) cover the enrollment, academic, demographic and class blocks against M0 or M1, each block added to the combined model, and ED given each block.

A joint test says whether a block is related to the outcome, but not in which direction. For H2, I estimate the direction with one contrast: the sum of the three academic coefficients, which corresponds to a school scoring one point higher on all three measures:

$$
\Delta_A = \gamma_{\text{grad}} + \gamma_{\text{read}} + \gamma_{\text{math}}
$$

I compute it without ED (B_ACAD) and with ED (M2) on the common sample, using CR1 standard errors (`reports/statistical_interpretation.md` §3). The Phase 4 correlations are context only. I changed to this rule at the Section 5.5 checkpoint review, after results were available (§3.10.2).

### 3.8.12 Standard errors and inference

**Why I cluster by school.** Each school shows up as many as four times per sport (once per year) and, in the combined model, in both sports. A school's seasons share a lot that I cannot measure, like its community, facilities, coaches and league, and its school characteristics repeat across its rows. So its observations are unlikely to be independent. Ordinary standard errors would treat every row as a separate piece of evidence and would usually make results look more precise than they are. I clustered standard errors by school to account for this. Clustering allows any pattern of correlation among a school's own rows, while still assuming different schools are independent.

**Estimator.** I use the cluster-robust CR1 estimator, which includes a standard small-sample correction:

$$
\hat{V}_{CR1} = \frac{G}{G-1}\cdot\frac{n-1}{n-k}\,(X'X)^{-1}\left(\sum_{g=1}^{G} X_g'\hat{u}_g\hat{u}_g'X_g\right)(X'X)^{-1}
$$

Here *n* is the number of rows, *k* the number of parameters, and $X_g$ and $\hat{u}_g$ are the rows and residuals for school *g*. Tests and intervals use a *t* distribution with G − 1 degrees of freedom. I also stored conventional and HC3 standard errors, but only for comparison. During validation I recomputed every clustered covariance matrix, p-value and Wald statistic by hand.

**Conventions.** Two-sided tests, 95% confidence intervals and a 5% significance level. An interval that includes zero does not show that there is no relationship, and failing to reject a null hypothesis never proves it. A statistically significant result is not automatically an important one (§3.8.14).

**What clustering misses.** School clusters do not capture links between schools. Teams play each other, share district schedules and leagues, and divisions may report data in similar ways. With only five divisions, clustering at the division level would not be reliable either. This remains a limitation (§3.10.1).

**Extra checks on the inference** (`reports/model_diagnostics_sensitivity.md` §7 and §13):
- **Wild cluster bootstrap.** A resampling check that redraws the data at the school level. I used the restricted version (with the null hypothesis imposed), Rademacher weights drawn per school, the same CR1 test statistic, and 9,999 replications with a fixed seed. It covers seven planned targets: the year-adjusted ED slopes from M0, M1 and M5 for each sport, and the I1 cross-sport contrast. I checked its accuracy with a seeded simulation and report Monte Carlo standard errors. It supplements CR1 inference; it does not replace it.
- **Multiple-testing adjustments.** Running many tests raises the chance of a false positive. I applied Holm (controls the chance of any false positive) and Benjamini-Hochberg (controls the expected share of false positives) adjustments to one planned family of seven central tests, using CR1 p-values as inputs and showing them beside the bootstrap p-values. All other p-values are exploratory and do not count as independent confirmation.

### 3.8.13 Model diagnostics

For each diagnostic model (`reports/model_diagnostics_sensitivity.md` §5 to §9):
- **Residuals:** plots against fitted values, ED, enrollment, year and division; histograms, normal Q-Q and scale-location plots; skewness, kurtosis and the share of fitted values outside 0-100. OLS coefficients do not need normal errors to be unbiased, so normality tests are descriptive only.
- **Unequal variance (heteroskedasticity):** Koenker's version of the Breusch-Pagan test with three sets of auxiliary variables. These tests assume independent rows, so they are only screens and never replace clustered inference.
- **Dependence:** correlations between a school's residuals in back-to-back seasons, the share of residual variation that lies between schools, and the correlation between a school's football and basketball residuals.
- **Multicollinearity** (predictors that overlap heavily): variance inflation factors (VIFs), generalized VIFs for blocks, condition numbers, and the rank of every design and clustered covariance matrix. VIF cutoffs of 5 and 10 are descriptive screens. I never dropped a variable because of a high VIF, a sign change or a large p-value.
- **Influence:** leverage, studentized residuals, Cook's distance, DFFITS and DFBETAS for the focal term, with screening cutoffs (2k/n, 4/n, |3|, 2/√n). These flags point to rows worth a closer look; they are not reasons to delete rows.
- **Bounded outcome:** OLS can predict values below 0 or above 100. I flag such predictions and never clip them, and fractional logit models serve as an alternative (§3.9).

### 3.8.14 Effect sizes and how I interpret them

- **Practical units.** I report ED slopes per **10 percentage points** of ED share, with confidence intervals. A 10-point difference in win percentage is about one game in a ten-game season, or two games in a twenty-game season. I also convert slopes into wins per season using each sport's typical season length in the data.
- **Fit.** I treat changes in R² and adjusted R² as added fit only between nested models on the same rows. Pooled and within-school R² measure different things, so I do not compare them directly.
- **Curved and logit models** are summarised through marginal effects and average marginal effects, not raw coefficients. I never compare logit coefficients directly with OLS slopes.
- **Reporting.** I report every planned model, whatever its direction or significance. I do not use the word "proven". I never use results to rank schools, and I do not read residuals as a measure of school quality.
- **Traceability.** Every reported number can be traced to a row of the Phase 5 master registry. In Section 7.1 I re-checked every number used in this report against its source (126 of 126 checks).

### 3.8.15 Software and validation

I used Python 3.14 with pandas, NumPy, SciPy and statsmodels (version 0.15.0) for estimation, and matplotlib and Plotly for figures. Package versions are pinned in `requirements.txt`. Each notebook section checks its own results: coefficients are reproduced with NumPy least squares, clustered covariances with a hand-built sandwich formula, influence statistics by actually deleting rows and refitting, and fixed-effects slopes with the Frisch-Waugh-Lovell theorem. I ran the notebooks twice from fresh copies and got byte-identical analysis outputs.

## 3.9 Robustness and sensitivity checks

These checks ask whether the main relationships depend on particular data, sample or modelling choices. I listed them in a manifest before fitting the Section 5.4 models (`reports/model_diagnostics_sensitivity.md` §3 and §11). Their results are in Chapter 4 [PLACEHOLDER: Section 7.3].

| Check | Definition | What it tests |
|---|---|---|
| **Fixed-effect sets** (F0 to F3) | §3.8.5 | whether the relationship depends on comparing schools across years or divisions, or on division-wide reporting changes |
| **Without TJ** (S2) | all TJ seasons removed (58 schools) | whether the regional magnet, whose students do not come from an attendance area, shapes the relationship; football is unchanged by construction |
| **Without division-shift rows** (S3) | rows with `ed_division_shift_flag` removed | sensitivity to division-years with sudden ED reporting changes |
| **Without any ED flag** (S4) | rows with either ED flag removed | same as S3, also removing large single-school changes |
| **ED × flag interaction** | ED interacted with an any-flag indicator, year effects, full sample | whether the ED slope differs on flagged rows (a diagnostic, not a treatment) |
| **Other enrollment measure** (E1) | VDOE total enrollment instead of NCES grades 9-12 | sensitivity to the size measure |
| **Lightridge row** (E2) | NCES enrollment without the incomplete 2021-22 row | sensitivity to one grade-coverage problem |
| **Alternative records** (A1) | the documented alternatives for the four unresolved record conflicts | sensitivity to disputed records |
| **Regular-season outcome** (RS) | regular-season win percentage (basketball: audited variant v1), compared with a full-season twin on the same rows | sensitivity to postseason structure |
| **Fractional logit** (FL0, FL1, FL5) | a quasi-likelihood model with a logit link for win percentage / 100, year effects, CR1 by school; compared through average marginal effects and +10-point differences | whether the straight-line model is a problem for an outcome stuck between 0 and 100 |
| **Frozen ED quartiles** (QRT) | Q2 to Q4 indicators (Q1 reference) using the Phase 4 cut points, without forcing a steady trend | sensitivity to the straight-line form |
| **Curved model checks** | basketball quadratics under S2, S3, S4, A1, RS, the smaller demographic block, and without the most influential school | stability of the exploratory curve and its turning-point support |
| **Influential observations** | leverage, Cook's distance, DFFITS, DFBETAS (§3.8.13) | whether single team-seasons dominate an estimate |
| **Leave-one-school-out** | each school removed in turn (all seasons, both sports in the combined model) and the model refitted | whether one school determines the estimate, its direction or its interval |
| **Other inference methods** | conventional and HC3 errors, wild cluster bootstrap, Holm and Benjamini-Hochberg adjustments | whether the uncertainty statements depend on the method |
| **Sample composition** | available-case versus common samples; matched versus available school-years in the combined models | whether differences come from the model or from which rows are used |
| **Each sport separately** | separate sport models and the I1 cross-sport contrast | whether the pattern differs between sports |

**Same question versus different questions.** The fixed-effect sets F1 to F3, the TJ, ED-flag, enrollment, record and outcome scenarios, fractional logit, and the influence and leave-one-school-out analyses all check the **same** relationship across schools. School fixed effects, the within-between split, the demographic and combined models, and the exploratory curve answer **different** questions. I report them next to the robustness checks, but they do not count as tests of whether the main relationship is robust. That is why the Section 5.5 interpretation keeps two robustness labels: the original Section 5.4 label and an "estimand-aware" label that sets aside comparisons that change the quantity being estimated.

**S3 and S4 change two things at once.** Dropping flagged rows removes whole division-years (in one year only one division is left) and leaves some schools with a single season. So if an estimate changes in these scenarios, I cannot credit the change to better measurement alone, and I do not assume they recover the true coefficient.

**Stability labels.** I summarised each comparison with labels set before the Section 5.4 results were seen, and never based on p-values alone: inconclusive (too imprecise or not identified); sensitive to the specification; sensitive to sample composition; influenced by individual schools; direction stable but size sensitive; and direction stable across the relevant scenarios (`reports/model_diagnostics_sensitivity.md` §13).

I did not use any sensitivity analysis to choose the final sample or model.

## 3.10 Limitations and departures from the plan

This section lists the limitations you need to understand the design. Chapter 6 discusses how each one bears on the interpretation of the results [PLACEHOLDER: Section 7.4]. The full list of nineteen limitations is in `reports/statistical_interpretation.md` §10.

### 3.10.1 Limitations of the design

1. **Observational design.** Every estimate is an association. Fixed effects remove only differences that stay constant within their groups. Changes over time, relationships running in the other direction, and overadjustment are all still possible.
2. **Missing variables.** Things that likely matter for winning are not measured: coaching, facilities, feeder programs, transfers, participation and funding.
3. **No strength-of-schedule measure.** I could not get schedule strength or strength-adjusted ratings from a permitted source. Win percentages reflect both how good a team is and who it played, and schools in the same district share opponents.
4. **Athletic records.** The records come from third-party compilations, not official VHSL records. The two sports define seasons differently, TJ football is partial, four record conflicts are unresolved, and the basketball game-label correction exists only as a local version.
5. **ED measurement.** The ED share has unresolved reporting shifts by division and year, so it may not be comparable across divisions or years. The sensitivity checks that drop flagged rows also change which schools and years are included.
6. **Overlapping predictors.** ED, the Hispanic share and the academic measures overlap substantially, so individual coefficients in the adjusted models are imprecise and depend on the specification.
7. **Limited coverage.** Five divisions in one metropolitan area over four years. The results may not apply to other regions or periods, and ED changes little within schools over four years.
8. **Missing observations and different samples.** The complete math composite is missing for a group of school-years concentrated in Prince William County, so the common samples differ from the full samples. The football and basketball samples also differ (TJ, Gainesville).
9. **Links between schools** through shared games and schedules are not captured by school clustering.
10. **Area-level measures** rest on 20 area-years and describe residents, not students.
11. **Many estimates.** Outside the seven-test family, the exploratory and sensitivity estimates are numerous and are not independent confirmations.
12. **Redistribution limits.** I cannot yet share the VDOE and athletic data, so others cannot reproduce the analysis from the public repository alone.

### 3.10.2 Departures from the research plan

Section 7.1 documented these differences between my research plan and the completed methods (`reports/findings_hypothesis_verification.md` §3). None of them changes the wording of a hypothesis.

| # | Research plan | Completed research |
|---|---|---|
| 1 | Academic measures: graduation rate and math SOL pass rate | The academic block adds the reading SOL pass rate; math is a composite of the end-of-course tests in the VDOE files |
| 2 | Strength of schedule as a high-priority control | Not available from permitted sources; not modelled |
| 3 | VHSL classification as a control | Only in supplementary models, because one class level has a single school |
| 4 | School division and academic year as controls | Implemented as fixed-effect sets (year; division + year; division-year) |
| 5 | Secondary outcomes: state ranking, playoff performance, strength-adjusted rating | Not modelled; regular-season win percentage is the only alternative outcome, and playoff qualification is descriptive only |
| 6 | Median household income and housing value (optional); participation and funding (optional) | Income and poverty appear only as area-level Census context in exploratory models, never as school-level predictors; housing value, participation and funding were not collected |
| 7 | MaxPreps and VHSL as athletic sources | Not used (automated collection not permitted); records come from permitted third-party compilations |
| 8 | Unit: one high school per sport | School × academic year × sport, with standard errors clustered by school for repeated observations |
| 9 | (not addressed) | **Timing:** the hypotheses predate all results, but the rules for classifying the evidence were established after the results were available. They are an interpretive convention, not a pre-registered test |
| 10 | Multivariate regression with controls and repeated observations | Adds school fixed effects, the within-between split, the wild cluster bootstrap, fractional logit models and the exploratory basketball curve |

I also made three changes during the analysis, each recorded at the time:
- I revised the H2 direction rule at the Section 5.5 checkpoint review to use the sum-of-coefficients contrast instead of the Phase 4 correlations (§3.8.11).
- I evaluate each hypothesis separately by sport (§2.3).
- The basketball game-label correction exists only as a local analysis version, used only by the regular-season sensitivity models (§3.7.6).

### 3.10.3 Pre-registration

This study was **not pre-registered**. My research plan fixed the question, hypotheses, scope and main variables before I collected any data. I fixed the model specifications in a review after the exploratory analysis and before the confirmatory models. I set the Section 5.4 robustness manifest and stability rules before fitting those models. The rules for classifying the evidence on each hypothesis were written after the results were available. Readers should keep this in mind when reading the hypothesis assessments.
