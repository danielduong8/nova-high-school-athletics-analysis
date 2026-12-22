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

To rebuild them, use the download instructions in `reports/data_sources.md` §2.2.2 and the scripts below. The download manifests (URLs plus SHA-256 hashes) are included so re-downloaded files can be verified.

## Repository structure
```
data/raw/                    primary datasets (raw, unmodified)
  athletic_sources/          eligible-school frame, manual records, parsed tables, manifests
  economic_sources/          Census download manifest (raw SAIPE files are re-downloadable)
data/processed/              (empty; Section 3)
scripts/                     01-08 collection, build and validation scripts
reports/                     research plan, source documentation, data dictionary, audits
notebooks/, visuals/         (empty; later sections)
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
```

Some steps cannot be reproduced by script:
- The NCES and VDOE files are manual exports.
- The basketball standings were transcribed by hand from images.

Scripts 01, 03, 04, 05 and 07 overwrite their outputs. Re-downloaded third-party files can be checked against the SHA-256 hashes in the manifests. Details are in the audit, §9.

## Known data limitations
- Football and basketball records use different definitions (game universe, postseason scope). Thomas Jefferson football records cover VHSL-rated games only. Football points scored and allowed are unavailable.
- The athletic records come from third-party compilations, not official VHSL records. Flagged rows are listed in the quality report.
- VDOE values are suppressed (`<`, `<50`/`>50`) for small groups. The math SOL data include end-of-course tests only.
- Economically disadvantaged shares change abruptly by division and year (for example, Fairfax schools at ≥ 90% go from 0 to 27, while Prince William declines every year). The most plausible explanation is changes in how students are identified (direct certification including Medicaid, Community Eligibility Provision rules), but this is not confirmed. The measure may not be comparable across divisions or years (audit §6a).
- VDOE download sources are not recorded, so the provenance of those files is labelled unverified.
- Census values are model-based, area-level (county or division, not school) and in nominal dollars.
- `school_enrollment.xlsx` overlaps the study period for 2024-25 only. It is recommended not to use it; enrollment for all four years comes from the VDOE total-enrollment file and NCES.

## Project status
- **Phase 2 (data collection and documentation): complete** (Sections 2.1-2.6).
- A build defect that left the basketball champion markers (`novahoops_flags`) empty was corrected on 21 Dec 2026. Only that column changed; see audit §7 and §12.
- Open items before integration are listed in the audit, §11.
- **Not yet done:** data cleaning and integration (Section 3), exploratory analysis, regression modelling and visualizations. No datasets have been merged, and no analysis results exist yet.
