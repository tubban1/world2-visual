# World2 Visual — VIS acceptance register

Scope: the user's VIS-001–014 requirements, not a claim that all fourteen are finished.
Release 0.11.0 implements the principal features of VIS-001–014. Acceptance remains bounded by the evidence and limitations below.

| ID | Priority | Acceptance requirement | Current evidence / limitation |
|---|---|---|---|
| VIS-001 | P0 | Each engine's actual render state, errors, canvas size and element bounds | Implemented client evidence panel, JSON export and explicit host-context sharing; actual browser measurements. Native ChatGPT host delivery not independently confirmed. |
| VIS-002 | P0 | Desktop/mobile E2E for animation, sliders, drag, rotate, zoom and touch | Chromium, Firefox, WebKit desktop + mobile emulation: 81/81; physical devices and multi-touch pinch not verified. |
| VIS-003 | P0 | Nested labels overlap, overflow, line conflicts, missing fonts and unreadable sizes | Actual defect fixture detects overlap, overflow, clipping, crossings, missing font risk, small font and blocked engine. Font availability is heuristic, not glyph-level proof. |
| VIS-004 | P0 | Normal, zero, negative, missing and divide-zero expected results | Unit tests cover these cases, invalid nonfinite values and bounded overflow. |
| VIS-005 | P1 | Single parameter changes at least three different visual engines | Actual D3, ECharts and p5 values match at four revisions (4,11,0,4); broader bidirectional engine events remain open. |
| VIS-006 | P1 | Coordinate-free desktop and mobile composition | Rich plan compiler, native-resolution nested panels, portrait/desktop switch and shared data. Actual responsive fixture 1120→390→1120; no nested label issues after adaptive ticks. Not universal freeform reflow; bounded height; large plans need splitting. |
| VIS-007 | P1 | Unified timeline, trajectories, keyframes, pause, seek/fast-forward and repeat | Implemented: shared continuous clock, x/y/opacity keyframes, cue changes, seek, pause, speed and repeat; six browser configurations passed locally. Explicit silent timeline; device speech remains step-based; embedded panel positions, not arbitrary internal engine animation tracks. |
| VIS-008 | P1 | Stable work ID, local changes, history and cross-session recovery | Implemented: explicit AES-GCM save, stable work ID, append-only revisions, private recovery file, history, cross-context recovery and delete. Local browser/SQLite tests and the 0.10.0 production D1 verification passed. Fixed 90-day expiry, 20 revisions, 100-work launch cap; no automatic save or key recovery. |
| VIS-009 | P1 | Scatter, reference lines, intervals, combination charts and advanced transforms | Implemented: numeric scatter, supplied intervals, bar/line combo, reference lines, difference/percent change/moving average/cumulative transforms; browser evidence and boundary unit tests. Grouped/stacked or transformed uncertainty not inferred. |
| VIS-010 | P1 | Branches, feedback, bidirectional edges, swimlanes and label avoidance | Implemented: deterministic automatic/swimlane layout, directed orthogonal routes, branch/feedback/reciprocal edges and label placement; real rendered fixture passed. Dense arbitrary graphs may require refinement; fallback routes explicitly flagged. |
| VIS-011 | P2 | 3D solids, materials, axes, sections, spatial animation and camera controls | Implemented: six solids, dimensions, rotations, matte/metal/translucent appearance, axes, adjustable clipping plane, linked spatial motion and camera controls. Browser fixture verifies cylinder/torus, clipping and motion. Clipping is not a capped CAD section; no arbitrary mesh import. |
| VIS-012 | P2 | Bézier curves, complex vector shapes, clipping, layers, patterns | Implemented: validated M/L/Q/C/Z vector commands, multiple subpaths, ordered composition layers, dot/stripe patterns, opacity and rectangular/elliptical clipping. No unrestricted raw SVG or external assets. |
| VIS-013 | P2 | Consistent typography, fonts, spacing, themes and colors across engines | Implemented foundation: shared theme colors/font families, semantic typography roles and spacing tokens, quality checks use role size, Konva labels use shared fonts. Glyph-level availability and independent professional-design assessment remain open. |
| VIS-014 | P2 | Static vector/image, animation video and editable sharing | Implemented: SVG with embedded raster snapshots of live engine canvases, 2x PNG, silent timeline video (up to 30 seconds; browser-dependent codec), explicit unencrypted editable file export/import and encrypted works. No automatic publication, cloud sharing links, guaranteed fixed video frame rate or native-host download proof. |

Acceptance evidence: test/visual-evidence-browser.mjs, test/visual-quality-browser.mjs,
test/render-evidence.test.mjs, test/visual-linkage-browser.mjs,
test/visual-plan-browser.mjs, test/visual-plan.test.mjs, test/presentation.test.mjs.
Additional evidence: test/timeline-browser.mjs, test/works-browser.mjs, test/statistics-browser.mjs, test/board-layout-browser.mjs and corresponding unit suites. Synthetic evidence only; no user artwork is silently persisted.

Professional evidence: test/professional.test.mjs, test/professional-browser.mjs and test/fixtures/professional.mjs. Local Chromium/Firefox/WebKit desktop and 390px simulated mobile tests passed for geometry, controls, vector and static downloads; Chromium desktop additionally passed WebM and fresh-context editable-file restore.

## v0.12.0 candidate — VIS-015–021

| ID | Implementation and acceptance boundary |
|---|---|
| VIS-015 | Three creation tools plus read-only topical guide. Compact envelopes retain strict domain validation and full internal output parsing. Initial catalog ~14.45 KB versus ~162.5 KB; actual agent token/workflow cost and native tool selection need measurement. |
| VIS-016 | Explicit phrase cues reveal, emphasize or move validated elements using the shared clock. Not automatic narrative understanding or unconstrained choreography. |
| VIS-017 | Arrow-label geometry detection and optional independent-text-only safe repair with before/after evidence; no changes to data, sources or connected diagrams. Broader automatic repair remains open. |
| VIS-018 | Lazy MathJax 4 SVG with restricted TeX, six bounded function families, explorer coefficient bindings; no arbitrary JS or proof verification. Unsupported formulas report errors. |
| VIS-019 | Client-only 30 fps H.264 MP4 with captions, cancellation and 30-second cap; original silent recording option remains. Browser codec support varies; no audio track or native-host download verification. |
| VIS-020 | Deterministic caption segments and local speech completion gates; fallback to captions if no local voice. Not phoneme/word-level forced alignment; real-device audible tests remain open. |
| VIS-021 | Official v2 SDK 2026-07-28 discovery/list/call/resource path with header validation; preserve 2025-11-25 JSON path for current hosts. Not a claim of all protocol features or native Claude/ChatGPT certification. |

Regression commands: `npm test`, `npm run build`, `node test/protocol.mjs`, `node test/protocol-modern.mjs`, `node test/next-visual-browser.mjs`. Browser matrix uses VIS_BROWSER and VIS_WIDTH; VIS_MP4=1 checks actual encoded download on Chromium. Preview recorder disabled; production release requires host regression, ARE rerun, marketplace review decision and coordinated research Worker version update. No production deployment is implied by this branch.
