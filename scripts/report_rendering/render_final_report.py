"""Render the Section 7.5 final report to HTML, PDF and DOCX.

Tracked, data-free copy of the local render_final_7_5.py (Section 8.2). Only the folder paths differ:
the Markdown source, figures and outputs all stay in the git-ignored
data/processed/synthesis/research_report/final/ folder. This script contains no results.
Requirements: WSL with Windows Google Chrome (PDF) and Microsoft Word (DOCX, optional).

Input : research_report_final_local.md (from assemble_final_7_5.py).
Output: research_report_final_local.html (editable, relative image paths),
        Duong_NoVA_Athletics_Research_Report_local.pdf (Chrome headless print, two passes for TOC page numbers),
        Duong_NoVA_Athletics_Research_Report_local.docx (Microsoft Word conversion of the HTML, if Word is available).
Equations are drawn with matplotlib mathtext (offline). Figures are reused as-is; no figure is regenerated.
Run from the project root: python scripts/report_rendering/render_final_report.py
"""
from pathlib import Path
import html, io, re, shutil, subprocess

import matplotlib
matplotlib.use("Agg")
from matplotlib.mathtext import math_to_image
import mistune
from pypdf import PdfReader, PdfWriter

ROOT = Path(__file__).resolve().parents[2]
HERE = ROOT / "data/processed/synthesis/research_report/final"  # local source and output folder
SRC = HERE / "research_report_final_local.md"
EQ = HERE / "equations"
PDF = HERE / "Duong_NoVA_Athletics_Research_Report_local.pdf"
DOCX = HERE / "Duong_NoVA_Athletics_Research_Report_local.docx"
HTML_OUT = HERE / "research_report_final_local.html"
CHROME = "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe"
WIN_TMP_W = subprocess.run(["cmd.exe", "/c", "echo %TEMP%"], capture_output=True, text=True).stdout.strip()
WIN_TMP = Path(subprocess.run(["wslpath", "-u", WIN_TMP_W], capture_output=True, text=True).stdout.strip()) / "nova_report_build"

CSS = r"""
@page { size: letter; margin: 1in 1in 0.9in 1in;
  @bottom-center { content: counter(page); font-family: 'Georgia', serif; font-size: 9.5pt; color: #444; } }
@page :first { @bottom-center { content: none; } }
@page wide { size: letter landscape; margin: 0.6in; }
html { font-family: 'Georgia', 'Times New Roman', serif; font-size: 11pt; line-height: 1.45; color: #1a1a1a; }
body { margin: 0; }
h1, h2, h3 { font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; color: #1f2d3d; line-height: 1.25; break-after: avoid; }
h1 { font-size: 19pt; margin: 0 0 14pt 0; break-before: page; border-bottom: 1px solid #c9d1d9; padding-bottom: 5pt; }
h2 { font-size: 13.5pt; margin: 18pt 0 6pt 0; }
h3 { font-size: 11.5pt; margin: 14pt 0 4pt 0; }
p { margin: 0 0 8pt 0; text-align: left; orphans: 3; widows: 3; }
ul, ol { margin: 0 0 8pt 0; padding-left: 22pt; } li { margin-bottom: 3pt; }
blockquote { margin: 8pt 18pt; padding: 4pt 12pt; border-left: 3px solid #8aa1b8; background: #f5f7f9; }
blockquote p { margin: 3pt 0; }
code { font-family: 'Consolas', monospace; font-size: 8.8pt; color: #333; word-break: break-word; }
a { color: #1f4e79; text-decoration: none; }
table { border-collapse: collapse; width: 100%; font-family: 'Segoe UI', Arial, sans-serif; font-size: 8.2pt; line-height: 1.3; margin: 2pt 0 4pt 0; }
th, td { border-top: 0.6px solid #c9d1d9; border-bottom: 0.6px solid #c9d1d9; padding: 3pt 4pt; vertical-align: top; text-align: left; }
thead th { border-top: 1.2px solid #1f2d3d; border-bottom: 1.2px solid #1f2d3d; background: #eef2f6; }
tbody tr:last-child td { border-bottom: 1.2px solid #1f2d3d; }
tr { break-inside: avoid; }
table.small { break-inside: avoid; }
p.tcap { font-family: 'Segoe UI', Arial, sans-serif; font-size: 9.5pt; margin: 12pt 0 3pt 0; break-after: avoid; }
p.tsrc { font-size: 8.5pt; color: #444; margin-top: 2pt; }
figure { margin: 12pt 0 12pt 0; break-inside: avoid; }
figure img { width: 100%; height: auto; display: block; margin: 0 auto 4pt auto; }
figure.landscape { page: wide; break-before: page; }
figure.landscape img { width: 100%; }
figcaption { font-size: 8.8pt; line-height: 1.35; color: #2b2b2b; }
div.eq { text-align: center; margin: 8pt 0 10pt 0; break-inside: avoid; }
div.eq img { height: auto; }
img.ieq { vertical-align: middle; }
section.titlepage { text-align: center; padding-top: 1.6in; break-after: page; }
section.titlepage h1 { break-before: avoid; border: none; font-size: 24pt; margin-bottom: 14pt; }
section.titlepage h2 { font-size: 13pt; font-weight: normal; color: #3a4a5a; margin: 0 0 60pt 0; }
section.titlepage p { text-align: center; font-size: 12pt; margin: 4pt 0; }
section.titlepage p.note { font-size: 9.5pt; color: #444; margin: 90pt 0.4in 0 0.4in; line-height: 1.4; }
@page tocpage { size: letter; margin: 0.7in 0.9in 0.7in 0.9in; }
section.toc { break-after: page; page: tocpage; }
section.toc h1 { break-before: avoid; }
.toc-row { display: flex; font-size: 9.6pt; line-height: 1.2; margin: 1.2pt 0; }
.toc-row.l1 { font-weight: bold; margin-top: 4pt; font-family: 'Segoe UI', Arial, sans-serif; font-size: 9.8pt; }
.toc-row.l2 { padding-left: 18pt; }
.toc-row .t { flex: 0 1 auto; } .toc-row .dots { flex: 1 1 auto; border-bottom: 1px dotted #999; margin: 0 4pt 4pt 4pt; }
.toc-row .p { flex: 0 0 auto; min-width: 18pt; text-align: right; }
section.abstract { break-after: page; }
section.abstract h2 { font-size: 15pt; margin-top: 0; }
section.appendices > h1:first-child { break-before: page; }
"""


def slug(t):
    return re.sub(r"[^a-z0-9]+", "-", re.sub(r"<.*?>", "", t).lower()).strip("-")


def render_eq(tex, name, fs):
    t = " ".join(tex.split()).replace("\\frac", "\\dfrac")
    svg, png = EQ / f"{name}.svg", EQ / f"{name}.png"
    math_to_image(f"${t}$", svg, format="svg", prop=matplotlib.font_manager.FontProperties(size=fs))
    math_to_image(f"${t}$", png, format="png", dpi=300, prop=matplotlib.font_manager.FontProperties(size=fs))
    from PIL import Image
    w, h = Image.open(png).size
    return w / 300 * 72, h / 300 * 72  # size in pt


def build_html(md, toc_pages=None, fmt="svg", prefix=""):
    EQ.mkdir(exist_ok=True)
    eqs = {}
    k = [0]

    def disp(m):
        k[0] += 1
        name = f"eq_d{k[0]:02d}"
        w, h = render_eq(m.group(1), name, 12)
        eqs[f"MATHTOKEN{name}X"] = f'<div class="eq"><img src="{prefix}equations/{name}.{fmt}" style="width:{w:.1f}pt" alt="equation"></div>'
        return f"\n\nMATHTOKEN{name}X\n\n"

    def inl(m):
        k[0] += 1
        name = f"eq_i{k[0]:03d}"
        w, h = render_eq(m.group(1), name, 10.5)
        eqs[f"MATHTOKEN{name}X"] = f'<img class="ieq" src="{prefix}equations/{name}.{fmt}" style="width:{w:.1f}pt" alt="{html.escape(m.group(1))}">'
        return f"MATHTOKEN{name}X"

    md = re.sub(r"<!--.*?-->", "", md, flags=re.S)
    md = re.sub(r"\$\$(.*?)\$\$", disp, md, flags=re.S)
    md = re.sub(r"(?<![\$\\])\$([^$\n]+?)\$", inl, md)
    # fenced div blocks
    md = re.sub(r"^::: toc\n:::\n", "\nTOCPLACEHOLDER\n", md, flags=re.M)
    md = re.sub(r"^::: (\w+)\n", lambda m: f'\n<section class="{m.group(1)}">\n\n', md, flags=re.M)
    md = re.sub(r"^:::\n", "\n</section>\n\n", md, flags=re.M)
    md = md.replace("{.landscape}", "LANDSCAPEMARK")
    out = mistune.create_markdown(escape=False, plugins=["table", "strikethrough"])(md)
    for t, v in eqs.items():
        out = out.replace(f"<p>{t}</p>", v).replace(t, v)
    # title page note
    out = re.sub(r'(<section class="titlepage">.*?)<p>(This is an independent project\..*?)</p>', r'\1<p class="note">\2</p>', out, flags=re.S)
    # figures
    def fig(m):
        cls = ' class="landscape"' if m.group(3) else ""
        return f'<figure{cls}><img src="{prefix}{m.group(1)}" alt="{m.group(2)}"><figcaption>{m.group(4)}</figcaption></figure>'
    out = re.sub(r'<p><img src="(.*?)" alt="(.*?)" />(LANDSCAPEMARK)?</p>\s*<p>(<strong>Figure .*?)</p>', fig, out, flags=re.S)
    # table captions and source lines
    out = re.sub(r"<p>(<strong>Table [A-I]?\d+\.</strong>.*?)</p>", r'<p class="tcap">\1</p>', out)
    out = re.sub(r"<p>(<em>Source:</em>.*?)</p>", r'<p class="tsrc">\1</p>', out, flags=re.S)
    out = re.sub(r"<table>(.*?)</table>", lambda m: ('<table class="small">' if m.group(1).count("<tr") <= 12 else "<table>") + m.group(1) + "</table>", out, flags=re.S)
    # heading ids and TOC
    entries = []
    in_app = [False]

    def hid(m):
        lvl, text = m.group(1), m.group(2)
        sid = slug(text)
        plain = re.sub(r"<.*?>", "", text)
        if lvl == "1" and plain not in ("Contents", "Appendices") and not out_title(plain):
            entries.append((1, plain, sid))
        elif lvl == "2" and re.match(r"\d\.\d ", plain):
            entries.append((2, plain, sid))
        return f'<h{lvl} id="{sid}">{text}</h{lvl}>'

    titles = re.search(r'<section class="titlepage">(.*?)</section>', out, re.S).group(1)

    def out_title(p):
        return html.escape(p) in titles or p in titles

    out = re.sub(r"<h([123])>(.*?)</h\1>", hid, out)
    rows = []
    for i, (lvl, text, sid) in enumerate(entries):
        pg = toc_pages[i] if toc_pages else ""
        rows.append(f'<div class="toc-row l{lvl}"><a class="t" href="#{sid}">{html.escape(text)}</a><span class="dots"></span><span class="p">{pg}</span></div>')
    toc = '<section class="toc"><h1 id="contents">Contents</h1>' + "\n".join(rows) + "</section>"
    out = out.replace("<p>TOCPLACEHOLDER</p>", toc)
    doc = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>Socioeconomic Disparities in Northern Virginia High School Athletics</title>
<meta name="author" content="Daniel Duong">
<style>{CSS}</style></head><body>
{out}
</body></html>"""
    return doc, entries


def stage(doc_html, fmt):
    """Copy the HTML with figures and equations into a Windows temp folder so Chrome/Word can read them."""
    if WIN_TMP.exists():
        shutil.rmtree(WIN_TMP)
    (WIN_TMP / "img").mkdir(parents=True)
    shutil.copytree(EQ, WIN_TMP / "equations")
    def cp(m):
        src = (HERE / m.group(1)).resolve()
        shutil.copy2(src, WIN_TMP / "img" / src.name)
        return f'src="img/{src.name}"'
    staged = re.sub(r'src="(\.\./[^"]+)"', cp, doc_html)
    (WIN_TMP / "report.html").write_text(staged, encoding="utf-8")
    return WIN_TMP / "report.html"


def chrome_pdf(html_path, out_pdf):
    win_html = subprocess.run(["wslpath", "-w", str(html_path)], capture_output=True, text=True).stdout.strip()
    win_pdf = WIN_TMP_W + r"\nova_report_build\out.pdf"
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                    "--allow-file-access-from-files", "--virtual-time-budget=10000",
                    f"--print-to-pdf={win_pdf}", "file:///" + win_html.replace("\\", "/")], capture_output=True, timeout=180)
    shutil.copy2(WIN_TMP / "out.pdf", out_pdf)


def find_pages(pdf, entries):
    pages = [re.sub(r"\s+", " ", p.extract_text() or "") for p in PdfReader(str(pdf)).pages]
    res, start = [], 2
    for lvl, text, _ in entries:
        key = re.sub(r"\s+", " ", text)[:45]
        hit = next((i for i in range(start, len(pages)) if key in pages[i]), None)
        if hit is None:
            hit = next((i for i in range(start, len(pages)) if key[:25] in pages[i]), start)
        res.append(hit + 1)
        start = hit
    return res, len(pages)


def main():
    md = SRC.read_text(encoding="utf-8")
    doc, entries = build_html(md)
    HTML_OUT.write_text(doc, encoding="utf-8")
    tmp_pdf = HERE / "_pass1.pdf"
    chrome_pdf(stage(doc, "svg"), tmp_pdf)
    pages1, n1 = find_pages(tmp_pdf, entries)
    doc2, _ = build_html(md, toc_pages=pages1)
    HTML_OUT.write_text(doc2, encoding="utf-8")
    chrome_pdf(stage(doc2, "svg"), PDF)
    pages2, n2 = find_pages(PDF, entries)
    tmp_pdf.unlink()
    # document metadata
    r = PdfReader(str(PDF)); w = PdfWriter(clone_from=r)
    parents = {}
    for (lvl, t, _), p in zip(entries, pages2):
        if lvl == 1:
            parents[1] = w.add_outline_item(t, page_number=p - 1)
        else:
            w.add_outline_item(t, page_number=p - 1, parent=parents.get(1))
    w.add_metadata({"/Title": "Socioeconomic Disparities in Northern Virginia High School Athletics", "/Author": "Daniel Duong",
                    "/Subject": "Independent undergraduate research report (local version)"})
    with open(PDF, "wb") as f:
        w.write(f)
    print(f"PDF: {PDF.name}, {n2} pages; TOC stable: {pages1 == pages2}")
    for (lvl, t, _), p in zip(entries, pages2):
        print(f"  {'  ' * (lvl - 1)}{t[:60]} .... {p}")
    # Word version: PNG equations for compatibility
    docw, _ = build_html(md, toc_pages=pages2, fmt="png")
    staged = stage(docw, "png")
    win_html = subprocess.run(["wslpath", "-w", str(staged)], capture_output=True, text=True).stdout.strip()
    win_docx = WIN_TMP_W + r"\nova_report_build\out.docx"
    ps = f"""$ErrorActionPreference='Stop'; $w=New-Object -ComObject Word.Application; $w.Visible=$false;
$d=$w.Documents.Open('{win_html}', $false, $true);
foreach($s in $d.InlineShapes){{ if($s.LinkFormat){{ $s.LinkFormat.SavePictureWithDocument=$true; $s.LinkFormat.BreakLink() }} }}
$d.SaveAs2('{win_docx}', 16); $d.Close(); $w.Quit()"""
    r = subprocess.run(["powershell.exe", "-NoProfile", "-Command", ps], capture_output=True, text=True, timeout=300)
    if (WIN_TMP / "out.docx").exists():
        shutil.copy2(WIN_TMP / "out.docx", DOCX)
        print(f"DOCX: {DOCX.name}")
    else:
        print("DOCX conversion failed:", r.stderr[:500])


if __name__ == "__main__":
    main()
