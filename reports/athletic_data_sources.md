# Athletic Performance Data — Sources and Collection Methods (Section 2.4)

Permissions were checked in December 2026; the Hatfield Sports football source was added on 20-21 December 2026. The dataset is `data/raw/athletic_performance.csv`; data quality is covered in `reports/athletic_data_quality.md`.

## 1. Scope

| Item | Definition |
|---|---|
| Divisions | Fairfax County, Loudoun County, Prince William County, Arlington County, Alexandria City |
| School years | 2021-2022, 2022-2023, 2023-2024, 2024-2025 (football season = fall of the first year; basketball = winter spanning both years) |
| Sports | `football` (varsity), `boys_basketball` (varsity) |
| Unit | one school × one school year × one sport |
| Eligible schools | **59** traditional public high schools (Fairfax 25, Loudoun 17, Prince William 13, Arlington 3, Alexandria 1) |
| Expected observations | 59 × 4 × 2 = **472** |

### Eligible-school frame (`scripts/01_build_eligible_schools.py`)
Built from the existing raw files `data/raw/school_directory.xls` (NCES ELSI export) and `data/raw/school_total_enrollment.csv` (VDOE). Neither file is modified.

1. The NCES agency is one of the five divisions.
2. The school offers grade 12 in at least one study year.
3. The NCES school type is "1-Regular school". This removes alternative, special-education, career-centre and adult high schools (Bryant, Mountain View, Fairfax County Adult, Key Center, Kilmer Center).
4. Two regular-type programs that are not VHSL athletic members were excluded by hand: Arlington Community High and W.O. Robey High (Loudoun).

Every row carries the NCES 12-digit ID and the NCES/VDOE state school ID (`VA-ddd-dddssss`). These were matched by division and school number against VDOE; all 59 matched. School names use VDOE spelling. The two schools named "Freedom High" (Loudoun and Prince William) are told apart by division and ID.

Thomas Jefferson HSST is a regular public school and a VHSL member, so it is eligible. It fielded a varsity football team in all four study years, with partial VHSL schedules (see §5.3).

## 2. Sources evaluated

| Source | What it offers | Automated collection permitted? | Decision |
|---|---|---|---|
| **NOVA Hoops** — novahoops.com/boys-past-seasons/ | Final game-by-game results (text) and final standings tables (images) for every NoVA boys' team, 2016-17 → 2025-26 | **Yes.** robots.txt disallows only `/wp-admin/`; no terms of use restrict reuse | **Used** for all boys' basketball variables |
| MaxPreps | Season records, schedules, rankings | **No.** robots.txt disallows `/school/` and `/team/` paths; terms of use prohibit automated access and reuse | Not collected. Search-engine snippets used only as an independent cross-check (§4) |
| VHSL (vhsl.org) | Alignment/classification PDFs, playoff brackets | **No automated access.** robots.txt: `User-agent: * Disallow: /` (only named search bots allowed) | Not fetched. Alignment PDFs can be downloaded **manually** (§5) |
| Virginia Prep Football (virginiaprepfootball.com) | Football scores and records for every VA school | **No.** Terms of service (May 2026): "Not use automated tools, bots, scrapers … to access or collect data … without our prior written consent"; no reproduction without written permission. A media/data request route exists | Not collected. Recommended permission request (§5) |
| High School on SI / SBLive (si.com/high-school/stats) | Schedules, scores, brackets | **No.** Terms: "Use, reproduction … or storage of any Content for any purpose other than using the Services is expressly prohibited without prior written permission" | Not collected |
| CalPreps | Historical football scores | Domain is now parked (no content) | Not available |
| Massey Ratings | Game data | robots.txt disallows `/data/` and `/scores.php` | Not collected |
| VHSL-Reference | Historical reference site | Domain no longer serves content | Not available |
| School athletic websites (e.g. PlayOn-hosted fcjagsathletics.org) | Past schedules with final scores | robots.txt allows; platform (PlayOn/GoFan) terms of use could not be retrieved (client-rendered page, 404s) | **Not collected**, because permission could not be confirmed. Sites also differ by school, so coverage would be uneven. Suitable for manual lookup |
| **Hatfield Sports** — matthewhatfield.com/Football/ | The final-week VHSL football ratings for each season (every VHSL team: W-L-T, district W-L-T, class/region, district), plus region and state playoff brackets with scores, as PDFs | **Yes, for automated download.** robots.txt contains only a `Sitemap:` line (no Disallow); there are no terms of use; footer copyright notice | **Used** for all football variables except points. Facts are extracted and cited; the PDFs are not redistributed (§5.1) |
| Wikipedia (VHSL / district articles) | Current district membership | Open licence | Not used: no class data and no historical alignment |
| News (WTOP/AP score roundups, Rivals forums, InsideNoVa) | Weekly scores | Copyrighted feeds; InsideNoVa blocks automated agents | Not collected. News articles used only for the cross-check sample |

## 3. Boys' basketball: how each variable was produced

All values come from NOVA Hoops, cited as *NOVA Hoops, "Final <year> Boys Results/Standings", novahoops.com*.

### Automated collection (`scripts/02_collect_novahoops.py`)
- Reads robots.txt (with the collector's own User-Agent) and refuses any disallowed URL.
- Waits 4 seconds between requests and identifies itself with a generic research User-Agent that contains no personal data.
- Finds each season's results and standings URLs from the archive index rather than guessing them.
- Saves raw snapshots in `data/raw/athletic_sources/novahoops/html/` and `images/`, plus `download_manifest.csv` (URL, local path, SHA-256, bytes, UTC retrieval time). Re-runs use the cache; `--refresh` re-downloads.

### Game-log parsing (`scripts/03_parse_novahoops_results.py`)
- Parses each line of the form `Away 54 at Home 62 …` or `A 59 vs. B 71 at Site …` into `novahoops_boys_games.csv` (4,911 game lines; 3,263 involve an eligible school).
- Team labels are matched to schools by **exact** alias (`athletics_common.TEAM_ALIASES`), so "Potomac" cannot match "Potomac Falls" and "Freedom-Woodbridge" cannot match "Freedom-South Riding".
- Game type (district, region or state tournament, or regular/in-season) comes from the page headings. The page does not close its headings, so a tournament block ends when the seed marker pattern (`#4 Team`) changes.
- Lines that name an eligible school but carry no final score (postponed, scheduled-only, or score missing) go to `novahoops_unparsed_lines.csv`. They are never treated as games.

### Standings transcription (manual, then machine-checked)
NOVA Hoops publishes final standings **only as JPEG images**. No OCR engine was available, so the 236 eligible-school rows were transcribed by hand into `standings_transcribed_<year>.csv`, with the image file noted on each row. Three automated checks follow:
1. **District balance:** in every closed district, total district wins = total district losses. All 34 district-years balance (Cedar Run includes Osbourn of Manassas City, stored separately for this check only).
2. **Recount:** the overall W-L is compared with the automated game-log recount (166 exact matches, 63 within one game, 7 larger; all reviewed).
3. **Points:** PPG × games is compared with the game-log points sum.

### Variable definitions

| Column | Source / rule |
|---|---|
| `wins`, `losses` | Final standings "Overall Wins/Losses". These include district, region and state tournament games (`record_type = overall_incl_postseason`) |
| `ties` | 0. Basketball games cannot end tied (structural zero) |
| `points_for`, `points_against` | round(PPG × games), round(PPGA × games) from the standings row |
| `athletic_district`, `vhsl_class`, `vhsl_region` | Standings table header, e.g. "Liberty District (6D)" gives Liberty, 6, D. Mixed districts carry per-team tags ("3B") |
| `district_wins`, `district_losses`, `district_ties` | Standings "District Wins/Losses"; ties = 0 |
| `playoff_qualified` | 1 if the team played at least one VHSL region- or state-tournament game in the game log, else 0 |
| `source_url` | The season's standings page; `secondary_source_url` = the results page |
| `log_wins`, `log_losses`, `log_points_for`, `log_points_against`, `games_in_source_log` | Independent recount from the game log |
| `regular_season_wins_log`, `regular_season_losses_log` | Game-log games that are not district, region or state tournament games |
| `record_check` | `match` / `within_1` / `mismatch` between the standings and the game log |
| `regular_season_wins`, `regular_season_losses`, `regular_season_ties` | *Added for cross-sport comparison.* Standings overall record minus the scored district, region and state tournament games in the log (`regular_season_method = standings_minus_log_tournament_games`). The definition matches football: games before the first sanctioned tournament game. Comparison with the log-only columns is in the quality report §7.5 |
| `postseason_wins`, `postseason_losses` / `playoff_wins`, `playoff_losses` | Log tournament games: district + region + state / region + state only |
| `novahoops_flags` | (d) district, (r) region, (s) state tournament champion, as printed (40 basketball rows). See the correction note in §6 |
| `playoff_region_from_brackets` | Region label(s) taken from the bracket headings, for cross-checking class/region |
| `standings_image`, `standings_ppg`, `standings_ppga`, `retrieved_utc`, `unscored_lines_in_log`, `data_status`, `notes` | Provenance and status |

**Why the standings are primary:** they are the publisher's own final tally and they include games whose scores were never posted to the game log. In all three sampled cases where the standings and the log disagreed, independent sources agreed with the standings (see the quality report, §6). Both values are kept, so the choice can be reversed.

## 4. Independent cross-check sources
Recorded in `data/raw/athletic_sources/independent_crosscheck_sample.csv`: Virginia Senate resolution SR66 (2022), Connection Newspapers, Rivals Virginia Preps all-state lists, FFXnow, and MaxPreps search-engine snippets. MaxPreps pages themselves were not opened.

## 5. Football

### 5.1 Source and permission assessment: Hatfield Sports PDFs

The two reports the researcher found (`2021-Weekly-Ratings.pdf`, `2024-Weekly-Top-20-Rankings.pdf`) come from a public directory listing at `https://matthewhatfield.com/Football/`. The same folder holds the matching files for 2022 and 2023 and a `_VHSL_Football_Playoffs.pdf` bracket file for every season. They are Microsoft Access report exports titled "Virginia High School League Weekly Ratings" / "Top Twenty Ranking Teams per Region". The final-week version of each season is posted ("Updated on" 11/7/2021, 11/6/2022, 11/5/2023, 11/10/2024). The publisher, Matthew Hatfield, also runs Virginia Preps (Rivals/On3).

**Assessment:** suitable for authorized extraction for non-commercial academic research, with these conditions:
- **Access is permitted.** robots.txt has no Disallow rule, the files sit in an open directory listing, and no login, paywall or terms of use restrict access. `scripts/06_collect_hatfield_football.py` checks robots.txt before every request, waits 4 s between requests, uses a generic research User-Agent and records SHA-256 hashes. A manual download was **not** needed.
- **Copyright.** The site footer reads "Copyright 2017 Hatfield Sports. All rights reserved." Only facts are extracted: team names, win/loss counts, classification and game scores. Facts are not protected by copyright, and each value is cited to its PDF URL. **The PDFs themselves should not be redistributed** in the public repository. `.gitignore` now excludes every downloaded third-party PDF, HTML page and image under `data/raw/athletic_sources/` (Hatfield PDFs, NOVA Hoops HTML snapshots and standings JPEGs). The files stay on the local disk. The download manifests (URLs plus SHA-256 hashes), the parsed CSVs and the standings transcriptions remain trackable, so anyone can re-download the files with scripts 02 and 06 and verify them.
- **Courtesy permission (recommended, not required).** Before publication, email the publisher (address on the site's contact page) to describe the use and ask for any preferred citation. Record the reply in this file.
- **Provenance caveat.** The ratings follow the VHSL's own power-point formula, but these are a third-party compilation, not official VHSL documents. They agree with independent news reports in every sampled final record (quality report §6).

Citation: *Hatfield Sports, "Virginia High School League Weekly Ratings / Top Twenty Ranking Teams per Region" and "VHSL Football Playoffs", <season>, matthewhatfield.com/Football/ (accessed December 2026).*

### 5.2 How each football variable was produced (`scripts/07_parse_hatfield_football.py`, then step 4)

| Column | Source / rule |
|---|---|
| `regular_season_wins/_losses/_ties` | Top-20 report "VHSL Won/Lost/Tied" (`regular_season_method = hatfield_vhsl_ratings_final_week`). Forfeits are counted as published; games the VHSL ratings do not include (some non-VHSL opponents) are not |
| `playoff_wins`, `playoff_losses` (= `postseason_*`) | Region and state bracket games with a printed score. Brackets are rebuilt from the text positions in the PDF; each winner must reappear in the next round |
| `wins`, `losses`, `ties` | `regular_season_*` + `playoff_*` (`record_type = overall_incl_postseason`). The two parts stay in their own columns, so they are never silently combined |
| `district_wins/_losses/_ties`, `vhsl_class`, `vhsl_region`, `athletic_district` | The same Top-20 row ("District W/L/T", "Group" e.g. 6D, "District") |
| `playoff_qualified` | 1 if the team appears in its region bracket |
| `bracket_regular_season_record`, `regular_season_record_conflict` | The record printed next to the team's first bracket entry, and whether it differs from the ratings (3 of 126 do) |
| `points_for`, `points_against` | **Missing.** The ratings carry power points, not scores. The 2022 weekly scores file stops at 1 Nov 2022 and the master schedules are mid-season, so no complete points source exists in this folder |
| `source_url` / `secondary_source_url` | The season's Top-20 PDF / playoff PDF; `retrieved_utc` comes from the manifest |

Football team labels map to schools through a separate exact-match table, `athletics_common.FOOTBALL_ALIASES`; the basketball table is unchanged. Bracket matches must also agree on class and region. The table includes the rename of W.T. Woodson to Carter G. Woodson HS for 2024-25 (FCPS board vote of 9 Nov 2023), labelled "C. G. Woodson" in 2024. Checks in the quality report:
- The Top-20 and Weekly-Ratings reports give identical W-L-T (1,228 team-seasons).
- Football class, region and district agree with NOVA Hoops basketball for all 235 school-years with both.
- Overall = regular season + playoffs for every row.

### 5.3 Thomas Jefferson HSST, by year

| Year | In VHSL ratings? | Rated record (district) | Status |
|---|---|---|---|
| 2021-2022 | Yes, "Thomas Jefferson-A", 6C National | 3-2 (0-0) | collected |
| 2022-2023 | Yes | 1-3 (0-1), one forfeit marked | collected |
| 2023-2024 | Yes | 1-6 (0-1) | collected |
| 2024-2025 | Yes | 1-5 (0-0) | collected |

Every year's ratings report says: *"Since Thomas Jefferson does not play a complete district schedule, they are ineligible for playoff contention."* TJ therefore has a varsity program in every study year, so `no_varsity_program` does not apply. Its records cover VHSL-rated games only. MaxPreps preview snippets (pages not opened) mention 2023 games against non-VHSL opponents (Paul PCS, Northern Virginia Homeschool) that the 1-6 rated record does not contain. **TJ football records are partial by construction**; the row notes say so. Excluding TJ football, or flagging it, is an analysis decision for a later section.

### 5.4 Football status and remaining manual work

235 of 236 football rows have a collected record. The remaining row, **Gainesville High 2021-22**, is `no_varsity_program`, a structural absence, not missing data. The school opened in August 2021. The Washington Post (5 Sep 2022, "Gainesville, after yearlong simmer, gets its first varsity victory"), located and verified by the researcher, reports fall 2022 as its inaugural varsity football season. This agrees with Gainesville's absence from both 2021 ratings reports. The row is entered in `manual/football_records_manual.csv` with that source and no win/loss values. The page refuses automated access, so no script read it. Gainesville's 2021-22 basketball row is unchanged.

**Hayfield 2024-25 (exceptional circumstance, `sensitivity_flag = 1`).**
- VHSL banned Hayfield from the 2024 and 2025 postseasons for recruiting violations (final appeal denied 8 Nov 2024).
- A Fairfax County Circuit Court injunction (15 Nov 2024) let it enter the Region 6C bracket as the #1 seed.
- It beat Edison 75-7 on 21 Nov, then withdrew on 25 Nov before its region semifinal against Fairfax (FFXnow 18 and 25 Nov 2024; FCPS superintendent update 25 Nov 2024).

The played game counts; the unplayed semifinal counts for neither team (Fairfax is also flagged as a walkover). No later decision vacating or forfeiting the 2024 results was found. The details are in `manual/exceptional_circumstances.csv`, which step 4 copies into the `exceptional_circumstance` and `sensitivity_flag` columns.

Other football sources for 2022-23 and 2023-24 were investigated. The Hatfield 2022 and 2023 files cover both seasons completely. No other source both allows automated collection and has complete data (§2): VHSL robots.txt blocks crawlers; MaxPreps, Virginia Prep Football and SI/SBLive terms prohibit automated reuse; PlayOn school-site terms could not be confirmed. Virginia Prep Football (with written permission) remains the best route for **points for/against**, which no permitted source provides.

A row in the manual file `data/raw/athletic_sources/manual/football_records_manual.csv` overrides the Hatfield row for that school-year. Every row needs a `source_url` and `permission_basis`. Collected rows also need a valid `record_type`. Rows with `data_status = no_varsity_program` must leave wins/losses/ties empty, and step 4 enforces this.

Football points for/against are optional by the researcher's decision (21 Dec 2026). No authorized source provides them, so they stay empty and no further collection is planned.

### 5.6 Overall-record consistency

Every collected row in both sports has `record_type = overall_incl_postseason`, with the regular-season and postseason parts in separate columns. `record_consistency_flag` labels every row whose record may not be strictly comparable, and the quality report §8 counts the rows per flag:
- partial VHSL schedule (Thomas Jefferson)
- short season (Freedom-Woodbridge 2024)
- ratings vs bracket conflict
- unplayed bracket game
- exceptional circumstance
- basketball standings vs game-log differences

### 5.5 VHSL alignment documents (manual download; vhsl.org was not fetched by any script)

VHSL robots.txt disallows all crawlers, so these links were found through web search and Wikipedia citations and were **not fetched or verified**:

| Cycle | Document | Link |
|---|---|---|
| 2023-24 to 2026-27 | Adopted region alignment plan | https://www.vhsl.org/wp-content/uploads/2023/08/Adopted_Region_Alignment_Plan_2023-24_through_2026-27.pdf |
| 2023-27 basis | ADM as of 31 March 2022 with adjustments | https://www.vhsl.org/wp-content/uploads/2023/07/ADM_March_31_2022_with_Adjustments.pdf |
| 2025-26 to 2026-27 (outside study years) | Mid-cycle region alignment | https://www.vhsl.org/wp-content/uploads/2024/04/2025-26_2026-27_Mid-Cycle_Region_Alignment.pdf |
| 2025-26 to 2026-27 (outside study years) | Mid-cycle district alignment | https://www.vhsl.org/wp-content/uploads/2024/04/2025-26_2026-27_Mid-Cycle_District_Alignment.pdf |
| 2023-24 to 2026-27 | Adopted **district** alignment | **Exact URL not found.** Path: https://www.vhsl.org/forms/ → "Alignment" folder → "2023-24 to 2026-27" (per RVA Sports Network, Aug 2022) |
| 2019-20 to 2022-23 (incl. 2021-22 mid-cycle changes) | Final region and district plans | **Exact URL not found.** Virginia Preps (2018) says they were posted under Alignment at https://www.vhsl.org/alignment/alignmentdistrictregion-table/. The Virginia Preps announcement pages now redirect to on3.com, which refused automated access |

The two missing documents matter less now. The Hatfield football reports print each team's class/region and district for every season, and they agree with the NOVA Hoops basketball values for all 235 school-years with both (quality report §7.2). The alignment PDFs would still serve as an official third source, mainly for the 2024-25 "6B Occoquan" bracket-heading conflict.

## 6. Reproducing the dataset

```bash
source .venv/bin/activate
cd scripts
python 01_build_eligible_schools.py      # eligible frame from NCES + VDOE files
python 02_collect_novahoops.py           # polite, robots-checked download (cached)
python 03_parse_novahoops_results.py     # game-level table
python 06_collect_hatfield_football.py   # polite, robots-checked download of the football PDFs
python 07_parse_hatfield_football.py     # football tables from the PDFs
python 04_build_athletic_dataset.py      # data/raw/athletic_performance.csv
python 05_validate_athletic_dataset.py   # quality report + missing-records file
```
Step 4 needs the outputs of steps 3 and 7.

**Correction (21 Dec 2026).** The first build left `novahoops_flags` empty in every row. Step 4 read `s.flags`, which on a pandas row returns the built-in `Series.flags` attribute instead of the `flags` column. The script now reads `s["flags"]`.

The rebuild changed exactly 40 cells, all in that column. Row count, keys and every other value are identical. The pre-fix files are kept locally in `data/backup/2026-12-21_pre_novahoops_flags_fix/`, which git ignores.

Step 5's champion checks now report how many observations they tested, and they return FLAG if there is nothing to test. A new check confirms that the dataset carries every transcribed flag (40/40). See `reports/data_collection_audit.md` §7.

New dependency: **pypdf** (7.4.2) was installed into `.venv` to read the football PDFs and added to `requirements.txt`. Everything else uses packages already listed there.

## 7. Files

| Path | Content |
|---|---|
| `data/raw/athletic_performance.csv` | Unified dataset (472 rows; football and basketball) |
| `data/raw/athletic_sources/eligible_schools.csv` | Eligible frame with IDs, open status and enrollment |
| `data/raw/athletic_sources/novahoops/html/`, `images/`, `download_manifest.csv` | Raw source snapshots with hashes |
| `data/raw/athletic_sources/novahoops/novahoops_boys_games.csv` | Parsed games |
| `data/raw/athletic_sources/novahoops/novahoops_boys_team_games.csv` | One row per team-game (audit trail) |
| `data/raw/athletic_sources/novahoops/novahoops_unparsed_lines.csv` | Lines without usable scores |
| `data/raw/athletic_sources/novahoops/standings_transcribed_<year>.csv` | Transcribed standings |
| `data/raw/athletic_sources/novahoops/standings_nonstudy_district_members.csv` | Osbourn rows, used only for the balance check |
| `data/raw/athletic_sources/independent_crosscheck_sample.csv` | Independent verification sample |
| `data/raw/athletic_sources/manual/football_records_manual.csv` | Manual football rows (overrides Hatfield); currently Gainesville 2021-22 `no_varsity_program` |
| `data/raw/athletic_sources/manual/exceptional_circumstances.csv` | Documented exceptional circumstances with sources (Hayfield and Fairfax 2024-25 football) |
| `.gitignore` (appended block) | Excludes downloaded third-party PDFs/HTML/images under `data/raw/athletic_sources/` |
| `data/raw/athletic_sources/hatfield/pdf/`, `download_manifest.csv`, `football_directory_listing.html` | The 18 football source PDFs, with hashes. **Do not commit the PDFs** (§5.1) |
| `data/raw/athletic_sources/hatfield/hatfield_football_regular_season.csv` | Every Top-20 row, all of Virginia |
| `data/raw/athletic_sources/hatfield/hatfield_football_ratings_rows.csv` | Weekly-Ratings rows (second extraction; forfeit markers) |
| `data/raw/athletic_sources/hatfield/hatfield_football_playoff_games.csv` | Rebuilt bracket games, all classes |
| `data/raw/athletic_sources/hatfield/hatfield_football_parse_issues.csv` | Parse and reconciliation issues (none involve study schools) |
| `reports/athletic_data_quality.md`, `reports/athletic_data_missing.csv` | Validation outputs |
