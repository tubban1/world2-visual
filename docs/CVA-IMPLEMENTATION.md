# CVA — Creative Visual Engine implementation charter

Approved product direction (2026-12-10): the first impression must be creative, striking and worth exploring. Transform ordinary text into unexpected, useful visual experiences. Do not default to cards or conventional charts. Accuracy, evidence, accessibility and safe execution remain hard gates, not trade-offs. A quiet, high-end ink composition can be as striking as a luminous particle field. Respect explicit user taste; default to content-led surprise. Do not treat any list of style names as exhaustive.

Canonical research: [Creative Visual Atlas](CREATIVE-VISUAL-ATLAS.md), 16 exploratory families / 128 directions. Its taxonomy is a research inventory, not a set of renderer types. The eight executable dimensions remain Geometry, Generation, Arrangement, Appearance, Typography, Motion, Interaction, Semantics. Mood, visual metaphor, style and narrative intent are authoring choices over this shared grammar, not a parallel six-dimension architecture or fixed template marketplace. Three creation intents (brief, story, explorer) share a compiler and renderers. Keep the fourth guide tool. Exact capability syntax is disclosed only when requested; no arbitrary user JS, CSS, GLSL, URLs or runtime CDN imports.

## Library strategy
EDU checkout at 7af4b93: 45 unique entries across two library declarations, including add-ons, and 299 Git-tracked HTML files in the inspected inventory. References do not prove successful runs. Prior works include gesture-particles, DNA helix instancing, noise terrain, Zdog illustration, physics, laser story and musical solar system. Reuse the principles, not obsolete script versions or generated HTML. Existing D3, p5, Rough, GSAP, Three, Konva, ECharts, MathJax and Mediabunny are the first choice. No new library in the first slice. Review licenses, reproducibility, version pin, host sandbox, payload, CPU/GPU cost and failure modes before any adoption. Candidate later: OpenType for glyph contours; Pixi for large 2D GPU workloads only if measured gain over Canvas/SVG; Flubber or pinned GSAP plugin for topology morph; Matter/Rapier for explicit simulation; no duplicate general engines by default.

## Delivery sequence
CVA-01 / VIS-024: research-to-capability register and creative direction contract. Discover references; identify what makes the composition surprising and meaningful; propose distinct concepts at authoring time, choose one by default, support requests for alternatives. No extra paid model invocation.
CVA-02 / VIS-025: generic glyph generation, repeat, explicit instance arrangement, quantitative and decorative roles, exact count binding, bounded resource validation. First vertical slice in this release.
CVA-03 / VIS-026: composable art direction, palettes, fonts, materials, layered groups, compositional hierarchy. First native paper/ink/font/texture and per-repeat mark colors implemented; richer group transforms, gradients, masks, typography, adaptive art layouts and cross-engine art direction remain.
CVA-04 / VIS-027: seeded fields, curves/contours, layered particles, organic materials, reusable generative geometry. Existing library algorithms before new dependencies. First deterministic scatter, radial, spiral and phyllotaxis are available, not a fluid/shader system.
CVA-05 / VIS-028: advanced story (group motion, paths, field phases, multi-scene cameras, glyph-level transitions). Prior 13 actions support repeat element-level entrances and spotlight; no new per-instance timeline yet.
CVA-06 / VIS-029: hybrid story/explorer, richer state bindings/events, alternate concepts and art preferences without compulsory configuration. First repeatCount numeric binding implemented; hybrid mode and recompose UI not yet.
CVA-07 / VIS-030: evaluate, measure and revise actual artwork. Blinded comparison, factual oracle, cross-browser/mobile/native host and exports, resource budgets. No invented aesthetic score; do not promote a feature solely because a screenshot exists.

Further professional geometry, events, formula morphing, particles, multi-scene, reusable components, quality repair and disclosure validation remain tracked in VIS-ROADMAP.md; this document resolves the previously overlapping proposed roadmap identifiers. Keep creative exploration open-ended and treat implementation phases as increments, not a hierarchy of importance.

## First vertical slice (v0.14.0 target)
Native repeat: one local ellipse, rounded rectangle or normalized M/L/Q/C/Z glyph, replicated by grid, radial rings, spiral, phyllotaxis, seeded scatter or polyline arc-length. Per-element explicit palette or theme color, indexed gradient/cycle, size and rotation, opacity, stroke. Quantitative role: one mark per supplied integer unit, exact visible number and unit/name caption plus inspector, no variable mark size/opacity, minimum opacity 0.8, no scatter. Low-contrast count marks receive a contrasting outline; arbitrary overlapping decoration can still hurt legibility, so inspect rendered work. Uniform size reduced conservatively for disjoint marks inside each repeat; different groups can have different sizes, so count is the encoding, never area. Degenerate/too-small geometry rejected. Decorative role: non-data, no evidence refs or quantity unit; use separate visual layers and label decorative content as appropriate. Max 240 marks per repeat, 1200 per document. Invalid/undefined/non-integral or over-budget bound counts omit marks and show unavailable rather than fabricate or round. Art is optional: explicit native SVG background, high-contrast ink, three system font families and bounded procedural paper texture. Embedded panels retain their own base theme.
Compile through the same existing document schema; no generated HTML or new frontend dependency. Three entry points and 13 motion actions remain. Expose creative overview and focused glyph/arrangement/appearance/art sections plus document kind repeat. Core catalog stays compact. Export native vector, PNG, work file and story via existing shared renderer.
Three original author-supplied test compositions from same example data (50/30/20): seed garden, constellation, woven threads; plus an original non-quantitative ink landscape for prose about the water cycle. These are demonstrations of composition, never runtime presets. They validate one primitive slice, not full CVA or artistic superiority. Expand to 12 held-out domains, four genuinely differentiated art directions including cartoon and ink, 3 concepts per subject, and actual host trials in subsequent increments.

## Acceptance gates
Hard: no invented data, references, quantities/edges; exact values and meaningful mark mapping; bounded deterministic render; reject unknown fields and executable source; explicit unavailable state; keyboard/reduced-motion and readable text; preserve export frame and controls. Test all three modes and focused disclosure against real MCP calls. Artistic evaluation separately: first-view attraction, surprise, original structure, coherent art direction, clear visual hierarchy, interpretability, useful interaction and preference fit. Compare independently with v0.13 and native model output; human review required before declaring preference superiority. Do not require user to choose styles before first output. No claim of unlimited creativity or full coverage.

## First actual render evidence
The four images below were captured from the working MCP-driven studio in Chromium; not reference images, not static mockups, and not a promise of complete style coverage. These are deliberately early author-supplied compositions. The water scene is an ink-inspired conceptual diagram, not authentic traditional painting; woven marks are a simplified textile metaphor. They prove that the same generic primitives can represent different structures; independent creative preference and held-out authoring tests remain necessary.

| Seed garden | Constellation |
| --- | --- |
| ![Actual garden](examples/cva/garden.png) | ![Actual constellation](examples/cva/constellation.png) |
| Woven threads | Ink-inspired prose |
| ![Actual threads](examples/cva/textile.png) | ![Actual ink-inspired landscape](examples/cva/ink.png) |

Release candidate tests: 113/113 unit tests; actual MCP calls and browser rendering in Chromium, Firefox, WebKit and 390px Chromium; exact 100 marks in each example; repeatCount changes and unavailable projections; story forward/reverse seek; actual SVG exports; prior protocol, locale, motion and SDK AppBridge regressions passed. Offline o200k_base compact catalog 3,598 vs reconstructed full-schema 66,750 (94.6% smaller), creative overview 3,910, overview + arrangement schema 4,458. Not provider billed tokens. Native ChatGPT app refresh, independent creative preference and 12 held-out subjects remain unverified. No extra libraries introduced.

## v0.15.0 — CVA-03/04/05: artistic fields and paint

Two generic capabilities, not style templates: bounded linear/radial gradient paint on custom filled vectors, and a decorative parametric curve field (wave, orbit, lobed contour). Field geometry uses a deterministic seed and normalized coordinates; explicit color ramps, stroke, taper and phase. Optional motion.cycles uses the same Story clock for playback, seeking and exports. Brief/Explorer render phase zero; animated Story needs an explicit timeline or semantic/direction settings. No free-form shader execution, URLs or new dependencies. Field cannot carry evidence refs or factual detail, is non-focusable, and is not a physical or numerical model. Limits: 24,000 samples per document, 8,000 animated samples per frame. MP4 bypasses static frame reuse when fields animate. These are curve fields, not true simulated fluid, particles or ink diffusion.

| Luminous signal | Editorial engraving |
| --- | --- |
| ![Actual signal](examples/cva-fields/signal.png) | ![Actual editorial](examples/cva-fields/editorial.png) |
| Ink-inspired water cycle | Orbital learning |
| ![Actual ink](examples/cva-fields/ink.png) | ![Actual orbit](examples/cva-fields/orbit.png) |

Real MCP-driven local browser screenshots; author-supplied compositions, not autonomous aesthetic validation. The ink example remains simplified vector illustration. The curve field may be composed into many different art directions, but advanced texture, actual particle simulation, comic character grammar, typography outlines, hybrid events and independent preference evaluation remain open. Release gates: 116 unit tests; actual desktop Chromium/Firefox/WebKit and 390px viewport; four compositions, native SVG exports, phase reverse seek, explorer value updates; Chromium 6-second AVC MP4 with 180 fresh paints; prior CVA and MCP regression. New syntax via creative/field and creative/paint, plus document/field.

## v0.16.0 — expressive primitives and comparative concepts
CVA-03/04/05/07 incremental. Three velocity fields (curl, vortex, drift) drive independent particle positions by bounded, seeded fixed-step integration; cached tracks are sampled on the shared Story timeline for deterministic seek and export. Trails are sampled from prior positions. Brief/Explorer display phase zero. This is artistic advection, not a calibrated scientific or fluid simulation. Maximum 220 particles per element and 440 per document. Brush: pressure samples, smooth Catmull-Rom centerline, varying-width seeded bristles and layered wash silhouettes, wetness/grain controls. This approximates ink spread; it does not simulate pigment or paper absorption. Figures: configurable color, hair, head proportions, facial expression and limb endpoints; speech bubbles and independently placed vectors make comic compositions. Story steps show and hide panels, not a skeletal rig or continuous character pose interpolation. Lettering: native text tracking, fill, outline and offset shadow; explicit paper contrast checked. No font extraction, glyph morphing or external assets. No new dependencies.
The same supplied learning-cycle concept was independently authored in three structurally different compositions. The concepts guide encourages agents to compare visual metaphors, deliver one by default, and issue separate create calls on request for variants; there is no automatic multi-variant generator or selector yet.

| Cosmic particles | Pressure-dependent ink | Comic panels |
| --- | --- | --- |
| ![Actual cosmos](examples/cva-expressive/cosmos.png) | ![Actual ink](examples/cva-expressive/ink.png) | ![Actual comic](examples/cva-expressive/comic.png) |

[Particle animation intermediate frame](examples/cva-expressive/story.png). Actual MCP-driven browser outputs from author-supplied test documents, not autonomous creative blind-test results. Technical gate: 120 unit tests; Chromium, Firefox, WebKit, mobile viewport; SVG export; particle forward/reverse seek; comic scene sequencing; Explorer numeric binding; actual Chromium AVC MP4 export (180 frames); previous CVA, both MCP protocol paths and SDK host bridge regressions. Four tools; offline o200k_base compact inventory 3618 tokens versus reconstructed full-schema 88038 (not actual API billing). Art-specific preference testing, fully general character geometry, rich scene transitions, actual ink diffusion and Story/Explorer hybrid remain open. Previous v0.15 ink screenshot corrected from its separately preserved production evidence; old regression output paths are isolated from new evidence.

## v0.21.0 — integrated CVA 0.17–0.21
[Roadmap and capability boundaries](CVA-17-21.md): structured data-to-art, composable scene groups, four procedural surface materials, kinetic native lettering, and a brief-only heuristic creative director. No new runtime dependencies or MCP tools. Subjective creative quality, full character rig, physically based materials and autonomous prose concept generation remain open.

## v0.22.0 candidate — creative quality gate
See [creative-quality evidence and limits](CVA-CREATIVE-QUALITY.md). Technical candidate; aesthetic gate not passed.

## v0.23.0 candidate — detail and actual creative comparison
[Second-round quality assessment](CVA-CREATIVE-QUALITY-ROUND2.md): weighted silhouettes, resampled closed contours, directional pigment diffusion, richer lighting, 21 typed channels, cubic ribbon fields and interactive candidate comparison. Technical gate passed; aesthetic gate remains open.

## v0.24.0 candidate — independent authoring and visual feedback
[Round 3 evidence](CVA-CREATIVE-QUALITY-ROUND3.md): explicit local geometry, professional typography, compact authoring guidance and opt-in actual artwork review. Independent authoring and aesthetic gate NOT PASSED.

## v0.25.0 candidate — artboard and bounded autonomous quality loop
[Round 4 evidence](CVA-CREATIVE-QUALITY-ROUND4.md). Four tools; compact canvas-space authoring, explicit anchors, actual three-mode browser tests, five independent author/review cycles. Aesthetic and independent authoring gates NOT PASSED.
