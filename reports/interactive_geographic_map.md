# Section 6.6 — Interactive Geographic Map

**Notebook:** `notebooks/04_data_visualization.ipynb`, cells `s66-000` to `s66-031` (saved without outputs)
**Tracked, data-free assets:** `notebooks/assets/geographic_map_template.html`, `notebooks/assets/geographic_map_test_harness.js`
**Boundary download:** `scripts/09_collect_geographic_boundaries.py`, manifest `data/raw/geographic_sources/download_manifest.csv`
**Local outputs:** `data/processed/visualization/geographic_map/` (git-ignored)

> **Confidentiality.** This report describes methods only. It contains no school values, no school names and no identifiers, and it does not say what the map shows. The local map page embeds VDOE and athletic data whose redistribution permission is unresolved, so it stays on the research computer. Nothing here approves publication, deployment or hosting of any page.

---

## 1. Purpose and scope

Section 6.6 meets the Phase 6 handoff row *Interactive geographic map*. It requires:
- the Phase 4 linked school locations and public division boundaries as sources;
- explicit missing-data markers;
- schools without a usable outcome kept on the map and visibly marked;
- no uncertainty drawn on the map, with a link to the school profile instead;
- school-level values kept apart from county or district (SAIPE) values;
- athletic and VDOE layers limited to a local research version.

The map is descriptive. It fits no model, computes no new statistic (no division averages, rankings, residuals, clusters or trend surfaces) and supports no causal reading. The integrated dashboard is Section 6.7.

## 2. Geographic sources and verification

| Element | Source | Status |
|---|---|---|
| School points | `school_locations.csv` (NCES 2024-25 reference coordinates, Phase 3) | existing project data; unchanged |
| Division boundaries | U.S. Census Bureau cartographic boundary file, vintage 2024, Virginia unified school districts, 1:500,000 (`cb_2024_51_unsd_500k`) | public domain; downloaded by script 09 |

- **Provenance.** Script 09 finds the file link in the Census directory listing rather than guessing it. It respects `robots.txt`, keeps a delay between requests and never overwrites a file. It records the URL, byte count, SHA-256 hash and retrieval time in a tracked manifest. The zip itself is git-ignored, like the other raw downloads. The notebook makes no network request: it verifies the zip against the manifest before reading it.
- **Reading.** The shapefile and its attribute table are parsed with the Python standard library, so no geospatial package is added.
- **Join.** The Census `GEOID` of a Virginia unified school district equals the NCES local education agency id, so the five study divisions join on the project's division id, with no name matching. Independent cities inside the region that are not study divisions are drawn as unshaded context outlines.
- **Division boundaries are not attendance boundaries.** No attendance-zone data is used. The map never implies that a school serves the area around it.
- **School verification.**
  - Every school must have exactly one row, a valid coordinate and its division assignment.
  - Each school is tested with an even-odd point-in-polygon rule. Every school lies inside its own division except one documented case: a school that its division runs sits in an independent-city enclave.
  - No two schools share a location.
  - The Phase 4 linked location table agrees with the location file.
  - Every later join is checked for row duplication.
- **Measurement limitations.**
  - Positions are 2024-25 addresses, used for every season.
  - The cartographic boundaries are generalized for display and are not legal or survey lines.
  - A division-level (area) value describes the whole county or district, not any school in it.

## 3. Technology

- **Plotly**, already pinned in `requirements.txt`. School points and boundary polygons are drawn as ordinary scatter traces on longitude and latitude axes, with the y-axis scaled by the cosine of the study latitude so that distances look equal in both directions.
- **Declined: tile basemaps** (Folium/Leaflet, Plotly tile maps and Plotly geo). They would fetch tiles, styles or outlines from third-party servers whenever the page opens. Using one would need separate approval.
- **Declined: geospatial packages.** They are not needed, and they would be new dependencies.
- **The page.** Each output page is one self-contained HTML file made of three parts:
  - the data-free template;
  - Plotly.js, inlined;
  - a JSON payload in which every value, colour, tooltip and profile has been precomputed in Python.

  The page's JavaScript only selects and lays out. A Python function mirrors the page's drawing function, and the browser tests confirm that both produce the same figure. The page needs no server and makes no network request.

## 4. Map content

- **Controls.**
  - sport (football or boys' basketball);
  - season (2021-22 to 2024-25);
  - measure;
  - division (all, or one division, with the others greyed out);
  - marker size (equal, or scaled by enrollment, with area proportional to the value);
  - school search.

  The current state is written to the page address so that a view can be reopened locally.
- **Measures.** Each measure is defined once in a registry with its label, unit, level, source, sport dependence and restriction status. The ED share is the default.

  | Level | Measures |
  |---|---|
  | School value | economically disadvantaged share; ED group (frozen Section 4.2 cut points); overall and regular-season win percentage; graduation rate; reading SOL; math SOL three-test composite; enrollment; VHSL classification |
  | Area value ‡ | county median household income (constant 2024 dollars); county poverty rate; school-district child poverty rate |

  Area values shade the division polygons, and school markers then show location only. An area value never colours a school.
- **Profiles and comparison.** Clicking a school (or finding it by search or in the table) opens a profile with every measure, season and sport, including:
  - missing reasons;
  - flags;
  - record notes;
  - the basketball correction variant.

  A second panel places two schools side by side for the chosen season and sport. It does not compute differences.
- **Table view.** A collapsible table lists the schools and values currently drawn. It is a text alternative to the map.

## 5. Missing data and integrity rules

- A missing value keeps its Phase 3 status and is drawn as ⊗ (a shape, not only a colour), with a plain-English reason in the tooltip. Example reasons are no varsity team, no graduating class yet, an incomplete season record and a partial math composite. **Missing is never zero**, and a school without a value stays on the map.
- The primary-sample definition and the sport-specific treatment of the selective magnet school follow Phase 5.
- The ED reporting-shift flags are kept as observations and marked with a dark ring. Reported values are not altered.
- For boys' basketball the master regular-season value is drawn. The deferred correction variant appears beside it in the tooltip and profile, labelled as a variant.
- Colour scales are fixed for each measure across seasons, sports and division filters. A filter greys schools out and never changes a value, a colour or a scale.
- No model is re-estimated, and no model output is mapped.

## 6. Accessibility

The page follows `reports/visualization_accessibility_standard.md`:
- a question title, plain-English labels with units, and a reading guide on the page;
- one-hue sequential ramps (light = low, dark = high) and ordered ramps for groups and classes;
- legends that state when a scale does not start at zero;
- missing values, flags and area values marked by shape, ring and ‡ rather than colour alone;
- keyboard-operable controls, an `aria-live` status line, a text alternative and the table view.

The ramps are checked under three simulated colour-vision deficiencies, both for a single light-to-dark direction and for separation between adjacent ordered steps.

## 7. Dashboard compatibility

The code is split into the layers Section 6.7 will need:
- geographic preparation;
- filtering (a validated seven-field map state, layer selection and filter availability counts);
- measure selection and validation;
- rendering (Plotly figure or standalone page);
- profiles;
- styling;
- dashboard metadata.

`dashboard_component.json` lists the state fields, allowed values, defaults, the click event, the output files and the rules a dashboard must keep. Section 6.7 requirements recorded in the notebook are:
- shared filters;
- linked selection with the scatterplots and trends;
- availability hints;
- display-only profiles;
- a public version restricted to public measures.

## 8. Outputs

| Output | Contains restricted data | Redistributable |
|---|---|---|
| local map page, local payload, map-ready records, profiles, filter availability, verified school geography, measure metadata, interaction-test results, previews of the local page | yes | no (local only) |
| public-data candidate page and payload, division boundaries (GeoJSON), boundary records, palette checks, technology and interface tables, candidate-page preview | no | candidate only; publication needs approval |

The output manifest records each file's hash and whether a rerun reproduces it byte for byte. Screenshots and browser-test records do not, because they depend on the browser and the machine.

## 9. Validation and reproducibility

The notebook's validation table covers:
- the starting checkpoint;
- the handoff row;
- the boundary manifest hash;
- school coverage, uniqueness and point-in-polygon placement;
- no join duplication;
- missing reasons and flags;
- the frozen quartiles;
- fixed scales and palette checks;
- profile content;
- page determinism;
- confidentiality: every output git-ignored, no school names, identifiers or restricted values in tracked files, a notebook saved without outputs, and a public candidate free of restricted content;
- that all Phase 3-5 and Section 6.1-6.5 outputs are unchanged.

**Rendered interaction tests.** The local page is opened in a headless installation of Chrome on the research computer, with a temporary profile that is deleted afterwards. A test harness drives the real controls, search box, mouse clicks and hovers, comparison panel, table and keyboard, and records what was drawn. The checks confirm that:
- the drawn values, colours, legends, views and status lines match the Python expectation;
- page and Python figures match;
- the page made zero network requests and raised no script errors.

**Not tested:** screen-reader output, touch input and browsers other than Chrome.

## 10. Limitations carried forward

- L01 observational design: geographic proximity is not a mechanism;
- L03 unresolved ED reporting shifts;
- L05 basketball classification (correction variant shown, master unchanged);
- L10 limited geography and the single-school division;
- L19 restricted redistribution;
- area values are not school values (ecological fallacy), and the boundaries are not attendance zones.

## 11. Decisions at the checkpoint and outstanding Section 6.8 items

- The map stays offline (Plotly with Plotly.js inlined). No external tile or map service is introduced.
- Extracting the reusable map functions into a separate module is deferred to Section 6.7, if that suits the dashboard architecture.
- The public-data candidate page is **not approved** for redistribution or publication.
- VDOE and athletic redistribution permissions remain unresolved.
- Outstanding usability items for Section 6.8:
  - in a narrow (about 900-pixel) window, one division label overlaps a school marker (the marker stays drawn on top);
  - screen-reader testing;
  - touch-input testing;
  - cross-browser testing (only Chrome was tested).
