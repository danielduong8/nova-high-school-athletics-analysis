"""Writing the dashboard page.

The page is one self-contained HTML file: the data-free template (web/dashboard_template.html), the shared
stylesheet, the scripts in a fixed order, Plotly.js inlined and one JSON payload. It needs no server and
makes no network request. The validated static figures are not copied: the page refers to them by relative
path, so it must stay in data/processed/visualization/dashboard/.
"""
import html
import json
from pathlib import Path

WEB = Path(__file__).resolve().parent / "web"
SCRIPTS = ["js/core.js", "js/state.js", "js/charts.js", "js/map_bridge.js", "js/pages.js", "js/app.js"]
PLACEHOLDERS = ("__PAGE_TITLE__", "__STYLES__", "__PLOTLY_JS__", "__APP_JS__", "__PAYLOAD__")


def payload_json(P):
    """JSON safe to place inside a <script> element (no "</", no line separators)."""
    s = json.dumps(P, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    return s.replace("</", "<\\/").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")


def app_js():
    return "\n".join(f"// ---- {name} ----\n" + (WEB / name).read_text(encoding="utf-8") for name in SCRIPTS)


def render_page(P, plotly_js):
    tpl = (WEB / "dashboard_template.html").read_text(encoding="utf-8")
    assert all(tpl.count(t) == 1 for t in PLACEHOLDERS), "template placeholders must each occur once"
    # replace the payload last, so that no placeholder text inside the data is ever substituted
    page = (tpl.replace("__PAGE_TITLE__", html.escape(P["meta"]["title"], quote=False))
            .replace("__STYLES__", (WEB / "dashboard.css").read_text(encoding="utf-8"))
            .replace("__APP_JS__", app_js()))
    head, tail = page.split("__PLOTLY_JS__")
    head2, tail2 = tail.split("__PAYLOAD__")
    return head + plotly_js + head2 + payload_json(P) + tail2


def write_dashboard(P, plotly_js, path):
    path = Path(path)
    path.write_text(render_page(P, plotly_js), encoding="utf-8", newline="\n")
    return path
