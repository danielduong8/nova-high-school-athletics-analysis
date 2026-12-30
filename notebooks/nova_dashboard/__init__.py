"""Section 6.7 integrated research dashboard: data-free building blocks.

The dashboard is an offline, single-file HTML application built by notebooks/04_data_visualization.ipynb
(Section 6.7). This package holds no data, no results and no school identifiers. The notebook passes it
the validated Section 6.1-6.6 tables and functions, and the package arranges them into one JSON payload
and one page.

Modules (one responsibility each):

    registry         pages, views, figure catalogue, filter-compatibility policy, glossary, guided tour (text only)
    state            the validated dashboard state and the filter-compatibility rules (Python twin of state.js)
    loading          reading Section 6.1-6.6 output tables with their schema and verifying them against their hashes
    descriptives     filtered recomputation by calling the existing Section 6.2/6.4 functions (nothing re-implemented)
    payload          columnar packing and assembly of the page payload
    build            writing the HTML page (template + styles + scripts + Plotly.js + payload + embedded 6.6 map page)
    confidentiality  scanning tracked files and public-candidate payloads for restricted content
    tract_context    census tract neighborhood context: reading ACS tables, margins of error, point in polygon (6.8 refinement)
    attendance       official attendance boundaries: manifest check, crosswalk join, display rounding (6.8 final refinement)

The browser side lives in web/: the template, the shared stylesheet, the scripts and the test harness.
"""

__all__ = ["registry", "state", "loading", "descriptives", "payload", "build", "confidentiality", "tract_context", "attendance"]
