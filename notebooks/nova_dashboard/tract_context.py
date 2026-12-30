"""Census tract neighborhood context (Section 6.8 refinement): method only, no data.

Supplementary description of the census tract that CONTAINS each school's NCES 2024-25 location, from the
ACS 2020-2024 5-year estimates. A tract is a small statistical area (typically 1,200 to 8,000 residents). Its values
describe the residents of that tract. They are not characteristics of the school's students, of its enrollment
or of its whole attendance area, and they are not part of the analytic dataset or of any Phase 5 model.

Measures (all ACS 2020-2024 5-year, 2020 census tracts):
    median household income   B19013_001, 2024 inflation-adjusted dollars, published estimate and margin of error.
    poverty rate              B17020_002 / B17020_001: share of the population for whom poverty status is
                              determined whose income in the past 12 months was below the poverty level.
    child poverty rate        (B17020_003 + _004 + _005) / (those + B17020_011 + _012 + _013): the same share for
                              residents under 18 (under 6, 6 to 11, 12 to 17; below and at or above poverty).
Published margins of error are at the 90% confidence level. Rates are derived from published counts, so their
margins of error are approximations computed with the Census Bureau's documented formulas (ACS General Handbook,
"Understanding and Using ACS Data", 2020, chapter 8): sums use the square root of the summed squared MOEs (with only
the largest MOE among zero estimates, as the handbook advises), and proportions use
MOE_p = sqrt(MOE_num^2 - p^2 * MOE_den^2) / den, falling back to the ratio formula when the term under the root
is negative. The ACS special codes (for example a median that is top-coded or could not be computed) are kept as
labelled notes and never turned into numbers.
"""
import math

TRACT_PREFIX = "1400000US"          # summary level 140 (census tract) in the table-based Summary File GEO_ID
INCOME_COL, INCOME_MOE = "B19013_E001", "B19013_M001"
POV_E = {k: f"B17020_E{k:03d}" for k in range(1, 18)}
POV_M = {k: f"B17020_M{k:03d}" for k in range(1, 18)}
# ACS annotation values (Summary File technical documentation, "Notes on ACS estimate and annotation values")
SPECIAL = {
    -666666666: "the estimate could not be computed because there were too few sample observations",
    -999999999: "too few sample observations to compute a standard error",
    -888888888: "the estimate or margin of error is not applicable or not available",
    -222222222: "the margin of error could not be computed (too few sample observations)",
    -333333333: "the median falls in the lowest or highest interval of an open-ended distribution",
    -555555555: "the estimate is controlled; a statistical test of sampling variability is not appropriate",
}
INCOME_TOP, INCOME_BOTTOM = 250001, 2499     # coded values for "250,000+" and "2,500-"


def read_tract_rows(path, state_fips, columns):
    """Rows of one table-based Summary File (.dat, pipe-delimited) for the tracts of one state, as text."""
    want = TRACT_PREFIX + state_fips
    out = {}
    with open(path, encoding="utf-8") as f:
        header = f.readline().rstrip("\n").split("|")
        idx = [header.index(c) for c in ["GEO_ID"] + list(columns)]
        for line in f:
            if not line.startswith(want):
                continue
            parts = line.rstrip("\n").split("|")
            geo = parts[idx[0]]
            if geo in out:
                raise ValueError(f"duplicate GEO_ID {geo}")
            out[geo[len(TRACT_PREFIX):]] = {c: parts[i] for c, i in zip(columns, idx[1:])}
    return header, out


def to_number(text):
    """Published value -> (number or None, note or None)."""
    if text is None or text.strip() == "":
        return None, "no value published"
    v = float(text)
    if int(v) in SPECIAL and v == int(v):
        return None, SPECIAL[int(v)]
    return v, None


def moe_sum(pairs):
    """MOE of a sum of estimates: sqrt of summed squared MOEs, counting only the largest MOE among zero estimates."""
    nonzero = [m for e, m in pairs if e != 0]
    zero = [m for e, m in pairs if e == 0]
    return math.sqrt(sum(m * m for m in nonzero) + (max(zero) ** 2 if zero else 0.0))


def moe_proportion(num, moe_num, den, moe_den):
    """MOE of num/den when num is a subset of den (Census handbook formula, ratio fallback)."""
    p = num / den
    rad = moe_num ** 2 - p * p * moe_den ** 2
    if rad < 0:
        rad = moe_num ** 2 + p * p * moe_den ** 2
    return math.sqrt(rad) / den


def income_measure(row):
    """Median household income, its MOE and a note (top- or bottom-coded medians are labelled, not used as numbers)."""
    e, note = to_number(row.get(INCOME_COL))
    m, mnote = to_number(row.get(INCOME_MOE))
    if e is not None and int(e) == INCOME_TOP:
        return None, None, "250,000 dollars or more (top-coded by the Census Bureau)"
    if e is not None and int(e) == INCOME_BOTTOM:
        return None, None, "2,500 dollars or less (bottom-coded by the Census Bureau)"
    if e is None:
        return None, None, note
    return e, m, mnote


def rate_measure(row, num_lines, den_lines):
    """A derived share (in percent), its approximate 90% MOE (percentage points), numerator, denominator, note."""
    vals = {}
    for k in set(num_lines) | set(den_lines):
        e, ne = to_number(row.get(POV_E[k]))
        m, nm = to_number(row.get(POV_M[k]))
        if e is None:
            return None, None, None, None, ne
        if m is None:
            # a controlled or unavailable MOE: treated as zero only for -555555555 (controlled), otherwise not computed
            if int(float(row.get(POV_M[k]))) != -555555555:
                return None, None, None, None, nm
            m = 0.0
        vals[k] = (e, m)
    num = sum(vals[k][0] for k in num_lines)
    den = sum(vals[k][0] for k in den_lines)
    if den <= 0:
        return None, None, num, den, "no residents in the universe of this measure"
    mn = moe_sum([vals[k] for k in num_lines]) if len(num_lines) > 1 else vals[num_lines[0]][1]
    md = moe_sum([vals[k] for k in den_lines]) if len(den_lines) > 1 else vals[den_lines[0]][1]
    return 100.0 * num / den, 100.0 * moe_proportion(num, mn, den, md), num, den, None


POVERTY_NUM, POVERTY_DEN = [2], [1]
CHILD_NUM, CHILD_DEN = [3, 4, 5], [3, 4, 5, 11, 12, 13]


def internal_consistency(row):
    """B17020 additivity: total = below + at or above; below = sum of its age lines; at or above likewise."""
    e = {k: float(row[POV_E[k]]) for k in range(1, 18)}
    return (e[1] == e[2] + e[10] and e[2] == sum(e[k] for k in range(3, 10)) and e[10] == sum(e[k] for k in range(11, 18)))


def point_in_rings(lon, lat, rings):
    """Even-odd ray casting over all rings (holes count as outside). rings: lists of (lon, lat) tuples, closed."""
    inside = False
    for r in rings:
        for (x1, y1), (x2, y2) in zip(r[:-1], r[1:]):
            if (y1 > lat) != (y2 > lat) and lon < (x2 - x1) * (lat - y1) / (y2 - y1) + x1:
                inside = not inside
    return inside


def boundary_distance_m(lon, lat, rings):
    """Shortest distance (metres, local equirectangular approximation) from the point to any ring edge."""
    kx, ky = 111320.0 * math.cos(math.radians(lat)), 110540.0
    best = float("inf")
    for r in rings:
        for (x1, y1), (x2, y2) in zip(r[:-1], r[1:]):
            ax, ay, bx, by = (x1 - lon) * kx, (y1 - lat) * ky, (x2 - lon) * kx, (y2 - lat) * ky
            dx, dy = bx - ax, by - ay
            L = dx * dx + dy * dy
            t = 0.0 if L == 0 else max(0.0, min(1.0, -(ax * dx + ay * dy) / L))
            best = min(best, math.hypot(ax + t * dx, ay + t * dy))
    return best


def bbox(rings):
    xs = [x for r in rings for x, _ in r]
    ys = [y for r in rings for _, y in r]
    return min(xs), min(ys), max(xs), max(ys)


def locate(lon, lat, tracts):
    """GEOIDs of every tract whose polygon contains the point. tracts: {geoid: (bbox, rings)}."""
    hits = []
    for g, (bb, rings) in tracts.items():
        if bb[0] <= lon <= bb[2] and bb[1] <= lat <= bb[3] and point_in_rings(lon, lat, rings):
            hits.append(g)
    return hits
