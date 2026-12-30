# References

The list has four parts: data sources and official documents (§R.1), my project documentation (§R.2), academic and methodological literature verified in Sections 7.2 and 7.5 (§R.3), and remaining literature gaps (§R.4). The §R.1 entries come from the verified source documentation in `reports/data_sources.md` §4, the README and the Phase 3 feature report. Nothing in §R.4 is cited in the text.

## R.1 Data sources and official documents

Fairfax County Public Schools. (2023, December 4). *FY 2024 midyear budget review* (p. 2, item E, "Woodson High School Renaming"). https://www.fcps.edu/sites/default/files/2023-12/FY24-Midyear-Agenda-Final-V2.pdf (accessed 21 December 2026).

Fairfax County Public Schools. (2024). *Woodson community celebrates new namesake, reflects on history at Carter G. Woodson dedication*. https://www.fcps.edu/news/woodson-community-celebrates-new-namesake-reflects-history-carter-g-woodson-dedication (search-verified, 21 December 2026).

Fairfax County Public Schools. (n.d.). *School profiles: Thomas Jefferson High School for Science and Technology*; *TJHSST registration and transportation information*; *TJHSST eligibility requirements*. https://schoolprofiles.fcps.edu/; https://tjhsst.fcps.edu/tjhsst-registration-and-transportation-information; https://www.fcps.edu/registration/thomas-jefferson-admissions/eligibility-requirements (accessed 21 December 2026).

Fairfax County GIS. (n.d.). *High school attendance areas* (2026-27 layer). Used under the county's terms for internal or personal use only; local dashboard context, not an analysis input. Details in `reports/data_sources.md` §2.7.

Hatfield Sports. (2021-2024). *Virginia High School League weekly ratings*; *Top twenty ranking teams per region*; *VHSL football playoffs*. https://matthewhatfield.com/Football/ (accessed 21 December 2026).

NOVA Hoops. (n.d.). *Final <year> boys results* and *Final <year> boys standings*, 2021-22 to 2024-25 seasons. https://novahoops.com/boys-past-seasons/ (accessed 21 December 2026).

U.S. Bureau of Labor Statistics. (n.d.). *Consumer Price Index for All Urban Consumers (CPI-U), U.S. city average, all items, not seasonally adjusted* (series CUUR0000SA0), annual averages 2021-2024. BLS Public Data API v2 (retrieved 22 December 2026).

U.S. Census Bureau. (n.d.-a). *Small Area Income and Poverty Estimates*, 2021-2024 state and county estimates and school district estimates. https://www.census.gov/data/datasets/<year>/demo/saipe/<year>-state-and-county.html and .../<year>-school-districts.html (accessed 21 December 2026).

U.S. Census Bureau. (n.d.-b). *Cartographic boundary file, 2024, Virginia unified school districts* (cb_2024_51_unsd_500k). Map display only.

U.S. Census Bureau. (n.d.-c). *American Community Survey 2020-2024 5-year estimates*, table-based Summary File, tables B19013 and B17020. https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/ (accessed 30 December 2026); and *2024 TIGER/Line shapefiles, census tracts, Virginia*. https://www2.census.gov/geo/tiger/TIGER2024/TRACT/ (accessed 30 December 2026). Dashboard context only, not an analysis input.

U.S. Department of Education, National Center for Education Statistics. (n.d.). *Common Core of Data, Public Elementary/Secondary School Universe Survey*, 2021-22 to 2024-25 (v.1a), via the Elementary/Secondary Information System (ELSI). http://nces.ed.gov/ccd/elsi/.

Virginia Department of Education. (n.d.). *School enrollment, economically disadvantaged enrollment, cohort graduation and Standards of Learning test results*, 2021-22 to 2024-25 (downloaded December 2026). **Provenance limitation:** the exact VDOE tool, URL, filters and download dates were not recorded at the time and could not be recovered from the project records. The CSV column layouts match VDOE Build-A-Table exports, the enrollment workbook header (sheet title "Enrollment" with a 19 December 2026 date) matches a School Quality Profiles export (https://schoolquality.virginia.gov/download-data), and the local file dates are 19 to 20 December 2026. These are consistent with VDOE as the provider but do not confirm the specific tool. Candidate VDOE pages and reconstructed download steps are in `reports/data_sources.md` §2.2.1 and §2.2.2.

## R.2 Project documentation

Cited in the text by file path and section. The principal documents are:
- Research design: `reports/research_plan.pdf`.
- Sources and audit: `reports/data_sources.md`, `reports/athletic_data_sources.md`, `reports/athletic_data_quality.md`, `reports/economic_data_sources.md`, `reports/data_collection_audit.md`.
- Data preparation (Phase 3): `reports/data_import_summary.md`, `reports/data_standardization_report.md`, `reports/missing_values_and_duplicates.md`, `reports/feature_engineering.md`, `reports/data_merge_report.md`, `reports/final_data_validation.md`; dictionaries `reports/final_data_dictionary.csv`, `reports/engineered_variable_dictionary.csv`.
- Exploratory analysis (Phase 4): `reports/descriptive_statistics.md`, `reports/socioeconomic_group_comparisons.md`, `reports/correlation_analysis.md`, `reports/geographic_longitudinal_trends.md`, `reports/patterns_and_outliers.md`, `reports/eda_modeling_handoff.md`.
- Statistical modelling (Phase 5): `reports/simple_linear_regression.md`, `reports/multiple_linear_regression.md`, `reports/fixed_effects_interactions.md`, `reports/model_diagnostics_sensitivity.md`, `reports/statistical_interpretation.md`, `reports/basketball_classification_correction_plan.md`.
- Visualization (Phase 6): `reports/visualization_accessibility_standard.md` and the Section 6.1 to 6.8 method reports.
- Findings verification (Section 7.1): `reports/findings_hypothesis_verification.md`.

## R.3 Academic literature and institutional reports

Verified on 30 December 2026 in Section 7.5 against Crossref records and the publishers' or issuing agencies' pages. Each source is cited only for what its abstract or official summary states. Moulton (1990): Crossref confirms the start page (334); the end page (338) follows the standard citation.

Cameron, A. C., & Miller, D. L. (2015). A practitioner's guide to cluster-robust inference. *Journal of Human Resources, 50*(2), 317-372. https://doi.org/10.3368/jhr.50.2.317 (Bibliographic details verified on 30 December 2026 against the publisher's record and RePEc. Cited for the school fixed-effects covariance convention, as in `reports/fixed_effects_interactions.md` §6.)

Goldsmith, P. R., & Abel, R. (2022). The dice are loaded: Schools' social class composition and athletic contests. *Socius: Sociological Research for a Dynamic World, 8*, Article 23780231211069423. https://doi.org/10.1177/23780231211069423

Moulton, B. R. (1990). An illustration of a pitfall in estimating the effects of aggregate variables on micro units. *The Review of Economics and Statistics, 72*(2), 334-338. https://doi.org/10.2307/2109724

Sirin, S. R. (2005). Socioeconomic status and academic achievement: A meta-analytic review of research. *Review of Educational Research, 75*(3), 417-453. https://doi.org/10.3102/00346543075003417

Snellman, K., Silva, J. M., Frederick, C. B., & Putnam, R. D. (2015). The engagement gap: Social mobility and extracurricular participation among American youth. *The ANNALS of the American Academy of Political and Social Science, 657*(1), 194-207. https://doi.org/10.1177/0002716214548398

U.S. Government Accountability Office. (2017). *K-12 education: High school sports access and participation* (GAO-17-754R). https://www.gao.gov/products/gao-17-754r

Veliz, P., Snyder, M., & Sabo, D. (2019). *The state of high school sports in America: An evaluation of the nation's most popular extracurricular activity*. Women's Sports Foundation. https://www.womenssportsfoundation.org/wp-content/uploads/2019/10/state-of-high-school-sports-report-final.pdf (foundation report, not peer reviewed)

Software. The analysis uses Python 3.14, pandas 3.1.2, NumPy 2.5.5, SciPy 1.18.1, statsmodels 0.15.0, matplotlib 3.11.2, Plotly 7.2.0 and pypdf 7.4.2 (`requirements.txt`). Formal software citations were not added; package names and versions are listed here.

## R.4 Remaining literature gaps (not cited)

The short literature review in §1.1 resolves the outstanding item from Sections 7.2 and 7.4. These gaps remain, and nothing below is cited in the text:
- peer-reviewed research on competitive athletic success in Virginia specifically;
- research or official reports on how economically disadvantaged students are identified in Virginia (direct certification, the Community Eligibility Provision);
- evidence on the specific mechanisms named in the discussion (household costs of youth sports, transportation, school athletic budgets and booster funding, roster-size differences between sports);
- an Aspen Institute Project Play income-gap figure, which could not be verified numerically and is therefore not cited;
- standard references for Holm and Benjamini-Hochberg adjustments, fractional logit models, the wild cluster bootstrap, the Mundlak device, the Breusch-Pagan/Koenker test and influence diagnostics, whose bibliographic details were not verified within the Section 7.5 time limit.
