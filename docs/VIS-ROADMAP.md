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

## v0.12.0 — VIS-015–021
| ID | Implementation and acceptance boundary |
|---|---|
| VIS-015 | Compact three creation tools + guide. Single-kind schemas and examples; full internal domain/output validation. Offline o200k_base: reconstructed full-schema reference 50,148 tokens versus compact 3,494, math+plot 4,416, full document guide 9,523; cl100k_base: 48,381 versus 3,392, 4,283, 9,214. Actual provider billing and autonomous model task selection not established. |
| VIS-016 | Explicit phrase cues reveal, emphasize or move validated elements using shared clock. |
| VIS-017 | Opt-in mixed-canvas label reposition and simple arrow obstacle routing, exact endpoints, no new measured warnings, unchanged values/sources; real mixed-engine label overlap observations. No guarantee of unrestricted layout repair, pixel-perfect typography or animation-wide collision avoidance. |
| VIS-018 | Lazy MathJax SVG formulas and six bounded function families, exact explorer coefficient bindings. No arbitrary code or proof verification. |
| VIS-019 | Local H.264/AAC MP4 fixed 30 fps with captions and cancellation, local audio up to 24 MB; 180-second bounded export. Synthetic audio test 6 seconds/180 frames/AAC, long silent test 36 seconds/1080 frames. Full 180-second maximum and all codec/device combinations not benchmarked. |
| VIS-020 | Explicit cue boundaries or estimated captions; local recording playback is driven by media clock, VTT export, local-only device speech with completion gates. No automatic word/phoneme forced alignment; recorded audio is not persisted. |
| VIS-021 | 2026-07-28 SDK and 2025-11-25 path verified. Real AppBridge sandbox host tests across Chromium, Firefox, WebKit. Native ChatGPT/Claude review and ARE independent adjudication remain distinct acceptance steps. |

Regression: npm test, npm run build, protocol.mjs, protocol-modern.mjs, next-visual-browser.mjs (VIS_AUDIO=1 VIS_MP4=1; VIS_LONG=1 VIS_MP4=1), host-bridge-browser.mjs, scripts/benchmark-contract.mjs. No additional paid TTS, video or model service.

## v0.12.1 — public feedback and export performance

Issue #5: Chinese-locale p5 external locale requests removed by bundling the production build without friendly-error translation loading; independent gallery navigation; play/pause ARIA state; executable topic examples and element schemas; reuse ECharts instance on bounded scenario updates; requestAnimationFrame resize coalescing; HiDPI p5 marks and demo labels. Explicit chart point tone is caller-selected, never inferred from data.

Full 180-second static-heavy mathematical story: actual Chromium export, 5,400 frames, 30 FPS, 1,746,022 bytes, 117.678 seconds elapsed, 14 raster paints. Identical states and caption text reuse the painted frame; dynamic embedded panels remain on the conservative per-frame path. This is not an all-motion/3D performance guarantee. See test/next-visual-browser.mjs (VIS_MAX).

## v0.13.0 — VIS-022 Directed story animation

Native create_story gains editorial, whiteboard and cinematic directions, declarative staggered entrances, retained-element eased position transitions, progressive stroke trace, wipe, focus dimming, hide, per-cue delay/duration/easing, and narration gating on both speech completion and visual segment time. Explicit document visual style is preserved; auto selects the corresponding theme. Automatic choreography is bounded (six changes per step, forty events total), not automatic understanding or arbitrary animation. Eligible native unfilled paths/vectors and functions can be traced; embedded canvas engines use movement and opacity, not clipping or native stroke tracing. Intermediate SVG, timeline seeking and MP4 use the same sampled state. Device narration is local, not forced alignment or an audio generator. Tests include three directions, reverse seeks, intermediate frame export, explicit invalid effects/timing and retained-element position continuity.

### VIS-023 — Composable visual motion and nested disclosure

Six additional semantic primitives: `follow` (polyline arc-length translation), `transform` (bounded fixed-center scale/rotation), `morph` (matched vector command interpolation), `replace` (two explicitly authored mathematical formulas crossfade), `camera` (native-only pan/zoom), and `orbit` (Three.js origin-centered azimuth/elevation/distance). Native motion is step-local; later steps define their own geometry and visibility. 2D/3D camera framing persists until changed. This is not arbitrary topology morphing, symbolic manipulation/proof, glyph matching, camera target tracking or automatic semantic choreography. Path, transform and camera combinations are validated with conservative bounds and explicit constraints. Embedded engines are not clipped by native SVG camera; the 2D camera rejects mixed-engine canvases. No executable source or URLs.

Tool count remains four. `get_visual_guide(topic:"story")` is a compact basic-settings overview; `section:"motion"` is an index, `section:"motion:<action>"` returns the exact one-action schema and example, and `timing`, `timeline`, `full` sections disclose only the requested depth. Full server-side input/output validation uses the discriminated event union. Offline tokenizer measurement (o200k_base; reconstructed full current-schema reference): 55,215 tokens vs 3,575 compact inventory, 3,970 inventory + overview, 4,257 inventory + overview + follow, 6,581 inventory + full story. These are serialized JSON tokens, not billed provider tokens or a measurement of autonomous agent success.

Acceptance: test/next-visual.test.mjs, test/story-direction-browser.mjs, test/motion-primitives-browser.mjs, scripts/benchmark-contract.mjs. Native vector attributes, camera viewBox, frame export and actual Three camera positions are checked at intermediate, final and reverse-seek times.

## v0.14.0 — CVA implementation starts
See [CVA charter](CVA-IMPLEMENTATION.md) for canonical CVA-01–07 / VIS-024–030 workstreams and boundaries. Initial slice: generic repeat glyphs, six spatial arrangements, custom palettes/rotation/stroke/opacity, explicit native canvas art, exact repeatCount binding. Full CVA, hybrid interaction, arbitrary group/field/shader art, cartoon/comic/ink quality and independent creative preference validation remain open. No dependency additions or new tools.

## v0.15.0 — CVA art fields
CVA-03/04/05 incremental: gradient vector paint and deterministic wave/orbit/contour fields, including Story phase animation and native export. Four new actual artworks in docs/examples/cva-fields. Not a particle or fluid simulation. See CVA-IMPLEMENTATION.md.

## v0.16.0 — CVA expressive art
CVA-03/04/05/07 incremental: integrated particles with trails, smooth pressure bristles, illustrative wash layers, adjustable cartoon figures and speech bubbles, native lettering and comparative concept guidance. Three independent compositions of the same input. See CVA-IMPLEMENTATION.md for capabilities, evidence and limits.

## v0.21.0 — integrated CVA 0.17–0.21
[Roadmap and capability boundaries](CVA-17-21.md): structured data-to-art, composable scene groups, four procedural surface materials, kinetic native lettering, and a brief-only heuristic creative director. No new runtime dependencies or MCP tools. Subjective creative quality, full character rig, physically based materials and autonomous prose concept generation remain open.
