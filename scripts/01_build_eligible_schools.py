"""
Step 1 - Build the eligible high-school frame for Section 2.4.

Inputs  (read-only, never modified):
    data/raw/school_directory.xls          NCES ELSI export (xlsx bytes despite .xls name)
    data/raw/school_total_enrollment.csv   VDOE fall membership by school

Output:
    data/raw/athletic_sources/eligible_schools.csv

Eligibility rule (research plan: "traditional public high schools"; exclude
private, alternative and schools without comparable athletic programs):
    1. NCES agency is one of the five study divisions;
    2. school offers grade 12 in at least one study year;
    3. NCES School Type is "1-Regular school" (drops alternative, special-ed,
       career/technical centres, adult high school);
    4. the school is not one of the small regular-type programs listed in
       MANUAL_EXCLUSIONS below, which are not VHSL athletic members (their
       students compete for their base school).
Each row also records, per school year, whether the school was open (NCES
Start-of-Year Status) and the VDOE enrollment, so later steps can tell
"school not open yet" apart from "missing data".
"""

from __future__ import annotations

import pandas as pd

from athletics_common import (
    DIVISIONS, ELIGIBLE_SCHOOLS_CSV, NCES_DIRECTORY, SCHOOL_YEARS, SOURCES_DIR,
    VDOE_ENROLLMENT,
)

NCES_YEARS = {"2021-2022": "2021-22", "2022-2023": "2022-23",
              "2023-2024": "2023-24", "2024-2025": "2024-25"}

# Regular-type schools that are NOT eligible, with the documented reason.
MANUAL_EXCLUSIONS = {
    "ARLINGTON COMMUNITY HIGH": "Alternative/continuation program for adult and "
                                "older students; not a VHSL athletic member.",
    "W.O. ROBEY HIGH": "Specialized small program (≈20-60 students in grades 9-12); "
                       "not a VHSL athletic member; students compete for base schools.",
}


def load_nces() -> pd.DataFrame:
    # Header row is the 7th row of the ELSI export; everything read as text so IDs keep leading zeros.
    df = pd.read_excel(NCES_DIRECTORY, engine="openpyxl", header=6, dtype=str)
    df.columns = [c.strip() for c in df.columns]
    return df


def main() -> None:
    SOURCES_DIR.mkdir(parents=True, exist_ok=True)
    nces = load_nces()

    agency_cols = [f"Agency Name [Public School] {NCES_YEARS[y]}" for y in SCHOOL_YEARS]
    grade_cols = [f"Highest Grade Offered [Public School] {NCES_YEARS[y]}" for y in SCHOOL_YEARS]

    def division_of(row) -> str | None:
        for c in agency_cols:
            v = str(row[c])
            for prefix, label in DIVISIONS.items():
                if v.startswith(prefix):
                    return label
        return None

    nces["school_division"] = nces.apply(division_of, axis=1)
    nova = nces[nces["school_division"].notna()].copy()
    offers_12 = nova[grade_cols].apply(lambda r: any(str(v).strip() == "12th Grade" for v in r), axis=1)
    nova = nova[offers_12]

    latest_type = nova["School Type [Public School] 2024-25"].fillna("")
    nova["eligible"] = latest_type.str.startswith("1-Regular")
    nova["exclusion_reason"] = ""
    nova.loc[~nova["eligible"], "exclusion_reason"] = "NCES school type: " + latest_type[~nova["eligible"]]
    for name, reason in MANUAL_EXCLUSIONS.items():
        m = nova["School Name"].str.upper() == name
        nova.loc[m, "eligible"] = False
        nova.loc[m, "exclusion_reason"] = reason

    # --- VDOE enrollment: canonical school names + state school number ------------------
    vdoe = pd.read_csv(VDOE_ENROLLMENT, dtype=str)
    vdoe["Division Name"] = vdoe["Division Name"].str.strip()
    vdoe["School Name"] = vdoe["School Name"].str.strip()
    vdoe = vdoe[vdoe["Division Name"].isin(DIVISIONS.values())]
    vdoe["school_number"] = vdoe["School Number"].astype(float).astype(int)
    vdoe["enroll"] = pd.to_numeric(vdoe["Total Count"].str.replace(",", ""), errors="coerce")

    rows = []
    for _, r in nova.iterrows():
        state_id = next((r[f"State School ID [Public School] {NCES_YEARS[y]}"]
                         for y in reversed(SCHOOL_YEARS)
                         if str(r[f"State School ID [Public School] {NCES_YEARS[y]}"]).startswith("VA-")), None)
        # NCES state ID "VA-029-0291460" = division 029 + (division 029 || school 1460)
        _, div_part, sch_part = state_id.split("-")
        div_num = int(div_part)
        sch_num = int(sch_part[3:])
        match = vdoe[(vdoe["Division Number"].astype(int) == div_num) & (vdoe["school_number"] == sch_num)]
        # VDOE renamed "Alexandria City High School" -> "Alexandria City High"; take the most recent name
        vdoe_name = (match.sort_values("School Year")["School Name"].iloc[-1]
                     if len(match) else str(r["School Name"]).title())
        out = {
            "school_name": vdoe_name,
            "school_division": r["school_division"],
            "nces_school_id": r["School ID (12-digit) - NCES Assigned [Public School] Latest available year"],
            "state_school_id": state_id,
            "vdoe_division_number": div_num,
            "vdoe_school_number": sch_num,
            "nces_school_name": r["School Name"],
            "nces_school_type_2024_25": r["School Type [Public School] 2024-25"],
            "eligible": bool(r["eligible"]),
            "exclusion_reason": r["exclusion_reason"],
            "id_match_method": "NCES state school ID -> VDOE division+school number" if len(match) else "unmatched",
        }
        for y in SCHOOL_YEARS:
            status = str(r[f"Start of Year Status [Public School] {NCES_YEARS[y]}"])
            out[f"nces_status_{y}"] = status
            out[f"open_{y}"] = status.startswith(("1-", "3-", "4-", "5-", "8-"))  # open/new/added/changed/reopened
            e = match.loc[match["School Year"] == y, "enroll"]
            out[f"vdoe_enrollment_{y}"] = int(e.iloc[0]) if len(e) and pd.notna(e.iloc[0]) else None
        rows.append(out)

    frame = pd.DataFrame(rows).sort_values(["eligible", "school_division", "school_name"],
                                           ascending=[False, True, True])
    frame.to_csv(ELIGIBLE_SCHOOLS_CSV, index=False)
    elig = frame[frame["eligible"]]
    print(f"Wrote {ELIGIBLE_SCHOOLS_CSV.relative_to(ELIGIBLE_SCHOOLS_CSV.parents[3])}")
    print(f"Grade-12 schools in study divisions: {len(frame)}; eligible: {len(elig)}")
    print(elig.groupby("school_division").size().to_string())
    print("Unmatched to VDOE:", (elig["id_match_method"] == "unmatched").sum())


if __name__ == "__main__":
    main()
