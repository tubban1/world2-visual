# World2 Visual — VIS acceptance register

Scope: the user's VIS-001–014 requirements, not a claim that all fourteen are finished.
Release 0.10.0 extends the VIS-001–006 foundation with VIS-007–010; VIS-011–014 remain open.

| ID | Priority | Acceptance requirement | Current evidence / limitation |
|---|---|---|---|
| VIS-001 | P0 | Each engine's actual render state, errors, canvas size and element bounds | Implemented client evidence panel, JSON export and explicit host-context sharing; actual browser measurements. Native ChatGPT host delivery not independently confirmed. |
| VIS-002 | P0 | Desktop/mobile E2E for animation, sliders, drag, rotate, zoom and touch | Chromium, Firefox, WebKit desktop + mobile emulation: 81/81; physical devices and multi-touch pinch not verified. |
| VIS-003 | P0 | Nested labels overlap, overflow, line conflicts, missing fonts and unreadable sizes | Actual defect fixture detects overlap, overflow, clipping, crossings, missing font risk, small font and blocked engine. Font availability is heuristic, not glyph-level proof. |
| VIS-004 | P0 | Normal, zero, negative, missing and divide-zero expected results | Unit tests cover these cases, invalid nonfinite values and bounded overflow. |
| VIS-005 | P1 | Single parameter changes at least three different visual engines | Actual D3, ECharts and p5 values match at four revisions (4,11,0,4); broader bidirectional engine events remain open. |
| VIS-006 | P1 | Coordinate-free desktop and mobile composition | Rich plan compiler, native-resolution nested panels, portrait/desktop switch and shared data. Actual responsive fixture 1120→390→1120; no nested label issues after adaptive ticks. Not universal freeform reflow; bounded height; large plans need splitting. |
| VIS-007 | P1 | Unified timeline, trajectories, keyframes, pause, seek/fast-forward and repeat | Implemented: shared continuous clock, x/y/opacity keyframes, cue changes, seek, pause, speed and repeat; six browser configurations passed locally. Explicit silent timeline; device speech remains step-based; embedded panel positions, not arbitrary internal engine animation tracks. |
| VIS-008 | P1 | Stable work ID, local changes, history and cross-session recovery | Implemented: explicit AES-GCM save, stable work ID, append-only revisions, private recovery file, history, cross-context recovery and delete. Local browser/SQLite tests pass; production D1 verification required. Fixed 90-day expiry, 20 revisions, 100-work launch cap; no automatic save or key recovery. |
| VIS-009 | P1 | Scatter, reference lines, intervals, combination charts and advanced transforms | Implemented: numeric scatter, supplied intervals, bar/line combo, reference lines, difference/percent change/moving average/cumulative transforms; browser evidence and boundary unit tests. Grouped/stacked or transformed uncertainty not inferred. |
| VIS-010 | P1 | Branches, feedback, bidirectional edges, swimlanes and label avoidance | Implemented: deterministic automatic/swimlane layout, directed orthogonal routes, branch/feedback/reciprocal edges and label placement; real rendered fixture passed. Dense arbitrary graphs may require refinement; fallback routes explicitly flagged. |
| VIS-011 | P2 | 3D solids, materials, axes, sections, spatial animation and camera controls | Open: spatial graph and camera controls exist. |
| VIS-012 | P2 | Bézier curves, complex vector shapes, clipping, layers, patterns | Open: existing shapes, paths, fills and themes do not satisfy the full requirement. |
| VIS-013 | P2 | Consistent typography, fonts, spacing, themes and colors across engines | Open: shared theme and measured quality foundation exist. |
| VIS-014 | P2 | Static vector/image, animation video and editable sharing | Open: SVG for non-embedded canvases and editable JSON exports exist; mixed export, video and sharing remain open. |

Acceptance evidence: test/visual-evidence-browser.mjs, test/visual-quality-browser.mjs,
test/render-evidence.test.mjs, test/visual-linkage-browser.mjs,
test/visual-plan-browser.mjs, test/visual-plan.test.mjs, test/presentation.test.mjs.
Additional evidence: test/timeline-browser.mjs, test/works-browser.mjs, test/statistics-browser.mjs, test/board-layout-browser.mjs and corresponding unit suites. Synthetic evidence only; no user artwork is silently persisted.
