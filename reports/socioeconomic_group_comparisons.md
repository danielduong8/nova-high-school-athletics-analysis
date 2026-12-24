# Socioeconomic Group Comparisons (Section 4.2)

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Notebook:** `notebooks/02_exploratory_data_analysis.ipynb`, Section 4.2 (cells 51-86; the Section 4.3 marker is cell 87). The notebook is committed with outputs cleared.
**Numerical results:** `data/processed/analysis/socioeconomic_groups/` (git-ignored, local only).
**Inputs:** the three Phase 3 final datasets, verified against `final_manifest.csv`, together with the Section 4.1 objects (`read_final`, `REGISTRY`, `summarize`, the applicability rules).

> **Confidentiality.** The ED share, enrollment, graduation and SOL data come from VDOE, and the athletic records come from NOVA Hoops and Hatfield Sports. Both sources have unresolved redistribution permission (`reports/data_sources.md` §3). This report therefore contains **no value computed from them**: no ED cut points, group means or medians, Q4 − Q1 gaps, or outcome rates. It describes methods, design-level counts and the *direction* of results only. Structural counts derived from the ED data (distinct schools per group, schools that change group, and school-years that would change group under recomputed cut points) are also kept local. The exact figures are in the local files listed in §9. The supplementary area-level cut points in §6 come from Census SAIPE (public domain) and are reported in full.

---

## 1. Purpose and scope

Section 4.2 describes how athletic outcomes and school characteristics differ across four groups of schools, defined by the share of economically disadvantaged students. It is a **descriptive** comparison. It does not test hypotheses, compute correlations or estimate regressions, and no difference below is described as statistically significant. Nothing was imputed, deleted or recoded. Approved decisions D1-D6 are unchanged.

Hypotheses under study (research plan):

1. **H1.** Schools with higher rates of economic disadvantage have lower athletic win percentages.
2. **H2.** Schools with stronger academic performance have higher athletic win percentages.
3. **H3.** Socioeconomic conditions remain associated with athletic performance after accounting for school enrollment.

---

## 2. Methods: the ED groups

| Item | Rule |
|---|---|
| Grouping variable | `econ_disadvantaged_pct` (school-year level; VDOE ED count ÷ VDOE total enrollment) |
| Eligible observations | the 236 primary-sample school-years (`include_primary_sample`). ED is observed for all of them, so no grouping value is missing |
| Cut points | the 25th, 50th and 75th percentiles of the pooled 236 values (pandas' linear interpolation), computed once and frozen (`ED_EDGES`) |
| Boundary rule | right-closed: Q1 = ED ≤ c₁; Q2 = c₁ < ED ≤ c₂; Q3 = c₂ < ED ≤ c₃; Q4 = ED > c₃. A value equal to a cut point joins the lower group |
| Labels | Q1 lowest, Q2 lower-middle, Q3 upper-middle, Q4 highest economic disadvantage |
| Ties | the group depends only on the ED value, so identical values always share a group. The 236 ED values are all distinct, no value lies on a cut point, and the three cut points are distinct. No tie-breaking or merged group was needed. The notebook contains a merged-group fallback that would have been used otherwise |
| Assignment level | school-year, in the 236-row panel. The labels are then joined to the 472-row athletic panel with `validate="m:1"` |
| Athletic outcomes | never used to form the groups |
| Cross-check | `pd.qcut(…, 4)` reproduces the fixed `pd.cut` assignment exactly |

**Group sizes.** Each group holds 59 school-years (one quarter of 236, by construction) and therefore 59 team-seasons per sport. Because a school's ED share can cross a cut point between years, the groups need not contain equal numbers of *distinct schools*: a school counts in each group it ever enters, so the per-group school counts add up to more than 59. Some schools change group across the four years; every such change is between adjacent groups, and most of these schools are in divisions with an ED reporting-shift flag. The exact counts are derived from the restricted ED data and are kept in the local files `group_composition.csv` and `schools_changing_groups.csv` (§9). The four TJ school-years fall in the lowest two groups.

**Equal-width contrast.** For illustration, the notebook also counts school-years in four equal-width ED bands. Because the ED share is right-skewed, the top equal-width band would contain only a few schools. These bands are not used.

---

## 3. Methods: outcomes and characteristics

**Athletic outcomes** come from the athletic panel. Football and boys' basketball are always summarized separately. Summaries are unweighted means over team-seasons.

| Outcome | Type | Applicable population |
|---|---|---|
| `overall_win_pct` (primary) | continuous | teams with a varsity program. TJ football's partial records are **missing**, not complete seasons (D1) |
| `regular_season_win_pct` (alternative) | continuous | as above |
| `postseason_win_pct` | continuous | teams with ≥ 1 postseason game. Other teams are *not applicable*, never zero |
| `playoff_qualified` | binary | teams with a program |
| postseason participation (`postseason_games > 0`) | binary | teams with a program. For football this equals playoff qualification; for basketball it includes district tournaments |
| `region_champion`, `state_champion` | binary | teams with a program |
| `district_champion` | binary | basketball only (football district titles are not observed) |

For continuous outcomes, the tables report applicable, nonmissing and missing n, mean, median, SD, 25th/75th percentiles and IQR. For binary outcomes they report applicable and nonmissing n, events, proportion and percentage. The column `partial_record_rows` shows how many TJ partial-record rows each statistic contains: they are counted as missing in win percentages, and they are observed in the bracket-based postseason indicators. Gainesville 2021-22 football (no program) is *not applicable* everywhere.

**School characteristics** come from the school-year panel (236 rows, each school-year once). The variable specifications and applicability rules are taken from the Section 4.1 registry:

- NCES grades 9-12 enrollment (D5 primary) and VDOE total enrollment (alternative);
- graduation rate (not applicable without a graduating class);
- reading SOL;
- the complete math SOL composite (D3);
- the seven NCES demographic shares;
- division composition, and VHSL class composition (one class per school-year, verified identical across sports).

**Q4 − Q1 differences.** The difference is Q4 minus Q1, in **percentage points** for percent measures and in students for enrollment. It is reported for means and medians. The relative difference (pp ÷ Q1 value) is stored only for contrast. The shape of the Q1→Q4 means is labelled with a fixed descriptive rule:

- *approximately similar* if all four means lie within 2 pp (2% of the overall mean for enrollment);
- *increasing* or *decreasing* if every step moves the same way;
- *nonmonotonic* otherwise.

The 2 pp tolerance is a **researcher-selected descriptive convention** for calling four group means "approximately similar". It is **not** a statistical significance threshold, carries no probability statement, and does not show that a larger difference is real or that a smaller one is absent. The strict ordering without the tolerance is stored too.

---

## 4. Results: athletic performance by ED group (directions only)

### Football

- **Overall and regular-season win %:** both strictly **decrease** from Q1 to Q4, by means and by medians. The largest drop is between Q3 and Q4, and Q4 is clearly the lowest group. Q4 − Q1 is negative.
- **Playoff qualification / postseason participation** (identical for football): Q1 and Q2 are nearly equal, and the rate falls through Q3 to Q4. The strict pattern is therefore labelled nonmonotonic, but Q4 is far below Q1.
- **Region championships:** strictly decreasing from Q1 to Q4.
- **State championships:** too rare to show any pattern.
- **Postseason win %:** nonmonotonic, with Q4 lowest. It is defined only for qualifying teams, so Q4 rests on the smallest number of team-seasons of any group.

### Boys' basketball

- **Overall and regular-season win %:** **nonmonotonic**. The means rise from Q1 to Q3, and then Q4 is the lowest group. Q4 − Q1 is negative but smaller in magnitude than in football. The medians show the same direction.
- **Playoff qualification, region and district championships:** all peak in Q3 and are lowest in Q4 or Q1. None is monotonic. State championships occur in only one group.
- **Postseason participation** (including district tournaments): nearly universal in Q1 and lower in the other groups. This partly reflects district tournament formats, not only team strength.
- **Postseason win %:** nonmonotonic. The mean gap is small, but the medians differ more, because postseason records take few distinct values.

### Football versus basketball

In both sports the highest-ED group (Q4) has the lowest average win percentage. Only football shows a consistent gradient across all four groups. In basketball the lowest-ED group (Q1) is *not* the most successful, and the upper-middle group (Q3) is. The sports differ in:

- season length (basketball plays more games, so a team's percentage is less noisy);
- postseason structure (basketball district tournaments, football region-only playoffs);
- the number of players a program needs (football rosters are far larger, so participation numbers and costs may matter more).

These are possible explanations, not tested ones.

### Alignment with the hypotheses (descriptive only)

- **H1:** football is descriptively consistent with H1. Basketball is only partly consistent: Q4 is lowest, but there is no gradient across Q1-Q3. Neither result is a test of H1.
- **H2:** academic performance falls steadily from Q1 to Q4 (§5). In these groups, the academic and ED gradients therefore cannot be separated descriptively. Separating them requires the models.
- **H3:** not assessed here. Enrollment differs across the groups (§5), so H3 must be examined in regression models that control for size.

---

## 5. Results: school characteristics by ED group (potential confounders)

| Characteristic | Direction from Q1 to Q4 |
|---|---|
| NCES grades 9-12 enrollment | increasing: high-ED schools are, on average, **larger** |
| VDOE total enrollment | higher in Q3-Q4 than Q1-Q2, nonmonotonic |
| Graduation rate | decreasing |
| Reading SOL pass rate | decreasing |
| Complete math SOL composite | decreasing. Every group has some school-years without a complete composite, most of all Q4; most of the missing composites are in Prince William County (D3) |
| Hispanic share, Black share | increasing |
| White share, Asian share, two-or-more-races share | decreasing |
| American Indian / Alaska Native, Native Hawaiian / Pacific Islander | approximately similar (very small shares) |
| Division | Loudoun County school-years are concentrated in Q1-Q2. Prince William County and Alexandria City are concentrated in Q3-Q4. Fairfax County is spread across all four groups. Arlington County is mainly in Q1 and Q3 |
| VHSL class | Q4 is predominantly Class 6. Most Class 5 school-years are in Q1. The single Class 3 school is in Q2 |

**Why these matter for the regressions:**

- **Enrollment:** larger schools usually have an athletic advantage, yet Q4 schools are larger *and* win less. Size therefore does not explain the Q4 deficit. Controlling for size (D5) may even **widen** the estimated ED association, because size works in the opposite direction.
- **VHSL class and division:** high-ED schools compete mostly in Class 6 and are concentrated in particular divisions. Win percentages depend on who a team plays, so the competitive environment differs by group. Division and year fixed effects (D2) and class information are needed.
- **Academics:** the academic measures move almost in lockstep with ED across the groups. In a joint model they will be collinear, and their separate associations will be estimated imprecisely.
- **Demographics:** demographic shares differ sharply across the groups. This reflects the composition of school communities. It is **not** evidence of any inherent difference in athletic ability between groups of people. In the models, demographic shares can act as proxies for neighborhood resources, program history or feeder systems, and their coefficients will need careful interpretation (D4).

---

## 6. Supplementary area-level comparisons (Census SAIPE)

Groups were formed from the **20 unique area-years** (5 areas × 4 years), not from the 236 school-years. This avoids letting Fairfax County's single repeated value dominate the cut points. The cut points are the linear-interpolation quartiles, the intervals are right-closed, and ties are preserved (all 20 values are distinct). Labels run from A1 (lowest value) to A4 (highest). The groups were joined to schools many-to-one. They are kept separate from the ED groups, and no combined index was built.

| Variable | Level | Cut points c₁ / c₂ / c₃ | Direction |
|---|---|---|---|
| County median household income, 2024 dollars | county-year | $128,120 / $141,468 / $154,966 | A4 = highest income, least disadvantaged |
| District school-age (5-17) poverty share | district-year | 5.93% / 7.65% / 8.94% | A4 = highest poverty |

Each group contains 5 area-years drawn from only 2 areas:

| Group | Income | Poverty |
|---|---|---|
| A1 | Alexandria City (4), Prince William County (1) | Loudoun County (4), Fairfax County (1) |
| A2 | Arlington County (2), Prince William County (3) | Arlington County (3), Fairfax County (2) |
| A3 | Arlington County (2), Fairfax County (3) | Arlington County (1), Prince William County (4) |
| A4 | Fairfax County (1), Loudoun County (4) | Alexandria City (4), Fairfax County (1) |

The school-year counts are therefore very unequal across the groups (Fairfax and Loudoun area-years carry many schools).

**Directions (local values only):**

- Mean football and basketball win percentages are approximately similar across the income groups and across most poverty groups. The highest-poverty group has a somewhat lower football win %.
- Basketball playoff qualification differs strongly across both sets of area groups. However, each group is effectively 2 divisions, so these differences mostly re-describe division and region membership. They do not describe household economics.

**Interpretation.** These indicators describe whole counties and districts. They cannot distinguish a high-ED school from a low-ED school in the same division, which is exactly where most of the ED variation lies (Fairfax County spans all four ED groups). Each group's information rests on 5 area-year measurements, not on its team-season count. The replicated school-level values are not independent economic measurements.

---

## 7. Sensitivity comparisons

All scenarios use the **original fixed ED cut points**. Flagged rows are excluded only inside the labelled scenarios. The primary results and all master files keep every row.

| Scenario | Sample / outcome | School-years | Effect (directions only) |
|---|---|---|---|
| S1 | primary sample, overall win % | 236 | reference |
| S2 | TJ excluded (`include_tj_sensitivity_sample`) | 232 | Football win %: **no change**, because TJ's partial football records are already missing (D1). Basketball: negligible change. Football playoff qualification: the Q1 rate rises (TJ never qualified), so the Q4 − Q1 gap widens slightly |
| S3 | excl. `ed_division_shift_flag` rows | 167 | Removes more rows from the higher-ED groups than from Q1. All 59 schools remain represented somewhere. The football win % gap is essentially unchanged and Q4 remains clearly lowest, but Q2 ≈ Q3, so the strict pattern becomes nonmonotonic. The basketball win % gap narrows. The basketball playoff-qualification gap **reverses sign** |
| S4 | excl. either approved ED flag | 164 | Similar to S3. The basketball gaps narrow further, and the playoff-qualification reversal persists |
| S5 | primary sample, regular-season win % | 236 | Same directions as overall win % in both sports. The football gap is slightly larger |

**Fixed versus recomputed cut points.** If the quartiles had been recomputed inside S2, S3 and S4, some school-years would have changed group purely because of the redefinition. The counts are kept locally in `sensitivity_recomputed_cutpoints_contrast.csv`. These recomputed cut points were not used.

**Reading.** The football result (Q4 lowest, large negative Q4 − Q1 gap) is stable across every scenario. The basketball result is weaker and depends on the ED-flagged rows, especially for playoff qualification. This matches the D2 concern: the division-level ED reporting shifts move schools across the groups, so ED-based comparisons for basketball should always be reported with the flagged-row sensitivity.

---

## 8. Limitations

- **No inference.** No test or confidence interval was computed. Gaps between group means may partly reflect chance variation, especially for rare events (state titles) and small applicable populations (postseason win %).
- **Not causal.** ED groups differ in size, VHSL class, division, academics and demographics (§5). Any of these, or unmeasured factors (coaching, facilities, feeder programs, transfers, booster funding), could produce the observed differences.
- **Repeated schools.** 59 schools contribute 236 school-years, and many schools stay in the same group in every year. A group's mean is driven by a limited number of programs, and the team-seasons are not independent. Later models must cluster by school.
- **Unequal school counts and missing data.** The groups have equal school-year counts but different numbers of distinct schools. Football Q-groups lose the TJ partial seasons and the no-program row. Postseason win % exists only for postseason teams, and the complete math composite is missing for 16 school-years.
- **ED measurement.** ED is a school-level administrative share. Its definition was affected by division-level reporting shifts (flagged, cause unconfirmed). It says nothing about individual students or athletes. FRPL is unavailable (D6).
- **Area-level proxies.** The SAIPE indicators are model-based county and district estimates, replicated to schools. They rest on 20 area-years and mostly re-describe divisions.
- **Win percentage is relative.** A win for one study school is a loss for its opponent, and opponents differ by district and class. A group's average win % therefore partly reflects its schedule.
- **Basketball postseason formats** differ between districts, which affects postseason participation and district titles.
- **No individual conclusions.** All statements are about schools and areas, not about students. Demographic differences between groups are not evidence about any group's athletic ability.

**Why the regressions will use continuous variables.** Quartile groups are easy to read and robust to skew, but they discard information. A school just above c₃ is treated like one with a far higher ED share, and two schools on either side of a cut point are treated as different even though their ED shares are almost the same. The models (D2) will use the continuous ED share, together with size, fixed effects and clustered errors. The groups here serve only to describe the data and to suggest whether the relationship is roughly linear (football) or nonmonotonic (basketball).

---

## 9. Local-only numerical outputs (`data/processed/analysis/socioeconomic_groups/`)

| File | Content |
|---|---|
| `group_thresholds_and_definitions.csv` | exact ED cut points, boundary rule, group sizes, ED range per group; equal-width contrast |
| `school_year_group_assignments.csv` | one ED group per school-year (236 rows), with the approved flags |
| `group_composition.csv` | school-years, distinct schools, schools always in the group, TJ and flagged rows, rows by year, team-seasons |
| `schools_changing_groups.csv` | the schools whose group changes, with their year-by-year path |
| `athletic_continuous_by_ed_group.csv` | win percentages by sport and group |
| `athletic_binary_by_ed_group.csv` | playoff, postseason and championship indicators by sport and group |
| `school_characteristics_by_ed_group.csv` | enrollment, academics and demographics by group |
| `school_composition_by_ed_group.csv` | division and VHSL class composition |
| `q4_minus_q1_differences.csv` | Q4 − Q1 differences of means and medians, relative contrast, pattern labels |
| `supplementary_area_group_definitions.csv` | SAIPE area-year groups |
| `supplementary_area_level_comparisons.csv`, `supplementary_area_top_minus_bottom.csv` | athletic outcomes by area-level group; A4 − A1 |
| `sensitivity_comparisons.csv`, `sensitivity_q4_minus_q1.csv` | S1-S5 by group, with changes against S1 |
| `sensitivity_recomputed_cutpoints_contrast.csv` | fixed versus (unused) recomputed cut points |
| `validation_results.csv` | the 54 Section 4.2 checks |

All files are matched by the `data/processed/` rule in `.gitignore`. The notebook verifies this with `git check-ignore` (16/16 files).

---

## 10. Validation (54/54 checks passed)

The checks confirm that:

- **Inputs are unchanged:** the Phase 3 final files match their SHA-256 manifest; the panels are unchanged in memory and identical to a fresh read; the approved sample and ED flags are unchanged, and their counts equal the 4.1 data-quality table.
- **Section 4.1 is unchanged:** its tables and its output files are identical before and after Section 4.2, and its 45 checks all passed. The 4.1 output files written by the full re-run are byte-identical to the pre-existing copies.
- **Groups are sound:**
  - the grouping variable is observed for every eligible school-year;
  - the cut points are unique, and `qcut` agrees with the fixed `cut`;
  - there are no duplicate assignments, and each eligible school-year has exactly one group;
  - tied values share a group, and cut-point values go to the lower group;
  - the athletic join is many-to-one, keeps all 472 rows and changes no athletic value;
  - both sports of a school-year carry the same group.
- **Counts reconcile:**
  - group school-years add up to 236 and team-seasons to 236 per sport;
  - the "All" rows reproduce the 4.1 usable counts, means and binary frequencies;
  - nonmissing + missing + not applicable = rows for every statistic, and no value lies outside its applicable population;
  - the characteristic and composition counts add up to the group sizes;
  - Q4 − Q1 recomputes from the group tables.
- **Area groups are sound:** each SAIPE variable is constant within area-years, with 20 area-years and unique cut points; ties are preserved, and every school-year and team-season has one area group.
- **Sensitivity is consistent:** all 9 scenario runs reuse the fixed cut points; S1 reproduces the primary tables; restricted samples never add rows.
- **Missing values are protected:**
  - TJ partial football seasons are counted as missing;
  - the no-program row is not applicable;
  - the status and suppression columns are untouched;
  - only grouping columns were added to the working copies.
- **Every output is git-ignored.**

The notebook was executed from a scratch copy outside the repository (with `NOVA_PROJECT_ROOT` set), with no errors. The repository copy has no outputs or execution counts. Cells 1-50 (Section 4.1) are unchanged. Cell 0 changed only in its navigation table, contents list and confidentiality note.

---

## 11. Implications for Sections 4.3-4.5 and modelling

- **4.3 (correlations):**
  - Football suggests a roughly monotonic association with ED; basketball suggests a nonmonotonic one. Report rank-based correlations beside Pearson.
  - Expect strong correlations among ED, the academic measures and the demographic shares (collinearity).
- **4.4 (geography and trends):** the division composition of the ED groups and the ED reporting shifts must be considered together. The schools that change group are concentrated in flagged divisions.
- **4.5 (outliers):** review the Q3 basketball peak, the Q4 football postseason results (small applicable n), and the schools whose movement between groups coincides with ED flags.
- **Models:**
  - Use the continuous ED share, with size (D5) and division and year fixed effects (D2), within each sport, clustered by school.
  - Expect controlling for enrollment to work against, not explain, the football ED gradient.
  - Always report the D2 flagged-row sensitivity, especially for basketball.
