# Basketball Game-Classification Correction: Plan (outstanding data-maintenance task)

**Status:** planned, **not applied**. Recorded 23 Dec 2026, before Section 5.1. The final datasets in `data/processed/final/` are unchanged, and Section 5.1 uses them as they are.

**Update (Section 5.4, 25 Dec 2026).** Steps 1-2 (verification of every candidate and of missing opposite sides) were carried out in `notebooks/03_statistical_modeling.ipynb`, Section 5.4.3. That section also built a separately versioned **analytical variant** (`data/processed/maintenance/bb_classification_v1/`, git-ignored) with a correction table, a field-level audit log and a list of the Phase 4 outputs that would differ. It is used only for the regular-season sensitivity models. A few team-seasons could not be verified from the existing evidence; they stay unresolved and are excluded from those models. Steps 3-9 (the override file, the rebuild of the master datasets and the Phase 4 re-run) have **not** been done and still require separate approval. The final datasets are unchanged.
**Background:** `reports/eda_modeling_handoff.md` §7.3.
**Local candidate list:** `data/processed/maintenance/basketball_game_classification_candidates.csv` (git-ignored, because it contains athletic facts from sources whose redistribution permission is unresolved). It was produced by a read-only scan.

## 1. The defect

A small number of postseason games in the NOVA Hoops game log are labelled `regular_or_in_season` in `data/raw/athletic_sources/novahoops/novahoops_boys_team_games.csv` (produced by `scripts/03_parse_novahoops_results.py`). The mislabelled games are district-tournament and state-tournament games (categories as in `reports/eda_modeling_handoff.md` §7.3). The specific districts, seasons, games and team-seasons are recorded only in the git-ignored local files listed above and in `data/processed/maintenance/correction_plan_and_readme_local_details.md`. The cause is in the parser's heading rules:
- tournament section headings that do not contain the word "District";
- tournament rounds marked only in the game line rather than in a heading;
- state-tournament headings the parser did not recognise;
- a heading that carried over to unrelated games played on the same date. Those games are correctly labelled regular season and are **not** candidates.

## 2. What changes and what does not

| Variable | Built from | Affected? |
|---|---|---|
| `wins`, `losses`, `overall_win_pct` | the published standings ("Overall W/L") | **No.** Verify that they are byte-identical after the rebuild |
| `econ_disadvantaged_pct` and all school-year variables | VDOE/NCES | **No** |
| `regular_season_wins/losses/games`, `regular_season_win_pct` | standings minus the log's tournament games | **Yes**, for the affected team-seasons |
| `postseason_wins/losses/games`, `postseason_win_pct`, `district_tournament_wins/losses`, `vhsl_playoff_*` | the log's tournament games | **Yes** |
| `playoff_qualified`, `furthest_playoff_round*`, champion fields | region/state games and standings flags | **Check.** Qualification should not change, because the mislabelled state games come after a regional appearance that is already counted |
| `qf_bb_standings_log_difference` | the comparison between standings and log | **Check** |

## 3. Procedure

1. **Verify each candidate** against evidence already in the project: the game line, the heading, the date relative to the district's other tournament games, seeds ("#1", "#2"), the standings flags ("(d)" district champion) and the bracket structure (field size and game counts). Record a verdict for each row: confirmed / rejected / undetermined. Do not scrape new sources.
2. **Find missing opposite sides.** Some games appear only from one team's side in the log. Record whether the opponent's row exists, and if it does not, whether the opponent's season is also affected.
3. **Preserve the originals.** Copy the current log, the athletic dataset and the final datasets to `data/backup/<date>_pre_bb_classification/` (git-ignored). Record SHA-256 hashes before and after.
4. **Keep a correction log**, `data/raw/athletic_sources/manual/bb_game_classification_overrides.csv` (add it to `.gitignore` next to the other manual athletic files **before** creating it). It holds the source row, key, date, original `game_type`, corrected `game_type`, evidence, verdict and reviewer date. The parser applies overrides from this file and never edits the scraped text.
5. **Rebuild** with the documented chain (03 → 04 → 05, then the Phase 3 notebook through Section 3.6). Re-run the Phase 3 validation (226 checks).
6. **Validate the rebuild:**
   - Overall W-L, `overall_win_pct` and every school-year column are identical to the pre-correction files.
   - The changed cells are confined to the affected team-seasons and the variables in §2.
   - For every basketball row, regular season + postseason = overall.
   - The district-tournament game counts in the corrected districts match their bracket structure.
   - Football rows are byte-identical.
   - Two rebuilds produce byte-identical files.
   - `final_manifest.csv` is updated, with the change recorded in `reports/final_data_validation.md`.
7. **Phase 4 impact.** Tables that use basketball regular-season, postseason or district-tournament variables would change:
   - 4.1 descriptive statistics for those outcomes;
   - 4.2 group comparisons for postseason and regular-season outcomes;
   - 4.3 correlation rows for those outcomes;
   - 4.4 annual and division tables for those outcomes;
   - 4.5 outlier screens and the S5 (regular-season) scenario.

   Overall-win-% results are unaffected. Re-run notebook 02 from a scratch copy and list every output table whose hash changes.
8. **Phase 5 impact.** Any basketball model already fitted on `overall_win_pct` (Section 5.1) is unaffected. The correction must be finished **before** any regular-season basketball sensitivity model.
9. **Approval.** Each step that modifies files requires the user's approval. The correction is committed separately from the modelling sections.
