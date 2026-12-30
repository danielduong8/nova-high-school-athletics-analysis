# Notices and credits

## What the MIT License covers

The [MIT License](LICENSE) applies only to the original source code I wrote for this project: the Python files in `scripts/` and `notebooks/nova_dashboard/`, the code cells of the notebooks in `notebooks/`, and the HTML, CSS and JavaScript in `notebooks/nova_dashboard/web/` and `notebooks/assets/`.

It does not cover:

- the research report, executive summary, figures, method write-ups and other written documentation (copyright 2026 Daniel Duong, all rights reserved);
- any data, whether in this repository, on the website or kept locally. Each source keeps its own terms, listed below;
- third-party software bundled in the website.

## Third-party software

- **Plotly.js** (version 4.1.1), copyright Plotly, Inc., MIT License. It is inlined in `docs/dashboard/index.html` with its original license comments, including those of the libraries it bundles (for example MapLibre GL JS, 3-Clause BSD License). Those notices are left unchanged.
- The Python packages in `requirements.txt` are installed separately and are not redistributed here. Each keeps its own license.

## Data sources

- **U.S. Department of Education, National Center for Education Statistics**, Common Core of Data (school directory, enrollment, locations). U.S. Government work.
- **U.S. Census Bureau**: Small Area Income and Poverty Estimates; American Community Survey 2020-2024 5-year estimates (tables B19013 and B17020); 2024 TIGER/Line census tracts and cartographic school-district boundaries. U.S. Government works.
- **U.S. Bureau of Labor Statistics**, Consumer Price Index for All Urban Consumers (CPI-U). U.S. Government work.
- **Virginia Department of Education**, School Quality Profiles and related state reports: economically disadvantaged enrollment, cohort graduation and Standards of Learning results. Used for non-commercial purposes under the School Quality Profiles terms. The source files are not redistributed.
- **NOVA Hoops** (novahoops.com): boys' basketball results and standings.
- **Hatfield Sports** (matthewhatfield.com/Football/): Virginia High School League football ratings and playoff brackets. Copyright Hatfield Sports.
- **Fairfax County Public Schools Boundary Locator** (boundary.fcps.edu/boundary/): linked from the website for attendance areas. The Fairfax County GIS attendance-area layer is used only in my local copy and is not redistributed.

The website shows school-season values derived from these sources with attribution. No source file, game log, ratings table, downloaded page or compiled dataset is included. None of the providers has reviewed or endorsed this project, and I have not received redistribution permission from VDOE, NOVA Hoops or Hatfield Sports. Details are in [`reports/data_sources.md`](reports/data_sources.md).
