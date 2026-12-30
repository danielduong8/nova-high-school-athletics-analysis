"""Packing tables into the page payload.

Tables travel as columns (one list per field) to keep the page small. Floats keep full precision: JSON's
shortest round-trip representation returns exactly the stored value, so the browser tests can compare drawn
values with the source tables for equality. Missing values become null, never zero.
"""
import math

import numpy as np
import pandas as pd

from . import registry


def _clean(v):
    if v is None:
        return None
    if isinstance(v, (np.bool_, bool)):
        return bool(v)
    if isinstance(v, (np.integer,)):
        return int(v)
    if isinstance(v, (float, np.floating)):
        return None if math.isnan(v) else float(v)
    if isinstance(v, (pd.Timestamp,)):
        return v.isoformat()
    if v is pd.NA or v is pd.NaT:
        return None
    return v


def pack(df, columns=None, rename=None):
    """DataFrame -> {field: [values]} with nulls for missing values. `rename` maps source column -> payload field."""
    columns = list(df.columns) if columns is None else columns
    rename = rename or {}
    return {rename.get(c, c): [_clean(v) for v in df[c].tolist()] for c in columns}


def records(df, columns=None):
    columns = list(df.columns) if columns is None else columns
    return [{c: _clean(v) for c, v in zip(columns, row)} for row in df[columns].itertuples(index=False, name=None)]


def text_blocks():
    """The registry's text (pages, views, policy, glossary, guided tour), exactly as the page shows it."""
    return {
        "pages": registry.PAGES, "views": registry.VIEWS, "filters": registry.FILTERS, "filter_labels": registry.FILTER_LABEL,
        "status_labels": registry.STATUS, "qualifications": registry.QUALIFICATIONS,
        "policy": {v: {f: {"status": s, "text": t} for f, (s, t) in fs.items()} for v, fs in registry.FILTER_POLICY.items()},
        "special_rules": [{"view": v, "case": c, "status": s, "text": t} for v, c, s, t in registry.SPECIAL_RULES],
        "glossary": [{"term": t, "definition": d} for t, d in registry.GLOSSARY],
        "tour": registry.TOUR, "tract_text": registry.TRACT_TEXT, "tour_actions": registry.TOUR_ACTIONS, "coef_view_label": registry.COEF_VIEW_LABEL,
        "finding_rule": registry.FINDING_RULE, "supplementary_rule": registry.SUPPLEMENTARY_RULE, "comparison_rule": registry.COMPARISON_RULE,
        "comparison_columns": [{"key": k, "label": l} for k, l in registry.COMPARISON_COLUMNS],
        "data_sources": [{"data": a, "provider": b, "status": c} for a, b, c in registry.DATA_SOURCES],
        # Section 6.8
        "short_title": registry.SHORT_TITLE, "trend_measures": registry.TREND_MEASURES, "trend_comparisons": registry.TREND_COMPARISONS,
        "max_trend_schools": registry.MAX_TREND_SCHOOLS, "benchmark_text": registry.BENCHMARK_TEXT,
    }


def assemble(variant, meta, options, data, figures, schools, map_page):
    """The complete payload. `variant` is "local" (restricted data) or "public_candidate" (public sources only)."""
    if variant not in ("local", "public_candidate"):
        raise ValueError(variant)
    return {"meta": dict(meta, variant=variant, contains_restricted_data=variant == "local"), "options": options,
            "text": text_blocks(), "figures": figures, "schools": schools, "data": data, "map": map_page}
