# Creative Visual Atlas — VIS-024+
Date: 2026-12-10. Exploratory research and engineering direction, not a released feature list.

## Objective
Expand the creative possibility space before choosing implementation categories. Do not turn the current four design themes into a finite template marketplace. World2 Visual should let an agent create original, meaningful and reproducible visual experiences, not merely recolor familiar charts. The three creation intents (brief, story, explorer) remain entry points, not renderer silos. This atlas is open-ended; its inventory is a first-pass research map, not an exhaustive survey of the web.

## Evidence register
Sources are public references, not imported runtime code. Gallery listings and tutorials were inspected as web text; individual links and visual references are not equivalent to a completed interactive QA run. Study techniques and representation, not proprietary layouts, branding or assets. Check licensing before adopting any implementation.

| Reference | Observed or documented mechanism | What to learn / generalize |
| --- | --- | --- |
| [CodePen Spark](https://codepen.io/spark) | Interactive typographic ripples, wavy range input, hover-reactive gradient, orbital clock, holographic gallery | Input geometry, local interaction, repeated typography, temporal and spatial transformations |
| [CodePen Spark 293](https://codepen.io/spark/293) | Layered SVG sine-wave animation | Parametric curves, layered sampling and coordinated phases |
| [CodePen Spark 349](https://codepen.io/spark/349) | Watercolor-like WebGL flowers, spring-like controls | Procedural textures, organic fields, easing |
| [CodePen Spark 402](https://codepen.io/spark/402) | Text in a WebGL fluid effect, SVG particles assembling into a grid | Field effects, particle state transitions |
| [Dribbble experimental typography](https://dribbble.com/search/experimental-typography) | Typography experiments and poster concepts | Art direction, type contrast, bold composition; static inspiration does not prove executable behavior |
| [Dribbble editorial infographic](https://dribbble.com/search/infographic-editorial) | Editorial data and graphic design | Information hierarchy, annotated focal compositions |
| [CSSDeck labs](https://cssdeck.com/labs/) | HTML/CSS/JS sandbox | Lightweight browser-native visual experiments; not a claim about current popularity |
| [Codrops Creative Hub](https://tympanus.net/codrops/hub/) | Scroll-driven SVG graphs, 3D galleries, parallax, shader experiments | Choreography, scroll-as-clock, layered scenes, gesture-driven space |
| [Codrops generative artwork](https://tympanus.net/codrops/2025/01/15/creating-generative-artwork-with-three-js/) | Grid, palette and noise-based generation | Deterministic procedural sampling, rules and variations |
| [Codrops ink shader](https://tympanus.net/codrops/2026/12/03/procedural-organic-texture/) | Voronoi, hatch, grain and gradient mapping in TSL/WebGPU | Composable field-to-material pipeline, with simpler fallback |
| [Codrops Ink Shader demo](https://tympanus.net/Demos/InkShader/) | Inspectable stages of ink rendering | Intermediate state inspection; separate effect layers |
| [Codrops 2025 review](https://tympanus.net/codrops/2025/12/29/2025-a-very-special-year-in-review/) | Particle dissolve, refraction, text shaders, animated materials, physics, instancing | Renderer capability research; do not assume availability in embedded hosts |
| [Awwwards gradient topography reference](https://www.awwwards.com/inspiration/gradient-topography-animation-demo-1-codrops) | Layered colored contour forms with bold typography | Contour fields and composition, not a copied layout. Gallery index access was unavailable in this research pass. |
| [OpenProcessing](https://openprocessing.org/) | Algorithmic and parametric creative coding community | Procedural geometry, seeded experiments, rule-driven drawing |
| [Three.js examples](https://threejs.org/examples/) | Instancing, morphing, particle attributes, shaders and materials | Native spatial scene extensions |
| [Observable D3 gallery](https://observablehq.com/@d3/-/collection/gallery) | Radial area, beeswarm, streamgraph, networks | General marks and encodings, not only chart presets |
| [Observable Plot grammar](https://old.observablehq.com/blog/introducing-plot-05) | Composable graphical marks and transforms | Independent data mapping and composition; preserve precise scales |
| [Data Sketches](https://www.datasketch.es/) | 24 distinct projects with sketches and code process | Creative exploration before implementation |
| [Film Flowers](https://www.datasketch.es/project/film-flowers) and [author's explanation](https://www.shirleywu.studio/notebook/2025-04-flowers) | Custom petals map rating category, genre, votes and film rating | Data-bound procedural glyph grammar |
| [Royal Constellations](https://www.visualcinnamon.com/portfolio/royal-constellations/) | Family relationships represented as a luminous network | Explicit graph links, edge geometry, selective focus and relation exploration |
| [The Pudding story process](https://pudding.cool/process/how-to-make-dope-shit-part-3/) | Iterative narrative and data representation | Content-led storyboarding, reader-paced transitions |
| [The Pudding Cup](https://pudding.cool/pudding-cup/) | Text-based visual stories, small multiples, varied interaction choices | A compelling work need not be a conventional chart or an animation |

## Divergent possibility inventory
The following 16 families contain 128 illustrative design directions (eight each). These are visual hypotheses, not promised features, mutually exclusive classifications or individual templates. Mix families; a single work may use several. Every semantic mark must have an explicit data mapping or be clearly decorative.

| Family | Eight possible expressions |
| --- | --- |
| 01 Editorial typography | Monumental numeric poster; kinetic headlines; text-as-geometry; typographic waves; asymmetric magazine spread; annotated manuscript; timeline of words; high-contrast manifesto |
| 02 Data glyph art | Flower/petal glyphs; feathers; woven textile; fingerprints; stamp atlas; mosaic portraits; radial emblems; symbolic specimen collection |
| 03 Spatial relationships | Star constellation; orbital system; subway topology; layered ecosystem; branching river network; circular chord relations; clustered community map; architectural adjacency |
| 04 Flow and propagation | Luminous packet trails; particle streams; Sankey ribbons; branching signals; diffusion front; wave propagation; circulation loops; conveyor procession |
| 05 Procedural geometry | Voronoi mosaic; recursive fractal; L-system growth; spirals; phyllotaxis; tessellation; woven curves; parametric wave surfaces |
| 06 Fields and gradients | Flow field; vector field; scalar heat field; iso-contours; signed-distance shapes; interference patterns; gradient topography; threshold regions |
| 07 Organic material | Ink wash; paper grain; watercolor diffusion-like effect; etched hatch; woodcut; fabric weave; liquid gradients; marbling |
| 08 Graphic print language | Halftone; duotone; screenprint; stipple; risograph-like overlap; offset registration; letterpress-like depth; cut-paper silhouettes |
| 09 Light and optics | Glow; luminous edge; prism-like dispersion; transparent glass layers; soft shadow; refraction-like distortion; caustic-like pattern; selective spotlight |
| 10 3D visual objects | Exploded assembly; sectional architecture; molecular model; isometric miniature; layered relief; orbital exhibit; parametric sculpture; spatial comparison (with honest scales) |
| 11 Immersive composition | Multi-scene journey; camera fly-through; parallax depth; viewport transitions; scroll narrative; split-screen reveal; infinite-looking bounded gallery; macro-to-micro zoom |
| 12 Dynamic typography & transformation | Character stagger; letter spacing rhythm; word assembly; stroke writing; kinetic counters; contour morph; equation part replacement; masked reveal |
| 13 Alternative quantitative encoding | Beeswarm; streamgraph; radial timeline; small multiples; treemap; nested packing; dot-density display; calendar heatmap |
| 14 Hands-on exploration | Drag constraint; direct manipulation; brush/filter; compare swipe; editable graph; parameter-controlled field; simulation scrub; branching story choice |
| 15 Narrative devices | Visual analogy; sequential storyboard; before/after transformation; animated causal model (explicit evidence); scale journey; perspective shift; reveal hidden structure; narrative tension/release |
| 16 Hybrid creative worlds | Data garden; constellation atlas; knowledge museum; information city; interactive mechanical theater; living timeline; abstract sound-like score (no actual audio required); topographic knowledge landscape |

## Convergent architecture: independent composable dimensions
1. Semantic representation: exact source values, IDs, units, uncertainty, categories, declared relationships, assumptions and provenance.
2. Visual mark grammar: points, paths, surfaces, text, groups, instances, masks, clips and layers; include symbolic glyph definitions and 2D/3D geometry.
3. Data binding: explicit mapping to count, position, length, angle, area, color, opacity, texture, geometry, animation or input. Use area-correct radius, consistent scales, and honest legends. Distinguish decorative marks from data encodings.
4. Geometry operators: seeded sample, repeat/instance, group, map, curve, radial layout, distribute, pack, partition, path, bounded noise, field/contour, morph.
5. Art direction: composition, hierarchy, typography, palette, stroke, fill, texture, material, light, negative space. Independent of the three tools and animation direction.
6. Time and motion: common clock, nested groups, sequence/parallel/stagger, deterministic interpolation, field phases, camera, continuity across scenes. Current 13 actions are a base, not the limit.
7. Interaction/state: select, drag, compare, input, brush, scroll, playhead, bounded event-to-state transitions; data-bound projections and reversible state.
8. Execution: typed intermediate representation, validator, registered trusted operators, deterministic renderers. Authoring research may prototype in isolated local code; do not expose arbitrary JS/CSS/GLSL execution to the MCP host. Use fixed audited shader families, limits, lazy load, reduced-motion and accessible text fallback. Export behavior must be tested per backend.
9. Agent discovery: keep create_brief / create_story / create_explorer / get_visual_guide. Discover visual capability groups first, then exact operator/mark schemas as needed. Do not list all 128 ideas as tool parameters. Creative breadth belongs to composition and registry; known unsupported operations must fail explicitly.

## Current gaps (v0.13.0)
Existing freeform canvas, four themes, existing D3/Rough/MathJax/ECharts/p5/Konva/Three engines, 13 Story actions and numeric Explorer bindings are valuable. Current plan layouts are limited semantic arrangements; art direction is primarily fixed design tokens. No general nested group/instance grammar, data-bound glyph generator, procedural field/material library, generalized interaction graph or Story+Explorer hybrid. Do not imply that atlas examples already render.

## Roadmap gates — prioritize visible difference over library count
- VIS-024 Creative grammar: design typed groups, instances and procedural geometry/data mappings; build a tiny expressive vertical slice and measure contract growth before expanding. First capabilities: reusable glyph with declared count/size/color binding; radial/grid/along-path placement; layers and explicit decorative/evidence roles.
- VIS-025 Art direction: composable typography, palettes, texture/material and composition constraints; make the same content genuinely different in structure, not just recoloring. Provide at least two distinct layouts with accessible fallbacks.
- VIS-026 Field and generative rendering: seeded fields, contours, particles, noise, bounded effects. Build with existing SVG/Canvas/Three first; optional shaders only after capability probe and profiling.
- VIS-027 Shared time/state: integrate controlled Explorer inputs with Story timeline, define deterministic event semantics. Reuse state and renderer; no new top-level tool by default.
- VIS-028 Spatial language and narrative: cameras, groups, exploded geometry, multi-scene transitions, richer typography/math; no decorative 3D that implies false quantities.
- VIS-029 Creative selection and quality: agent proposes several structurally distinct concepts, chooses for meaning and user intent, validates actual rendered output, revises. No mandatory remote model or network lookup during rendering.

These are research workstreams, not replacements for existing numbered roadmap commitments; reconcile IDs with VIS-ROADMAP.md before release.

## Acceptance benchmark (proposed; no completed runs)
Use twelve held-out subjects across business data, education, science, history, engineering and abstract ideas. Each must produce three genuinely distinct visual concepts from the same authorized evidence, with at least one outside standard chart layouts when justified. Require all three creation intents to share the grammar and test native host, mobile, static/export, seeking, interaction, invalid inputs and resource limits. Never invent edges, physical quantities, uncertainty, causal models or missing values. For example:
- Same categorical values: standard reference chart versus an exact dot mosaic or glyph composition with an unambiguous legend, plus a story/explorer changing the mapping with values kept accurate.
- Explicit network: luminous graph with only supplied edges, focus and filter; no stars suggesting extra relationships.
- Mathematical function: curve, sampled field/contour and meaningful guided sequence; distinguish symbolic from evaluated results.
- Real supplied time series: stream/line comparison; decorative material cannot alter data.
- Supplied spatial geometry: explain assembly/section with honest scale, not an arbitrary city of bar heights.

Hard gates: data and reference preservation, semantic mapping verification, deterministic replay, safe execution, accessibility, no clipping of critical text, host/runtime resource budgets, export claims backed by real output. Blind review against native agent output and v0.13.0 baseline: originality, aesthetic coherence, clarity, information density, interaction usefulness and appropriate motion. Record independent reviewer ratings and disagreements; do not invent pass rates or claim subjective quality from screenshot existence. For exact comparison tasks prefer accurate conventional encodings if an artistic alternative hurts precision. The desired outcome is surprising visual form with equal or better understanding.
