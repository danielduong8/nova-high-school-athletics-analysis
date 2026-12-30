# Research Report: Structure, Status and Conventions

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Prepared in:** Section 7.2 (Write Introduction and Methodology)
**Status:** The introduction, the research questions and hypotheses, and the data and methodology chapter are drafted. Everything else is a placeholder for Sections 7.3 to 7.6.

This folder holds the parts of the report that describe methods only. The full master report, which will also hold the results, discussion and conclusions, is assembled locally in the git-ignored folder `data/processed/synthesis/research_report/` (see §5).

---

## 1. Report outline

| Part | Section | Status | File (tracked) | Completed in |
|---|---|---|---|---|
| Front matter | Title, author, affiliation, date | drafted (date to be added) | this file, §2 | 7.6 |
| Front matter | Abstract | **placeholder** | n/a | 7.6 |
| 1 | Introduction | **drafted** (literature review outstanding) | `01_introduction.md` | 7.2 |
| 2 | Research questions and hypotheses | **drafted** | `02_research_questions_and_hypotheses.md` | 7.2 |
| 3 | Data and methodology | **drafted** | `03_data_and_methodology.md` | 7.2 |
| 4 | Statistical results | **placeholder** (local master only) | n/a | 7.3 |
| 5 | Discussion | **placeholder** (local master only) | n/a | 7.4 |
| 6 | Limitations | **placeholder**; design limitations are already in §3.10 | n/a | 7.4 |
| 7 | Conclusion | **placeholder** (local master only) | n/a | 7.5 |
| R | References | **drafted** (literature still to be added) | `10_references.md` | 7.2, extended later |
| A | Appendices | **placeholder** (candidates in §3) | n/a | 7.3 to 7.6 |

Section numbers inside the chapters follow this outline. For example, §3.6 is "Variables and measurement" in Chapter 3.

## 2. Front matter (draft)

> **Socioeconomic Disparities in Northern Virginia High School Athletics**
>
> Daniel Duong
> University of Virginia, Data Science and Economics
> Independent undergraduate research project
> [PLACEHOLDER: date of the final version]
>
> **Abstract.** [PLACEHOLDER: written in Section 7.6, once the results, discussion and conclusions are final. About 200 to 250 words covering the question, setting, data, methods, main findings (as associations) and main limitations.]

This is an independent project. It is not supervised, sponsored or endorsed by the University of Virginia and is not completed for academic credit.

## 3. Placeholders for later sections

- **[PLACEHOLDER 4: Statistical results, Section 7.3.]** Phase 4 descriptive results first, then the model results, ordered by the hierarchy in §3.8.4: primary year-adjusted models, enrollment-adjusted models, block-adjusted and combined models, fixed-effect and within-school estimates, the cross-sport comparison, the exploratory basketball curve, and the robustness summary. Use the verified Section 7.1 values and corrected forms (`claims_inventory_corrected.csv`; p-values below 0.001 written as p < 0.001), give effect sizes in practical units, and keep exploratory results apart from the original hypotheses.
- **[PLACEHOLDER 5: Discussion, Section 7.4.]** What each hypothesis assessment approved in Section 7.1 means, why different estimates answer different questions, and what the results suggest about athletic opportunity, without causal claims.
- **[PLACEHOLDER 6: Limitations, Section 7.4.]** How each limitation in §3.10 (plus the nineteen in `reports/statistical_interpretation.md` §10 and the Section 7.1 criteria-timing limitation) bears on the interpretation of the results.
- **[PLACEHOLDER 7: Conclusion, Section 7.5.]** The answer to the research question, the contribution, and future work (for example, schedule-strength measures, a longer study period).
- **[PLACEHOLDER A: Appendices, Sections 7.3 to 7.6.]** Candidates: (A1) variable dictionary extract; (A2) estimation-sample accounting by model; (A3) full model specification table; (A4) robustness scenario catalogue; (A5) data provenance and redistribution summary; (A6) reproduction instructions. Appendices with restricted values stay in the local master.

**Outstanding before the report is final.**
- A short, verified literature review for the introduction (§1.1 placeholder; candidate topics in `10_references.md` §R.4).
- The exact VDOE download tool, filters and dates, if they can be confirmed (`10_references.md` §R.1).
- **Length review in Section 7.5.** The main report should end up around 6,000 to 9,000 words, not counting appendices, references and the abstract. This is a flexible target. In 7.5, long technical tables, secondary model details and supporting procedures from Chapter 3 should move to appendices where that helps readability.

## 4. Conventions

**Sources of truth.** The report is written from the completed, validated project outputs: the research plan (`reports/research_plan.pdf`), the Phase 2 to 6 method reports in `reports/`, the dictionaries (`reports/final_data_dictionary.csv`, `reports/engineered_variable_dictionary.csv`) and the Section 7.1 verification (`reports/findings_hypothesis_verification.md` and its local results). When the report summarises a procedure, it cites the detailed report instead of repeating it.

**Confidentiality.** The tracked chapters contain methods, structural counts (schools, rows, years, degrees of freedom) and public Census or NCES facts only. They contain no estimate, direction, significance result, hypothesis assessment, robustness category or school-specific value derived from VDOE or third-party athletic data. Those stay in the local master until redistribution permission is settled (`reports/data_sources.md` §3).

**Terminology.**
- "ED share": the percentage of a school's students that VDOE reports as economically disadvantaged.
- "School-year": one school in one academic year. "Team-season": one school's team in one sport and one year.
- Statistical relationships are described as associations or differences. The report never uses causal verbs ("affects", "causes", "leads to", "impact") for an estimated relationship.
- Academic years are written 2021-22 to 2024-25 in prose; data keys use 2021-2022 to 2024-2025.

**Citation style.** Author-date citations in the text, with full entries in `10_references.md`. Project documents are cited by file path and section. Data sources and academic literature are listed separately, and nothing unverified is cited.

**Writing.** Plain, direct language in the voice of a second-year Data Science and Economics student: active voice, first person for my own decisions, short sentences, technical terms explained when first used, no filler. No em dashes (`CLAUDE.md`; `reports/visualization_accessibility_standard.md` §13). Missing display values are written "n/a" or with the reason.

## 5. Assembly

`data/processed/synthesis/research_report/assemble_master_7_2.py` (git-ignored) joins the front matter, the tracked chapters, the placeholders and the references into `research_report_master_local.md` in the same folder. Later sections add their result chapters to that local file. The read-only script `verify_7_2.py` in the same folder records the Section 7.2 checks.

No PDF or publication package is produced in Section 7.2.
