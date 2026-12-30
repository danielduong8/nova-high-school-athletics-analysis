# Repository Guide: Navigation, Publication Readiness and Reproducibility

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Prepared in:** Section 8.1 (Organize and Verify GitHub Repository), 30 December 2026; paths and reproducibility notes updated in Section 8.2; publication status updated in Section 8.3

This guide is for someone reviewing the repository for the first time. It says where things are, which parts can be shared, and what a reader needs in order to reproduce the work. It contains no restricted values.

## 1. Where to start

| If you want to... | Read |
|---|---|
| Understand the question, scope and status | `README.md` |
| See the published website (dashboard, figures, report, summary) | https://danielduong8.github.io/nova-high-school-athletics-analysis/ (source in `docs/`) |
| Check what the code license covers and third-party credits | `LICENSE`, `NOTICE.md` |
| Find data sources, collection commands, known data limitations and the phase-by-phase log | `reports/technical_reference.md` |
| See the research design as planned | `reports/research_plan.pdf` |
| Read the method chapters of the report | `reports/research_report/` (start with `00_report_structure.md`) |
| See how each finding was checked | `reports/findings_hypothesis_verification.md`, `reports/statistical_interpretation.md` |
| Check data sources and permissions | `reports/data_sources.md` (§3 is the redistribution summary) |
| Look up a variable | `reports/final_data_dictionary.csv`, `reports/engineered_variable_dictionary.csv` |
| See how the dashboard was tested | `reports/dashboard_testing_usability_validation.md` |
| Check the figure and writing standard | `reports/visualization_accessibility_standard.md` |

## 2. Directory inventory

| Path | What it holds | Tracked? |
|---|---|---|
| `scripts/` | `01`-`12` data collection, parsing, validation and download scripts; `10_open_dashboard.py` opens the local dashboard; `13_build_public_site.py` builds the public website (Section 8.3); `athletics_common.py` shared helpers; `report_rendering/` data-free renderers for the local report and executive summary (Section 8.2) | yes |
| `notebooks/01`-`04_*.ipynb` | Phase 3 cleaning and integration, Phase 4 exploratory analysis, Phase 5 modelling, Phase 6 visualization. Saved without outputs | yes |
| `notebooks/nova_dashboard/` | Data-free dashboard package: Python build modules, HTML template, CSS, JavaScript and browser test harnesses | yes |
| `notebooks/assets/` | Data-free map page template and its test harness | yes |
| `reports/` | Method write-ups for every section (one Markdown file per section), source documentation, audits, dictionaries, the research plan | yes |
| `reports/research_report/` | Method-only report chapters (introduction, hypotheses, data and methodology, references) and the report outline | yes |
| `data/raw/` (public files) | NCES school directory, Census SAIPE indicators, BLS CPI-U reference data, download manifests, Fairfax boundary crosswalk | yes |
| `data/raw/` (restricted files) | VDOE exports, athletic dataset and third-party source snapshots, downloaded geometries | no (git-ignored) |
| `data/processed/` | Every derived dataset, model output, figure, dashboard build, test record, the full report and the executive summary | no (git-ignored) |
| `docs/` | Public website served by GitHub Pages: landing page, seven-page dashboard, 33 figures (PNG, SVG, PDF), report and executive summary PDFs. No source files, datasets or boundary geometry | yes |
| `LICENSE`, `NOTICE.md` | MIT License for the original code only; scope, third-party software and data credits | yes |
| `requirements.txt` | Pinned Python packages (Python 3.14) | yes |
| `CLAUDE.md` | Writing rules used while building the project | yes |

Each method write-up in `reports/` names the notebook section that produced it and the git-ignored folder that holds its results.

## 3. Publication status (Section 8.3, 30 December 2026)

The repository is public, and the website in `docs/` is published with GitHub Pages at https://danielduong8.github.io/nova-high-school-athletics-analysis/.

**Published**
- Source code: `scripts/` (including the website builder, script 13), `notebooks/` (saved without outputs), `notebooks/nova_dashboard/`, `notebooks/assets/`. MIT License, original code only (`NOTICE.md`).
- Method documentation in `reports/` and `reports/research_report/`.
- Public-domain data: NCES directory, Census SAIPE, BLS CPI-U, Census download manifests; the Fairfax boundary manifest and school crosswalk (identifiers only, no geometry).
- The public website: the seven-page dashboard (map, school profiles and comparisons, tract context, guided tour, saved views, simple and advanced modes), the 33 figures, the findings, and PDFs of the report and executive summary. It shows school-season values from VDOE and the athletic sources with attribution, for non-commercial research use.

**Kept local**
- The VDOE export files and the processed datasets built from them.
- The athletic dataset, third-party snapshots, parsed copies, transcriptions and manifests.
- Every file in `data/processed/` (analysis datasets, model outputs, the local dashboard and map, the local report and summary sources), and executed notebooks.
- Fairfax attendance-boundary geometry (internal or personal use terms). The public dashboard links to the official FCPS Boundary Locator instead.

**Basis and limits.** The decision to show school-season values is my own determination as the researcher (`data_sources.md` §3). It is not permission from VDOE, NOVA Hoops or Hatfield Sports, none of whom has reviewed the project. If a provider objects, the affected values will be removed from the website.

## 4. Reproducibility notes

**Covered in existing documentation:** software and environment (`README.md`, Python 3.14 and `requirements.txt`), data collection order (`reports/technical_reference.md`), Phase 3 execution (`reports/technical_reference.md`), end-to-end notebook order (`README.md`, added in Section 8.2), notebook responsibilities (one method write-up per section), dashboard launch (`scripts/10_open_dashboard.py`, `README.md`), validation (each section report lists its checks), and which sources need manual or authorized access (`reports/data_sources.md`).

**Known gaps**
- **Restricted inputs.** The VDOE exports are manual downloads and the basketball standings were transcribed by hand, so the analysis cannot be rerun from the public repository alone.
- **Notebook order.** Notebooks run in numeric order (01 to 04), each after the previous one has written its local outputs. The README now gives the full sequence (Section 8.2).
- **Report rendering.** Section 8.2 added tracked, data-free copies of the two renderers in `scripts/report_rendering/` (`render_final_report.py`, `render_executive_summary.py`). Only their folder paths differ from the local originals; they read their Markdown sources from, and write their outputs to, the git-ignored `data/processed/synthesis/research_report/` folders, and they need Windows Chrome and Microsoft Word through WSL. The assembly and verification scripts stay local: the verification scripts embed restricted values, and the assembly scripts read the local result chapters.
- **Platform.** The dashboard tests and report rendering assume WSL with Windows Chrome, Edge and Word available.

## 5. AI assistance

I designed this study, made its methodological decisions and reviewed and approved each stage. AI tools, chiefly Anthropic's Claude used through Claude Code, assisted extensively with the code, documentation, report text and validation checks. I did not write all of the code by hand. The acknowledgment is also in `README.md` and in the research report.
