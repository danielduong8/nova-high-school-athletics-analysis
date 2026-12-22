"""Parse the Hatfield Sports VHSL football PDFs (downloaded by script 06) into tidy CSVs.

Inputs (data/raw/athletic_sources/hatfield/pdf/, retrieved by 06_collect_hatfield_football.py):
  {Y}-Weekly-Top-20-Rankings.pdf  final (Week 12) VHSL ratings table, one table per region:
                                  team, VHSL W-L-T, district W-L-T, rating, group (class+region), district.
                                  Every region lists < 20 teams, so the "top 20" cap never truncates a region
                                  (checked below: max teams per region is reported).
  {Y}-Weekly-Ratings.pdf          the same final ratings with game-by-game W/L tokens; used only as an
                                  independent second extraction of W-L-T and to count forfeit markers ("*").
  {Y}_VHSL_Football_Playoffs.pdf  region and state brackets: seed, team, regular-season record, score.

Outputs (data/raw/athletic_sources/hatfield/):
  hatfield_football_regular_season.csv  every team row in the Top-20 report (all of Virginia)
  hatfield_football_ratings_rows.csv    every team row parsed from the Weekly-Ratings report
  hatfield_football_playoff_games.csv   every bracket game reconstructed from the playoff PDFs
  hatfield_football_parse_issues.csv    anything that did not parse or did not reconcile

Only facts (names, counts, scores) are extracted. The PDFs themselves are not redistributed.
School-name mapping to the 59 study schools happens in 04_build_athletic_dataset.py via FOOTBALL_ALIASES.
"""
from __future__ import annotations

import re
from pathlib import Path

import pandas as pd
from pypdf import PdfReader

from athletics_common import SOURCES_DIR

HATFIELD_DIR = SOURCES_DIR / "hatfield"
PDF_DIR = HATFIELD_DIR / "pdf"
SEASONS = {2021: "2021-2022", 2022: "2022-2023", 2023: "2023-2024", 2024: "2024-2025"}
BASE_URL = "https://matthewhatfield.com/Football/"

TOP20_ROW = re.compile(
    r"^(?P<name>.+?) (?P<w>\d+) (?P<l>\d+) (?P<t>\d+) (?P<dw>\d+) (?P<dl>\d+) (?P<dt>\d+) "
    r"(?P<rating>\d+\.\d+) (?P<group>[1-6][A-D]) (?P<district>.+)$"
)
TOP20_NUMS_ONLY = re.compile(r"^\d+ \d+ \d+ \d+ \d+ \d+ \d+\.\d+ [1-6][A-D] .+$")
TOP20_SKIP = re.compile(r"High School|VHSL|Group Region|Updated on|Top Twenty|Virginia High")
# Weekly-Ratings lines: optional glued power-points prefix from the previous line, name, W L T dW dL dT,
# then the points/rating block glued to dT.
RATINGS_ROW = re.compile(
    r"^\d*(?P<name>[A-Za-z][^\d]*?) (?P<w>\d+) (?P<l>\d+) (?P<t>\d+) (?P<dw>\d+) (?P<dl>\d+) (?P<dt>\d)"
    r"(?P<rest>\d+\.\d.*)$"
)
ENTRY = re.compile(
    r"^(?:(?P<prefix>[0-9A-Z]{2}) )?#(?P<seed>\d+) (?P<team>.+?)"
    r"(?: \((?P<w>\d+)-(?P<l>\d+)(?:-(?P<t>\d+))?\))?$"
)
SCORE = re.compile(r"^(?P<pts>\d+)(?:\s+\[(?P<ot>\d?OT)\])?$")
REGION_HEAD = re.compile(r"^Class (?P<cls>[1-6]), Region (?P<reg>[A-D]):")
STATE_HEAD = re.compile(r"^Class (?P<cls>[1-6]) State (?P<rnd>Semifinals|Championship):")


def parse_top20(year: int, issues: list) -> pd.DataFrame:
    path = PDF_DIR / f"{year}-Weekly-Top-20-Rankings.pdf"
    rows, region, pending_name = [], None, None
    for page_no, page in enumerate(PdfReader(path).pages, start=1):
        for raw in page.extract_text().splitlines():
            ln = raw.strip()
            m = re.match(r"^Region ([1-6][A-D])$", ln)
            if m:
                region, pending_name = m.group(1), None
                continue
            m = TOP20_ROW.match(ln)
            if m is None and pending_name and TOP20_NUMS_ONLY.match(ln):
                # The 2023 export wraps some long names onto their own line.
                m = TOP20_ROW.match(f"{pending_name} {ln}")
            if m and re.match(r"^(\d|#Ineligible)", m["name"]):
                # Text extraction separated names from numbers on this page (2023 Region 3A only);
                # the pairing cannot be trusted, so the row is skipped and logged, never guessed.
                issues.append({"school_year": SEASONS[year], "file": path.name, "issue": "garbled_row_skipped",
                               "detail": f"p{page_no} region {region}: {ln}"})
                pending_name = None
                continue
            if m:
                d = m.groupdict()
                name = d["name"].strip()
                ineligible = name.startswith("#")
                rows.append({
                    "season_start": year, "school_year": SEASONS[year], "page": page_no,
                    "region_table": region, "team": name.lstrip("# ").strip(),
                    "playoff_ineligible_marker": int(ineligible),
                    "wins": int(d["w"]), "losses": int(d["l"]), "ties": int(d["t"]),
                    "district_wins": int(d["dw"]), "district_losses": int(d["dl"]),
                    "district_ties": int(d["dt"]), "rating": float(d["rating"]),
                    "group": d["group"], "district": d["district"].strip(),
                })
                pending_name = None
            elif ln and not TOP20_SKIP.search(ln):
                pending_name = ln
    df = pd.DataFrame(rows)
    bad = df[df["group"] != df["region_table"]]
    for _, r in bad.iterrows():
        issues.append({"school_year": SEASONS[year], "file": path.name, "issue": "group_differs_from_region_table",
                       "detail": f"{r.team}: table {r.region_table}, group {r.group}"})
    return df


def parse_ratings(year: int, issues: list) -> pd.DataFrame:
    path = PDF_DIR / f"{year}-Weekly-Ratings.pdf"
    rows = []
    for page_no, page in enumerate(PdfReader(path).pages, start=1):
        for raw in page.extract_text().splitlines():
            m = RATINGS_ROW.match(raw.strip())
            if not m:
                continue
            d = m.groupdict()
            rows.append({
                "season_start": year, "school_year": SEASONS[year], "page": page_no,
                "team": d["name"].strip(), "wins": int(d["w"]), "losses": int(d["l"]), "ties": int(d["t"]),
                "district_wins": int(d["dw"]), "district_losses": int(d["dl"]), "district_ties": int(d["dt"]),
                "forfeit_markers": d["rest"].count("*"),
            })
    return pd.DataFrame(rows)


def _tokens(page) -> list[tuple[float, float, str]]:
    out: list[tuple[float, float, str]] = []

    def visit(text, cm, tm, font, size):
        if text.strip():
            out.append((round(tm[4], 1), round(tm[5], 1), text.strip()))

    page.extract_text(visitor_text=visit)
    return out


def parse_playoffs(year: int, issues: list) -> pd.DataFrame:
    """Rebuild bracket games from positioned text.

    Layout (every year, every class): one page of four region brackets, then one page with state
    semifinals and final. Inside a block, each column is one round; entries in a column pair up
    top-to-bottom into games; a score token sits on the same baseline to the right of the entry.
    The winner is the higher score and must reappear in the next column (checked).
    """
    path = PDF_DIR / f"{year}_VHSL_Football_Playoffs.pdf"
    games = []
    for page_no, page in enumerate(PdfReader(path).pages, start=1):
        toks = _tokens(page)
        heads = []
        for x, y, t in toks:
            m = REGION_HEAD.match(t)
            if m:
                heads.append((y, f"region_{m['cls']}{m['reg']}", int(m["cls"]), m["reg"]))
            m = STATE_HEAD.match(t)
            if m:
                heads.append((y, "state_semifinal" if m["rnd"] == "Semifinals" else "state_final",
                              int(m["cls"]), None))
        if not heads:
            continue
        heads.sort(key=lambda h: -h[0])
        entries = [(x, y, t) for x, y, t in toks if ENTRY.match(t)]
        scores = [(x, y, t) for x, y, t in toks if SCORE.match(t)]
        notes = [t for x, y, t in toks if re.search(r"withdraw|forfeit|advances|covid", t, re.I)]

        state_page = any(h[1].startswith("state") for h in heads)

        def block_of(y):
            if state_page:
                # Semifinal and championship headers sit side by side, so blocks cannot be split by
                # height: the whole page is one block, column 1 = semifinals, column 2 = final.
                return (0, "state", heads[0][2], None)
            above = [h for h in heads if h[0] > y]
            return above[-1] if above else None

        blocks: dict = {}
        for x, y, t in entries:
            b = block_of(y)
            if b is None:
                continue
            m = ENTRY.match(t)
            sc = [(sx, st) for sx, sy, st in scores if abs(sy - y) < 1.0 and 0 < sx - x < 140]
            sc.sort()
            pts = int(SCORE.match(sc[0][1])["pts"]) if sc else None
            ot = SCORE.match(sc[0][1])["ot"] if sc else None
            blocks.setdefault(b, []).append({
                "x": x, "y": y, "seed": int(m["seed"]), "team": m["team"].strip(),
                "rec": None if m["w"] is None else (int(m["w"]), int(m["l"]), int(m["t"] or 0)),
                "pts": pts, "ot": ot,
            })
        # State semifinal + final share one page: semifinal entries sit under the semifinal header,
        # final entries under the championship header, so each is its own block of one column.
        for (hy, label, cls, reg), ents in blocks.items():
            cols = sorted({round(e["x"] / 20) for e in ents})
            by_col = {c: sorted([e for e in ents if round(e["x"] / 20) == c], key=lambda e: -e["y"]) for c in cols}
            for ci, c in enumerate(cols):
                col = by_col[c]
                if len(col) % 2:
                    if not (ci == len(cols) - 1 and len(col) == 1):  # lone champion box
                        issues.append({"school_year": SEASONS[year], "file": path.name, "issue": "odd_column",
                                       "detail": f"p{page_no} {label} col{ci}: {[e['team'] for e in col]}"})
                    continue
                round_name = (("state_semifinal", "state_final")[ci] if label == "state"
                              else f"region_round_{ci + 1}")
                nxt = {e["team"] for e in by_col[cols[ci + 1]]} if ci + 1 < len(cols) else set()
                for a, b in zip(col[0::2], col[1::2]):
                    winner, status = None, "played"
                    if a["pts"] is not None and b["pts"] is not None and a["pts"] != b["pts"]:
                        winner = a["team"] if a["pts"] > b["pts"] else b["team"]
                        if nxt and winner not in nxt:
                            issues.append({"school_year": SEASONS[year], "file": path.name,
                                           "issue": "winner_not_in_next_round",
                                           "detail": f"{label} {round_name}: {winner}"})
                    else:
                        adv = [e["team"] for e in (a, b) if e["team"] in nxt]
                        winner = adv[0] if len(adv) == 1 else None
                        status = "not_played_advanced_without_score" if winner else "unresolved"
                        if status == "unresolved" and round_name != "state_final":
                            issues.append({"school_year": SEASONS[year], "file": path.name,
                                           "issue": "unresolved_game", "detail": f"{label} {round_name}: "
                                           f"{a['team']} {a['pts']} - {b['team']} {b['pts']}"})
                    games.append({
                        "season_start": year, "school_year": SEASONS[year], "page": page_no,
                        "vhsl_class": cls, "vhsl_region": reg, "round": round_name,
                        "team_a": a["team"], "seed_a": a["seed"], "pts_a": a["pts"],
                        "team_b": b["team"], "seed_b": b["seed"], "pts_b": b["pts"],
                        "overtime": a["ot"] or b["ot"] or "", "winner": winner, "game_status": status,
                        "page_notes": " | ".join(notes),
                        "reg_record_a": "" if a["rec"] is None else "-".join(map(str, a["rec"])),
                        "reg_record_b": "" if b["rec"] is None else "-".join(map(str, b["rec"])),
                        "source_url": BASE_URL + path.name,
                    })
    return pd.DataFrame(games)


def main() -> None:
    issues: list[dict] = []
    top, rat, po = [], [], []
    for year in SEASONS:
        t = parse_top20(year, issues)
        r = parse_ratings(year, issues)
        p = parse_playoffs(year, issues)
        print(f"{year}: top20 rows {len(t)} (max per region {t.groupby('region_table').size().max()}), "
              f"ratings rows {len(r)}, playoff games {len(p)}")
        top.append(t), rat.append(r), po.append(p)
    top_df, rat_df, po_df = pd.concat(top), pd.concat(rat), pd.concat(po)

    # Second-extraction check: Top-20 W-L-T vs Weekly-Ratings W-L-T for the same team-season.
    merged = top_df.merge(rat_df, on=["school_year", "team"], how="left", suffixes=("", "_ratings"))
    for _, r in merged.iterrows():
        if pd.isna(r["wins_ratings"]):
            issues.append({"school_year": r.school_year, "file": "Weekly-Ratings", "issue": "team_not_in_ratings",
                           "detail": r.team})
        elif (r.wins, r.losses, r.ties, r.district_wins, r.district_losses) != (
                r.wins_ratings, r.losses_ratings, r.ties_ratings, r.district_wins_ratings, r.district_losses_ratings):
            issues.append({"school_year": r.school_year, "file": "Weekly-Ratings", "issue": "record_differs",
                           "detail": f"{r.team}: top20 {r.wins}-{r.losses}-{r.ties}, ratings "
                                     f"{int(r.wins_ratings)}-{int(r.losses_ratings)}-{int(r.ties_ratings)}"})
    top_df = top_df.merge(rat_df[["school_year", "team", "forfeit_markers"]], on=["school_year", "team"], how="left")

    top_df.to_csv(HATFIELD_DIR / "hatfield_football_regular_season.csv", index=False)
    rat_df.to_csv(HATFIELD_DIR / "hatfield_football_ratings_rows.csv", index=False)
    po_df.to_csv(HATFIELD_DIR / "hatfield_football_playoff_games.csv", index=False)
    pd.DataFrame(issues, columns=["school_year", "file", "issue", "detail"]).to_csv(
        HATFIELD_DIR / "hatfield_football_parse_issues.csv", index=False)
    print(f"issues: {len(issues)}")
    if issues:
        print(pd.DataFrame(issues).groupby("issue").size())


if __name__ == "__main__":
    main()
