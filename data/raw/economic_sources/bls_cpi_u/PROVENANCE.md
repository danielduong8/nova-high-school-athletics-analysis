# CPI-U reference data (Section 3.4 supplementary inflation reference)

- **Publisher:** U.S. Bureau of Labor Statistics (BLS), Consumer Price Index program. U.S. government work (public domain).
- **Series:** `CUUR0000SA0` — CPI for All Urban Consumers (CPI-U), U.S. city average, All items, **not seasonally adjusted**, index base 1982-84 = 100.
- **Values used:** calendar-year **annual averages** (BLS period code `M13`), 2021-2024.
- **Annual averaging method:** BLS's published annual average is the arithmetic mean of the 12 monthly (NSA) index values. We re-computed the mean of the 12 monthly values returned in the same response; all four years match the published M13 value to 3 decimals (column `check_mean_of_12_monthly_values`).
- **Access:** BLS Public Data API v2 (an official interface intended for programmatic access), one unauthenticated GET request, no registration key, generic User-Agent:
  `https://api.bls.gov/publicAPI/v2/timeseries/data/CUUR0000SA0?startyear=2021&endyear=2024&annualaverage=true`
  Response status `REQUEST_SUCCEEDED`, no messages.
- **Retrieved:** 2026-12-22T03:55:06Z (UTC).
- **Files:**
  - `bls_api_CUUR0000SA0_2021_2024.json` — the unmodified API response (SHA-256 `229b6d2112c2b3582caffe4451821a0435a31d3f14a8376c02b8665f15505bae`).
  - `cpi_u_annual_average_2021_2024.csv` — the four annual averages extracted from it.
- **Human-readable cross-check (manual):** BLS Data Viewer, https://data.bls.gov/timeseries/CUUR0000SA0 (select "include annual averages").

| Year | CPI-U annual average |
|---|---|
| 2021 | 270.970 |
| 2022 | 292.655 |
| 2023 | 304.702 |
| 2024 | 313.689 |

**Use in this project:** SAIPE median household income for estimate year *Y* is converted to constant 2024 dollars as `income × CPI_2024 / CPI_Y`. This project uses CPI-U as specified for Section 3.4. Census's own constant-dollar income tables use a different price index, so these real-income values are not Census-published constant-dollar figures. The adjustment is national; it does not capture Northern Virginia's regional price level.
