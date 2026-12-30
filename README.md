# Socioeconomic Disparities in Northern Virginia High School Athletics

An independent research project on how a school's economic, academic and demographic makeup relates to its football and boys' basketball records across Northern Virginia public high schools, 2021-22 to 2024-25.

**Portfolio website:** [https://danielduong8.github.io/nova-high-school-athletics-analysis/](https://danielduong8.github.io/nova-high-school-athletics-analysis/)

- [Interactive dashboard](https://danielduong8.github.io/nova-high-school-athletics-analysis/dashboard/) (seven pages, guided tour, school profiles and comparisons)
- [Figure gallery](https://danielduong8.github.io/nova-high-school-athletics-analysis/gallery.html) (33 figures in PNG, SVG and PDF)
- [Research report](https://danielduong8.github.io/nova-high-school-athletics-analysis/reports/Duong_NoVA_Athletics_Research_Report.pdf) and [executive summary](https://danielduong8.github.io/nova-high-school-athletics-analysis/reports/Duong_NoVA_Athletics_Executive_Summary.pdf) (PDF)

## Why I did this

I attended a predominantly low-income high school in Fairfax County and saw that neighboring schools had different resources and opportunities. This project is my attempt to test that impression with public data and standard statistical methods instead of anecdotes.

The question sits where data science, economics and sports analytics meet: messy data from several agencies, an economic measure with known reporting problems, and win-loss records that people read as a reflection of their schools.

**Research question.** How are socioeconomic conditions, school demographics and academic performance associated with athletic success across Northern Virginia public high schools?

This is an observational study. It describes associations and checks how sturdy they are; it does not show what causes them.

## Scope

| | |
|---|---|
| Schools | 59 traditional public high schools, every eligible school in the region |
| Divisions | Fairfax County, Loudoun County, Prince William County, Arlington County, Alexandria City |
| Years | 2021-22 through 2024-25 (four school years) |
| Sports | Varsity football and boys' basketball |
| Unit of analysis | One school, in one season, in one sport (472 team-seasons) |
| Outcome | Overall win percentage |
| Main predictor | Share of students the state classifies as economically disadvantaged |
| Other measures | Graduation and state test (SOL) results, enrollment, racial and ethnic composition, county and district income and poverty |

I tested three hypotheses: whether economic disadvantage is linked to lower win percentages, whether stronger academics are linked to higher ones, and whether the economic link holds after accounting for school size. The findings are in the report, the executive summary and the dashboard on the portfolio website.

## What I built

1. **Data collection and integration.** Python scripts collect athletic records from sources that permit automated access, parse football PDFs and download Census data, all linked to state and federal school records by stable identifiers.
2. **Cleaning and validation.** One notebook standardizes the raw data, documents missing values, builds features and merges everything into three analysis-ready datasets, with scripted checks at every stage.
3. **Exploratory analysis.** Descriptive statistics, group comparisons by economic disadvantage, correlations, geographic and year-to-year patterns, and outlier screens.
4. **Regression modeling and hypothesis evaluation.** Simple regressions up through fixed-effects models, with each hypothesis assessed sport by sport.
5. **Robustness checks.** Diagnostics, alternative samples and measures, dropping one school at a time, and a bootstrap.
6. **Geospatial analysis.** An offline interactive map of all 59 schools inside Census school-division boundaries.
7. **Interactive dashboard.** An offline web page with seven sections, shared filters, school profiles, a guided tour and automated browser tests.
8. **Research synthesis.** A full research report and a two-page executive summary.

### Tools and methods

- **Languages:** Python 3.14, JavaScript, HTML and CSS, Markdown.
- **Python libraries:** pandas, NumPy, statsmodels, SciPy, Matplotlib, Plotly, Requests, pypdf, Pillow, mistune, Jupyter.
- **Tools:** Git and GitHub, headless Chrome and Edge for dashboard testing, Chrome and Microsoft Word for report rendering, WSL.
- **Statistical methods:** ordinary least squares regression; standard errors clustered by school (because each school appears in several seasons); year, division-by-year and school fixed effects; within-school versus between-school comparisons; interaction and quadratic terms; Pearson and Spearman correlations; variance inflation factors; a wild cluster bootstrap; Holm and Benjamini-Hochberg multiple-testing corrections; fractional logit models; and IQR and MAD outlier screens.

## Deliverables

| Deliverable | Where | In this repository? |
|---|---|---|
| Data collection and validation scripts | `scripts/` | Yes |
| Cleaning, analysis, modeling and visualization notebooks | `notebooks/01`-`04` | Yes, saved without outputs |
| Dashboard and map source code | `notebooks/nova_dashboard/`, `notebooks/assets/` | Yes, no data inside |
| Method write-ups for every section | `reports/` | Yes, methods only |
| Report chapters on the introduction and methodology | `reports/research_report/` | Yes, methods only |
| Report and summary renderers | `scripts/report_rendering/` | Yes, no data inside |
| Public website: dashboard, map, 33 figures, report and summary | `docs/` (served by GitHub Pages) | Yes, public edition |
| Website builder | `scripts/13_build_public_site.py` | Yes |
| Local research versions of the dashboard, figures and report, and all datasets | `data/processed/` | No, local only |

The public edition is built from the local dashboard by script 13. It changes only what cannot be published: the Fairfax attendance boundary map layer is replaced by a link to the official FCPS Boundary Locator, the "local version" notices are replaced, and 19 figures are redrawn without their local-only footer.

## Repository map

```
docs/                        public website (GitHub Pages): landing page, dashboard, figures, report PDFs
scripts/                     data collection (01-09, 11-12), dashboard launcher (10), public site builder (13), report renderers
notebooks/                   01 cleaning, 02 exploratory analysis, 03 modeling, 04 visualization
  nova_dashboard/            dashboard build package, web template and browser test harnesses
  assets/                    map page template
reports/                     method write-ups, source documentation, audits, data dictionaries
  research_report/           method-only report chapters and outline
  repository_guide.md        detailed navigation and publication-readiness guide
  technical_reference.md     data sources, collection commands, data limitations, project log
data/raw/                    public raw data (restricted files are git-ignored)
data/processed/              all derived data and results (git-ignored, local only)
```

Good starting points: [`reports/repository_guide.md`](reports/repository_guide.md), the [research plan](reports/research_plan.pdf), the [methodology chapter](reports/research_report/03_data_and_methodology.md) and [`notebooks/03_statistical_modeling.ipynb`](notebooks/03_statistical_modeling.ipynb).

## Setup and reproduction

You need Python 3.14 and the pinned packages:

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

**Full reproduction needs data that is not in this repository.** The Virginia Department of Education exports are manual downloads, part of the basketball data was transcribed by hand, and the athletic records are kept local. Put the files where [`reports/data_sources.md`](reports/data_sources.md) says (mostly `data/raw/`). The collection scripts and their run order are in [`reports/technical_reference.md`](reports/technical_reference.md).

With the data in place, run the notebooks in order. Each one reads what the previous one wrote. Keep executed copies outside the repository, because their outputs contain restricted data:

```bash
for nb in 01_data_cleaning 02_exploratory_data_analysis 03_statistical_modeling 04_data_visualization; do
  jupyter nbconvert --to notebook --execute notebooks/$nb.ipynb --output-dir /tmp --output $nb.executed.ipynb
done
```

Then open the dashboard (it checks the page's hash first and needs no server): `python scripts/10_open_dashboard.py`.

The local report and executive summary are in `data/processed/synthesis/research_report/final/` and `.../executive_summary/`. To re-render them, run `python scripts/report_rendering/render_final_report.py` or `render_executive_summary.py`. They need WSL with Windows Chrome and Microsoft Word.

## Data that stays local

The website shows school-season values (each school's economic disadvantage share, graduation and test results, enrollment and season record) with source attribution, for non-commercial research use. I have not received redistribution permission from the Virginia Department of Education, NOVA Hoops or Hatfield Sports, so none of the following is in this repository or on the website:

- **State education data files (VDOE).** The terms allow non-commercial use but do not address redistribution, and the download source still has to be recorded.
- **Athletic source files and compiled datasets** from NOVA Hoops and Hatfield Sports: game logs, ratings tables, downloaded pages and the athletic dataset itself.
- **The processed and analysis datasets** and the executed notebooks, which contain both.
- **Fairfax County attendance boundaries.** The county's terms allow internal or personal use only, so the geometry is not drawn on the website.

Being free to view online does not make data free to redistribute. Full reproduction therefore needs separate data access. Details are in [`reports/data_sources.md`](reports/data_sources.md) §3 and the [repository guide](reports/repository_guide.md).

## License

The original source code in this repository (the Python scripts, notebook code, dashboard package and web code) is released under the [MIT License](LICENSE). The license does not cover the research report, executive summary, figures, written documentation or any data; those remain my copyright or that of their original providers. The dashboard page bundles Plotly.js, which keeps its own MIT license notice. See [NOTICE.md](NOTICE.md) for credits.

## AI assistance

I designed the study, made the methodological decisions and reviewed and approved each stage. AI tools, chiefly Anthropic's Claude used through Claude Code, helped extensively with writing and debugging code, drafting documentation and report text, and building validation checks. I did not write all of the code by hand. Any remaining errors are mine.

This is an independent project. It is not affiliated with, endorsed by or reviewed by the University of Virginia or any data provider.
