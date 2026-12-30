# Geographic and Longitudinal Trends (Section 4.4)

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Notebook:** `notebooks/02_exploratory_data_analysis.ipynb`, Section 4.4 (cells 116-147; the Section 4.5 marker is cell 148). The notebook is committed with outputs cleared.
**Numerical results:** `data/processed/analysis/geographic_longitudinal/` (git-ignored, local only).
**Inputs:** the three Phase 3 final datasets, verified against `final_manifest.csv`, and the Section 4.1-4.3 objects (`read_final`, `REGISTRY` and its applicability rules, `summarize`, `athletic_by_group`, `SAMPLES`, the fixed ED groups `ed_groups` / `ED_EDGES`, `corr_values`).

> **Confidentiality.** ED shares, enrollment counts, graduation and SOL results come from VDOE; athletic records come from NOVA Hoops and Hatfield Sports. Their redistribution permission is unresolved (`reports/data_sources.md` §3). This report therefore gives **no value, count or coefficient computed from them**, including ED-derived structural counts such as quartile transitions. Results from these sources are described by **direction** and by the project's verbal conventions. Figures from the **NCES Common Core of Data** (enrollment, race/ethnicity) and the **Census SAIPE** estimates are public-domain federal statistics and are reported where they reveal no restricted value. The exact figures for everything else are in the local files listed in §11.

---

## 1. Purpose and scope

Section 4.4 describes how schools, their characteristics and their athletic results differ **across the five divisions** (geography) and **over the four school years** (longitudinal change). It separates cross-sectional differences between schools from changes within the same school.

- **Cross-sectional** comparisons look at different schools at one time. **Longitudinal** comparisons follow the same school over time. A pattern between schools need not appear within schools.
- Everything is descriptive. There are no regressions, school fixed-effects or panel models, hypothesis tests or confidence intervals (Phase 5), no formal outlier analysis (Section 4.5), and no maps or final charts (Phase 6, Sections 6.4 and 6.6).
- Nothing was imputed, recoded or removed from the master data. D1-D6, the fixed ED cut points and the Section 4.2-4.3 conventions are unchanged.
- Four years are not enough to identify long-term trends. Year-to-year movements are described, not extrapolated.

---

## 2. Geography: coverage and the three kinds of location

| Division | Schools | School-years | Team-seasons per sport |
|---|---|---|---|
| Fairfax County | 25 | 100 | 100 |
| Loudoun County | 17 | 68 | 68 |
| Prince William County | 13 | 52 | 52 |
| Arlington County | 3 | 12 | 12 |
| Alexandria City | 1 | 4 | 4 |
| **Total** | **59** | **236** | **236** |

The panel is balanced: every school appears in every year with one row per sport. Usable win percentages per division (after the documented exclusions below) are in `geographic_coverage.csv`.

**Three kinds of geography are kept apart:**

1. **Physical location:** 2024-25 reference coordinates and the county that contains the school. These are reference locations, not verified historical coordinates.
2. **Division membership:** the school system that operates the school (the grouping used for all division summaries).
3. **Economic county-equivalent assignment:** the division's county, used to attach the SAIPE county estimates; the NCES district ID attaches the district estimates.

Validated in the notebook:

- each division maps to one county FIPS and one district ID;
- school identifiers are unchanged and identical in the three final files;
- **Fairfax High** is the only school whose physical county (City of Fairfax, FIPS 51600) differs from its division county (Fairfax County, 51059). Its economic variables follow the division county, and its physical location is kept separately;
- **Thomas Jefferson (TJ)** is the single regional selective magnet. Its students come from several jurisdictions, so it carries `regional_selective_magnet`, is excluded only from the TJ-sensitivity sample, and no student-residence geography or local population estimate is constructed for it;
- no other student-residence locations are assigned.

**Small divisions.** Alexandria City's "division" is one school: its averages are that school's values, and any change is one program's change (coach, roster, schedule). Arlington County has three schools, so one unusual season moves its average substantially. Neither represents a population of schools, and comparisons involving them should be read as case descriptions.

---

## 3. Methods

### 3.1 Units and weighting

| Statistic | Unit | Meaning |
|---|---|---|
| school-year mean (median, SD, IQR) | school-year, unweighted | the typical school-year |
| mean of school means | school, unweighted | the typical school (each school once) |
| student-weighted share | students | total students in a category ÷ total students, from **published counts only** |
| area-year mean | county-year or district-year | the Census estimate averaged over area-years |
| team-season mean; win % pooled over games | team-season; games | the typical team-season; the share of all games won |

An unweighted average of school percentages is **not** the division-wide percentage of students. Student-weighted shares are used for ED (ED students ÷ VDOE enrollment), race/ethnicity (NCES counts ÷ NCES total), graduation (on-time graduates ÷ cohort), reading SOL (passes ÷ tests) and the complete math composite (passes ÷ tests). They never use a suppressed cell, and no total-minus-part difference is formed, so no suppressed value can be reconstructed. The notebook checks that the pooling formula reproduces every school-year's published share where the share is defined from the same counts.

### 3.2 Annual summaries and composition

Annual summaries are produced region-wide, by division-year, by sport-year and by division-year-sport. Each one reports applicable, usable and missing counts and the number of distinct schools. Most school characteristics are observed for all 59 schools in every year, so their annual means compare the same schools. For outcomes with missing or not-applicable years (football win % without TJ's partial seasons and Gainesville's 2021-22 no-program season; the complete math composite; graduation for Gainesville's first year), a **matched-school** version restricted to schools observed in all four years is reported beside the all-available mean. The difference between them is the composition effect.

### 3.3 Within-school changes

Changes are computed by reshaping each variable to one row per school (one row per school-sport for athletics) and one column per year, so a school is only ever compared with itself. Each entity gets three adjacent-year changes and one first-to-final change (2021-22 → 2024-25, labelled as a 3-year span). A change exists only when **both endpoints are observed and inside the sample**. Otherwise it is missing with a reason: *endpoint not applicable* (no program, no graduating class), *endpoint missing* (partial record, suppressed component) or *endpoint excluded by sample restriction*. No adjacent change bridges a missing year.

Percentages change in **percentage points (pp)**. Enrollment is reported in students and as a relative % change. County income is an area-level value, so its changes are computed on the 20 area-years in 2024 dollars and relative %, never on replicated school rows. Gainesville's missing first football season is *not applicable*, never a change from zero.

### 3.4 Variance decompositions

For a variable on a stated set of observed rows, the total sum of squares splits exactly into:

- between divisions + within divisions;
- between schools + within schools over time;
- between divisions + between schools within divisions + within schools over time.

The three-level split is exact because each school belongs to one division. Every observed row has equal weight, missing and not-applicable rows are excluded, and the parts reconcile to the total in every table (checked). A between-year share is reported for context only. SAIPE variables are split on their **20 unique area-years** (between divisions versus within divisions over time), never on replicated school-years.

### 3.5 Paired changes

For each sport, each school's adjacent-year ED change is paired with the same school's win % change over the same interval. The summary gives the share of pairs moving in opposite directions and Pearson/Spearman correlations of the changes. It is set beside the **between-school** correlation of four-year means and the **within-school** correlation of deviations from each school's mean. These are descriptive contrasts, not fixed-effects estimates.

---

## 4. Division comparisons

### 4.1 Public-source characteristics (NCES and SAIPE)

**NCES grades 9-12 enrollment** (D5 primary size measure), mean per school-year: Alexandria City 4,535; Arlington County 2,691; Fairfax County 2,362; Prince William County 2,255; Loudoun County 1,608; all 59 schools 2,175. Alexandria's figure is a single, very large school.

**NCES race/ethnicity, student-weighted share of all students in the study schools (2021-22 to 2024-25 pooled):**

| Division | Hispanic | White | Black | Asian |
|---|---|---|---|---|
| Fairfax County | 27.3% | 35.8% | 10.5% | 20.2% |
| Loudoun County | 18.8% | 43.4% | 7.5% | 24.2% |
| Prince William County | 37.4% | 26.8% | 19.8% | 10.0% |
| Arlington County | 32.1% | 42.2% | 10.7% | 7.6% |
| Alexandria City | 42.1% | 24.2% | 25.5% | 5.2% |
| All study schools | 28.6% | 35.4% | 12.5% | 17.5% |

Unweighted school-year means differ from these student-weighted shares by up to about two percentage points in the larger divisions, because school sizes differ (all values, including the American Indian / Alaska Native, Native Hawaiian / Pacific Islander and two-or-more-races shares, are in `division_school_characteristics.csv`).

**Census SAIPE, mean over each division's 4 area-years:**

| Division | County median household income (2024 $) | District school-age child poverty |
|---|---|---|
| Loudoun County | $178,459 | 3.37% |
| Fairfax County | $152,346 | 6.86% |
| Arlington County | $140,107 | 7.66% |
| Prince William County | $130,788 | 8.02% |
| Alexandria City | $117,948 | 13.36% |
| All 20 area-years | $143,930 | 7.85% |

The mean across area-years treats each area equally. Weighting by school-years instead gives $153,915 and 6.26%, because Fairfax and Loudoun contain most schools. This illustrates how unequal division sizes shape region-wide figures.

### 4.2 Restricted-source characteristics (directions only)

- **ED share:** highest in Alexandria City by a wide margin; Fairfax County and Prince William County are similar to each other and above the regional average; Arlington County lower; Loudoun County lowest. Student-weighted and unweighted values rank the divisions the same way except that Fairfax and Prince William swap places: in Fairfax the student-weighted share is below the unweighted mean (its high-ED schools tend to be smaller), and in Prince William the reverse.
- **Graduation, reading SOL, complete math composite:** all three are lowest in Alexandria City. Graduation and reading are highest in Loudoun County; the complete math composite is highest in Arlington County.
- **VHSL classification** (public VHSL assignments): every Fairfax, Arlington and Alexandria school-year is Class 6; Prince William is Class 6 apart from the single Class 3 school; Loudoun is mostly Class 4 and Class 5, with few Class 6 school-years. Division and competitive class are therefore closely linked.

### 4.3 Athletic outcomes by division (directions only)

- **Win percentages differ little between the three large divisions in either sport.** Win % is relative: teams mostly play opponents from the same district and region, so wins and losses partly cancel within a division. Division averages therefore cluster near the middle by construction.
- **Football:** Alexandria City's single program has by far the lowest average; Prince William and Fairfax are slightly above the others.
- **Basketball:** Alexandria and Arlington are highest (one and three programs); Prince William and Fairfax are slightly below the middle.
- **Playoff qualification** differs more than win %, especially in basketball (Fairfax and Alexandria high, Loudoun and Prince William lower). This reflects region and tournament structures as much as team strength.
- The mean of school means and the win % pooled over games give the same ordering. The pooled figure is higher everywhere, because study teams also play out-of-sample opponents (as in 4.1).

---

## 5. Annual trends

### 5.1 Public-source trends

| Year | Mean NCES grades 9-12 enrollment | Hispanic share (school-year mean) | White share (school-year mean) | Mean county income, 5 area-years (2024 $) | Mean district child poverty, 5 area-years |
|---|---|---|---|---|---|
| 2021-22 | 2,145 | 26.9% | 37.7% | $145,694 | 8.70% |
| 2022-23 | 2,181 | 28.0% | 36.4% | $144,150 | 7.43% |
| 2023-24 | 2,189 | 28.7% | 35.6% | $142,499 | 8.24% |
| 2024-25 | 2,184 | 29.1% | 34.9% | $143,374 | 7.04% |

Enrollment rose in 2022-23 and then levelled off. The Hispanic share rose and the White share fell steadily (in most schools individually as well: §6). Real county income was nearly flat, with small declines in Arlington, Prince William and Fairfax over the period and a rise in Alexandria. District child poverty moves up and down from year to year; SAIPE estimates carry sampling and model error, so year-to-year movements of about one point should not be over-read.

### 5.2 Restricted-source trends (directions only)

- **ED share:** region-wide, it rose from 2021-22 to 2023-24 and eased in 2024-25. This average combines opposite division movements: Fairfax County rose every year, Prince William County fell every year, Arlington fell overall, Loudoun rose slightly in 2022-23 and then stayed flat, and Alexandria rose and then fell sharply. Several of these moves are the flagged reporting shifts (§7).
- **Graduation and reading SOL:** small year-to-year fluctuations without a consistent direction.
- **Complete math composite:** higher in the last two years than in the first two. Part of the first-year difference is composition: the matched-school series rises less than the all-available series.
- **Win percentages and playoff qualification:** the yearly averages of the study teams move by only a few points in both sports, and playoff qualification fluctuates (basketball dipped in 2022-23). Because win % is zero-sum among study teams that play each other, region-wide annual means are not expected to trend.
- **Composition:** the matched-school and all-available football series differ only slightly (TJ's partial records and Gainesville's first season), so the annual football averages are not driven by changing coverage in the primary sample. Under the ED-flag restrictions, however, composition dominates (§9).

---

## 6. Within-school changes

- **ED share:** the typical school's ED share changed by a few points per year. Most schools rose from 2021-22 to 2022-23; changes after that were smaller and mixed. Changes cluster by division and year (§7).
- **Enrollment:** most schools changed by a few percent per year. The largest relative changes are at the two newest schools: Gainesville (no graduating class and no varsity football in 2021-22, consistent with a new school still filling its grades) and Lightridge, whose 2021-22 NCES count is likely incomplete (E2, §9).
- **Demographics (NCES):** the White share fell in most schools and the Hispanic share rose in most schools, on average by a little under 1 pp per year. These are gradual, widespread shifts.
- **Graduation, reading:** small changes around zero. **Math composite:** most schools rose between 2022-23 and 2023-24.
- **Athletics:** within-school changes in win % are **large** compared with the changes in school characteristics. A typical team's win % moves by well over 10 pp from one season to the next in both sports, while the average change is close to zero. Athletic results vary far more from year to year than the socioeconomic and academic profile of a school.
- **Missing endpoints:** TJ football changes are *endpoint missing* (partial records). Gainesville's 2021-22 football changes are *not applicable* (no program). Some math changes are missing where a component is suppressed. None is treated as zero, and no adjacent change bridges a gap.

---

## 7. ED reporting shifts

The two Phase 3 flags are described, not explained. Their cause (actual economic change versus changes in identification, such as direct certification through Medicaid or community-eligibility rules) **remains unresolved**, and the original ED values are unchanged.

- **Unusually large division-wide changes:** the 7 flagged division-years (69 school-years) are Alexandria City 2022-23 and 2024-25, Arlington County 2022-23, Fairfax County 2022-23, and Prince William County 2022-23, 2023-24 and 2024-25. 2022-23 is flagged in four of the five divisions, which points to a common, region-wide change in that year.
- **Schools moving together:** in most flagged division-years, nearly all schools in the division moved in the same direction as the division share. That is the pattern expected from a division-wide cause rather than independent school-level changes. Prince William County's flagged years show a steady division-wide decline, with a more mixed school-by-school pattern in some years.
- **Large school-level changes** (`ed_large_school_change_flag`) occur in Fairfax County, Prince William County and Alexandria City. Alexandria's 2024-25 drop is both a division-shift and a large school change, because the division is one school. Flagged school-years are listed in `ed_flagged_school_years.csv`.
- **Fixed ED quartile membership** (4.2 cut points, never recomputed): most schools stay in the same group from one year to the next, and every move is between adjacent groups. Moves happen both in intervals touching flagged years and in unflagged ones, including a group of upward moves in unflagged schools in the last interval. The counts are in `ed_quartile_transitions.csv` (local).
- **Do regional patterns weaken without flagged rows?** Excluding flagged rows changes the **division** picture substantially. Prince William keeps only its first year and Alexandria only two years, so their ED averages shift toward the pre-shift values, and in 2022-23 only Loudoun County remains. Region-wide annual ED averages under S3/S4 are therefore dominated by which divisions remain (§9) and are not comparable across years. The between-school ED pattern and its association with football win % remain (§8).

---

## 8. Within and between variation

**Shares of total variation (descriptive conventions: *small* < 0.10, *modest* < 0.33, *substantial* < 0.67, *dominant* otherwise):**

| Variable | Between divisions | Between schools within divisions | Within schools over time |
|---|---|---|---|
| ED share | modest (just above small) | **dominant** | small |
| NCES enrollment | substantial | modest | small |
| Graduation rate, reading SOL | modest | dominant | small (graduation at the small/modest boundary) |
| Complete math composite | modest | substantial | modest |
| Hispanic, White, Asian, two-or-more shares (NCES) | small-to-modest | dominant | small |
| Football win % | **small (near zero)** | substantial | substantial |
| Basketball win % | **small (near zero)** | substantial | substantial |
| County income (20 area-years, SAIPE) | 0.974 | n/a | 0.026 (within divisions over time) |
| District child poverty (20 area-years, SAIPE) | 0.915 | n/a | 0.085 |

**Reading.**

- **ED varies mainly between schools within divisions, not between divisions.** Most of the difference that matters for H1 is between neighbouring schools in the same division. This is exactly the variation that area-level (county or district) economic measures cannot see. The SAIPE variables vary almost entirely between divisions.
- **School characteristics are stable within schools.** For ED, academics and demographics, within-school variation over the four years is small. A school fixed-effects model (Phase 5) would therefore rely on a small slice of the ED variation, and part of that slice is the flagged reporting shifts.
- **Win percentages behave differently.** Division averages explain almost nothing, because win % is relative within competitive groupings. Roughly three-fifths of the variation is between schools and about two-fifths is season-to-season variation within the same program, in both sports.
- **Cross-sectional versus within-school association:** the ED-win % correlation **between schools** (four-year means) is negative in both sports: moderate in football, weak in basketball. The correlation of **within-school changes**, and of deviations from each school's own mean, is negligible in football and weak *positive* in basketball. In other words, schools with higher ED shares tend to have lower win percentages, but a school's year-to-year ED change says little about its win % change in the same interval. This is not a contradiction. ED changes within schools are small and partly reporting artefacts, while athletic results are noisy from season to season. Neither pattern establishes causation.
- The variance shares and the ED-win between-school associations change little under the sensitivity samples (§9).

---

## 9. Sensitivity comparisons

All scenarios use the fixed 4.2 ED cut points. Year-over-year changes are kept only if both endpoints are inside the restricted sample.

| Scenario | Coverage | Patterns |
|---|---|---|
| S2 TJ excluded | 58 schools, 232 school-years; Fairfax loses one school; all years keep 5 divisions | Football summaries unchanged (TJ football already missing, D1). Fairfax's ED and basketball averages move slightly. Variance shares and paired-change results essentially unchanged |
| S3 excl. ED division-shift rows | 167 school-years; all 59 schools remain in at least one year, but Prince William keeps only 2021-22, Alexandria two years, Arlington three; **2022-23 keeps only Loudoun County** | Annual region-wide summaries become composition-driven and cannot be compared across years. Division ED averages for Prince William and Alexandria shift toward their pre-shift values. Within-school changes fall to fewer than half, from fewer schools. The football change correlation becomes weak negative, the basketball one stays weak positive. The between-school ED-win association stays negative in both sports, slightly weaker. ED's within-school share shrinks further |
| S4 excl. either ED flag | 164 school-years; as S3, minus the large-change school-years | As S3. The basketball change correlation is the most positive of all scenarios, but rests on few pairs |
| S5 regular-season win % | as S1 | Same directions and very similar magnitudes as overall win % in every table |
| E1 VDOE total enrollment | as S1 | Same division ordering. Slightly higher levels at schools that include grades 7-8. Year-to-year changes very similar |
| E2 NCES excl. Lightridge 2021-22 | removes one school-year and the two changes that start there | The 2021-22 → 2022-23 and first-to-final average enrollment growth are smaller: part of the apparent first-year growth reflects Lightridge's likely-incomplete 2021-22 NCES count |

All scenarios are reported regardless of direction. The most important conclusion is methodological: **excluding the ED-flagged rows removes whole division-years**, so flagged-row sensitivity for longitudinal or regional summaries must always be read together with its coverage table.

---

## 10. Interpretation and limitations

- **Are geographic differences substantial?** For school characteristics, yes in places: Alexandria (one school) stands apart on ED, academics and size, and Loudoun is the most advantaged division. For SAIPE economics, the divisions differ greatly. For athletic win %, division differences are small, partly by construction.
- **Football versus basketball.** Both sports show near-zero between-division variation and a similar between/within-school split. Football is the sport with the clearer between-school ED gradient (as in 4.2-4.3). In basketball, division-level playoff qualification differs more, reflecting tournament formats.
- **ED within or between divisions?** Mainly within divisions, between schools.
- **Within-school versus cross-sectional.** Cross-sectional (between-school) associations are clearer than within-school ones; the two describe different questions.
- **Reporting shifts** make ED changes over time hard to interpret: division-wide moves of several points in a single year are unlikely to be pure economic change, and excluding them removes entire division-years.
- **Unequal division sizes.** Fairfax (25 schools) and Loudoun (17) dominate region-wide averages. Area-year and school-year weightings of the same SAIPE values differ noticeably (§4.1).
- **Small samples.** Alexandria (one school) and Arlington (three schools) cannot support division-level generalization. Five divisions and four years give 20 area-years, too few for firm statements about area-level economics.
- **Missing outcomes and composition** have little effect on primary-sample annual means (checked with matched schools) but dominate the ED-flag-restricted annual summaries.
- **No causation.** Simultaneous changes and correlations do not establish that one variable causes another. Rosters, coaching, schedules and classification changes are unmeasured.
- **School-level only.** Every statement concerns schools, divisions and areas, not individual students. Demographic shares describe school communities, not anyone's athletic ability.
- **No spatial claims.** Geographic clustering and spatial autocorrelation were not measured, so none is claimed. Coordinates are 2024-25 reference locations.
- **Four years** do not establish long-term trends. SAIPE estimates have sampling and model error.

**Implications for Phase 5 fixed-effects models.** Division (and division × year) fixed effects will absorb almost all SAIPE variation and the division-level ED reporting shifts. School fixed effects would identify the ED association only from small, partly artefactual within-school changes, while the cross-sectional (between-school) ED variation is where most of the information lies. Models should report both between- and within-school specifications, keep sports separate, cluster by school, and report the flagged-row sensitivity together with its coverage.

---

## 11. Local-only numerical outputs (`data/processed/analysis/geographic_longitudinal/`)

| Group | Files |
|---|---|
| Coverage | `geographic_coverage.csv` |
| Division comparisons | `division_school_characteristics.csv`, `division_area_level_economics.csv`, `division_vhsl_composition.csv`, `division_athletic_continuous.csv`, `division_athletic_binary.csv`, `division_win_pct_weighting.csv` |
| Annual trends | `annual_school_characteristics.csv`, `annual_area_level_economics.csv`, `division_year_school_characteristics.csv`, `annual_athletic_continuous.csv`, `annual_athletic_binary.csv`, `division_year_sport_athletic_continuous.csv`, `division_year_sport_athletic_binary.csv`, `matched_school_trends.csv` |
| Within-school changes | `school_year_over_year_changes.csv`, `change_summary.csv`, `area_level_changes.csv` |
| ED reporting shifts | `ed_shift_division_years.csv`, `ed_flagged_school_years.csv`, `ed_quartile_transitions.csv` |
| Variation | `variance_decomposition.csv`, `paired_ed_win_changes.csv` |
| Sensitivity | `sensitivity_coverage.csv`, `sensitivity_annual_coverage.csv`, `sensitivity_division_patterns.csv`, `sensitivity_annual_patterns.csv`, `sensitivity_change_summary.csv`, `sensitivity_variance_decomposition.csv`, `sensitivity_paired_changes.csv`, `enrollment_sensitivity.csv` |
| Visualization-ready (for Sections 6.4 and 6.6) | `viz_annual_trends.csv`, `viz_division_year_trends.csv`, `viz_sport_longitudinal_trends.csv`, `viz_ed_shift_summary.csv`, `viz_school_geographic_summary.csv`, `viz_school_locations_linked.csv` |
| Other | `interpretation_statements.csv`, `validation_results.csv` |

The visualization tables are tidy (one value per row) with units, periods, sample definitions, weighting and availability counts. The linked location table keeps every column of `school_locations.csv` unchanged, with the coordinates as published text (verified after writing). All 39 files are matched by the `data/processed/` rule in `.gitignore` (verified with `git check-ignore`).

---

## 12. Validation (69/69 checks passed)

- **Upstream unchanged:** Phase 3 files match their SHA-256 manifest; the panels equal a fresh read; the schema (variable definitions and types), the approved flags and the fixed ED groups are unchanged; the Section 4.1-4.3 tables and output files are identical before and after; the 45 + 54 + 67 earlier checks pass. Outside the notebook, all 239 pre-existing raw and processed data files were byte-identical after the scratch runs, and two runs produced byte-identical Section 4.4 outputs.
- **Geography:** five divisions; 59 unchanged identifiers across the three files; one county FIPS and one district per division; one division per school; Fairfax High's separate physical and economic geography; TJ's flags; 2024-25 coordinate labels; chronological year order.
- **Longitudinal integrity:** one change per school (and sport) per interval; every change runs forward in time; changes exist only for observed endpoints; adjacent changes add up to the first-to-final change; no-program and partial-record seasons never become zeros or changes; area changes use one series per division.
- **No reconstruction:** pooled shares reproduce published row shares, status and suppression columns are untouched, and no part-time ED count is derived.
- **Reconciliation:** division, year and division-year counts add to the panel totals; matched sets never exceed all-available sets; every decomposition (primary and sensitivity) reconciles; restricted samples never exceed S1 coverage; change statuses add to the entity counts; S2 and E2 remove exactly the intended rows.
- **Outputs:** 39/39 files git-ignored; the repository notebook has no outputs or execution counts.

The notebook ran from scratch copies outside the repository (with `NOVA_PROJECT_ROOT` set) without errors. Cells 1-115 are unchanged except the approved note in cell 87 (verbal correlation categories are project conventions, not universal thresholds). Cell 0 changed only in its navigation table, contents list and confidentiality note.

---

## 13. Implications for Section 4.5

- Alexandria's football results and its 2024-25 ED drop; Arlington's small-sample division averages.
- Schools with the largest within-school win % swings, and the large-change ED school-years.
- Lightridge's 2021-22 enrollment.
- The upward quartile moves in unflagged schools in the last interval.
