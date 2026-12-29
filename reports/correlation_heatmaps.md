# Section 6.3 — Correlation Heatmap (method report)

**Notebook:** `notebooks/04_data_visualization.ipynb` (cells `s63-000` to `s63-041`, saved without outputs)
**Local outputs:** `data/processed/visualization/correlation_heatmaps/` (git-ignored)

> **Confidentiality.** This report is method-only. It describes what each figure shows and how it is built. It contains none of the following:
> - correlation coefficients or their verbal bands for any variable pair;
> - variance inflation factors or condition numbers;
> - pairwise or common-sample counts;
> - directions or school-specific values.
>
> Every figure and table except the SAIPE-only area-to-area correlations contains restricted VDOE and athletic data. They stay local until the redistribution permissions are resolved, and nothing here approves their publication.

---

## 1. Purpose

Section 6.3 draws the Section 4.3 correlation analysis as heatmaps. It gives descriptive context for H1-H3, as the Phase 6 handoff specifies (*correlation heatmap; pairwise sample sizes shown; pairwise deletion indicated; area-level variables school-weighted; method toggle in the dashboard; local research version only*). The figures describe bivariate, unadjusted associations. Section 6.3 adds no model, no hypothesis test and no significance marks.

| Figure | Content | Role |
|---|---|---|
| F6.3-01 | Football: Pearson heatmap of overall win % and twelve school-level variables; pairwise team-season and school counts in the upper triangle | primary |
| F6.3-02 | Basketball: identical design | primary |
| F6.3-03 | Correlation of each variable with overall win %: football and basketball, Pearson and Spearman, with counts; area-level rows in a separate block | primary (cross-sport and method comparison) |
| F6.3-04 | School-year predictor matrix, each school-year counted once: Pearson below the diagonal, Spearman above; area-level block separated | supplementary (handoff source table) |
| F6.3-05 | The eleven central Phase 5 predictors in the common estimation sample `CS_central`: football below, basketball above, with the Section 5.2 VIFs | supplementary (multicollinearity) |

**Considered and not drawn.** These variants are covered by the five figures or by exported tables:
- separate Spearman heatmaps per sport;
- a pairwise-versus-common-sample heatmap;
- a heatmap of the twenty unique division-years.

## 2. Concepts

- **Correlation matrix.** A matrix of the correlation coefficients of every pair of variables. It is symmetric, and its diagonal is 1.
- **Pearson's *r*.** The covariance divided by the product of the standard deviations. It measures **linear** association, from −1 to +1. It is sensitive to outliers and undefined when a variable is constant.
- **Spearman's *ρ*.** Pearson's *r* computed on ranks, with tied values given their average rank. It measures **monotonic** association. Neither coefficient detects a relationship that changes direction: an inverted U can give values near zero for both. A small coefficient is therefore not evidence of no relationship. This limitation is why the exploratory basketball quadratic models of Sections 5.2, 5.3 and 6.1 are not visible in a heatmap. The notebook demonstrates it on made-up numbers.
- **Diverging colour scale.** Two hues for the two signs meet at a neutral midpoint for zero. The limits are fixed at −1 and +1 in every figure, so equal coefficients have equal colours across figures and sports.
- **Verbal bands.** The Section 4.3 scale is a reading aid, not a test: below 0.10 negligible, 0.10-0.29 weak, 0.30-0.49 moderate, 0.50-0.69 strong, 0.70 or more very strong. The same applies to its 0.70 and 0.90 screening marks.

## 3. Variables

The variables are those approved in Section 4.3 and the final data dictionary, with their definitions and units unchanged. They are drawn in a fixed block order:

1. **Socioeconomic (school level):** economically disadvantaged share, the primary socioeconomic variable (D2).
2. **Academic:** graduation rate, reading SOL pass rate, complete math SOL composite (D3).
3. **Demographic:** the seven race/ethnicity shares (D4).
4. **Institutional:** NCES grades 9-12 enrollment (D5).
5. **Athletic outcome:** overall season win % (D1).

**Area-level block (‡).** County median household income (constant 2024 dollars) and district school-age child poverty share are shown only in F6.3-03 and F6.3-04, after a wider gap. They are never shown inside the school-level matrices.

**Excluded variables.** The table below lists each excluded variable and the reason.

| Excluded | Reason |
|---|---|
| identifiers, names, year, division, sport, sample and ED flags | not continuous measurements |
| VHSL classification | nominal class code |
| VDOE total enrollment; partial math composite | alternative or sensitivity-only measures of constructs already shown (kept in the Section 4.3 reproduction) |
| enrollment per 100, income per $10k | linear rescalings with identical correlations |
| regular-season and postseason win % | alternative and secondary outcomes (kept in the reproduction) |

**White share.** White share appears in every descriptive matrix. It is omitted only from the model-specific matrix F6.3-05, because it is the Phase 5 reference category. That omission is a modelling decision needed to identify regression coefficients when compositional shares that sum to 100 enter together. A bivariate correlation matrix does not need it.

## 4. Samples and missing data

| Matrix | Population | Convention |
|---|---|---|
| sport matrices (F6.3-01 to F6.3-03) | S1 primary team-seasons with a full-season overall win %, verified identical to the Section 6.1 rows and the Phase 5 `AC_M0` identifiers | pairwise complete (Section 4.3) |
| school-year matrix (F6.3-04) | the S1 school-year panel, one row per school and year | pairwise complete |
| common sample | complete cases of the primary variables, verified identical to the Phase 5 `CS_central` identifiers | complete case |
| model-specific matrix (F6.3-05) | `CS_central`, the eleven `M5` predictors | complete case |
| area-level table | the twenty unique division-years | complete |

**What is preserved from earlier phases:**
- the study period and the five divisions;
- the S1 primary sample;
- Thomas Jefferson's approved sport-specific treatment (no football rows, because its records are partial; basketball rows retained);
- the ED-flagged rows;
- the original basketball overall-season outcome.

**How the samples differ from Section 4.3.** Section 4.3 computed predictor-predictor correlations on the school-year panel. Section 6.3 computes each sport matrix on that sport's analysis rows. For basketball these are every primary school-year, so the predictor block equals Section 4.3. For football they omit the school-years without a usable football outcome. The size of that difference is tabulated locally.

**Missing values.** These come from suppressed or unavailable academic measures. They are never imputed or replaced by zeros, and no variable is dropped to enlarge a sample.

**Pairwise and complete-case matrices.** A pairwise matrix can rest on different rows in different cells and need not be positive semidefinite. Eigenvalues are reported for every matrix and never repaired. A matrix containing all seven compositional shares is singular by construction.

## 5. Computation and support rules

- **Calculation.** For every cell, one boolean row mask selects the rows where both variables are observed. Pearson and Spearman are computed from that same mask: `numpy.corrcoef` on the values, and on `pandas.Series.rank(method="average")` ranks for Spearman.
- **Support rules (Section 4.3).** A cell is **undefined**, stored as missing with a reason and never as 0 or 1, when there are fewer than 3 pairs or a variable is constant in the rows used. A cell with fewer than 10 distinct schools is flagged as **thin support**.
- **Counts.** Every cell records its team-season (or school-year) count and its distinct-school count. Every sample's exact `(school, year)` members are exported with each variable's availability, so the rows behind any cell can be rebuilt.
- **No inferential marks.** Team-seasons of the same school are not independent, so conventional p-values would overstate the evidence. Inference stays with the school-clustered Phase 5 models.

## 6. Reproduction and verification

- The Section 4.3 school-year matrices (sixteen variables), both sports' outcome correlations (three outcomes) and the area-level correlations are reproduced. Coefficients agree to the stored four decimals and counts agree exactly.
- The Section 5.2 `CS_central` predictor correlations are reproduced at full precision. The `M5` VIFs are reproduced as the diagonal of the inverse correlation matrix, and the condition number as $\sqrt{\lambda_{\max}/\lambda_{\min}}$.
- The ED-win % association is reconciled across Section 4.3, Section 5.1 (signed square root of R²) and Section 6.3 on identical rows. Coefficients from the sensitivity samples and the common sample are listed and labelled as different samples.
- Every defined cell is checked against `scipy.stats.pearsonr`/`spearmanr` and against the textbook formulas on values and average ranks.
- Each drawn cell is checked for:
  - colour (the shared scale's colour for its coefficient);
  - annotation (equal to the coefficient at two decimals);
  - text contrast (WCAG ≥ 4.5:1);
  - the rule that identical values get identical colours.

## 7. Multicollinearity and compositional constraints

- **Pairwise correlation and VIF measure different things.** A pairwise correlation describes two predictors. A VIF describes one predictor against all the others, so the two can disagree.
- **What collinearity does.** It inflates standard errors and makes individual coefficients depend on the other predictors included. It is not bias, mediation or confounding.
- **Strong pairs are context only.** Predictor pairs at or above the Section 4.3 review mark are listed as context for the Phase 5 coefficients. No predictor is selected or dropped because of them.
- **Compositional shares.** The seven shares sum to 100, so some negative correlations among them are arithmetic. ED share and academic measures overlap as concepts.

## 8. Area-level variables

Area-level values are constant within each division-year, and there are only twenty distinct division-years. Area-to-area correlations are computed on those twenty units. Their school-year versions, in which each value is repeated for every school, are labelled school-weighted contrasts. No area-level significance test is added. F6.3-04's footnote gives both versions of the income-poverty correlation.

## 9. Design

- **Colour scale.** Blue (negative), neutral grey (zero) and red (positive), interpolated from the ColorBrewer *RdBu* stops with a grey midpoint and shared `Normalize(-1, 1)` limits.
- **Colour checks.** Lightness is monotonic on each arm and nearly symmetric, and the midpoint is achromatic. The poles stay distinguishable under simulated colour-vision deficiencies.
- **Annotations.** Two decimals with a true minus sign. Text is black or white, whichever contrasts more with the cell.
- **Undefined cells.** Cross-hatched white cells marked "n/a".
- **Count cells and diagonal.** Count cells are white with grey text and are never coloured. The diagonal is outlined.
- **Block gaps.** Gaps separate the conceptual blocks.
- **Triangles.** F6.3-01/02 use the upper triangle for counts. F6.3-04 and F6.3-05 use the two triangles for different coefficient sets, and each triangle is labelled.
- **Audience and wording.** The figures follow the Phase 6 accessibility standard ([`visualization_accessibility_standard.md`](visualization_accessibility_standard.md)):
  - Variable names are written out with their units, through a display-only label set. `LABEL_63` and the variable catalogue keep the source vocabulary.
  - The subtitles explain the colours (red positive, blue negative, grey near zero), and the colour bar names its two ends.
  - Pearson is described as straight-line association and Spearman as rank-based association. The notes say that a correlation is neither causation nor a significance test.
  - VIF is kept as a term and explained as a predictor's overlap with all the other predictors. Area-level rows (‡) are explained as county or school-district values repeated for every school.
  - The revision changed wording, fonts and layout only. Coefficients, ordering, samples, missing-data handling and diagnostics are unchanged.
- **Implementation.** All figures use matplotlib only. Every figure is audited for clipped or overlapping text and a minimum font size of 7 pt, and is exported as 300-dpi PNG, SVG and PDF without timestamps.

## 10. Dashboard compatibility

- **Long table.** `correlations_long.csv` holds one row per matrix, pair and method. Each row carries:
  - the sport, method and variables, with their labels, blocks and levels;
  - the coefficient, its band and the count and school fields;
  - the sample id and definition, the missing-data convention and the support status;
  - `value_type = "full-sample reference"`.
- **Filtered recomputation.** A filter changes the rows, so the coefficients must change too. `dashboard_filtered_correlations.csv` recomputes every single-season and single-division subset with the same function. It flags thin subsets and cells made undefined by filtering, for example a share that is constant within a single-school division.
- **Method toggle.** The method toggle never changes the sample.
- **Layers.** Variable selection, sample preparation, correlation calculation, coverage, matrix formatting, rendering, styling and metadata are separate functions or tables.
- **Local only.** The dashboard is not implemented here. These products belong to the full local research version only.

## 11. Limitations

The relevant limitations from the Section 5.5 inventory are:
- L01: observational design;
- L02: omitted variables;
- L03: unresolved ED reporting shifts, with flagged rows retained;
- L05: basketball classification (the overall win % is unaffected);
- L11: repeated school observations;
- L13: multicollinearity;
- L15: missing and suppressed academic measures;
- L19: restricted redistribution.

In addition:
- correlations describe school student bodies, not individual athletes (ecological inference);
- coefficients are unadjusted, and their size depends on the sample's range of each variable.

## 12. Reproducibility

The notebook runs from a clean kernel and from fresh scratch copies of the repository (`NOVA_PROJECT_ROOT`). All Section 6.3 CSV outputs and figure files must be byte-identical across runs. The notebook also confirms that:
- the final datasets and the Phase 4-5 outputs are unchanged (SHA-256);
- the basketball correction variant is unchanged;
- the Section 6.1 and 6.2 output folders are unchanged.

The validation table is `validation_results.csv` in the output folder.
