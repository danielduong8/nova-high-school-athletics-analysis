"""Render the Section 7.6 executive summary to PDF and DOCX.

Tracked, data-free copy of the local render_exec_summary_7_6.py (Section 8.2). Only the folder paths
differ: the Markdown source, figure and outputs stay in the git-ignored
data/processed/synthesis/research_report/executive_summary/ folder. This script contains no results.

Reuses the Section 7.5 staging, Chrome headless and Word COM steps from render_final_report.py.
Run from the project root: python scripts/report_rendering/render_executive_summary.py
"""
from pathlib import Path
import re, shutil, subprocess, sys

import mistune
from pypdf import PdfReader, PdfWriter

ROOT = Path(__file__).resolve().parents[2]
HERE = ROOT / "data/processed/synthesis/research_report/executive_summary"  # local source and output folder
sys.path.insert(0, str(Path(__file__).resolve().parent))
import render_final_report as rf  # noqa: E402

SRC = HERE / "executive_summary_local.md"
PDF = HERE / "Duong_NoVA_Athletics_Executive_Summary_local.pdf"
DOCX = HERE / "Duong_NoVA_Athletics_Executive_Summary_local.docx"
TITLE = "Socioeconomic Disparities in Northern Virginia High School Athletics: Executive Summary"

CSS = r"""
@page { size: letter; margin: 0.6in 0.75in 0.6in 0.75in; }
html { font-family: 'Georgia', 'Times New Roman', serif; font-size: 10pt; line-height: 1.36; color: #1a1a1a; }
body { margin: 0; }
h1, h2 { font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; color: #1f2d3d; line-height: 1.2; }
h1 { font-size: 16pt; margin: 0 0 2pt 0; }
h2 { font-size: 11.5pt; font-weight: normal; color: #3a4a5a; margin: 0 0 4pt 0; }
p { margin: 0 0 6pt 0; }
p.byline { font-size: 9pt; color: #444; border-bottom: 1px solid #c9d1d9; padding-bottom: 5pt; margin-bottom: 8pt; }
ol { margin: 0 0 6pt 0; padding-left: 18pt; } li { margin-bottom: 3pt; }
figure { margin: 6pt 0 8pt 0; break-inside: avoid; }
figure img { width: 78%; height: auto; display: block; margin: 0 auto 3pt auto; }
figcaption { font-size: 8.5pt; line-height: 1.3; color: #2b2b2b; }
"""


def build(md):
    md = re.sub(r"<!--.*?-->", "", md, flags=re.S)
    out = mistune.create_markdown(escape=False)(md)
    out = re.sub(r"<p>(Daniel Duong ·.*?)</p>", r'<p class="byline">\1</p>', out)
    out = re.sub(r'<p><img src="(.*?)" alt="(.*?)" /></p>\s*<p>(<strong>Figure .*?)</p>',
                 r'<figure><img src="\1" alt="\2"><figcaption>\3</figcaption></figure>', out, flags=re.S)
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>{TITLE}</title>
<meta name="author" content="Daniel Duong"><style>{CSS}</style></head><body>
{out}
</body></html>"""


def main():
    doc = build(SRC.read_text(encoding="utf-8"))
    (HERE / "executive_summary_local.html").write_text(doc, encoding="utf-8")
    staged = rf.stage(doc, "png")
    rf.chrome_pdf(staged, PDF)
    w = PdfWriter(clone_from=PdfReader(str(PDF)))
    w.add_metadata({"/Title": TITLE, "/Author": "Daniel Duong", "/Subject": "Executive summary (local version)"})
    with open(PDF, "wb") as f:
        w.write(f)
    print(f"PDF: {PDF.name}, {len(PdfReader(str(PDF)).pages)} pages")
    win_html = subprocess.run(["wslpath", "-w", str(staged)], capture_output=True, text=True).stdout.strip()
    win_docx = rf.WIN_TMP_W + r"\nova_report_build\out.docx"
    ps = f"""$ErrorActionPreference='Stop'; $w=New-Object -ComObject Word.Application; $w.Visible=$false;
$d=$w.Documents.Open('{win_html}', $false, $true);
foreach($s in $d.InlineShapes){{ if($s.LinkFormat){{ $s.LinkFormat.SavePictureWithDocument=$true; $s.LinkFormat.BreakLink() }} }}
$d.SaveAs2('{win_docx}', 16); $d.Close(); $w.Quit()"""
    r = subprocess.run(["powershell.exe", "-NoProfile", "-Command", ps], capture_output=True, text=True, timeout=300)
    if (rf.WIN_TMP / "out.docx").exists():
        shutil.copy2(rf.WIN_TMP / "out.docx", DOCX)
        print(f"DOCX: {DOCX.name}")
    else:
        print("DOCX conversion failed:", r.stderr[:500])


if __name__ == "__main__":
    main()
