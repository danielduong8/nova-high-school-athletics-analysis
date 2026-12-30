# nova-high-school-athletics-analysis
Statistical analysis of socioeconomic, demographic and academic factors associated with high school athletic performance in Northern Virginia from 2021 to 2025.

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*. The research design is in [`reports/research_plan.pdf`](reports/research_plan.pdf).

## Research objective
How are socioeconomic conditions, school demographics and academic performance associated with athletic success across Northern Virginia public high schools? Hypotheses:
1. Schools with higher rates of economic disadvantage have lower athletic win percentages.
2. Schools with stronger academic performance have higher win percentages.
3. Socioeconomic conditions remain associated with athletic performance after accounting for enrollment.

## Scope
| | |
|---|---|
| Divisions | Fairfax County, Loudoun County, Prince William County, Arlington County, Alexandria City |
| School years | 2021-2022 to 2024-2025 |
| Schools | 59 traditional public high schools (VHSL members). Alternative, special-education and adult schools are excluded |
| Sports | Varsity football and boys' basketball |
| Unit | One school × school year × sport (472 athletic observations) |

## Data sources
| Data | Provider | File |
|---|---|---|
| Boys' basketball records | NOVA Hoops (novahoops.com) | `data/raw/athletic_performance.csv` |
| Football records | Hatfield Sports exports of the VHSL football ratings and playoff brackets (matthewhatfield.com/Football/) | same |
| Enrollment, economically disadvantaged counts, graduation rates, SOL results | Virginia Department of Education (download provenance still to be recorded) | `data/raw/school_*.csv`, `school_enrollment.xlsx` |
| School directory, IDs, race/ethnicity, coordinates | NCES Common Core of Data (ELSI) | `data/raw/school_directory.xls` |
| County income and poverty; school-district poverty | U.S. Census Bureau SAIPE | `data/raw/county_economic_indicators.csv`, `district_economic_indicators.csv` |
| School-division boundaries (map only; not attendance zones) | U.S. Census Bureau cartographic boundary file, 2024, Virginia unified school districts (public domain) | `data/raw/geographic_sources/2024/cb_2024_51_unsd_500k.zip` (git-ignored; re-download with script 09) |
| Neighborhood context: the census tract containing each school (dashboard only; not an analysis input) | U.S. Census Bureau ACS 2020-2024 5-year table-based Summary File (B19013, B17020) and 2024 TIGER/Line census tracts (public domain) | `data/raw/tract_context_sources/2024/` (git-ignored; re-download with script 11) |
| High school attendance boundaries, Fairfax County only, 2026-27 (local dashboard only, drawn on request; not an analysis input) | Fairfax County GIS, High School Attendance Areas layer; reproduction for internal or personal use only, no redistribution | `data/raw/attendance_boundary_sources/2026_27/` (git-ignored; re-download with script 12) |

The full documentation:
- [`reports/data_sources.md`](reports/data_sources.md): master source documentation.
- [`reports/data_dictionary.csv`](reports/data_dictionary.csv): every variable.
- [`reports/data_collection_audit.md`](reports/data_collection_audit.md): quality, reproducibility and redistribution review.
- Section reports: [athletic sources](reports/athletic_data_sources.md), [athletic quality](reports/athletic_data_quality.md), [economic sources](reports/economic_data_sources.md).

Sources were used only where automated access was permitted. MaxPreps, VHSL.org and similar sites were not scraped (see the athletic sources report).

**Not included in this repository (kept local).** These files are git-ignored until redistribution permission is settled:
- Downloaded third-party pages, PDFs and images.
- The VDOE exports.
- The athletic dataset and its transcriptions.
- The bulk parsed copies of third-party pages.

To rebuild them, use the download instructions in `reports/data_sources.md` §2.2.2 and the scripts below. The Census download manifest is included. The athletic download manifests (third-party URLs plus SHA-256 hashes), the eligible-school frame, the manual athletic records and the cross-check sample are kept local (git-ignored since the Phase 3 checkpoint, 22 Dec 2026) until redistribution permission is settled.

## Repository structure
```
data/raw/                    primary datasets (raw, unmodified)
  athletic_sources/          eligible-school frame, manual records, parsed tables, manifests
  economic_sources/          Census download manifest; bls_cpi_u/ CPI-U reference data (Section 3.4)
  geographic_sources/        Census boundary download manifest (Section 6.6; the zip itself is git-ignored)
  tract_context_sources/     Census tract and ACS download manifest (Section 6.8 refinement; the files are git-ignored)
  attendance_boundary_sources/  Fairfax attendance-boundary manifest and school crosswalk (Section 6.8 final refinement; the files are git-ignored)
data/processed/              all derived data, results, figures, dashboard builds and the full report, git-ignored (local only; see below)
  standardized/ cleaned/ features/ merged/   intermediate stages 3.2-3.5
  final/                     final analysis-ready datasets, schema, manifest, provenance (3.6)
notebooks/01_data_cleaning.ipynb   Phase 3 pipeline (Sections 3.1-3.6), saved without outputs
notebooks/02-04_*.ipynb       Phase 4 EDA, Phase 5 modelling, Phase 6 visualization (saved without outputs)
notebooks/assets/             data-free map page template and browser test harness (Section 6.6)
notebooks/nova_dashboard/     data-free dashboard package: Python modules and web/ template, styles, scripts, test harnesses (Sections 6.7-6.8)
scripts/                     01-09 collection, build and validation scripts; 10 opens the local dashboard (Sections 6.7-6.8); 11 downloads the tract context files; 12 the Fairfax attendance boundaries
reports/                     research plan, source documentation, dictionaries, audits, one method write-up per section
  research_report/           method-only report chapters and outline (the full report is local only)
  repository_guide.md        navigation, publication readiness and reproducibility notes (Section 8.1)
```

## Reproducing the data collection
Requires Python 3.14 (the version used; the pinned packages need a recent Python).

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt          # includes pypdf (football PDFs)
cd scripts
python 01_build_eligible_schools.py      # needs the NCES and VDOE files in data/raw/
python 02_collect_novahoops.py           # polite, robots-checked download (cached)
python 03_parse_novahoops_results.py
python 06_collect_hatfield_football.py
python 07_parse_hatfield_football.py
python 04_build_athletic_dataset.py      # needs the hand-transcribed standings and manual/ files
python 05_validate_athletic_dataset.py
python 08_collect_economic_data.py       # independent; optional `pip install xlrd` adds one cross-check
python 09_collect_geographic_boundaries.py   # independent; Census school-division boundaries for the Section 6.6 map
python 11_collect_tract_context.py       # independent; Census tracts and ACS 5-year tables for the dashboard's neighborhood context
python 12_collect_attendance_boundaries.py   # independent; Fairfax 2026-27 high school attendance areas (personal research use only)
```

After the notebooks have run, `python scripts/10_open_dashboard.py` checks the dashboard against its hashes and opens it from the local file (no server, no network request).

**Opening the dashboard on Windows with WSL.** Run the script inside WSL, from the repository folder: `python3 scripts/10_open_dashboard.py`.
- A plain WSL installation has no Linux browser, so the script detects WSL and opens the page in the Windows default browser. It uses the Windows form of the path and tries `wslview` (if installed), `cmd.exe start`, `explorer.exe` and PowerShell in turn.
- It always prints two addresses: one for Linux browsers and one for Windows browsers (`file://wsl.localhost/...`).
- If no window opens, paste the Windows address into Chrome, Edge or Firefox, or paste the printed Windows path into File Explorer and double-click the file.
- `--no-browser` only checks and prints; `--dry-run` shows how the page would be opened; `--method explorer` (or `cmd`, `powershell`, `wslview`, `webbrowser`) forces one method.
- The local dashboard contains restricted data: keep it on this computer.

Some steps cannot be reproduced by script:
- The NCES and VDOE files are manual exports.
- The basketball standings were transcribed by hand from images.

Scripts 01, 03, 04, 05 and 07 overwrite their outputs. Re-downloaded third-party files can be checked against the SHA-256 hashes in the (locally held) manifests. Details are in the audit, §9.

## Phase 3: cleaned and integrated datasets
`notebooks/01_data_cleaning.ipynb` turns the nine raw datasets into three final, validated datasets in `data/processed/final/`:

| File | Unit | Rows | Use |
|---|---|---|---|
| `nova_high_schools_cleaned.csv` | school × school year × sport | 472 | **primary analytical panel**: outcome models and sport-level exploratory analysis (Phase 4) |
| `school_year_panel.csv` | school × school year | 236 | descriptive and exploratory analysis of school characteristics (each school-year counted once) |
| `school_locations.csv` | school | 59 | geographic analysis (Phase 4) and mapping (Phase 6): 2024-25 reference coordinates, physical and division-assigned FIPS |

**What each panel row carries.**
- Win percentages: primary overall and alternative regular-season measures, plus the observed partial versions.
- Playoff and championship indicators.
- Economically disadvantaged share, enrollment size controls, seven demographic shares, graduation and SOL measures.
- County (SAIPE) income and poverty, in nominal and constant-2024 dollars, with their uncertainty.
- District school-age child poverty.
- Every quality, missingness and sample flag.

**Samples.** The primary sample has 59 schools, including Thomas Jefferson. The sensitivity sample has 58 schools (232 school-years, 464 athletic rows). Both are selected with flags; no row is ever deleted.

**Read the files with the schema.** Read each file with `final_column_types.csv` and `keep_default_na=False, na_values=[""]`; see `reports/final_data_validation.md` §1. A plain `read_csv` would turn identifiers such as FIPS codes into numbers.

**Documentation.**
- [`reports/final_data_validation.md`](reports/final_data_validation.md): final validation (226/226 checks passed), availability counts, limitations, reproduction.
- [`reports/final_data_dictionary.csv`](reports/final_data_dictionary.csv): analysis-ready dictionary (236 columns).
- Section reports:
  - [import](reports/data_import_summary.md)
  - [standardization](reports/data_standardization_report.md)
  - [missing values](reports/missing_values_and_duplicates.md)
  - [features](reports/feature_engineering.md) (with [`engineered_variable_dictionary.csv`](reports/engineered_variable_dictionary.csv))
  - [merge](reports/data_merge_report.md)

**Reproducing Phase 3.** Python 3.14 with `requirements.txt`; the notebook makes no network requests. Run:

```bash
jupyter nbconvert --to notebook --execute notebooks/01_data_cleaning.ipynb --output-dir /tmp --output executed.ipynb
```

Keep the executed copy outside the repository, because its outputs contain restricted data. Repeated runs produce byte-identical datasets; compare them with `data/processed/final/final_manifest.csv`.

**A fresh clone cannot run the pipeline on its own.** It also needs the VDOE exports (manual download, `reports/data_sources.md` §2.2.2) and the locally held athletic dataset, part of which was hand-transcribed.

**Why the processed and final datasets are not in this repository.** They are derived from the VDOE exports and the third-party athletic compilations, whose redistribution permission is unresolved. They stay local until that is settled.

## Known data limitations
- Football and basketball records use different definitions (game universe, postseason scope). Thomas Jefferson football records cover VHSL-rated games only. Football points scored and allowed are unavailable.
- The athletic records come from third-party compilations, not official VHSL records. Flagged rows are listed in the quality report.
- VDOE values are suppressed (`<`, `<50`/`>50`) for small groups. The math SOL data include end-of-course tests only.
- Economically disadvantaged shares change abruptly by division and year (for example, the number of Fairfax schools with very high ED shares rises sharply within the study period, while Prince William shares move in the opposite direction; the counts are kept in the local, git-ignored outputs). The cause is unresolved. Virginia's statewide Medicaid direct certification began in 2016-17, before the study period, so it cannot by itself explain the shifts. Plausible but unconfirmed explanations are VDOE Memo #022-23 (Feb 2023), the end of universal pandemic meals, Community Eligibility Provision expansion and division reporting practice. The measure may not be comparable across divisions or years (audit §6a; `reports/eda_modeling_handoff.md` §7.1). Flagged rows stay in the primary sample, and division × year fixed effects and flag-exclusion samples are robustness checks.
- Some basketball seasons have no postseason game because two Prince William County districts run limited-field district tournaments; district-tournament outcomes are not comparable across districts and are not modelled.
- A few basketball postseason games are labelled as regular-season games in the game log. Overall win % is unaffected; regular-season and postseason splits for the affected team-seasons are corrected only in an audited, separately versioned local analytical variant (Section 5.4; a few team-seasons remain unresolved). The master datasets are unchanged, and their rebuild is deferred pending approval (`reports/eda_modeling_handoff.md` §7.3; `reports/basketball_classification_correction_plan.md`).
- VDOE download sources are not recorded, so the provenance of those files is labelled unverified.
- Census values are model-based, area-level (county or division, not school) and in nominal dollars.
- Thomas Jefferson High School for Science and Technology is a regional selective-admissions magnet (Governor's School) whose students come from five participating divisions. It stays in the primary analysis (59 schools); a sensitivity analysis will exclude it (58 schools). No official counts of its enrolled students by home division were found.
- Woodson High was officially renamed Carter G. Woodson High School (School Board approval 9 Nov 2023). The data files still say "Woodson High"; the standardized data use the new display name with the same identifiers.
- `school_enrollment.xlsx` overlaps the study period for 2024-25 only. It is recommended not to use it; enrollment for all four years comes from the VDOE total-enrollment file and NCES.

## Writing and presentation conventions
- Authored text (dashboard text, chart labels, reports, README and notebook Markdown) does not use em dashes. Use periods, commas, colons, semicolons or parentheses instead. Source data, exact quotations and identifiers are left as they are. See [`reports/visualization_accessibility_standard.md`](reports/visualization_accessibility_standard.md) §13.
- Figures and the dashboard follow the Phase 6 accessibility standard in the same file.

## AI assistance

I designed this study, made its methodological decisions and reviewed and approved each stage of the work. AI tools, chiefly Anthropic's Claude used through Claude Code, assisted extensively throughout the project: writing and debugging the data-collection, cleaning, modelling, visualization and dashboard code; drafting documentation and report text; and building and running the validation checks. I did not write all of the code or carry out every technical procedure by hand. Review at each checkpoint reduces errors but does not rule them out, and any remaining errors are my responsibility. The full research report contains the same acknowledgment.

## Project status
- **Phase 2 (data collection and documentation): complete** (Sections 2.1-2.6).
- A build defect that left the basketball champion markers (`novahoops_flags`) empty was corrected on 21 Dec 2026. Only that column changed; see audit §7 and §12.
- **Phase 3 (data cleaning and integration): complete** (Sections 3.1-3.6, finished 22 Dec 2026).
  - Final datasets are validated: 226/226 checks passed, the CSV round trip is exact, and repeated runs are byte-identical.
  - Approved decisions D1-D6 are recorded in `reports/feature_engineering.md` §11.
- **Phase 4 (exploratory data analysis): complete** (Sections 4.1-4.5, finished 23 Dec 2026).
  - The analysis is in `notebooks/02_exploratory_data_analysis.ipynb` (saved without outputs). Its numerical results are kept locally in the git-ignored `data/processed/analysis/`, and the method write-ups are in `reports/`.
  - Final review: 281/281 checks passed across the five sections, the complete notebook runs from a scratch copy, and all analysis outputs are git-ignored.
  - The considerations for statistical modelling are in `reports/eda_modeling_handoff.md`. They are for review before Phase 5 and are not final specifications.
  - A pre-modelling review (23 Dec 2026, handoff §7) records the ED and basketball postseason investigations and the approved Phase 5 decisions.
- **Phase 5 (statistical modelling): complete** (Sections 5.1-5.5, finished 26 Dec 2026).
  - Sections 5.1 (simple linear regression), 5.2 (multiple linear regression), 5.3 (fixed effects, repeated school observations and sport interactions), 5.4 (model diagnostics and sensitivity analysis) and 5.5 (interpretation of statistical results) are complete. They are in `notebooks/03_statistical_modeling.ipynb` (saved without outputs).
  - Section 5.3 adds year, division + year, division-by-year and school fixed effects, a within-between decomposition of ED, the basketball quadratic comparison with fixed effects, and the combined ED × sport interaction test on available and matched school-years.
  - Section 5.4 adds residual, heteroskedasticity, dependence and influence diagnostics, a seeded wild cluster bootstrap, whole-school deletion, TJ, ED-flag, enrollment, alternative-record and regular-season sensitivity, quadratic and frozen-quartile sensitivity, fractional logit models and pre-defined stability categories. It also builds an audited, separately versioned basketball game-classification variant (local only); the master datasets are unchanged.
  - The method write-ups are [`reports/simple_linear_regression.md`](reports/simple_linear_regression.md), [`reports/multiple_linear_regression.md`](reports/multiple_linear_regression.md), [`reports/fixed_effects_interactions.md`](reports/fixed_effects_interactions.md), [`reports/model_diagnostics_sensitivity.md`](reports/model_diagnostics_sensitivity.md) and [`reports/statistical_interpretation.md`](reports/statistical_interpretation.md). They describe methods only; numerical results are kept locally in the git-ignored `data/processed/modeling/`.
  - Section 5.5 re-verifies the 5.4 multiplicity, bootstrap and fractional-logit procedures; assigns every model to one of twelve roles; builds a master registry of estimates with estimand types, units and sample coverage; assesses the original hypotheses in their original wording; traces every interpretive claim to the registry; and documents nineteen limitations. Hypothesis assessments and other results stay in the git-ignored `data/processed/modeling/statistical_interpretation/` and are provisional associations, not causal findings.
  - The Phase 6 visualization requirements are in [`reports/statistical_visualization_handoff.md`](reports/statistical_visualization_handoff.md).
- **Phase 6 (data visualization): complete** (Sections 6.1-6.8, finished 30 Dec 2026; all Section 6.8 refinements approved).
  - Section 6.1 (scatterplots and regression lines) is complete in `notebooks/04_data_visualization.ipynb` (saved without outputs). It draws economically disadvantaged share against overall win % by sport, using the validated Phase 5 models:
    - the unadjusted line;
    - the year-standardized year-fixed-effects prediction;
    - the exploratory basketball quadratic, with its observed and supported ED ranges.
  - Bands are school-clustered CR1 95% confidence intervals for the mean, computed from the full covariance matrix. The section also adds the handoff's academic-measures small multiples.
  - Figures, figure-source tables, prediction grids and the figure manifest are kept locally in the git-ignored `data/processed/visualization/`. The method write-up is [`reports/scatterplots_regression_lines.md`](reports/scatterplots_regression_lines.md).
  - Section 6.2 (group comparison bar charts) is complete in the same notebook. It draws mean overall win % by frozen Section 4.2 economically disadvantaged quartile for each sport and for both sports together:
    - the cut points are regenerated at full precision and verified against every earlier assignment;
    - the group means are team-season weighted; school- and game-weighted values are tabulated separately;
    - the pointwise 95% intervals come from a school-clustered (CR1) intercept-and-quartile-indicator model;
    - the descriptive contrasts are shown beside the year-adjusted Phase 5 `QRT_F1` contrasts;
    - supplementary figures show the distribution behind each mean and the S1-S4 sensitivity scenarios.
  - Figures and group-level tables stay in the git-ignored `data/processed/visualization/group_comparisons/`. The method write-up is [`reports/group_comparison_bar_charts.md`](reports/group_comparison_bar_charts.md).
  - Section 6.3 (correlation heatmap) is complete in the same notebook. It draws Pearson correlation heatmaps of overall win % and the school-level socioeconomic, academic, demographic and institutional variables for each sport:
    - pairwise team-season and school counts are shown in every sport heatmap;
    - a cross-sport outcome summary sets Pearson and Spearman side by side on identical rows;
    - the school-year predictor matrix counts each school-year once;
    - the Phase 5 common-sample predictor matrix is shown with the Section 5.2 variance inflation factors.
  - The Section 4.3 and 5.2 correlations are reproduced before plotting. Area-level variables are kept in a separate block, and no significance marks are added. A tidy long-format table, with recomputation for filtered subsets, is prepared for the dashboard.
  - Figures, matrices and tables stay in the git-ignored `data/processed/visualization/correlation_heatmaps/`. The method write-up is [`reports/correlation_heatmaps.md`](reports/correlation_heatmaps.md).
  - Section 6.4 (longitudinal trend visualizations) is complete in the same notebook. It draws the four academic years as annual lines:
    - overall win % by sport, with the team-season, game-weighted and median conventions kept apart;
    - the reported economically disadvantaged share on deduplicated school-years, with within-school changes;
    - frozen Section 4.2 quartiles as time-varying groups and as fixed 2021-22 cohorts;
    - division small multiples with reporting-shift years marked and the single-school division flagged;
    - balanced-panel and S1-S4 sensitivity comparisons with their coverage.
  - Annual coverage is reconciled with Sections 4.4, 5.3 and 5.4, and the Section 4.4 statistics are reproduced before plotting. No trend lines or inferential intervals are drawn, as the handoff specifies school counts instead. A tidy long-format table, with recomputation for filtered subsets, is prepared for the dashboard.
  - Figures and tables stay in the git-ignored `data/processed/visualization/longitudinal_trends/`. The method write-up is [`reports/longitudinal_trend_visualizations.md`](reports/longitudinal_trend_visualizations.md).
  - Section 6.5 (regression coefficient plots) is complete in the same notebook. It draws the validated Phase 5 estimates as horizontal forest plots, read from the Section 5.5 master registry and the Section 5.4 sensitivity results (no new models or tests):
    - the ED slope from baseline to adjusted models, available-case versus common-sample rows, and fixed-effect sets F0-F3;
    - pooled, between-school and within-school estimates with their contrast, and the cross-sport difference from the stacked interaction model;
    - the pre-specified sensitivity scenarios with same-row twins and the LOSO range, and a robustness tile matrix with both stability categories;
    - basketball local derivatives at the approved ED points and fractional-logit effects on the win-% scale.
  - ED slopes are shown per 10 points (estimate, standard error and interval scaled together) with pointwise 95% CR1 intervals. Bootstrap and Holm/BH p-values stay in the tooltip table for the seven-test family only; no stars are drawn. Control terms are tabulated, not plotted. A tidy coefficient table with stored-row filters is prepared for the dashboard.
  - Figures and tables stay in the git-ignored `data/processed/visualization/regression_coefficients/`. The method write-up is [`reports/regression_coefficient_plots.md`](reports/regression_coefficient_plots.md).
  - Accessibility revision of Sections 6.1-6.4: the 24 figures were revised for readers without statistical training, matching the Section 6.5 revision. Titles are questions, abbreviations and codes are written out, and legends and notes are in plain language. Wording, fonts and layout changed; every plotted value is unchanged. The reusable Phase 6 standard, which also applies to Sections 6.6-6.8, is [`reports/visualization_accessibility_standard.md`](reports/visualization_accessibility_standard.md).
  - Section 6.6 (interactive geographic map) is complete in the same notebook. It places the 59 schools at their verified NCES coordinates inside the five division boundaries from the public Census 2024 cartographic boundary file (script 09; no coordinate or boundary is invented):
    - every school is checked to lie inside its division (one documented enclave exception), with no duplicate locations or join duplicates;
    - a measure registry keeps school values apart from Census area values (‡), which shade divisions instead of colouring schools;
    - sport, season, division, measure and marker-size controls; school search; hover tooltips; clickable profiles; and a two-school side-by-side panel that computes no differences;
    - missing values keep their reasons and a distinct ⊗ marker (never zero); ED reporting-shift flags, the basketball correction variant and the frozen quartile cut points are kept; colour scales are fixed per measure.
  - The map is a standalone Plotly page with Plotly.js inlined and no basemap tiles, so it runs offline and makes no network requests (no new dependency). Its JavaScript only displays values precomputed in Python, and rendered interactions are tested in a local headless browser. The map is split into dashboard-ready layers (geography, filtering, measures, rendering, profiles, styling and metadata) for Section 6.7.
  - Two pages are written to the git-ignored `data/processed/visualization/geographic_map/`: a local research page (restricted data; never to be shared) and a public-data-only *candidate* page (not approved for release). The method write-up is [`reports/interactive_geographic_map.md`](reports/interactive_geographic_map.md).
  - Section 6.7 (integrated interactive dashboard) is built in the same notebook. It is a single offline page (no server, no new dependency) produced by the data-free package `notebooks/nova_dashboard/`:
    - seven pages: overview with a guided walkthrough (replaced by an interactive tour in Section 6.8), geographic explorer, economic disadvantage, academics and school traits, changes over time, statistical findings, and methods and limits;
    - all 33 Section 6.1-6.5 figures are placed (28 as interactive views with the static original as reference, five as static figures); the Section 6.6 map is embedded unchanged and synchronised with the dashboard;
    - shared filters (sport, season, division, ED group, sample, school) follow an explicit compatibility policy: descriptive values are recalculated with the existing 6.2/6.4 functions where supported, model lines, saved estimates and intervals never change with a filter, and unsupported combinations say so;
    - every drawn value is checked against the source tables in a headless browser, which also shows that no network request is made. The address and saved views hold filter choices only.
  - The local dashboard (restricted data) and a public-data-only *candidate* (not approved for release) are written to the git-ignored `data/processed/visualization/dashboard/`. The method write-up is [`reports/integrated_interactive_dashboard.md`](reports/integrated_interactive_dashboard.md).
  - Section 6.8 (dashboard testing, design refinement and usability validation) completes Phase 6 in the same notebook. A first-time-visitor audit of the 6.7 page led to a redesign, all of it presentation only (no model, interval, sample or selection rule changes):
    - seven question-led pages (Home, Explore Schools, Economic Disadvantage and Sports, School Characteristics, Trends Over Time, Research Findings, About the Study) in a collapsible sidebar, with a phone menu and browser Back/Forward;
    - a homepage with the research question, coverage figures and shortcuts;
    - simple and advanced viewing modes that draw identical results, with plain-English finding texts derived from the claims table;
    - the curved basketball line disabled for football, with an automatic fallback;
    - Trends Over Time with seven measures, eight comparisons, up to five schools and an optional regional benchmark (new yearly values are averages of validated map values, recomputed independently);
    - narrow-screen map and chart presentation; one copy of Plotly.js instead of two;
    - a WSL-aware launch script.
  - The page is tested in headless Chrome and Edge through its controls, at emulated widths from 360 to 1440 px, for speed and for confidentiality. The report separates rendered, simulated and still-manual tests; full accessibility compliance is not claimed. Test records stay in the git-ignored `data/processed/visualization/dashboard_testing/`. The method write-up is [`reports/dashboard_testing_usability_validation.md`](reports/dashboard_testing_usability_validation.md).
  - **Refinement after the personal review (Section 6.8.R).** Presentation and context only:
    - authored text no longer uses em dashes (a permanent convention: `CLAUDE.md` and the accessibility standard §13);
    - an interactive guided tour from the homepage replaces the passive walkthrough. It moves between pages, outlines the real controls, offers optional "Try it" actions (school search, model line, school comparison, robustness view), and supports Back, Next, Skip, Close, Finish, Restart and Escape. When it ends, it restores the earlier state;
    - the saved-views panel is collapsed by default. It has a Close button, a Clear button for unfinished names, Escape handling, disabled states, save and delete feedback, and an Undo for deletions;
    - supplementary neighborhood context in each school's map profile (Geographic Explorer): the census tract that contains the school building, with median household income, poverty and child poverty (ACS 2020-2024 5-year), margins of error and coverage notes. An all-schools comparison table sits below the map, collapsed by default. It is kept apart from the dataset and the models (script 11; results in the git-ignored `data/processed/visualization/tract_context/`);
    - optional attendance boundaries for the 24 Fairfax schools that have one, drawn on request from the school's profile. They are Fairfax County's 2026-27 layer (after the study period, labelled as present-day context), used under the county's personal-use terms, local page only. Prince William, Loudoun, Arlington and Alexandria were deferred (`reports/dashboard_testing_usability_validation.md`, section 12).
  - **Final wording correction and completion (30 Dec 2026).** The attendance-boundary explanations for the divisions without boundaries now use neutral wording ("Verified attendance boundary data is not currently included for ..."). The page no longer mentions internal development details; the reasons for each deferral stay in the Section 6.8 report (§12.3) and in `reports/data_sources.md` §2.6-2.7. The two full runs of the approved refinement passed 830/830 checks (6.1 51, 6.2 72, 6.3 93, 6.4 102, 6.5 121, 6.6 101, 6.7 134, 6.8 156). The regenerated page was then checked with one validation run (830/830) and targeted wording, boundary and preservation checks (report §13).
  - The public-data-only candidate remains **not approved for release**, and all redistribution restrictions stay in effect.
- **Phase 7 (research report and conclusions): complete (30 Dec 2026).**
  - Section 7.1 (verify findings and hypotheses) synthesizes the validated Phase 4-6 outputs without new models, data or notebook runs. It recovers the original hypotheses, records the differences between the research plan and the completed methodology, verifies every Phase 5 statement against its source (126/126 read-only checks), assesses each hypothesis by sport (assessments approved 30 Dec 2026), consolidates the robustness evidence and builds a claims inventory. Results and the assessments stay in the git-ignored `data/processed/synthesis/findings_verification/`; the method write-up is [`reports/findings_hypothesis_verification.md`](reports/findings_hypothesis_verification.md).
  - Section 7.2 (write introduction and methodology) establishes the research report structure and drafts its method-only chapters in [`reports/research_report/`](reports/research_report/): the report outline with placeholders for Sections 7.3-7.6, the introduction, the research questions and original hypotheses (verbatim from the research plan), the data and methodology chapter (population, sources, variables, data preparation, statistical and robustness methods, limitations and the ten documented deviations from the plan) and the references. No model, dataset, notebook or dashboard was changed. The result-bearing master report is assembled locally in the git-ignored `data/processed/synthesis/research_report/`.
  - Section 7.3 (present statistical results) drafts Chapter 4 of the research report: descriptive statistics, socioeconomic group comparisons, the football and boys' basketball regressions, academic, demographic and institutional measures, within-school and cross-sport results, robustness and the approved hypothesis assessments, illustrated with seven existing validated figures. Because it contains restricted results, the chapter and the assembled master report are kept only in the git-ignored `data/processed/synthesis/research_report/`; the tracked report outline (`reports/research_report/00_report_structure.md`) describes its structure. No model, dataset, notebook, figure or dashboard was changed.
  - Section 7.4 (discuss implications and limitations) drafts Chapter 5 (discussion), Chapter 6 (limitations) and a provisional Chapter 7 (future research and conclusion; final integration in Section 7.5). It interprets the approved findings without new analysis, separates measured evidence from possible mechanisms, and frames implications as questions rather than recommendations. Because these chapters discuss restricted results, they are kept only in the git-ignored `data/processed/synthesis/research_report/`; the tracked report outline describes their structure, and `reports/research_report/10_references.md` §R.4 lists the literature topics they raise. No model, dataset, notebook, figure or dashboard was changed.
  - Section 7.5 (finalize research report) consolidates the chapters into one condensed report (about 6,800 main-narrative words) with an abstract, a short verified literature review (seven sources, `reports/research_report/10_references.md` §R.3), an AI assistance acknowledgment and technical appendices A to I, and renders it to PDF and Word. Because it contains restricted results, the final report and its build and verification scripts are kept only in the git-ignored `data/processed/synthesis/research_report/final/`; the tracked outline (`reports/research_report/00_report_structure.md` §6) describes it. No model, dataset, notebook, figure or dashboard was changed.
  - Section 7.6 (develop executive summary) condenses the final report into a standalone two-page summary (about 650 words) for non-specialist readers: the question, scope, data and method, four main findings (the football association, the inconclusive basketball and academic results, and the sensitivity to demographic controls), limitations and a conclusion, with one existing validated figure (F6.2-03). It is rendered to PDF and Word with the Section 7.5 pipeline. Because it states restricted results, the summary and its renderer are kept only in the git-ignored `data/processed/synthesis/research_report/executive_summary/`; the tracked outline (`reports/research_report/00_report_structure.md` §7) describes it. No model, dataset, notebook, figure or dashboard was changed.
- **Phase 8 (publication and professional development): in progress.**
  - Section 8.1 (organize and verify repository) audited the tracked files and the full Git history for restricted data, credentials and local paths (none found), corrected the repository structure above and added [`reports/repository_guide.md`](reports/repository_guide.md) (navigation, publication readiness inventory and reproducibility notes). No research output, dataset, notebook or dashboard was changed, and nothing was pushed or published.
- **Next:** Section 8.2 begins only after separate approval.
- **Not yet done:** the manual tests listed in the Section 6.8 report (usability sessions, real devices, screen readers, Firefox and Safari) and Phase 8 (see the phase structure below).
- **Open:** VDOE and athletic redistribution permissions (`reports/data_sources.md` §3); the cause of the ED reporting shifts; a rebuild of the master datasets with the basketball game-classification correction (deferred; Section 5.4 uses a local analytical variant; a few team-seasons remain unresolved). Public release of any result needs separate approval.

**Project phases**

| Phase | Content |
|---|---|
| 4 | Exploratory Data Analysis |
| 5 | Statistical Modeling (regression, fixed effects, formal inference) |
| 6 | Data Visualization: static figures, an interactive geographic map and an integrated research dashboard (6.7 develop the integrated interactive dashboard; 6.8 dashboard testing, design refinement and usability validation) |
| 7 | Research Report and Conclusions (7.6 prepare the executive summary) |
| 8 | Publication and Professional Development |

**Planned visualization scope (recorded 23 Dec 2026; implemented in Sections 6.6-6.8).** The dashboard supports school profiles, socioeconomic comparisons, longitudinal trends, sport comparisons and regression results, with interactive filters. Two versions are kept distinct while redistribution permissions are unresolved: a **full local research version** (may read the restricted VDOE and athletic data; never committed or published) and a **publication-safe version** (public-domain NCES/SAIPE data, structural counts and approved aggregate results only).
