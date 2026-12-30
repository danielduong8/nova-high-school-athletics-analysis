# 1. Introduction

## 1.1 Background

High school sports are one of the most public parts of school life. Varsity teams represent their schools every season, their records are published, and people often read those records as a reflection of the school itself. Because every public high school in a region plays under the same state athletic association, win-loss records also give a rough common yardstick for comparing schools that serve very different students.

Those differences in students include differences in economic circumstances. When they are large, it is natural to ask whether they show up outside the classroom too, including on the field and the court. There are many plausible reasons a school's athletic record could be linked to the economic situation of its students: how much time and money families can put into sports, whether students played before high school, facilities, coaching stability, and the academic and demographic makeup of the school. I do not measure or test any of these mechanisms. I mention them only to explain why the relationship between socioeconomic conditions and athletic outcomes is worth describing with data.

[PLACEHOLDER: LITERATURE. A short review of published research on socioeconomic status and high school athletic participation and success will be added before the report is final. No literature has been verified for this project yet, so none is cited here. See `10_references.md` §R.4.]

## 1.2 Why Northern Virginia

I studied the 59 traditional public high schools in five neighboring Northern Virginia school divisions: Fairfax County, Loudoun County, Prince William County, Arlington County and Alexandria City.

This question is personal for me. Having attended a predominantly low-income high school in Fairfax County, I observed differences in resources and opportunities between neighboring schools. This project is my attempt to examine those disparities using statistical analysis and publicly available data.

The region also works well as a research setting:
1. **Same rules, same data.** All 59 schools belong to the Virginia High School League (VHSL), so their teams compete under one set of rules. All of them report the same measures to the Virginia Department of Education (VDOE), including enrollment, the number of economically disadvantaged students, graduation rates and Standards of Learning (SOL) test results. That makes it possible to compare schools using consistent definitions.
2. **A wide socioeconomic range.** Across the study's school-years, the share of students reported as economically disadvantaged covers most of the range from 0 to 100 percent (`reports/feature_engineering.md` §4). Schools at very different points of that range sit in the same divisions, and teams from the same division play each other in shared athletic districts.
3. **A complete population.** I did not sample schools. The study includes every eligible traditional public high school in the five divisions (§3.2), and I can follow each one across four years using stable federal and state identifiers.
4. **A mix of school types.** The region has very large and smaller schools, a one-school city division, and a regional selective magnet school, Thomas Jefferson High School for Science and Technology. I handle these cases explicitly (§3.2.3) instead of assuming all schools are alike.

## 1.3 Why economic disadvantage is the main variable

My main explanatory variable is each school's economically disadvantaged (ED) share: the percentage of its students that VDOE classifies as economically disadvantaged. The research plan lists it as an essential variable, and I made it the focus for three reasons:
- **It describes the school's own students.** Census income and poverty numbers describe everyone living in a county or school district, not the students at a particular school. VDOE reports the ED share for each school, every year, from the same data collection as enrollment.
- **It is complete.** It is published for all 59 schools in all four years, so the main variable has no missing values (`reports/feature_engineering.md` §4).
- **It matches the hypotheses.** The first and third hypotheses are about economic disadvantage directly (Chapter 2).

The ED share is an administrative classification, not a direct measure of family income. Its reported values also jump sharply in some divisions and years during the study period, and the reason is still unconfirmed. I kept the reported values, flagged the affected rows and tested how much they matter (§3.6.3 and §3.9). I use Census income and poverty data only as background context, never as a replacement for the school-level measure.

## 1.4 Why football and boys' basketball

I chose football and boys' basketball because they are two prominent high school team sports with different roster sizes, team structures and resource requirements. Studying both lets me check whether a relationship I see in one sport also shows up in the other. I do not measure those differences in rosters, structure or resources directly, and I do not test them.

The two sports also have practical advantages. Almost every school in the study fields both teams (§3.4), and I could compile complete season records for both from sources that allow automated collection (§3.5). Their seasons are built differently, too. Football has about ten regular-season games and no district tournament. Basketball seasons are roughly twice as long and include district tournaments (`reports/feature_engineering.md` §2). For that reason I analyse each sport separately, and I add one combined model that tests whether the ED relationship differs between them (§3.8.8). The results describe these two sports only, not high school athletics in general.

## 1.5 Academic, demographic and institutional characteristics

Economic disadvantage does not vary on its own. Schools with different ED shares can also differ in academic results, racial and ethnic composition, and size. My exploratory analysis found that the ED share, the Hispanic share and the academic measures overlap substantially in these schools (`reports/multiple_linear_regression.md` §7). So I looked at how the ED relationship changes when I account for these other characteristics. This does two things:
- it tests the second hypothesis, which is about academic performance;
- it shows whether the ED relationship is separate from school size (the third hypothesis) and how it changes once other overlapping characteristics are held constant.

Holding a characteristic constant in a regression does not isolate a cause. Some of these characteristics may themselves be connected to students' economic circumstances, so adding them changes the question the model answers rather than fixing the answer (§3.8.4 and §3.10).

## 1.6 Why this matters

The study connects to three broader conversations:
- **Education.** Sports programs are part of what public school divisions offer students. Looking at how competitive success is spread across schools with different student populations adds a non-academic angle to comparisons between high schools.
- **Athletic opportunity.** Winning is not the same as having the chance to play, but patterns in win percentages can point to places where access to athletic opportunity deserves a closer look. I do not measure participation itself; the research plan listed it as optional.
- **Socioeconomic disparities.** The study documents whether school-level economic disadvantage is linked to one visible, publicly recorded outcome, in a region where neighboring schools differ a lot economically.

This is an observational study. It can describe relationships and how sturdy they are, but it cannot say why they exist or what would change them. The goal is to inform questions, not to recommend policy.

## 1.7 Purpose and contribution

My goal is to describe how socioeconomic conditions, school demographics and academic performance relate to the athletic success of Northern Virginia public high schools in football and boys' basketball from 2021-22 to 2024-25, and to evaluate the three hypotheses from my research plan.

The contributions are practical:
1. **A verified school-level dataset.** I linked public education data (VDOE and the National Center for Education Statistics), Census area estimates and season records from permitted third-party sources for every eligible school, with documented identifiers, flags and sources.
2. **A transparent analysis.** Exploratory analysis comes first, followed by a pre-planned sequence of regression models, standard errors that account for repeated observations of the same schools, and a large set of robustness checks.
3. **Open handling of data problems.** I flagged and tested shifts in the ED measure, partial or conflicting athletic records, and unusual schools instead of quietly correcting them.
4. **Reproducibility.** The analysis lives in a version-controlled repository with notebooks and validation checks. Data whose redistribution permission is unresolved stay local.

## 1.8 How the report is organized

Chapter 2 states the research question and the three original hypotheses and separates them from the exploratory analyses. Chapter 3 covers the schools, data sources, variables, data preparation, statistical methods, robustness checks, and the study's limitations and departures from the research plan. [PLACEHOLDER: a sentence on Chapters 4 to 7 (results, discussion, limitations and conclusion) once they are written in Sections 7.3 to 7.5.]
