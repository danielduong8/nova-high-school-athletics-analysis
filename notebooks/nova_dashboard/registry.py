"""Registry of the dashboard's pages, views, figures, filter policy, glossary and walkthrough.

Method-only text. Nothing here states a result, an estimate, a school name or an identifier: the numbers
shown on the dashboard come from the validated Section 6.1-6.6 tables at build time. Wording follows
reports/visualization_accessibility_standard.md (titles are questions, plain terms, no causal verbs).
"""

# ---------------------------------------------------------------------------------------------------------
# Filters. Every global filter is listed here; each view says what it does with each one (FILTER_POLICY).
# ---------------------------------------------------------------------------------------------------------
FILTERS = ["sport", "year", "division", "group", "scenario", "school"]
FILTER_LABEL = {"sport": "Sport", "year": "Season", "division": "School division", "group": "Economic disadvantage group",
                "scenario": "Sample", "school": "School"}

# Status vocabulary shown on every view, beside the filter it describes.
STATUS = {
    "selects": "Chooses what is shown",
    "recomputes": "Recalculated for the selection",
    "highlights": "Highlights matching points only",
    "axis": "Season is on the axis",
    "stored": "Chooses among saved results",
    "not_applicable": "Not applied to this view",
    "unsupported": "Combination not supported",
}

# ---------------------------------------------------------------------------------------------------------
# Essential qualifications (standard section 7). Every view shows the ones that apply, visibly.
# ---------------------------------------------------------------------------------------------------------
QUALIFICATIONS = {
    "assoc": "Associations only: this view does not show that one factor causes another.",
    "coverage": "Some schools or seasons have missing values; they are left out or marked, never filled in.",
    "flags": "Flagged reporting changes in the economically disadvantaged share are observations, not explanations; their cause is unresolved.",
    "relative": "Win percentage is relative: games between study schools tie the regional average to 50%, so it does not measure absolute athletic quality.",
    "eye": "Comparing marks by eye is not a statistical test.",
    "model": "Saved model results come from the full estimation sample named below; dashboard filters never refit a model.",
    "area": "Area values (‡) describe a whole county or school district, not any single school.",
    "local": "Local research view: contains restricted data; not for publication.",
}

# ---------------------------------------------------------------------------------------------------------
# Pages (the seven areas). Titles are questions; intros are plain English.
# ---------------------------------------------------------------------------------------------------------
PAGES = [
    {"id": "overview", "nav": "1. Overview", "title": "What does this study ask, and what has it found so far?",
     "intro": "This dashboard brings together the study's figures, its interactive map and its statistical results. It is written for readers "
              "without statistical training; technical details sit in panels marked “Technical details”. Start with the guided walkthrough, or "
              "choose a page from the menu."},
    {"id": "geography", "nav": "2. Geographic explorer", "title": "Where are the study schools, and how do their characteristics vary across the region?",
     "intro": "The map shows the 59 study high schools inside their five school divisions. Choose a measure, sport and season; click a school "
              "for its profile, or compare two schools side by side. The map describes places; it does not explain them."},
    {"id": "socioeconomic", "nav": "3. Economic disadvantage", "title": "Is school economic disadvantage related to how often teams win?",
     "intro": "These views compare each school's share of economically disadvantaged students with its teams' win percentage. The first view "
              "shows every team-season with lines from the study's saved models; the second compares four fixed groups of schools."},
    {"id": "academic", "nav": "4. Academics and school traits", "title": "How do academic measures and other school characteristics relate to win %?",
     "intro": "These views look at graduation rates, state test pass rates, school size and student composition alongside win percentage. "
              "They describe how measures move together; they do not separate the influence of one measure from another."},
    {"id": "trends", "nav": "5. Changes over time", "title": "How did win % and economic disadvantage change across the four seasons?",
     "intro": "These views follow yearly averages from the 2021-22 season to the 2024-25 season. Lines join observed seasons only. No trend "
              "line or interval is drawn: the averages are descriptions, and the number of schools behind each point is shown."},
    {"id": "findings", "nav": "6. Statistical findings", "title": "What do the statistical models estimate, and how stable are the estimates?",
     "intro": "These views show the study's saved regression estimates with their 95% confidence intervals, how the estimates change as "
              "other factors are taken into account, and how they hold up under alternative choices. All results are provisional and "
              "describe associations."},
    {"id": "methods", "nav": "7. Methods and limits", "title": "How was the study done, and what are its limits?",
     "intro": "Definitions of every term used on the dashboard, the data sources, the samples, how each filter treats each view, and the "
              "study's nineteen recorded limitations."},
]
PAGE_IDS = [p["id"] for p in PAGES]

# ---------------------------------------------------------------------------------------------------------
# Views: what each interactive view is, how to read it, what it includes and what it cannot show.
# ---------------------------------------------------------------------------------------------------------
VIEWS = {
    "map": {
        "page": "geography", "title": "Where are the schools, and what are their values?",
        "nature": "Descriptive (no model)",
        "what": "Each marker is one school at its 2024-25 address; its colour shows the measure you choose. Area measures (‡) shade whole divisions.",
        "read": "Darker colours mean higher values on the measure's fixed scale. ⊗ marks a school without a value (the reason is in the tooltip). "
                "A dark ring marks a flagged value.",
        "included": "All 59 study schools in every season, including schools without a value for the selection.",
        "higher": "Depends on the measure: the measure panel beside the map explains each scale.",
        "quals": ["assoc", "area", "flags", "relative", "eye", "local"],
        "equivalents": [], "technical": "Section 6.6 page embedded unchanged (geographic_map_local.html); state fields metric, sport, year, division, size, selected, compare."},
    "ed_scatter": {
        "page": "socioeconomic", "title": "Do teams at schools with more economically disadvantaged students win less often?",
        "nature": "Raw observations with a line from a saved Phase 5 model",
        "what": "Each dot is one team's season: across, the school's share of economically disadvantaged students; up, the team's full-season win %. "
                "The line is the study's saved model; the shaded band is its 95% confidence interval for the average, not the range of teams.",
        "read": "A line that falls from left to right means teams at schools with higher shares won a smaller share of games on average. "
                "The line is dashed where few schools have shares nearby, so it is less reliable there.",
        "included": "Main sample: team-seasons with a full-season record and a reported share (the Phase 5 estimation rows). Hollow dots are "
                    "flagged reporting changes.",
        "higher": "Higher on the vertical axis = a larger share of games won. Further right = a larger share of economically disadvantaged students.",
        "quals": ["assoc", "model", "flags", "relative", "eye", "local"],
        "equivalents": ["F6.1-01", "F6.1-02", "F6.1-03", "F6.1-04", "F6.1-05"],
        "technical": "Lines: M0 (unadjusted), M0_F1 (year fixed effects; year-standardized or year-specific prediction), Q0_F1 (basketball quadratic, "
                     "exploratory). Sample AC_M0. Bands: pointwise 95% CI, school-clustered CR1, t with G-1 df, from the full covariance matrix (prediction_grid.csv)."},
    "ed_groups": {
        "page": "socioeconomic", "title": "How does average win % differ across economic disadvantage groups?",
        "nature": "Descriptive group averages (intervals only for the full main sample)",
        "what": "Schools are placed in four groups by their share of economically disadvantaged students, using cut points fixed in Section 4.2. "
                "Each bar is the average win % of the team-seasons in a group.",
        "read": "Compare bar heights from the lowest-disadvantage group to the highest. The black lines on the full sample are 95% confidence "
                "intervals for each group's average. Filtered views are descriptive only and carry no interval.",
        "included": "Main-sample team-seasons with a full-season record, grouped season by season. The counts under each bar show how many "
                    "team-seasons and schools it averages.",
        "higher": "A taller bar = teams in that group won a larger share of their games on average.",
        "quals": ["assoc", "coverage", "flags", "relative", "eye", "local"],
        "equivalents": ["F6.2-01", "F6.2-02", "F6.2-03", "F6.2-06"],
        "technical": "Frozen Section 4.2 quartile cut points (full precision, right-closed). Team-season weighted means. Full-sample intervals: "
                     "intercept + quartile-indicator OLS, CR1 by school, t(G-1). Filtered cells recomputed from team-seasons with summarize_groups."},
    "acad_scatter": {
        "page": "academic", "title": "Do schools with stronger academic measures have teams that win more often?",
        "nature": "Raw observations only (no line is drawn)",
        "what": "Each dot is one team's season: across, an academic measure of the school in that season; up, the team's full-season win %.",
        "read": "Look for a general rise or fall from left to right. No line is drawn, because the study tests the academic measures together as "
                "a block rather than one at a time; the block result is on the Statistical findings page.",
        "included": "Main-sample team-seasons with a full-season record and a published value of the chosen measure. Suppressed or "
                    "partial values are left out, never filled in.",
        "higher": "Further right = a higher graduation rate or test pass rate. Higher up = a larger share of games won.",
        "quals": ["assoc", "coverage", "relative", "eye", "local"],
        "equivalents": ["F6.1-06"],
        "technical": "figure_source_observations.csv, F6.1-06 panels (sport x measure). Math is the three-test end-of-course composite; "
                     "a partial composite is never substituted."},
    "corr": {
        "page": "academic", "title": "Which school characteristics go together, and which go with higher or lower win %?",
        "nature": "Descriptive correlations (no significance marks)",
        "what": "Each cell is a correlation between two measures, from −1 to +1. Blue cells move together in opposite directions; red cells move in "
                "the same direction; grey cells are near zero.",
        "read": "Hover over a cell for its value, the number of team-seasons and schools behind it, and whether its support is thin. "
                "“Straight-line” (Pearson) measures a straight-line association; “rank-based” (Spearman) measures any steady rise or fall.",
        "included": "Main-sample team-seasons of the chosen sport. Each pair uses every row where both measures are present.",
        "higher": "Values near +1 or −1 = a strong association; values near 0 = little straight-line association. A strong correlation is not a cause.",
        "quals": ["assoc", "coverage", "area", "eye", "local"],
        "equivalents": ["F6.3-01", "F6.3-02"],
        "technical": "Pairwise-complete Pearson and Spearman (Section 4.3 convention); undefined below 3 pairs or with a constant variable; thin "
                     "support below 10 schools. Filtered matrices recomputed in Section 6.3 (dashboard_filtered_correlations.csv)."},
    "trends": {
        "page": "trends", "title": "How did yearly averages change from season to season?",
        "nature": "Descriptive yearly averages (no trend line, no interval)",
        "what": "Each point is a yearly average for the selected group of schools; the number beside it is how many schools it averages. "
                "Lines join observed seasons only.",
        "read": "Read each line from left to right. Different lines can contain different schools: a line for a group re-formed every season "
                "is not the same as a line that follows the same schools.",
        "included": "Win %: main-sample team-seasons with a full-season record. Economic disadvantage: each school-year once.",
        "higher": "Higher points = a higher average win % or a higher share of economically disadvantaged students in that season.",
        "quals": ["assoc", "coverage", "flags", "relative", "eye", "local"],
        "equivalents": ["F6.4-01", "F6.4-02", "F6.4-03", "F6.4-04", "F6.4-05", "F6.4-06", "F6.4-07"],
        "technical": "Win summaries recomputed with recompute_trend (Section 6.4; frozen cut points; fixed cohort = 2021-22 group). "
                     "ED summaries from longitudinal_long.csv. Weightings are never mixed on one line."},
    "coef": {
        "page": "findings", "title": "How large is the estimated association, and how does it change across models?",
        "nature": "Saved Phase 5 model estimates with 95% confidence intervals",
        "what": "Each row is one saved estimate: a dot for the estimate and a horizontal line for its 95% confidence interval. The vertical "
                "line marks zero (no association).",
        "read": "An interval that crosses zero is inconclusive: it is not evidence of no relationship. Rows further left mean lower win % for "
                "schools with higher shares, in the units given on the axis.",
        "included": "The full estimation sample of each saved model (named in the tooltip and table). No estimate is recalculated for a filter.",
        "higher": "Further right of zero = higher win % associated with a higher value of the measure; further left = lower win %.",
        "quals": ["assoc", "model", "flags", "eye", "local"],
        "equivalents": ["F6.5-01", "F6.5-02", "F6.5-03", "F6.5-04", "F6.5-05", "F6.5-06", "F6.5-08", "F6.5-09"],
        "technical": "coefficient_dashboard.csv rows (registry ids, fit ids, sample ids, estimand types). Pointwise 95% CR1 intervals, t with G-1 df. "
                     "Holm/BH and wild-bootstrap p-values appear in the technical table only for rows that have them; no stars."},
    "robust": {
        "page": "findings", "title": "Do the estimates hold up under alternative choices?",
        "nature": "Saved Phase 5 robustness categories",
        "what": "Each row is a saved estimate; each column a family of alternative choices (adjustments, samples, measures). The text in a cell "
                "says whether the estimate kept its direction and size across those alternatives.",
        "read": "Read the words in each cell; the symbol repeats them so colour is never needed. “Not tested” means no alternative was pre-specified.",
        "included": "Pre-specified Section 5.4 comparisons only.",
        "higher": "Not a scale: categories describe stability, not strength.",
        "quals": ["assoc", "model", "local"],
        "equivalents": ["F6.5-07"],
        "technical": "robustness_tiles.csv (Section 6.5); Section 5.4 categories and estimand-aware categories side by side."},
}

# ---------------------------------------------------------------------------------------------------------
# Filter compatibility policy: view -> filter -> (status, explanation). Shown on every view and on the
# Methods page. "Special" rules that depend on the state are in state.filter_status (and state.js).
# ---------------------------------------------------------------------------------------------------------
NA_MODEL = "Saved model estimates use the full estimation sample; a subset would need a new model, which this dashboard never fits."
FILTER_POLICY = {
    "map": {
        "sport": ("selects", "Sets the sport for team measures; school and area measures are the same for both sports."),
        "year": ("selects", "The map shows one season at a time; with “All seasons” it shows the most recent season."),
        "division": ("selects", "Other divisions are greyed out; no value, colour or scale changes."),
        "group": ("not_applicable", "To see the groups on the map, choose the measure “Economic disadvantage group” in the map."),
        "scenario": ("not_applicable", "The map always shows all 59 schools; sample choices apply to statistical summaries."),
        "school": ("selects", "Selects the school on the map and opens its profile."),
    },
    "ed_scatter": {
        "sport": ("selects", "Shows the chosen sport's team-seasons and model line."),
        "year": ("highlights", "Highlights that season's dots. With the season-adjusted line, the line becomes the full-sample model's prediction for that season (not a model fitted to one season)."),
        "division": ("highlights", "Highlights that division's dots; the line stays the full-sample model."),
        "group": ("highlights", "Highlights team-seasons in that group; the line stays the full-sample model."),
        "scenario": ("highlights", "Highlights the team-seasons the alternative sample keeps; the line stays the main-sample model (alternative-sample estimates are on page 6)."),
        "school": ("highlights", "Rings and labels the selected school's seasons."),
    },
    "ed_groups": {
        "sport": ("selects", "Shows the chosen sport."),
        "year": ("recomputes", "Averages are recalculated from that season's team-seasons, with the same fixed cut points; no interval is shown."),
        "division": ("recomputes", "Averages are recalculated from that division's team-seasons, with the same fixed cut points; no interval is shown."),
        "group": ("highlights", "Emphasises that group's bar; the other bars stay for comparison."),
        "scenario": ("recomputes", "Averages are recalculated without the school-years the alternative sample sets aside; cut points stay fixed; no interval is shown."),
        "school": ("not_applicable", "Group averages describe many schools; the selected school's seasons are ringed in the scatter above."),
    },
    "acad_scatter": {
        "sport": ("selects", "Shows the chosen sport's team-seasons."),
        "year": ("highlights", "Highlights that season's dots."),
        "division": ("highlights", "Highlights that division's dots."),
        "group": ("highlights", "Highlights team-seasons in that economic disadvantage group."),
        "scenario": ("highlights", "Highlights the team-seasons the alternative sample keeps."),
        "school": ("highlights", "Rings and labels the selected school's seasons."),
    },
    "corr": {
        "sport": ("selects", "Shows the chosen sport's correlation table."),
        "year": ("recomputes", "Correlations are recalculated from that season's rows (one season or one division at a time)."),
        "division": ("recomputes", "Correlations are recalculated from that division's rows (one season or one division at a time)."),
        "group": ("not_applicable", "Keeping one economic disadvantage group would cut the range of the share and distort every correlation with it."),
        "scenario": ("not_applicable", "Correlations are calculated for the main sample only; the alternative-sample table is a reference figure below."),
        "school": ("not_applicable", "A correlation describes many schools together; one school has none."),
    },
    "trends": {
        "sport": ("selects", "Win %: shows the chosen sport. The economic disadvantage share describes schools, so it is the same for both sports."),
        "year": ("axis", "Seasons are on the horizontal axis; the chosen season is shaded."),
        "division": ("recomputes", "Yearly averages are recalculated from that division's schools."),
        "group": ("recomputes", "Win %: yearly averages are recalculated for teams in that group (frozen cut points)."),
        "scenario": ("recomputes", "Win %: yearly averages are recalculated without the school-years the alternative sample sets aside."),
        "school": ("highlights", "Adds the selected school's own yearly values as a dashed line, for reference only."),
    },
    "coef": {
        "sport": ("selects", "Shows estimates for the chosen sport (cross-sport differences are always shown as basketball minus football)."),
        "year": ("not_applicable", NA_MODEL),
        "division": ("not_applicable", NA_MODEL),
        "group": ("not_applicable", NA_MODEL),
        "scenario": ("stored", "In the sensitivity view, marks the saved estimates for that alternative sample; nothing is refitted."),
        "school": ("not_applicable", "Estimates describe all schools in the sample; no school-level estimate exists."),
    },
    "robust": {
        "sport": ("selects", "Shows the chosen sport's rows."),
        "year": ("not_applicable", NA_MODEL), "division": ("not_applicable", NA_MODEL), "group": ("not_applicable", NA_MODEL),
        "scenario": ("not_applicable", "Each cell already summarises the pre-specified alternative samples."),
        "school": ("not_applicable", "Robustness categories describe estimates, not schools."),
    },
}

# State-dependent rules (implemented in state.filter_status and state.js; listed here for the Methods page).
SPECIAL_RULES = [
    ("corr", "Season and division together", "unsupported",
     "Correlations are recalculated for one season or one division at a time (the Section 6.3 design). With both chosen, the view asks you to pick one."),
    ("trends", "Same-schools comparison with a division, group or alternative sample", "unsupported",
     "The same-schools (balanced) comparison exists for the whole region and the main sample only."),
    ("trends", "Economic disadvantage share with a group or alternative sample", "not_applicable",
     "The share is summarised for every school-year; groups and alternative samples are defined on team-seasons."),
    ("ed_groups", "Alternative sample with a season or division", "recomputes",
     "Both are applied: the alternative sample's team-seasons are kept, then filtered; no interval is shown."),
    ("ed_scatter", "Curved line", "selects", "The exploratory curved line exists for boys' basketball only, within its supported range."),
]

# ---------------------------------------------------------------------------------------------------------
# Figure catalogue: the 33 validated Section 6.1-6.5 figures and where each appears.
# ---------------------------------------------------------------------------------------------------------
_FIG = [
    # id, page, interactive view (or None), question title, text alternative (describes the figure, never its result)
    ("F6.1-01", "socioeconomic", "ed_scatter", "Is school economic disadvantage related to how often football teams win?",
     "Scatterplot of football team-seasons: economically disadvantaged share across, full-season win % up, with the unadjusted model line and its 95% band."),
    ("F6.1-02", "socioeconomic", "ed_scatter", "Is school economic disadvantage related to how often boys' basketball teams win?",
     "Scatterplot of boys' basketball team-seasons with the unadjusted model line and its 95% band."),
    ("F6.1-03", "socioeconomic", "ed_scatter", "Is the pattern the same for football and boys' basketball?",
     "Two scatterplot panels side by side, one per sport, on the same axes, each with its unadjusted model line and band."),
    ("F6.1-04", "socioeconomic", "ed_scatter", "Does the pattern change after allowing for differences between seasons?",
     "Two panels, one per sport: raw team-seasons with the season-adjusted model prediction and its 95% band."),
    ("F6.1-05", "socioeconomic", "ed_scatter", "Does a curved line describe boys' basketball better than a straight one?",
     "Boys' basketball team-seasons with the straight and the exploratory curved model lines, each with its band, drawn within the supported range."),
    ("F6.1-06", "academic", "acad_scatter", "Are school academic measures related to win %?",
     "Grid of small scatterplots: graduation rate, reading pass rate and math pass rate across, win % up, one row per sport; no lines."),
    ("F6.2-01", "socioeconomic", "ed_groups", "How does football win % differ across economic disadvantage groups?",
     "Bar chart of average football win % in four economic disadvantage groups with 95% intervals and team-season counts."),
    ("F6.2-02", "socioeconomic", "ed_groups", "How does boys' basketball win % differ across economic disadvantage groups?",
     "Bar chart of average boys' basketball win % in four economic disadvantage groups with 95% intervals and counts."),
    ("F6.2-03", "socioeconomic", "ed_groups", "Do the group patterns look similar in football and boys' basketball?",
     "Grouped bars for both sports across the four economic disadvantage groups."),
    ("F6.2-04", "socioeconomic", None, "How much does average win % differ from the lowest-disadvantage group?",
     "Dot-and-interval chart of each group's difference from the lowest group, descriptive and season-adjusted side by side, per sport."),
    ("F6.2-05", "socioeconomic", None, "How widely do team-season win percentages vary within each group?",
     "Box-and-dot chart of every team-season's win % within each economic disadvantage group, per sport."),
    ("F6.2-06", "socioeconomic", "ed_groups", "Do the group averages change under alternative sample choices?",
     "Group averages for the main sample and three alternative samples, marked with different shapes, per sport."),
    ("F6.3-01", "academic", "corr", "How do school characteristics relate to one another and to football win %?",
     "Correlation heatmap for football: thirteen measures, coefficients in the lower triangle and pair counts in the upper triangle."),
    ("F6.3-02", "academic", "corr", "How do school characteristics relate to one another and to boys' basketball win %?",
     "Correlation heatmap for boys' basketball, same layout as the football heatmap."),
    ("F6.3-03", "academic", None, "Which school characteristics go with higher or lower win %?",
     "Dot chart of each measure's straight-line and rank-based correlation with win %, for both sports on identical rows."),
    ("F6.3-04", "academic", None, "How do the school measures relate to one another when each school-year is counted once?",
     "Correlation heatmap of the school-level measures on school-years, with the area-level measures in a separate block."),
    ("F6.3-05", "academic", None, "How much do the central predictors overlap in the model sample?",
     "Correlation heatmap of the central model predictors on the common model sample, with their variance inflation factors."),
    ("F6.4-01", "trends", "trends", "Did average win % change across the four seasons?",
     "Line chart of yearly average win % by sport with team-season counts; average team, all games pooled and middle team shown separately."),
    ("F6.4-02", "trends", "trends", "Did the share of economically disadvantaged students change over time?",
     "Line chart of the yearly economically disadvantaged share and a panel of within-school changes."),
    ("F6.4-03", "trends", "trends", "How did win % change in each economic disadvantage group?",
     "Lines of yearly average win % for the four groups re-formed every season, per sport."),
    ("F6.4-04", "trends", "trends", "How did win % change for schools grouped by their 2021-22 share?",
     "Lines of yearly average win % for four fixed cohorts set by each school's 2021-22 share, per sport."),
    ("F6.4-05", "trends", "trends", "How did disadvantage and win % change within each school division?",
     "Small multiples by division of the yearly share and win %, with flagged reporting-change years marked."),
    ("F6.4-06", "trends", "trends", "Do the averages change if we follow only the schools observed every season?",
     "Yearly averages for all observed schools and for the schools observed in every season, per sport."),
    ("F6.4-07", "trends", "trends", "Do the yearly averages change when flagged school-years are left out?",
     "Yearly averages for the main sample and three alternative samples with their coverage, per sport."),
    ("F6.5-01", "findings", "coef", "How does the estimated association change as other factors are taken into account?",
     "Forest plot of the economic disadvantage estimate across a sequence of models, per sport, with 95% intervals."),
    ("F6.5-02", "findings", "coef", "Do the estimates change when every model uses the same team-seasons?",
     "Forest plot comparing estimates on all available team-seasons with estimates on a common sample, per sport."),
    ("F6.5-03", "findings", "coef", "Do the estimates change with different adjustments for seasons and divisions?",
     "Forest plot of the estimate under four sets of season and division adjustments, per sport."),
    ("F6.5-04", "findings", "coef", "Is the association between schools or within the same school over time?",
     "Forest plot of pooled, between-school and within-school estimates and their contrast, per sport."),
    ("F6.5-05", "findings", "coef", "Is the association different for football and boys' basketball?",
     "Forest plot of the difference between sports (basketball minus football) from the combined model, with intervals."),
    ("F6.5-06", "findings", "coef", "Do the estimates hold up under alternative samples and measures?",
     "Forest plot of the estimate in each pre-specified sensitivity scenario, with leave-one-school-out ranges, per sport."),
    ("F6.5-07", "findings", "robust", "Do the estimates hold up under alternative choices?",
     "Tile matrix of robustness categories for each saved estimate and each family of alternative choices."),
    ("F6.5-08", "findings", "coef", "How steep is the curved boys' basketball line at selected shares?",
     "Forest plot of the local slope of the exploratory curved model at approved economically disadvantaged shares."),
    ("F6.5-09", "findings", "coef", "Do the estimates look similar on the win % scale with a model built for percentages?",
     "Forest plot comparing linear estimates with fractional-logit effects converted to the win % scale, per sport."),
]
FIGURES = [{"id": f, "page": p, "view": v, "title": t, "alt": a} for f, p, v, t, a in _FIG]
FIGURE_IDS = [f["id"] for f in FIGURES]
SECTION_FOLDER = {"6.1": "scatterplots_regression", "6.2": "group_comparisons", "6.3": "correlation_heatmaps",
                  "6.4": "longitudinal_trends", "6.5": "regression_coefficients"}

# Short names of the forest-plot figures in the findings view selector.
COEF_VIEW_LABEL = {
    "F6.5-01": "Adding other factors step by step", "F6.5-02": "All available vs the same team-seasons",
    "F6.5-03": "Different season and division adjustments", "F6.5-04": "Between schools vs within a school over time",
    "F6.5-05": "Difference between the sports", "F6.5-06": "Alternative samples and measures",
    "F6.5-08": "Curved basketball line: slope at selected shares", "F6.5-09": "A model built for percentages",
}

# ---------------------------------------------------------------------------------------------------------
# Glossary (standard section 5, plus the terms the dashboard uses).
# ---------------------------------------------------------------------------------------------------------
GLOSSARY = [
    ("Economically disadvantaged share", "The share (%) of a school's enrolled students whom Virginia classifies as economically disadvantaged. It describes the school, not any student."),
    ("Win percentage (win %)", "The share of a team's games it won, with ties counted as half. Full season includes postseason games; regular season excludes them."),
    ("Team-season", "One school's team in one sport and one season: the unit of most views."),
    ("School-year", "One school in one season, counted once whatever the sport."),
    ("Economic disadvantage groups", "Lowest, Lower-middle, Upper-middle and Highest: four groups set by cut points fixed in Section 4.2. Each holds about a quarter of the reference school-years, so the groups cover unequal ranges of the share."),
    ("Fixed cohort", "Schools kept in the group set by their 2021-22 share in every season, as distinct from groups re-formed every season."),
    ("Same schools in every season (balanced panel)", "Only schools observed in all four seasons, so a change between seasons is not caused by schools entering or leaving."),
    ("Average team / all games pooled / middle team", "Three ways to summarise a season: the mean of team-season win percentages, wins over all games combined, and the median team."),
    ("Standards of Learning (SOL)", "Virginia's state tests. Reading is the reading pass rate; math is the pass rate across Algebra I, Geometry and Algebra II."),
    ("Area value (‡)", "Measured for a whole county or school district and repeated for every school in it; not measured for any school."),
    ("Flagged reporting change", "An unusual jump in a school's or division's reported economically disadvantaged share. The cause is unknown; the reported value is kept."),
    ("Association", "Two measures tend to move together. An association does not show that one causes the other."),
    ("Regression model", "A line (or curve) fitted to the data that estimates how win % changes, on average, with a measure while other listed factors are held fixed."),
    ("Season adjustment (year fixed effects)", "Allowing each season its own average level, so that league-wide differences between seasons do not affect the estimate."),
    ("95% confidence interval", "A range of values consistent with the data for an average or an estimate. An interval that includes zero is inconclusive, not evidence of no relationship."),
    ("School-clustered (CR1) interval", "An interval that allows for the same school appearing in several seasons, so repeated seasons are not treated as independent."),
    ("Straight-line (Pearson) correlation", "Measures how closely two measures follow a straight line, from −1 to +1."),
    ("Rank-based (Spearman) correlation", "Measures any steady rise or fall between two measures, from −1 to +1."),
    ("Thin support", "Few schools lie near a value or in a subset, so a line or summary there rests on little information."),
    ("Main sample", "All 59 schools, every season with a full-season record and a reported share (Phase 5 estimation rows)."),
    ("Alternative samples", "Without the regional magnet school; without division-years that had a reporting shift; without any flagged school-year."),
    ("Variance inflation factor (VIF)", "How much a predictor overlaps with all the other predictors in a model."),
    ("Provisional assessment", "The Phase 5 judgement of a hypothesis under pre-set rules; it is reviewed formally in Section 7.1."),
]

# ---------------------------------------------------------------------------------------------------------
# Guided walkthrough: each step opens a page and a view state, then explains what to look at.
# ---------------------------------------------------------------------------------------------------------
WALKTHROUGH = [
    {"title": "The central question", "page": "overview", "state": {},
     "text": "The study asks whether school economic disadvantage, academic performance and size are associated with how often a school's "
             "football and boys' basketball teams win. It describes associations in 59 Northern Virginia public high schools over four seasons."},
    {"title": "The raw pattern", "page": "socioeconomic", "view": "ed_scatter", "state": {"sport": "football", "line": "unadjusted"},
     "text": "Each dot is one team's season. The line is the study's simplest saved model, with its 95% band for the average. Look at the "
             "direction of the line and at how widely the dots spread around it."},
    {"title": "Four fixed groups", "page": "socioeconomic", "view": "ed_groups", "state": {"sport": "football"},
     "text": "The same team-seasons, placed in four groups by their share. The bars show each group's average; the counts show how many "
             "team-seasons each bar rests on."},
    {"title": "Taking other factors into account", "page": "findings", "view": "coef", "state": {"coef_figure": "F6.5-01"},
     "text": "Each row is a saved estimate from a model that takes more factors into account. Compare the rows' positions and whether their "
             "intervals cross zero. Models with more factors answer a different question, so a change is not a correction."},
    {"title": "Robustness", "page": "findings", "view": "coef", "state": {"coef_figure": "F6.5-06"},
     "text": "The estimate recalculated in pre-specified alternative samples and measures. Stable rows mean the estimate did not depend on one "
             "choice; they do not make the association causal."},
    {"title": "Geographic context", "page": "geography", "view": "map", "state": {},
     "text": "The map shows where the schools are and how measures vary across the five divisions. Similar colours close together are not a "
             "statistical pattern, and area values (‡) describe whole counties or districts."},
]

# Overview: which Phase 5 claims may be shown as selected findings (rules, not a list of results).
# Statistical significance plays no part in the selection: inconclusive claims are selected exactly like the others.
FINDING_RULE = ("Primary findings: claims from the Section 5.5 claims-traceability table that answer H1, H2, H3 or the cross-sport question, "
                "whose publication note does not say 'not recommended as a headline claim' or 'do not publish', and whose causal-language "
                "flag is false. Statistical significance is not used to select them. Each card shows, without opening anything: the kind of "
                "estimate, the provisional assessment of its hypothesis, the claim's limiting or contradictory results, its robustness "
                "category explained in plain words (with the original Section 5.4 label where the two differ), and its caveats.")
SUPPLEMENTARY_RULE = ("Supplementary insight: the exploratory curved-pattern claim for H1 ('H1 (functional form)') that is eligible for "
                      "publication review. It is shown apart from the primary findings, with the same parts, because it is exploratory "
                      "(suggested by the Phase 4 descriptive analysis) and is not a test of a hypothesis.")
COMPARISON_RULE = ("Baseline, adjusted and within-school comparisons answer different questions. The H1 baseline claims are shown next to "
                   "the Section 5.5 claims for the same sport that adjust for several overlapping school measures ('H1 (adjusted)') and "
                   "that follow schools over time ('related to H1 (different estimand)'). Those are context, not headline findings.")

# The kind of estimate behind each claim, keyed by the claim's primary model (first part of its primary fit id).
ESTIMAND_LABEL = {
    "M0_F1": ("Baseline: between schools", "Compares schools with each other, allowing for differences between seasons; no other school factor is held fixed."),
    "M1_F1": ("Baseline plus school size", "The baseline comparison between schools with school enrollment held fixed; nothing else is held fixed."),
    "M2": ("Academic measures as a block (exploratory)", "Tests, graduation and related academic measures taken together; an exploratory test outside the study's main family of tests."),
    "I1": ("Difference between the sports", "Whether the baseline slope differs between football and boys' basketball (a straight-line comparison)."),
    "Q0_F1": ("Curved pattern (exploratory)", "The baseline comparison between schools, allowing a curved rather than straight-line pattern."),
    "M5_F1": ("Adjusted for several overlapping measures", "Schools compared with others that look alike on several overlapping academic and demographic measures."),
    "SF1": ("Within the same school over time", "A school compared with itself across seasons; differences between schools are set aside."),
}
# Column headings of the baseline / adjusted / within-school comparison, keyed by the claim's research-question label.
COMPARISON_COLUMNS = [("H1", "Baseline: between schools (the H1 finding)"),
                      ("H1 (adjusted)", "Adjusted for several overlapping measures (context, not a headline finding)"),
                      ("related to H1 (different estimand)", "Within the same school over time (a different question)")]

# Robustness categories (Section 5.4 / 5.5 wording) explained in plain words. Keys are the categories exactly as the tables write them.
ROBUSTNESS_PLAIN = {
    "Directionally stable across relevant, estimable scenarios":
        "Stable: in every alternative sample and specification that estimates the same quantity, the estimate stayed on the same side of zero and its size did not change much.",
    "Direction stable but magnitude-sensitive":
        "Same direction, changing size: the estimate stayed on the same side of zero in every comparable alternative, but its size changed noticeably in at least one.",
    "Sensitive to model specification":
        "Depends on the model: the estimate changed sign in at least one alternative set of adjustments.",
    "Sensitive to sample composition":
        "Depends on the sample: the estimate changed sign when some team-seasons were left out.",
    "Sensitive to individual schools":
        "Depends on single schools: the estimate changed sign when one school was left out.",
    "Inconclusive due to limited identification or precision":
        "Cannot be judged: the estimate is too imprecise, or rests on too little variation, for its stability to be assessed.",
    "no academic-specific scenarios in 5.4":
        "Not tested: the robustness checks (Section 5.4) included no alternatives for the academic measures.",
}
# Prefixes in the claims table's robustness column that name where the category comes from.
ROBUSTNESS_PREFIXES = ("estimand-aware category: ", "Section 5.4 category for the curvature: ", "Section 5.4 category ")
# Comparisons that the estimand-aware category sets aside, in plain words (matched on the start of the table's text).
SET_ASIDE_PLAIN = {"SF": "the within-school version of the model", "I5F": "the version with every school factor added"}
# Model codes inside the claims table's free text, replaced by plain names on the cards (the wording is otherwise unchanged).
CODE_PLAIN = {"M5_F1": "the model adjusted for several overlapping measures", " (T02)": ""}

DATA_SOURCES = [
    ("Boys' basketball records", "NOVA Hoops game logs and standings", "restricted: redistribution permission unresolved"),
    ("Football records", "Hatfield Sports exports of VHSL football ratings and playoff brackets", "restricted: redistribution permission unresolved"),
    ("Enrollment, economic disadvantage, graduation, state tests", "Virginia Department of Education", "restricted: redistribution permission unresolved"),
    ("School directory, locations, enrollment (grades 9-12)", "NCES Common Core of Data", "public"),
    ("County income and poverty; school-district child poverty", "U.S. Census Bureau SAIPE (model-based estimates)", "public"),
    ("School-division boundaries (map only)", "U.S. Census Bureau 2024 cartographic boundary file", "public domain"),
]

# How to read the figures that stay static (no interactive equivalent), and the nature of each figure family.
STATIC_READING = {
    "F6.2-04": "Each dot is a group's difference in average win % from the lowest-disadvantage group, with its 95% interval; descriptive and season-adjusted "
               "differences sit side by side. A difference whose interval crosses zero is inconclusive.",
    "F6.2-05": "Each small dot is one team-season; the box spans the middle half of teams in the group and the line inside it is the middle team. "
               "Wide boxes mean teams in the group differ a lot.",
    "F6.3-03": "Each row is a school measure; the two marks show its straight-line and rank-based correlation with win % for each sport. Marks near "
               "zero mean little association; no significance is marked.",
    "F6.3-04": "Same reading as the sport heatmaps, but each school-year is counted once and area measures (‡) sit in their own block.",
    "F6.3-05": "Correlations among the model's central predictors on the common model sample; the variance inflation factor beside each predictor "
               "says how much it overlaps with all the others.",
}
NATURE = {
    "F6.1-01": "Raw observations with a saved model line", "F6.1-02": "Raw observations with a saved model line",
    "F6.1-03": "Raw observations with saved model lines", "F6.1-04": "Raw observations with a saved season-adjusted prediction",
    "F6.1-05": "Raw observations with saved straight and curved model lines", "F6.1-06": "Descriptive: raw observations only",
    "F6.2-04": "Descriptive and season-adjusted model contrasts", "F6.2-05": "Descriptive distribution",
    "F6.5-07": "Saved robustness categories",
}
NATURE_BY_SECTION = {"6.2": "Descriptive group averages", "6.3": "Descriptive correlations", "6.4": "Descriptive yearly averages",
                     "6.5": "Saved Phase 5 model estimates with 95% intervals"}
