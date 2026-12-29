# Section 6.2 — Group Comparison Bar Charts (method report)

**Notebook:** `notebooks/04_data_visualization.ipynb` (cells `s62-000` to `s62-032`, saved without outputs)
**Local outputs:** `data/processed/visualization/group_comparisons/` (git-ignored)

> **Confidentiality.** This report is method-only. It describes what each figure shows and how it is built. It contains none of the following:
> - ED cut points;
> - group means, medians or spreads;
> - intervals or contrasts;
> - per-group counts of team-seasons or schools;
> - directions or school-specific values.
>
> All figures and figure-source tables contain restricted VDOE and athletic data. They stay local until the redistribution permissions are resolved, and nothing here approves their publication.

---

## 1. Purpose of the socioeconomic group comparisons

Section 6.2 draws the Section 4.2 comparison of overall season win percentage across four frozen quartiles of the school's economically disadvantaged (ED) share, for football and boys' basketball separately. It informs H1, as the handoff specifies (*win % by frozen ED quartile; group sizes shown; quartile contrasts with confidence intervals from `QRT_F1`*).

**How the groups complement the regressions.** Groups impose no functional form on the ED relationship, while the Phase 5 regressions do. The price is that every team-season in a group is treated alike.

**What Section 6.2 does not do.** The figures describe associations. No new model family and no new hypothesis test is introduced.

| Figure | Content | Role |
|---|---|---|
| F6.2-01 | Football: mean overall win % by quartile, with school-clustered 95% CIs | primary |
| F6.2-02 | Basketball: identical design | primary |
| F6.2-03 | Both sports as grouped bars on one axis | primary (coordinated comparison) |
| F6.2-04 | Differences from Q1: descriptive (unadjusted) and year-adjusted `QRT_F1` | handoff uncertainty requirement |
| F6.2-05 | Points, median, IQR and mean by quartile | supplementary (median and spread) |
| F6.2-06 | Quartile means in scenarios S1-S4 | supplementary (handoff scenario filter; ED reporting-shift marker) |

The figure identifiers are new, because the handoff names products by subsection.

## 2. Frozen quartile definitions

| Item | Rule (unchanged from Section 4.2) |
|---|---|
| Variable | `econ_disadvantaged_pct` (school-year level) |
| Reference population | the 236 primary-sample school-years (59 schools), four years pooled |
| Cut points | 25th, 50th and 75th percentiles, pandas linear interpolation, computed once |
| Boundary rule | right-closed: Q1 ≤ c₁ < Q2 ≤ c₂ < Q3 ≤ c₃ < Q4. A value equal to a cut point joins the lower group |
| Labels | Q1 lowest, Q2 lower-middle, Q3 upper-middle, Q4 highest economic disadvantage |
| Grouping unit | school-year. Both sports of a school-year share one group |
| Missing ED | no group (none occurs in the reference population) |

**Precision.** Section 4.2 stored the cut points rounded to four decimals.

- **Regeneration.** Section 6.2 regenerates them at full precision with the identical rule from the unchanged final data and verifies that they round to the stored values.
- **Rounding cannot matter.** No ED value lies within the rounding error of a cut point, so the rounded and full-precision values give identical groups. The Section 5.4 `QRT_F1` model read the rounded values, and its assignments are therefore the same.

**Agreement with earlier assignments.** Each school-year's quartile is checked against four references:
- the Section 4.2 assignment file;
- the rounded cut points;
- the Section 5.4 assignment rule;
- `pd.qcut`.

**Boundary probes.** Values exactly equal to each cut point, the next floating-point numbers above and below it, the bounds 0 and 100, and a missing value are tested explicitly.

**Frozen, not re-cut.** The same thresholds are used for both sports, every figure, every sensitivity scenario and every future dashboard filter. They are never recomputed inside a sport, year, division or scenario. As a result, the four groups have equal numbers of school-years only in the reference population. After any filter, including each sport's usable rows, they differ in size, and they always contain different numbers of distinct schools.

## 3. Sample

**Rows.** The bars use the S1 primary sample:
- rows in the primary sample;
- with a full-season overall win %;
- with an ED share.

**Identity.** These are identifier-for-identifier the Section 6.1 points, the Phase 5 rows `AC_M0` and the saved `QRT_F1` S1 estimation rows. Counts are compared with the master registry.

**Omitted rows.** Rows without a full-season outcome are counted and never imputed or set to zero:
- the no-programme row;
- Thomas Jefferson's partial football records (D1).

Thomas Jefferson's basketball seasons are retained.

**Differences from Section 4.2, documented per group.**
- Section 4.2 counts every team-season of a group (all rows), including rows without a usable outcome.
- Its win % statistics use the usable rows only.
- The plotted counts equal Section 4.2's usable counts and the `QRT_F1` quartile support exactly. The all-row counts exceed them by exactly the missing and not-applicable rows.

The basketball game-classification correction variant is not read, and the master rebuild remains deferred. The overall-season outcome is unaffected by that issue.

## 4. Group mean and median calculations; weighting conventions

**Statistics.** For each sport and quartile the local summary table records:
- team-seasons and distinct schools;
- the mean, median, SD (n − 1), minimum, maximum, 25th and 75th percentiles (linear interpolation) and IQR;
- the ED range;
- the rows carrying each ED reporting flag, and the magnet-school rows.

**Reproduction.** Every primary statistic reproduces the Section 4.2 tables within their four-decimal rounding, as do the S1-S4 scenario means.

| Convention | Each … counts once | Use |
|---|---|---|
| team-season weighted mean | team-season | **primary**: bars, intervals, contrasts (as in Sections 4.1-4.2 and Phase 5) |
| school-weighted mean | school (its seasons in the group averaged first) | supplementary table only |
| game-weighted win % | game: 100 × (wins + ½ ties) ÷ games | supplementary table only |

The three conventions are never treated as equivalent. Both supplementary values are reconstructed independently as explicit weighted averages.

## 5. Grouped bar charts and visual design

**Bars.**
- Each bar starts at 0%.
- All bar figures of both sports share one outcome axis (0-100%, ticks every 20 points). That axis would widen, and the widening would be recorded, if any interval left the range. No interval is ever clipped.
- The quartile order is Q1 → Q4 in every figure.
- The mean is printed inside the base of each bar.

**Labels and encodings.**
- The team-seasons, distinct schools and ED-flagged rows are printed under each quartile.
- In the combined chart, the sports are distinguished by colour (football `#17365D`, basketball `#C56B26`), by hatching on basketball bars and by the legend. No pooled two-sport mean is computed.
- Error bars carry a white outline, so they stay visible where they cross a dark bar.
- A group without usable rows would be labelled *not estimable* instead of drawn as a zero-height bar.

**Audience and wording.** The figures follow the Phase 6 accessibility standard ([`visualization_accessibility_standard.md`](visualization_accessibility_standard.md)):
- The quartiles are named Lowest, Lower-middle, Upper-middle and Highest (Q1-Q4) on the figures, each with its share range. The subtitle explains that each group is a quarter of the reference school-years, not an equal-width range.
- The interval is labelled as the 95% confidence interval for the group average, not the range of teams. F6.2-05 explains the median, the middle half (IQR) and the mean in words.
- Scenario codes are replaced by descriptive names. Raw and year-adjusted differences are labelled in words, with cues showing which side means lower or higher win %.
- The revision changed wording, fonts and layout only. Quartile assignments, bar heights, interval endpoints, weighting and counts are unchanged, and the source tables keep the original group and scenario vocabulary.

**Layout checks.** Every rendered figure passes the Section 6.1 layout audit: no text outside the figure, no overlapping text, no legend collision, and a smallest font of at least 7 pt. Each figure was also inspected at its intended size.

## 6. Standard deviation, standard errors and confidence intervals

- **SD and IQR** describe how spread out the team-seasons are. F6.2-05 shows them.
- **Standard error** describes how precisely the group mean is estimated.
- **Confidence interval:** the mean ± t × SE. The intervals are **pointwise 95% intervals for one mean or one contrast**. They are not simultaneous, and they do not show the range of individual seasons.

Section 4.2 computed no standard errors or confidence intervals, so no earlier interval that treated repeated team-seasons as independent was available to replace.

## 7. School-clustered uncertainty and repeated-school observations

**Model.** For each sport, an OLS regression of overall win % on an intercept and indicators for Q2-Q4. Fitted with the unchanged Phase 5 `fit_ols()`, it reproduces the four group means exactly.

**Covariance.** CR1, clustered by school:
- finite-sample factor G/(G − 1) × (n − 1)/(n − k);
- t critical values on G − 1 degrees of freedom, where G is the number of distinct schools in the sport's sample.

**From coefficients to means.** The group means and their covariance are obtained as *Lb* and *L V Lᵀ*.

**Repeated schools.** A school appearing in more than one quartile across years keeps a single cluster identifier. This makes the group means correlated, so the full covariance matrix is kept and used for every contrast. Quartile estimates are never treated as independent.

**Verification.**
- The fitted means equal the descriptive means.
- The covariance equals a hand-computed sandwich.
- Every group-mean variance and covariance equals the direct cluster formula c Σ_s (Σ e_i in group g)(Σ e_i in group h) ÷ (n_g n_h).
- The contrasts agree with statsmodels' `t_test`.
- The cluster count equals the number of distinct schools, not the sum of per-quartile school counts.

**Design effect.** The ratio of the clustered variance to the variance under independence (SD² ÷ n) is reported for each group. Intervals under independence are listed for comparison only and are never drawn.

**Estimability.** An interval is drawn only for a group with at least 5 distinct schools (the Phase 5 support rule). Otherwise the mean is kept and the interval is marked not estimable.

**Year-adjusted contrasts (F6.2-04).** `QRT_F1` (Phase 5.4: quartile indicators plus year fixed effects, CR1) is refitted on the same rows and reproduces its registry rows exactly.

**Two estimands.** F6.2-04 shows each quartile's difference from Q1 under two estimators, each labelled with its estimand:
- **descriptive:** the difference between the unadjusted group means;
- **year-adjusted:** the same difference compared within school years.

**What F6.2-04 does not add.** No p-values are added for the descriptive contrasts, and no multiplicity adjustment is applied. An interval that includes zero is inconclusive, not evidence of equal groups.

## 8. Cross-sport comparison

Unequal heights or overlapping intervals in F6.2-03 are not a cross-sport test. The formal Phase 5 cross-sport evidence is the interaction model `I1`, cited in the figure footnote, and its estimand differs: it is the difference between the sports' *linear ED slopes*, with sport-specific year effects. No cross-sport quartile contrast was specified in Phase 5, so none is computed.

## 9. Group sample coverage

For every sport and quartile, `group_coverage.csv` records:
- team-seasons and schools;
- schools whose seasons all fall in that quartile, and schools that also appear in another quartile;
- ED-flagged rows (reporting-shift division-years and large single-school changes) and magnet-school rows;
- omitted rows by reason;
- rows by year.

ED-flagged rows remain in the primary comparison. F6.2-06 shows the quartile means after removing the magnet school (S2), the division-shift rows (S3) or rows with either ED flag (S4), always with the frozen cut points. Scenario S5 is not drawn, because it substitutes the regular-season outcome.

**Supplementary comparisons not added.** Academic, demographic and institutional group comparisons are not drawn:
- the handoff does not assign them to Section 6.2;
- their Phase 4 tables remain available to the dashboard;
- academic relationships are covered by F6.1-06 and the Phase 5 block tests.

## 10. Aggregation bias

The ED share describes a school's student body, not individual athletes. A difference between groups of schools says nothing about how any individual's economic circumstances relate to athletic performance (the ecological fallacy). Group differences are also not causal:
- quartiles differ in enrollment, division, VHSL class, academics, schedule strength and programme history (L01, L02, L07);
- a nonmonotonic or monotonic bar pattern does not establish significance or select a regression form.

## 11. Visualization limitations

The figures inherit the Phase 5 limitations (`statistical_interpretation/limitations_inventory.csv`):

| ID | Limitation | Relevance here |
|---|---|---|
| L01 | observational design | association only |
| L02 | omitted variables | quartiles differ in many respects |
| L03 | unresolved ED reporting shifts | flagged rows counted and removed in S3/S4 |
| L04 | ED sample-composition changes | S3/S4 remove whole division-years |
| L05 | basketball classification issues | overall win % unaffected |
| L07 | schedule strength | win % does not adjust for opponents |
| L11 | repeated observations and finite clusters | CR1, t with G − 1 df |
| L19 | restricted redistribution permissions | all outputs local |

**Other limitations.**
- A quartile summarizes an ED range, so differences within a quartile are invisible.
- Bars show means only. F6.2-05 shows the spread behind them.
- Identical win percentages in F6.2-05 are spread sideways by a fixed rule, never by random jitter.

## 12. Reproducibility

- **Execution and outputs.** The notebook runs from the repository root or from a scratch copy (`NOVA_PROJECT_ROOT`). Section 6.2 empties and rewrites only its own output folder, and it uses no random step.
- **Deterministic exports.** Figures are saved without creation dates or software stamps, and SVG element identifiers use a fixed salt.
- **Repeat runs.** Runs from clean scratch copies produced identical tables and figure files (`output_hashes.csv`).
- **Unchanged inputs and earlier outputs.**
  - The Phase 3 datasets, the Phase 4 and Phase 5 outputs and the basketball variant are fingerprinted before and after Section 6.2 and are unchanged.
  - The Section 6.1 output folder is unchanged by Section 6.2.
  - Section 6.1's own validation still passes.

## 13. Dashboard integration (Section 6.7; not implemented)

- **Separate layers.**
  - Sample preparation: `PTS`, `GROUP_PTS`.
  - Quartile assignment: `assign_ed_quartile`, `quartile_definitions.csv`.
  - Aggregation: `group_summary`.
  - Uncertainty: the cell-means CR1 fit.
  - Rendering: `draw_group_bars`, `draw_ci`.
  - Styling: `STYLE`, `BAR`.
  - Metadata: `figure_manifest.csv`.
- **Dashboard table.** `dashboard_group_summaries.csv` holds full-sample rows, single-season and single-division filter rows, and S1-S4 scenario rows. Each row carries the sport, the filter and the frozen quartile.
- **Filters.** They never re-cut the quartiles.
- **Intervals.** Only full-sample rows carry intervals. Filtered rows are labelled as having none, so a full-sample interval cannot be displayed beside a filtered mean. Cells with fewer than 5 schools are flagged, and empty cells are *not estimable*, never zero.
- **Restricted outputs.** Group-level tables built from restricted data stay in the git-ignored `data/processed/visualization/` folder and in the full local research version of the dashboard only.
