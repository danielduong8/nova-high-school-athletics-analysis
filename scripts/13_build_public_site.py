"""
Step 13 (Section 8.3) - Build the public portfolio website (GitHub Pages, served from docs/).

Starts from the complete Section 6.8 dashboard (data/processed/visualization/dashboard/research_dashboard_local.html)
and changes only what the public version cannot carry. It writes everything to the git-ignored folder

    data/processed/public_site_preview/
        index.html                     landing page (links to the dashboard, gallery, report, summary and GitHub)
        dashboard/index.html           the seven-page dashboard
        gallery.html                   all 33 Phase 6 figures
        figures/                       PNG, SVG and PDF of each figure (copied unchanged)
        reports/                       public PDFs of the research report and executive summary

What changes from the local dashboard (everything else is byte-for-byte the same code and data):
    * Fairfax County attendance-boundary geometry is removed (the county's GIS terms allow reproduction for internal
      or personal use only). Each Fairfax profile points to the official FCPS Boundary Locator instead.
    * Banner, footer, distribution notes and source-status labels describe the public edition instead of the local one.
    * Figure links point to the copied figures.
    * --public-figures: the 19 Section 6.1, 6.2 and 6.4 figures are re-drawn without the footer sentence "Local research
      figure: not for publication." (the accessibility standard keeps it only until public release is approved). The
      figure cells of notebook 04 run in a temporary copy of the project, so no local output is touched and no model is
      refit; every other character of each figure is unchanged.
No model is refit and no dataset is read: the payload is taken from the validated local page, and re-rendering the
unchanged payload is checked to reproduce that page exactly before any change is made.

Usage (from the repository root):
    python scripts/13_build_public_site.py              # dashboard, gallery, landing page, executive summary
    python scripts/13_build_public_site.py --report     # also re-render the public research report PDF (WSL + Windows Chrome)
    python scripts/13_build_public_site.py --public-figures   # also re-draw the 19 labelled figures (about 3 minutes)
    python scripts/13_build_public_site.py --publish    # finally, copy the preview into the tracked docs/ folder
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import html
import json
import os
import shutil
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "notebooks"))
from nova_dashboard import build  # noqa: E402

VIS = ROOT / "data/processed/visualization"
SRC_PAGE = VIS / "dashboard/research_dashboard_local.html"
SYN = ROOT / "data/processed/synthesis/research_report"
OUT = ROOT / "data/processed/public_site_preview"

REPO_URL = "https://github.com/danielduong8/nova-high-school-athletics-analysis"
LOCATOR = "boundary.fcps.edu/boundary/"
REPORT_PDF = "Duong_NoVA_Athletics_Research_Report.pdf"
SUMMARY_PDF = "Duong_NoVA_Athletics_Executive_Summary.pdf"

BANNER = ("Public portfolio edition. School-season values come from public VDOE reports and from season records compiled from "
          "public game results; no source files or bulk datasets are included. Results are associations, not causes.")
FOOTER = ("Sources: NCES Common Core of Data; U.S. Census Bureau SAIPE, ACS 2020-2024 5-year tract estimates and 2024 cartographic "
          "school-district boundaries; Virginia Department of Education, School Quality Profiles (used for non-commercial purposes); "
          "season records compiled from NOVA Hoops (boys' basketball) and Hatfield Sports (football). Independent undergraduate "
          "research project, not affiliated with or endorsed by any school, school division or university. Code: " + REPO_URL)
DISTRIBUTION = [
    "This public edition shows season-level values for each school: economic disadvantage, graduation and test results from the "
    "Virginia Department of Education, enrollment and locations from NCES, Census area and tract estimates, and each team's "
    "season record and win percentage.",
    "It does not include the source files, game logs, ratings tables, downloaded pages or the analysis datasets. Nothing on the page "
    "can be downloaded as a data file.",
    "Fairfax County's attendance-area layer may be reproduced for internal or personal use only, so it is not drawn here. Each "
    "Fairfax school profile points to the official FCPS Boundary Locator (" + LOCATOR + ") instead.",
    "The page makes no network request: Plotly.js is inlined, a Content-Security-Policy forbids all connections, and the map has "
    "no tile service. Saved views stay in this browser's local storage and hold filter choices only.",
]
DATA_STATUS = "public reports; shown as school-season values with attribution, source files not redistributed"
QUAL_LOCAL = "Public portfolio edition: school-season values are shown with source attribution; source files are not included."
L19_RESPONSE = ("source files, bulk game data and the analysis datasets are not redistributed; the public site shows "
                "school-season values with attribution")
BND_NONE = ("Fairfax County's attendance-area map layer may be reproduced for internal or personal use only, so it is not drawn "
            "in this public edition. Look up this school's 2026-27 attendance area with the official FCPS Boundary Locator at "
            + LOCATOR + ".")
BND_SOURCE = ("Official lookup: FCPS Boundary Locator (" + LOCATOR + "), school year 2026-27, which is after the study period.")

MAP_REPLACEMENTS = [  # exact substrings inside the embedded Section 6.6 page; each must occur at least once
    ('"contains_restricted_data":true', '"contains_restricted_data":false'),
    ("Local research version: contains restricted VDOE and athletic data. Keep on this computer; do not publish, upload or share.",
     "Public portfolio edition."),
    ('"Local research figure: not for publication."', '"Public portfolio edition: school-season values shown with source attribution."'),
    ("restricted: redistribution permission unresolved", "public reports, shown with attribution"),
]


def split_page(page_html: str):
    """Recover (payload, Plotly.js) from a page written by build.render_page; checks that re-rendering is exact."""
    tpl = (build.WEB / "dashboard_template.html").read_text(encoding="utf-8")
    pre, post = tpl.split("__PAGE_TITLE__")
    title = page_html[len(pre):page_html.index(post[:40], len(pre))]
    page = (tpl.replace("__PAGE_TITLE__", title).replace("__STYLES__", (build.WEB / "dashboard.css").read_text(encoding="utf-8"))
            .replace("__APP_JS__", build.app_js()))
    head, tail = page.split("__PLOTLY_JS__")
    head2, tail2 = tail.split("__PAYLOAD__")
    i = page_html.index(head2, len(head))
    plotly = page_html[len(head):i]
    P = json.loads(page_html[i + len(head2): len(page_html) - len(tail2)])
    if build.render_page(P, plotly) != page_html:
        raise SystemExit("the local dashboard cannot be reproduced from its payload; stop")
    return P, plotly


def public_payload(P: dict, plotly: str) -> dict:
    Q = copy.deepcopy(P)
    m = Q["meta"]
    m.update(banner=BANNER, footer=FOOTER, confidentiality=DISTRIBUTION, contains_restricted_data=False, edition="public_portfolio",
             unavailable_page_text="This page is not part of this edition.")
    # "variant" stays "local": the page uses it to switch on the full feature set (guided tour and all seven pages)
    T = Q["text"]
    T["qualifications"]["local"] = QUAL_LOCAL
    for step in T["tour"]:
        for k in ("text", "narrow_text"):
            if k in step:
                step[k] = step[k].replace("on this computer only", "in this browser only")
    for s in T["data_sources"]:
        if s["status"].startswith("restricted"):
            s["status"] = DATA_STATUS
        s["data"] = s["data"].replace("(local version only, not used in any analysis)", "(not used in any analysis)")
    for lim in Q["data"]["limitations"]:
        if lim.get("modeling_response") == "all numerical outputs git-ignored; method-only reports":
            lim["modeling_response"] = L19_RESPONSE
    # Fairfax attendance geometry: removed; the profile names the official lookup instead
    A = Q["data"]["attendance"]
    for sid in list(A["schools"]):
        A["none"][sid] = BND_NONE
    A["schools"] = {}
    A["text"]["source"] = BND_SOURCE
    # figures: the copies sit in ../figures/ next to the dashboard folder
    for f in Q["figures"]:
        for k in ("png", "svg", "pdf"):
            if f.get(k):
                f[k] = "../figures/" + Path(f[k]).name
    # embedded map page
    t = Q["map"]["template"]
    for a, b in MAP_REPLACEMENTS:
        if a not in t:
            raise SystemExit(f"map text not found: {a[:60]}")
        t = t.replace(a, b)
    Q["map"]["template"] = t
    Q["map"]["sha256"] = hashlib.sha256(t.replace(Q["map"]["plotly_marker"], plotly).encode("utf-8")).hexdigest()
    return Q


def copy_figures(Q: dict, P: dict):
    dst = OUT / "figures"
    dst.mkdir(parents=True, exist_ok=True)
    for f in P["figures"]:
        for k in ("png", "svg", "pdf"):
            if f.get(k):
                shutil.copy2((VIS / "dashboard" / f[k]).resolve(), dst / Path(f[k]).name)


CSS = """body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;margin:0;color:#1a2633;background:#f6f8fa;line-height:1.5}
header{background:#1f2d3d;color:#fff;padding:28px 24px}header h1{margin:0 0 6px;font-size:1.6rem}header p{margin:0;opacity:.9}
main{max-width:1080px;margin:0 auto;padding:24px}a{color:#0b5e61}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px}
.card{background:#fff;border:1px solid #d0d7de;border-radius:10px;padding:18px}.card h2{font-size:1.1rem;margin:0 0 6px}.card p{margin:0 0 10px}
.btn{display:inline-block;background:#0b5e61;color:#fff;text-decoration:none;padding:9px 14px;border-radius:8px;font-weight:600}
.note{font-size:.92rem;color:#444}figure{background:#fff;border:1px solid #d0d7de;border-radius:10px;margin:0 0 22px;padding:14px}
figure img{width:100%;height:auto}figcaption{font-size:.95rem}h2.sec{margin-top:30px;border-bottom:1px solid #d0d7de;padding-bottom:4px}
nav.top a{color:#fff;margin-right:16px}"""


def page(title, body):
    return (f'<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            f"<title>{html.escape(title)}</title><style>{CSS}</style></head><body>{body}</body></html>\n")


def landing():
    nav = f'<nav class="top"><a href="index.html">Home</a><a href="dashboard/index.html">Dashboard</a><a href="gallery.html">Figures</a><a href="{REPO_URL}">GitHub</a></nav>'
    body = (f"<header>{nav}<h1>Socioeconomic Disparities in Northern Virginia High School Athletics</h1>"
            "<p>An independent undergraduate research project: how a school's economic, academic and demographic makeup relates to its "
            "football and boys' basketball records at 59 Northern Virginia public high schools, 2021-22 to 2024-25.</p></header><main>"
            '<div class="cards">'
            '<div class="card"><h2>Interactive dashboard</h2><p>Seven pages: a map of all 59 schools with profiles and neighborhood context, '
            'charts by economic disadvantage, school characteristics, trends, regression findings and methods. Includes a guided tour.</p>'
            '<a class="btn" href="dashboard/index.html">Open the dashboard</a></div>'
            f'<div class="card"><h2>Executive summary</h2><p>The question, data, method and main findings on two pages.</p><a class="btn" href="reports/{SUMMARY_PDF}">Read the summary (PDF)</a></div>'
            f'<div class="card"><h2>Research report</h2><p>The full report with methods, results, robustness checks, limitations and appendices.</p><a class="btn" href="reports/{REPORT_PDF}">Read the report (PDF)</a></div>'
            '<div class="card"><h2>Figure gallery</h2><p>All 33 static figures from the analysis, with PNG, SVG and PDF versions.</p><a class="btn" href="gallery.html">View the figures</a></div>'
            f'<div class="card"><h2>Code and methods</h2><p>Data collection scripts, analysis notebooks, dashboard source and method write-ups.</p><a class="btn" href="{REPO_URL}">View on GitHub</a></div>'
            "</div>"
            '<p class="note" style="margin-top:24px">This is an observational study: it describes associations, not causes. It is not affiliated with, '
            "endorsed by or reviewed by any school, school division or university. School-season values come from public Virginia Department of "
            "Education reports (used for non-commercial purposes), NCES and the U.S. Census Bureau, and season records compiled from NOVA Hoops and "
            "Hatfield Sports. Source files and bulk datasets are not redistributed. AI tools (Anthropic's Claude, through Claude Code) assisted "
            "extensively with the code, documentation and text; see the repository README.</p></main>")
    return page("Northern Virginia High School Athletics: research project", body)


def gallery(Q):
    sections = {"6.1": "Scatterplots and regression lines", "6.2": "Group comparisons by economic disadvantage", "6.3": "Correlation heatmaps",
                "6.4": "Trends over time", "6.5": "Regression coefficients and robustness"}
    nav = f'<nav class="top"><a href="index.html">Home</a><a href="dashboard/index.html">Dashboard</a><a href="gallery.html">Figures</a><a href="{REPO_URL}">GitHub</a></nav>'
    body = [f"<header>{nav}<h1>Figure gallery</h1><p>All 33 figures from the analysis. Each one is also shown, with context, in the dashboard.</p></header><main>"]
    for sec, name in sections.items():
        body.append(f'<h2 class="sec">{html.escape(name)}</h2>')
        for f in [f for f in Q["figures"] if f["section"] == sec]:
            src = f["png"].replace("../figures/", "figures/")
            links = " · ".join(f'<a href="figures/{Path(f[k]).name}">{k.upper()}</a>' for k in ("png", "svg", "pdf") if f.get(k))
            body.append(f'<figure id="{html.escape(f["id"])}"><img loading="lazy" src="{html.escape(src)}" alt="{html.escape(f["alt"])}">'
                        f'<figcaption><b>{html.escape(f["id"])}.</b> {html.escape(f["title"])} <span class="note">({html.escape(f.get("nature", ""))}) {links}</span></figcaption></figure>')
    body.append("</main>")
    return page("Figure gallery: Northern Virginia High School Athletics", "".join(body))


def summary_pdf():
    from pypdf import PdfReader, PdfWriter
    src = SYN / "executive_summary/Duong_NoVA_Athletics_Executive_Summary_local.pdf"
    w = PdfWriter(clone_from=PdfReader(str(src)))
    w.add_metadata({"/Subject": "Executive summary (public edition)"})
    with open(OUT / "reports" / SUMMARY_PDF, "wb") as fh:
        w.write(fh)


REPORT_EDITS = [
    (" Restricted, result-bearing material stays in this local version only.", ""),
    ("and, for Fairfax schools only, the county's 2026-27 attendance boundaries.",
     "and, for Fairfax schools only, the county's 2026-27 attendance boundaries (drawn only in my local copy of the dashboard; the "
     "public edition links to the official FCPS Boundary Locator instead)."),
]


def report_pdf():
    """Re-render the final report with REPORT_EDITS applied, using the tracked renderer. Writes only to the preview folder."""
    sys.path.insert(0, str(ROOT / "scripts/report_rendering"))
    import render_final_report as rf
    from pypdf import PdfReader, PdfWriter
    md = (rf.HERE / "research_report_final_local.md").read_text(encoding="utf-8")
    for a, b in REPORT_EDITS:
        if md.count(a) != 1:
            raise SystemExit(f"report text not found exactly once: {a[:60]}")
        md = md.replace(a, b)
    work = OUT / "_report_build"
    work.mkdir(parents=True, exist_ok=True)
    rf.EQ = work / "equations"          # equation images are drawn here, not in the local report folder
    pdf, tmp = OUT / "reports" / REPORT_PDF, work / "pass1.pdf"
    doc, entries = rf.build_html(md)
    rf.chrome_pdf(rf.stage(doc, "svg"), tmp)
    pages1, _ = rf.find_pages(tmp, entries)
    doc2, _ = rf.build_html(md, toc_pages=pages1)
    rf.chrome_pdf(rf.stage(doc2, "svg"), pdf)
    pages2, n = rf.find_pages(pdf, entries)
    r = PdfReader(str(pdf))
    w = PdfWriter(clone_from=r)
    parents = {}
    for (lvl, t, _), p in zip(entries, pages2):
        if lvl == 1:
            parents[1] = w.add_outline_item(title=t, page_number=p - 1)
        else:
            w.add_outline_item(title=t, page_number=p - 1, parent=parents.get(1))
    w.add_metadata({"/Title": "Socioeconomic Disparities in Northern Virginia High School Athletics", "/Author": "Daniel Duong",
                    "/Subject": "Independent undergraduate research report (public edition)"})
    with open(pdf, "wb") as fh:
        w.write(fh)
    shutil.rmtree(work)
    print(f"report: {n} pages, table of contents stable: {pages1 == pages2}")


LOCAL_LABEL = "Local research figure: not for publication."


def public_figures():
    """Re-draw the Section 6.1-6.4 figures without LOCAL_LABEL in a temporary copy of the project; copy the changed files."""
    import nbformat
    from nbclient import NotebookClient
    with tempfile.TemporaryDirectory() as tmp:
        sh = Path(tmp) / "project"
        shutil.copytree(ROOT, sh, ignore=shutil.ignore_patterns(".git", ".venv", "raw", "visualization", "public_site_preview", "synthesis", "docs"))
        nb = nbformat.read(sh / "notebooks/04_data_visualization.ipynb", as_version=4)
        cells = []
        for c in nb.cells:
            if c.cell_type == "code" and c.get("id", "").startswith("s65"):
                break
            if c.cell_type == "code":
                c.source = c.source.replace(f'"local": "{LOCAL_LABEL}",', '"local": "",').replace(" " + LOCAL_LABEL, "")
                cells.append(c)
        nb.cells = cells
        os.environ["NOVA_PROJECT_ROOT"] = str(sh)
        # allow_errors: the copy has no git history, so the checkpoint and git-ignore checks fail by design there
        NotebookClient(nb, timeout=1800, kernel_name="python3", allow_errors=True,
                       resources={"metadata": {"path": str(sh / "notebooks")}}).execute()
        changed = 0
        for f in (sh / "data/processed/visualization").glob("*/figures/*"):
            dst = OUT / "figures" / f.name
            if dst.exists() and f.read_bytes() != dst.read_bytes():
                shutil.copy2(f, dst)
                changed += 1
    print(f"public figures: {changed} files re-drawn")
    if changed != 57:
        raise SystemExit("expected 57 re-drawn files (19 figures x PNG, SVG, PDF); stop")


def publish():
    """Mirror the preview into the tracked docs/ folder served by GitHub Pages."""
    docs = ROOT / "docs"
    if docs.exists():
        shutil.rmtree(docs)
    shutil.copytree(OUT, docs, ignore=shutil.ignore_patterns("_report_build"))
    (docs / ".nojekyll").write_text("", encoding="utf-8")
    print(f"docs/ written: {sum(1 for p in docs.rglob('*') if p.is_file())} files")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[1])
    ap.add_argument("--report", action="store_true", help="also re-render the research report PDF (needs WSL and Windows Chrome)")
    ap.add_argument("--public-figures", action="store_true", help="also re-draw the 19 figures that carry the local-only label")
    ap.add_argument("--publish", action="store_true", help="copy the finished preview into docs/ (GitHub Pages source)")
    args = ap.parse_args()
    P, plotly = split_page(SRC_PAGE.read_text(encoding="utf-8"))
    Q = public_payload(P, plotly)
    (OUT / "dashboard").mkdir(parents=True, exist_ok=True)
    (OUT / "reports").mkdir(parents=True, exist_ok=True)
    build.write_dashboard(Q, plotly, OUT / "dashboard/index.html")
    copy_figures(Q, P)
    (OUT / "index.html").write_text(landing(), encoding="utf-8")
    (OUT / "gallery.html").write_text(gallery(Q), encoding="utf-8")
    summary_pdf()
    if args.report:
        report_pdf()
    if args.public_figures:
        public_figures()
    if args.publish:
        publish()
    print(f"preview written to {OUT}")


if __name__ == "__main__":
    main()
