# Research Report: Structure, Status and Conventions

**Project:** *Socioeconomic Disparities in Northern Virginia High School Athletics*
**Prepared in:** Section 7.2 (Write Introduction and Methodology)
**Status:** Finalized in Section 7.5. The method-only chapters in this folder (Section 7.2, with the literature review added in 7.5) are the comprehensive drafts. The final research report, which condenses them, adds the results, discussion, limitations, conclusion and technical appendices, and is rendered to PDF and Word, is kept locally in the git-ignored folder `data/processed/synthesis/research_report/final/` (see §6). The standalone executive summary (Section 7.6) is kept in the git-ignored folder `data/processed/synthesis/research_report/executive_summary/` (see §7). Phase 7 is complete.

This folder holds the parts of the report that describe methods only. The full master report, which will also hold the results, discussion and conclusions, is assembled locally in the git-ignored folder `data/processed/synthesis/research_report/` (see §5).

---

## 1. Report outline

| Part | Section | Status | File (tracked) | Completed in |
|---|---|---|---|---|
| Front matter | Title, author, affiliation, date | **final** (December 2026) | this file, §2 | 7.5 |
| Front matter | Abstract | **final, local only** (states results) | n/a | 7.5 |
| 1 | Introduction | **drafted**; verified literature review added | `01_introduction.md` | 7.2, 7.5 |
| 2 | Research questions and hypotheses | **drafted** | `02_research_questions_and_hypotheses.md` | 7.2 |
| 3 | Data and methodology | **drafted** | `03_data_and_methodology.md` | 7.2 |
| 4 | Statistical results | **drafted, local only** (restricted values; git-ignored) | n/a (`data/processed/synthesis/research_report/04_statistical_results_local.md`) | 7.3 |
| 5 | Discussion | **drafted, local only** (interprets restricted results; git-ignored) | n/a (`data/processed/synthesis/research_report/05_discussion_local.md`) | 7.4 |
| 6 | Limitations | **drafted, local only**; design limitations are also listed in §3.10 | n/a (`data/processed/synthesis/research_report/06_limitations_local.md`) | 7.4 |
| 7 | Conclusion | **provisional draft, local only** (future research and a provisional conclusion; final integration in 7.5) | n/a (`data/processed/synthesis/research_report/07_conclusion_draft_local.md`) | 7.4, finalised in 7.5 |
| R | References | **final** (APA 7; literature verified) | `10_references.md` | 7.2, 7.5 |
| A | Appendices A to I | **final, local only** | n/a | 7.5 |

Section numbers inside the chapters follow this outline. For example, §3.6 is "Variables and measurement" in Chapter 3.

## 2. Front matter (draft)

> **Socioeconomic Disparities in Northern Virginia High School Athletics**
>
> Daniel Duong
> University of Virginia, Data Science and Economics
> Independent undergraduate research project
> December 2026
>
> **Abstract.** Written in Section 7.5. Because it states results, it appears only in the local final report.

This is an independent project. It is not supervised, sponsored or endorsed by the University of Virginia, was not completed for academic credit, and has not been peer reviewed or formally published.

## 3. Placeholders for later sections

- **Chapter 4: Statistical results (drafted in Section 7.3, local only).** Because every estimate comes from VDOE and third-party athletic data, the chapter is kept in the git-ignored local master. Its structure: §4.1 analytical sample and descriptive statistics; §4.2 socioeconomic (ED quartile) group comparisons; §4.3 football regressions (baseline, enrollment-adjusted, block-adjusted and combined models); §4.4 boys' basketball regressions, with the exploratory curved model kept separate; §4.5 academic, demographic and institutional characteristics (block tests and direction contrasts); §4.6 within-school, longitudinal and cross-sport results; §4.7 robustness and sensitivity summary; §4.8 hypothesis assessments (approved Section 7.1 classifications, the Phase 5 terminology mapping and the criteria-timing limitation); §4.9 summary. It reuses seven validated Phase 6 figures (F6.1-04, F6.1-05, F6.2-03, F6.5-01, F6.5-04, F6.5-05, F6.5-06) with captions, sources and text descriptions, and eight compact tables. Values follow the corrected Section 7.1 forms (p-values below 0.001 written p < 0.001). The narrative is about 3,300 words and is part of the Section 7.5 length review.
- **Chapter 5: Discussion (drafted in Section 7.4, local only).** It interprets the approved Section 7.1 assessments and the verified Chapter 4 values without new analysis. Structure: §5.1 what the study shows (significance versus practical importance; why different models answer different questions; association, not causation); §5.2 economic disadvantage and football (including possible mechanisms, explicitly unmeasured); §5.3 why football and basketball might differ; §5.4 academic, demographic and institutional characteristics; §5.5 implications for education and athletic opportunity, separated into what the study establishes, what it suggests, what needs further research and what the data cannot answer, with questions for educators rather than policy recommendations.
- **Chapter 6: Limitations (drafted in Section 7.4, local only).** §6.1 limitations that directly affect interpretation; §6.2 general methodological cautions, including what robustness checks can and cannot do; §6.3 data and geographic limitations, including the distinction between school ED share and neighborhood Census measures and the supplementary, unmodelled status of the tract context and the 2026-27 Fairfax boundaries. It builds on §3.10 and `reports/statistical_interpretation.md` §10 rather than repeating them.
- **Chapter 7: Conclusion (provisional draft in Section 7.4, local only; final editorial integration in Section 7.5).** §7.1 future research, split into near-term extensions and more ambitious designs, each tied to a limitation; §7.2 a provisional conclusion answering the research question. By the author's decision, it contains no personal reflection.
- **Length.** Chapters 5 to 7 together run to about 3,500 words, above the 1,500 to 2,500 target for Section 7.4. They are part of the Section 7.5 length review.
- **[PLACEHOLDER A: Appendices, Sections 7.3 to 7.6.]** Candidates: (A1) variable dictionary extract; (A2) estimation-sample accounting by model; (A3) full model specification and coefficient tables (including the VHSL class models); (A4) robustness scenario catalogue with the robustness-matrix and fractional-logit figures (F6.5-07, F6.5-09); (A5) data provenance and redistribution summary; (A6) reproduction instructions. Appendices with restricted values stay in the local master.

**Resolved in Section 7.5.** The literature review was added (§1.1; seven verified sources in `10_references.md` §R.3), the report was condensed to about 6,800 main-narrative words with technical detail moved to appendices, and the VDOE provenance limitation was kept as stated below.

**Previously outstanding (kept for the record).**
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

`data/processed/synthesis/research_report/assemble_master_7_2.py` (git-ignored) joins the front matter, the tracked chapters, the placeholders and the references into `research_report_master_local.md` in the same folder. Later sections add their result chapters to that local file. The read-only script `verify_7_2.py` in the same folder records the Section 7.2 checks. Section 7.3 added `assemble_master_7_3.py` (the same assembly, with the local Chapter 4 inserted) and the read-only `verify_7_3.py`, which recomputes every number in Chapter 4 from its source file and writes `verification_checks_7_3.csv`. Section 7.4 added `assemble_master_7_4.py` (which also inserts the local Chapters 5 to 7) and the read-only `verify_7_4.py`, which checks every number in Chapters 5 to 7 against the verified Chapter 4 text and the approved Section 7.1 table, scans for causal wording and em dashes, and writes `verification_checks_7_4.csv`. All of these are git-ignored. The earlier assemblers are kept unchanged; the 7.4 assembler is the current one.

**Note on the Section 7.1 verification outputs.** During a Section 7.3 regression check I reran the read-only Section 7.1 verifier (`verify_7_1.py`), which passed all its checks. That script regenerates two of its local, git-ignored outputs, `claims_inventory_corrected.csv` and `verification_checks.csv`. The regenerated files have the same byte sizes as before, but I could not establish byte-level equality with the previous versions because no copy of those versions was kept. I do not claim they are byte-identical. No dataset, model output, earlier finding, figure or dashboard file was regenerated or changed.

No PDF or publication package is produced in Section 7.2.

## 6. Final report (Section 7.5)

The final report lives in the git-ignored folder `data/processed/synthesis/research_report/final/` and is never committed, because it contains restricted results. It consists of:
- editable sources (`report_body_local.md`, `lit_review_local.md`, `references_local.md`, `appendix_manual_local.md`), joined by `assemble_final_7_5.py` into `research_report_final_local.md`;
- `render_final_7_5.py`, which renders the HTML, the PDF (headless Chrome, two passes for table-of-contents page numbers; equations drawn offline with matplotlib) and a Word version (Microsoft Word conversion of the HTML);
- `verify_7_5.py`, a read-only targeted check (numbers traced to the verified chapters, hypothesis wording, the six approved assessments, citations, figures, required limitations, writing rules and tracked-file confidentiality), and `wordcount_7_5.py`.

Structure: title page, contents, abstract; 1 Introduction (with a short verified literature review); 2 Research questions and hypotheses; 3 Data and methodology; 4 Results; 5 Discussion; 6 Limitations; 7 Conclusion and future research; acknowledgments and AI assistance; references; Appendices A (variables), B (sources and provenance), C (schools and samples), D (cleaning and validation), E (model specifications), F (supplementary results), G (diagnostics and robustness), H (departures from the plan, timing, design limitations) and I (supplementary figures). It reuses ten existing validated figures without changing them. The pre-7.5 drafts are preserved unchanged in the git-ignored `data/processed/synthesis/research_report/drafts_pre_7_5/`.

## 7. Executive summary (Section 7.6)

The executive summary lives in the git-ignored folder `data/processed/synthesis/research_report/executive_summary/` and is never committed, because it states restricted results. It consists of `executive_summary_local.md` (editable source), `render_exec_summary_7_6.py` (which reuses the Section 7.5 staging, Chrome PDF and Word conversion steps) and the rendered PDF and Word files.

It is a standalone two-page summary of about 650 words for readers without a statistics background: research question and motivation; scope (59 schools, five divisions, two sports, four seasons); data and method in plain terms; four findings (the football association and its practical size, the inconclusive basketball and academic results, and the sign change under demographic controls); limitations; and conclusion. It has no separate AI assistance acknowledgment; that acknowledgment is kept in the final report and the project README. It reuses one validated figure (F6.2-03) without changing it. All numbers are taken from the final report and the approved Section 7.1 assessments; no analysis was rerun.
