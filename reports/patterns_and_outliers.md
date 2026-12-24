# Patterns and Outliers (Section 4.5)

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Notebook:** `notebooks/02_exploratory_data_analysis.ipynb`, Section 4.5 (cells 148-178). The notebook is committed with outputs cleared.
**Numerical results:** `data/processed/analysis/patterns_outliers/` (git-ignored, local only).
**Inputs:** the three Phase 3 final datasets, verified against `final_manifest.csv`, and the validated Section 4.1-4.4 objects (`REGISTRY` applicability rules, `SAMPLES`, the fixed ED groups `ed_groups` / `ath_g` / `ED_EDGES`, `corr_values`, the 4.4 change table `school_changes`).
**Companion:** `reports/eda_modeling_handoff.md` (considerations for Phase 5).

> **Confidentiality.** ED shares, enrollment from VDOE, graduation and SOL results come from VDOE; athletic records come from NOVA Hoops and Hatfield Sports. Their redistribution permission is unresolved (`reports/data_sources.md` §3). This report therefore gives **no value, count, threshold or coefficient computed from them**, and no list of schools flagged on them. Results from these sources are described by **direction** and by the project's verbal conventions. Schools are named only for cases already documented in Phases 2-4 (TJ, Gainesville, Lightridge, Alexandria City High, Fairfax High, Carter G. Woodson High School) and for public-domain NCES and Census SAIPE results, which are reported exactly. Everything else is in the local files listed in §11.

---

## 1. Purpose and scope

Section 4.5 closes Phase 4. It asks three questions:

1. **Which observations are unusual?** A transparent screen is applied to school characteristics, area-level economics, athletic outcomes and year-over-year changes.
2. **Which unusual observations are explained by documented data issues?** Each flag is read beside the Phase 3 notes for the same row.
3. **How fragile are the principal findings?** A leave-one-school-out analysis and the approved sensitivity scenarios test whether any one school, sample or measurement choice drives them.

Everything is descriptive. No value was altered, removed, winsorized or imputed; no regression, influence diagnostic or hypothesis test was computed; D1-D6, the fixed ED cut points and all earlier conventions are unchanged.

---

## 2. Consolidated findings from Sections 4.1-4.4

The local table `consolidated_prior_findings.csv` reads the statistics directly from the saved 4.2-4.4 objects (nothing recomputed).

| Topic | Finding (descriptive, not causal, not tested) | Analyses |
|---|---|---|
| Socioeconomic distributions | ED and most demographic shares are right-skewed. ED varies mainly between schools **within** divisions; within-school variation over time is small. SAIPE values vary almost entirely between divisions | 4.1, 4.4 |
| Football vs basketball | Football has the clearer negative ED-win pattern; basketball's is weak and nonmonotonic | 4.2, 4.3, 4.4 |
| ED quartile groups | Football win % is lower in Q4 than Q1; basketball peaks in Q3 and is lowest in Q4. Q4 schools are larger, mostly VHSL Class 6, and academically lower | 4.2 |
| Pearson and Spearman | Football: negative in both (Pearson moderate, at the weak/moderate boundary; Spearman weak). Basketball: weak negative Pearson, negligible Spearman | 4.3 |
| Overlapping explanatory variables | ED is very strongly related to the Hispanic share and to reading and graduation, strongly to the math composite; NCES and VDOE enrollment are very strongly related | 4.3 |
| Geography | Win % has almost no between-division variation. Alexandria (one school) and Arlington (three) division averages rest on very few programs | 4.4 |
| Within vs between schools | The between-school ED-win association is negative in both sports; the within-school change association is negligible (football) or weak positive (basketball) | 4.4 |
| Annual trends | Annual win % means move little; ED rose region-wide in 2022-23, largely in flagged division-years | 4.4 |
| TJ sensitivity | Excluding TJ changes little; its football full-season outcomes were never used (D1) | 4.1-4.4 |
| ED reporting shifts | Excluding flagged rows removes whole division-years; basketball patterns move towards zero, football's direction remains | 4.2-4.4 |

**Supported by several analyses** (group means, correlations, between-school decompositions, and now every sensitivity scenario): the negative football ED-win relationship; the negative between-school ED-win association in both sports; ED's dominance of between-school variation; the strong overlap of ED with academics and the Hispanic share. **Dependent on methodological choices:** the strength of the basketball relationship (it weakens without the ED-flagged rows), the band of the football Pearson coefficient (it sits at a band boundary), and anything involving within-school ED change (§8).

---

## 3. Outlier screening methodology

### 3.1 Primary screen: 1.5 × IQR fences

For each variable, Q1 and Q3 are the 25th and 75th percentiles (linear interpolation, as throughout Phase 4), IQR = Q3 − Q1, **lower fence = Q1 − 1.5 × IQR** and **upper fence = Q3 + 1.5 × IQR**. A value strictly outside a fence is flagged. The fences come from the middle half of the data, so extreme values cannot drag them much.

### 3.2 Supplementary screen: robust z-score

MAD = median(|x − median|); robust z = 0.6745 × (x − median) / MAD (Iglewicz and Hoaglin); |robust z| > 3.5 is a supplementary flag. The constant makes the score comparable with an ordinary z-score for roughly normal data, so it is only a rough guide for skewed variables. **Zero MAD** makes the score undefined; it is recorded as undefined, never 0, and only the IQR result counts. Mean/SD z-scores were not used, because the mean and SD are themselves distorted by the outliers being screened for.

### 3.3 What is screened, and what is not

- **Screened:** ED share, NCES and VDOE enrollment, graduation, reading SOL, complete math composite and the five larger demographic shares (236 school-years); four SAIPE variables (**20 unique division-years**, never the 236 replicated school-year copies); win %, regular-season win %, games played and regular-season games (full-season records), postseason win % and postseason games (teams with at least one postseason game), per sport; adjacent-year changes, one distribution per variable and sport.
- **Not screened, with the reason recorded:** identifiers, FIPS/district codes, school year, VHSL class and playoff-round codes (labels, not quantities); binary outcomes (playoff qualification, championships: a rare 0/1 event has no meaningful fence); TJ's partial football records and Gainesville's no-program row (not full seasons); the American Indian/Alaska Native and Native Hawaiian/Pacific Islander shares (median below 1%: almost any non-zero value would look extreme); any distribution with fewer than 20 usable values (the partial math composite) or an IQR of zero (football regular-season games, where most teams play the same schedule length).

All thresholds (1.5, 3.5, 20 observations, 1%) are researcher-selected screening conventions, fixed before the results were seen. They are not significance tests.

### 3.4 Bounded percentages

Fences are arithmetic on the quartiles and know nothing about the 0-100 range. For the NCES Hispanic share, Q1 = 14.40 and Q3 = 41.50, so the lower fence is 14.40 − 1.5 × 27.10 = **−26.25%**: no school can ever fall below it. The same happens for the Asian, Black and White shares and, in both sports, for **both** win % fences (the middle half of win percentages is so wide that the fences lie below 0 and above 100). A "no outliers" result on such a side means the screen *cannot* flag there, not that the values are unremarkable. That is why winless and undefeated seasons are listed separately (§5.2), and why the threshold table records whether each fence lies outside the possible range.

### 3.5 A flag is not an error

A flag means "unusual relative to the other observations". Each flagged row carries the existing Phase 3 notes for that row, so documented source issues can be told apart from values that are unusual but carry no documented problem. No flag was used to delete, replace or recode a value.

---

## 4. School-level screening

### 4.1 Public-source results (NCES and SAIPE, reported exactly)

| Variable (unit screened) | Q1 | Q3 | Lower fence | Upper fence | Flagged |
|---|---|---|---|---|---|
| NCES grades 9-12 enrollment (236 school-years) | 1,755 | 2,519 | 609 | 3,666 | Alexandria City High, all four years (above) |
| Asian share, % | 8.65 | 23.70 | −13.93 | 46.28 | TJ and Rock Ridge High in all four years; John Champe High in 2024-25 (above) |
| Black share, % | 5.94 | 16.06 | −9.25 | 31.25 | Potomac High, all four years (above) |
| Hispanic share, % | 14.40 | 41.50 | −26.25 | 82.15 | none |
| Two or more races, % | 4.51 | 6.83 | 1.03 | 10.31 | none |
| White share, % | 23.60 | 46.77 | −11.16 | 81.53 | none |
| County median household income, 2024 $ (20 area-years) | 128,120 | 154,966 | 87,851 | 195,235 | none |
| County poverty rate, % | 5.98 | 7.60 | 3.54 | 10.04 | none |
| County child poverty rate, % | 6.35 | 8.98 | 2.41 | 12.91 | Alexandria City 2021-22, 2022-23, 2023-24 (above) |
| District school-age poverty share, % | 5.93 | 8.94 | 1.42 | 13.45 | Alexandria City 2021-22, 2022-23, 2023-24 (above) |

These are **persistent school or area characteristics**, not data errors: the same schools are flagged every year, and none carries a data-quality note for the variable. Alexandria City High is the largest school in the study and the only school of its division. TJ's Asian share reflects its regional selective admissions (D1). The SAIPE flags describe the one division whose county-equivalent has clearly higher child poverty; in 2024-25 Alexandria's estimates fall back inside the fences. The robust z-score largely agrees with the IQR screen for the school-level NCES variables and flags none of the 20 area-years (the largest is about 3.2), so the area-level flags rest on the IQR rule only.

### 4.2 Restricted-source results (directions only)

- **ED share:** a few school-years lie above the upper fence (the lower fence is below 0, so low values cannot be flagged). They are the highest-ED schools; none carries an ED reporting flag in the flagged year, so they are persistent characteristics, not data anomalies.
- **VDOE total enrollment:** the high flags are Alexandria City High (as with NCES) and Lake Braddock Secondary, whose VDOE total includes grades 7-8 (a documented note). This is a definitional difference between the two enrollment measures, not an error, and it is one reason NCES grades 9-12 is the primary size control (D5).
- **Graduation rate and complete math composite:** low-side flags only, almost all in ED quartile Q4 (the rest in Q3). Many graduation flags, and a few math flags, fall in ED-flagged division-years; no SOL or graduation source note applies to the flagged values, which are published values.
- **Reading SOL:** a few low-side flags, no documented issue.
- **Partial math composite:** too few values to screen (D3 sensitivity measure only).

Exact thresholds, flagged school-years and distinct schools are in `outlier_screening_thresholds.csv` and `flagged_school_years.csv`.

---

## 5. Athletic screening (each sport separately)

### 5.1 Continuous outcomes

- **Win % and regular-season win %:** neither fence can flag (both lie outside 0-100, §3.4) and no robust z-score exceeds the cut: the win % distributions have no statistical outliers, only boundary values.
- **Games played:** a small number of football and basketball seasons fall outside the fences. The short football season carries the documented `qf_short_season` note; the flagged basketball seasons include rows with a documented record conflict or a standings/game-log difference, and others with no note (observed schedule lengths, cause not established).
- **Basketball regular-season games** has a very narrow IQR (most schedules differ by a game or two), so many ordinary schedule differences are flagged. This is a known weakness of IQR fences on near-constant discrete counts; those flags are not substantively unusual. Football regular-season games has IQR = 0 and was not screened.
- **Postseason win % and postseason games:** screened only among teams with at least one postseason game. Non-participation is *not applicable*, never 0% and never a missing full-season outcome.

### 5.2 Substantively notable outcomes

| Category | Treatment |
|---|---|
| Winless full seasons, undefeated full seasons | observed outcomes, kept; listed because the IQR fences cannot flag them |
| Unusually short observed seasons | below the games-played lower fence or flagged `qf_short_season`; kept and read with their notes |
| Basketball seasons with **no** postseason game | postseason win % not applicable; the full-season outcome is unaffected. These rows are concentrated almost entirely in **one division across all four years**, which points to a division-level tournament-format or source-coverage question rather than to team performance. **Unresolved**: to be checked against the NOVA Hoops source before postseason outcomes are modelled |
| TJ partial football records | listed only as *excluded*: never winless, undefeated or short (D1) |
| Gainesville 2021-22 football | listed only as *excluded*: no program, never a zero-win season |

### 5.3 Contrasting football and basketball

Football-minus-basketball differences in the same school-year were screened with the same rule, and schools whose four-year means place them in the top quartile of one sport and the bottom quartile of the other were listed. A handful of schools in three divisions show such contrasts, in both directions. Programs within one school can perform very differently, so school-level socioeconomic conditions cannot be the whole explanation of either sport's results (`contrasting_sports_*.csv`).

---

## 6. Longitudinal anomalies

Only observed adjacent-year changes from the validated 4.4 table were screened (same school, same sport, one academic-year interval, both endpoints observed). Enrollment was screened on the **relative** change. Each flagged change was classified by the notes at its two endpoints.

### 6.1 Public-source changes (NCES)

| Variable | Lower fence | Upper fence | Flagged changes |
|---|---|---|---|
| NCES grades 9-12 enrollment, relative change | −8.84% | +9.21% | Lightridge 2021-22→2022-23 (**known source anomaly**: likely-incomplete 2021-22 count); Gainesville 2021-22→2022-23 (**documented circumstance**: no graduating class in 2021-22) and 2022-23→2023-24 (no flag: observed); Independence 2021-22→2022-23 (up); Battlefield and Patriot 2021-22→2022-23 (down) |
| Hispanic share, pp | −1.96 | +3.21 | increases at Lewis, Dominion (twice), Osbourn Park, Unity Reed and Brentsville District; a decrease at Freedom |
| White share, pp | −3.66 | +1.84 | Loudoun County High (up), Briar Woods (down) |

The demographic flags are gradual-shift outliers of a few points: no data-quality note applies, so they are classified as **observed changes, cause not established**. The Gainesville changes are consistent with a school still filling its grades, but the data document only the missing graduating class and football program in 2021-22.

### 6.2 Restricted-source changes (directions and classifications only)

- **ED changes:** the change distribution is narrow, so a fair number of changes fall outside the fences. Almost all of them have an endpoint in a flagged division-year or with the large-school-change flag: they are **unresolved** (flagged, cause unconfirmed). A few flagged ED changes carry no flag and are classified as observed.
- **Graduation, reading, math:** a modest number of changes beyond the fences, none carrying a documented source note for that variable: observed changes.
- **Win %:** in both sports, a small number of season-to-season swings lie beyond the change fences (which are wide, because win % moves a lot from year to year: §6 of the 4.4 report). In football, **the largest swing ends in a season with the documented short-season note**, and one flagged change ends in a season with an unresolved record conflict and an exceptional-circumstance note. The others carry no note and are observed outcomes.

### 6.3 Candidates named in Section 4.4

| Candidate | Result | Classification |
|---|---|---|
| Alexandria City High football | No season lies outside the level fences (which cannot flag win %), and the school's four-year mean is in the lower part of the distribution but not extreme. One season-to-season change lies beyond the lower change fence | observed outcome, no documented data issue; one-school division, so division-level statements about Alexandria are statements about one program |
| Alexandria's 2024-25 ED decline | Among the largest declines of any school in any interval; beyond the lower ED-change fence | **unresolved**: the row carries both the division-shift and the large-school-change flags (they coincide because the division is one school). Cause not established |
| Large within-school athletic swings | The five largest absolute changes per sport are all beyond the change fences | mostly observed outcomes; in football the largest coincides with the documented short season |
| Unusual ED reporting changes | Every large-school-change flagged school-year and every ED change beyond the fences is listed locally | mostly unresolved (flagged); a few observed |
| Lightridge 2021-22 enrollment | The 2021-22 NCES level lies **inside** the fences; the anomaly is visible only in the change to 2022-23, which is beyond the upper fence on both NCES and VDOE measures | **known source anomaly** (NCES grades 9-12 likely incomplete; VDOE-NCES conflict). E2 sensitivity excludes the row |
| Upward ED quartile moves in unflagged schools (last interval) | counted from the 4.4 transition table, fixed cut points | observed, unflagged; cause not established |

The Lightridge case illustrates why level screens alone are not enough: a value that is wrong for its school can still look ordinary next to other schools.

---

## 7. Known special cases

`known_data_quality_cases.csv` consolidates each case, the rows it touches (recomputed and reconciled with `final_source_anomalies.csv`), its Phase 4 handling, its documentation and its status:

| Case | Handling in Phase 4 | Status |
|---|---|---|
| TJ: regional selective magnet | in the primary sample; every result repeated without TJ (D1) | documented institutional case |
| TJ partial football records | full-season win % missing; never screened as complete seasons | documented source limitation |
| Gainesville 2021-22 no varsity football | not applicable in every outcome; never a zero-win season | documented institutional case |
| Gainesville missing graduation cohort | graduation rate not applicable | documented institutional case |
| Lightridge enrollment discrepancy (NCES likely incomplete, VDOE-NCES conflict, grade-span conflict) | kept; E2 sensitivity | known source anomaly (inferred, unresolved) |
| Suppressed SOL results | never reconstructed; complete composite stays missing (D3) | permanent source limitation |
| SOL published rates that disagree with counts | published rate kept | known source anomaly |
| Four unresolved athletic record conflicts | primary record kept; alternative record as scenario A1 | unresolved |
| Short season / exceptional circumstance | complete record, kept and flagged | documented circumstance |
| ED reporting-shift flags (69 school-years in 7 division-years; large-school-change flag) | kept; S3/S4 sensitivity (D2) | unresolved (cause unconfirmed) |
| VHSL Class 3 | a single school; no class-level generalization | structural limitation |
| Physical location vs economic geography | Fairfax High (City of Fairfax) uses Fairfax County economics; TJ's area values describe Fairfax County, not its five-division student body | documented by design |
| Carter G. Woodson High School | verified display name kept; identifiers unchanged across files and years (checked) | resolved |
| FRPL | no measure (D6) | deferred |

No source value was changed and no new fact about any school was introduced.

---

## 8. Leave-one-school-out descriptive sensitivity

**Extreme versus influential.** An extreme observation has an unusual value of one variable; an influential school is one whose presence changes a **relationship**. The local cross-tabulation `extreme_vs_influential.csv` shows that the two overlap only partly in both sports: most of the schools whose removal moves the ED-win statistics most have no extreme level or change flag, and most flagged schools are not among the most influential.

**Procedure.** For each sport and each school contributing a usable full-season win %, all of that school's seasons were removed together, the ED-win % Pearson and Spearman correlations and the Q4-Q1 gap were recomputed **with the original ED quartile boundaries**, and the change from the full sample was recorded with the remaining coverage. Every contributing school was excluded once (58 in football, because TJ has no full-season record; 59 in basketball). Checks confirmed that each iteration removed all four seasons of exactly one school and that the group labels stayed equal to the fixed assignment.

**Results (directions only):**

- **No single school reverses any direction.** In both sports, every iteration leaves the Pearson and Spearman correlations negative and Q4 below Q1.
- **Football:** the Pearson coefficient sits just above the weak/moderate boundary, so excluding some schools moves it across the boundary (weak) and others strengthen it; the Spearman band changes only in a few iterations. The most influential schools are high-ED schools with low win percentages (their removal weakens the association), one high-ED school with a high win percentage and one low-ED school with low win percentages (their removal strengthens it).
- **Basketball:** the weak negative Pearson coefficient depends most on **a few high-ED schools with low win percentages**: removing the most influential one makes it negligible, and removing the second brings it to the negligible/weak boundary. This confirms the 4.3 suspicion that the Pearson-Spearman gap reflects a few high-ED teams rather than a consistent monotonic pattern. Spearman stays negligible throughout.
- The influential schools are candidates for formal influence diagnostics (Cook's distance, leverage, residuals) in Section 5.4. **No school is excluded.**

This is a descriptive robustness check: not a jackknife confidence interval and not a regression influence diagnostic.

---

## 9. Sensitivity comparisons and stability

All scenarios use the fixed cut points. S1-S5 reproduce the validated 4.2 and 4.3 values exactly.

| Scenario | Coverage change | Principal ED-win statistics |
|---|---|---|
| S2 TJ excluded | 58 schools; football unchanged (TJ football never used) | unchanged directions and bands |
| S3 excl. ED division-shift rows | **7 of 20 division-years removed** (Alexandria 2022-23 and 2024-25, Arlington 2022-23, Fairfax 2022-23, Prince William 2022-23 to 2024-25); 2022-23 keeps only Loudoun; football loses one school entirely | football Pearson weakens one band (directions kept); basketball Pearson stays weak, basketball Spearman changes sign around zero |
| S4 excl. either ED flag | as S3, minus the large-change school-years | as S3; basketball Pearson becomes negligible |
| S5 regular-season win % | as S1 | same directions and bands |
| A1 alternative records (four conflicts) | as S1 | same directions and bands |
| E1 VDOE enrollment / E2 NCES without Lightridge 2021-22 | as S1 / minus one school-year | enrollment-win correlations negligible in every version; ED-enrollment association weak in NCES versions, one band different with VDOE |

**Composition, not just data quality.** S3/S4 remove whole division-years, change the mix of divisions in each year and remove some schools' flagged years. A different estimate there cannot be credited to "cleaner ED data" alone.

**Stability classification** (rules fixed in advance and applied regardless of direction; `stability_summary.csv`):

| Finding | Classification |
|---|---|
| Football: Q4 below Q1 (fixed quartiles) | **stable** |
| Football: between-school ED-win correlation (negative) | **stable** |
| Football: ED-win Pearson (negative) | direction stable, magnitude sensitive (S3, S4, leave-one-school-out) |
| Football: ED-win Spearman (negative) | direction stable, magnitude sensitive (leave-one-school-out) |
| Football: within-school change correlation | direction stable, magnitude sensitive (S3, S4) |
| Basketball: Q4 below Q1 (fixed quartiles) | **stable** |
| Basketball: between-school ED-win correlation (negative, weak) | **stable** |
| Basketball: within-school change correlation (weak positive) | stable |
| Basketball: ED-win Pearson (negative, weak) | direction stable, magnitude sensitive (S4, leave-one-school-out) |
| Basketball: ED-win Spearman | negligible in every scenario (direction not interpretable) |
| Enrollment-win correlation, both sports | negligible in every scenario |
| ED variance: dominant between schools within divisions, small within schools | **stable** (S1-S4) |
| Win %: small between-division share, both sports | **stable** |
| ED-enrollment correlation (positive) | direction stable, magnitude sensitive (E1) |

No result was preferred because it supports or contradicts H1-H3.

---

## 10. Interpretation and limitations

- **The negative football ED-win pattern is the most robust exploratory finding:** it holds in every scenario, survives every single-school exclusion and appears in group means, correlations and between-school comparisons. Its strength, not its direction, depends on choices.
- **The basketball pattern is fragile:** weak, nonmonotonic, shaped by a few high-ED schools, and approaching zero without the ED-flagged rows.
- **Unusual values are mostly persistent school characteristics** (largest school, regional magnet, distinctive demographic profile) or documented issues (Lightridge, ED reporting shifts, short season). No flag revealed an undocumented data error.
- **Screens have blind spots:** bounded fences cannot flag win % at all; narrow discrete counts produce many trivial flags; a wrong level can look ordinary (Lightridge). Notable outcomes were therefore listed separately and changes screened as well as levels.
- **Pooled screening counts schools repeatedly**; distinct schools are reported alongside.
- **No causation, no significance.** All thresholds are conventions; no test was run.
- **School-level only.** Nothing here concerns individual students or athletes.

---

## 11. Local-only numerical outputs (`data/processed/analysis/patterns_outliers/`)

| Group | Files |
|---|---|
| Consolidation | `consolidated_prior_findings.csv` |
| Screening thresholds | `outlier_screening_thresholds.csv` (school-year, area-year, team-season, change and contrast distributions) |
| School-level and area-level flags | `flagged_school_years.csv`, `flagged_area_years.csv` |
| Athletic flags | `flagged_team_seasons.csv`, `athletic_notable_outcomes.csv`, `contrasting_sports_school_years.csv`, `contrasting_sports_schools.csv` |
| Longitudinal anomalies | `longitudinal_anomalies.csv`, `candidate_investigations.csv` |
| Known cases | `known_data_quality_cases.csv` |
| Leave-one-school-out | `leave_one_school_out.csv`, `leave_one_school_out_summary.csv`, `leave_one_school_out_most_influential.csv`, `extreme_vs_influential.csv` |
| Sensitivity and stability | `sensitivity_scenario_results.csv`, `enrollment_scenarios.csv`, `stability_summary.csv` |
| Modelling handoff | `modeling_considerations.csv` |
| Validation | `validation_results.csv` |

All 20 files are matched by the `data/processed/` rule in `.gitignore` (verified with `git check-ignore`).

---

## 12. Validation (46/46 checks passed) and final Phase 4 review

- **Upstream unchanged:** Phase 3 files match their SHA-256 manifest; the panels equal a fresh read; the schema, approved flags, fixed ED groups and cut points, `ath_g` and the 4.4 change table are unchanged; every Section 4.1-4.4 table and output file is identical before and after; the 45 + 54 + 67 + 69 earlier checks pass.
- **No removal, no modification:** the panels still hold 236 school-years and 472 team-seasons; every flagged value equals the original panel value; status and suppression columns are untouched; no part-time count is derived; the partial math composite is never pooled with the complete one.
- **Reproducible thresholds:** all 34 screened distributions reproduce from the data with an independent percentile computation; every flag lies outside its fences or beyond the robust z cut; bounded fences are recorded.
- **Applicability:** TJ's partial records and the no-program row never enter a full-season screen; postseason outcomes are screened only among participants; every screened change is an observed adjacent-year change of one school (and sport) with itself; area-level variables are screened on 20 unique area-years.
- **Leave-one-school-out:** each iteration removes all four seasons of exactly one school, every contributing school is iterated once, the cut points stay fixed, and the full-sample statistics equal the 4.2-4.3 values.
- **Final Phase 4 review:** 281/281 checks across Sections 4.1-4.5 pass; all 110 analysis output files are git-ignored with nothing staged; the repository notebook has no outputs or execution counts. Outside the notebook, all 282 pre-existing raw and processed data files were byte-identical after two complete scratch runs, and the two runs produced byte-identical Section 4.5 outputs.

The complete notebook (cells 0-178) ran from scratch copies outside the repository (with `NOVA_PROJECT_ROOT` set) without errors. Cells 1-147 are unchanged; cell 0 changed only in its navigation table, contents list and confidentiality note.
