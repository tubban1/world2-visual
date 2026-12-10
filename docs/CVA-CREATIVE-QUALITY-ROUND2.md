# CVA v0.23.0 candidate — second creative-quality iteration

Status: technical gate passed; aesthetic gate NOT PASSED. Production remains v0.21.0. The original v0.22 candidate and review are preserved. See [first-round assessment](CVA-CREATIVE-QUALITY.md). This iteration targets actual visual shortcomings rather than presenting more mechanisms as automatic artistic progress.

## Generic capability increments
- Scalar diffusion now uses a 64×64 grid, conservative no-flux directional transport, optional adsorption, and deterministic continuous multi-scale paper texture sampled into a 160×160 raster. Total mobile plus deposited pigment is conserved in the model. Surface lighting has richer local silk relief and explicit highlight/shadow colors. These remain illustrative physical approximations, not validated fluid or cloth simulations.
- Hierarchical 2D bones can deform bounded weighted polygon silhouettes (up to four distinct bone influences per vertex, normalized weights, 512 vertices per rig). Smooth closed curves are optional, not a general-purpose triangulated 3D skinning engine; no IK, collision, cloth dynamics or arbitrary mesh assets.
- Single closed glyph contours can be arc-length resampled to 96 points, with aligned winding and cyclic offset, then continuously interpolated. Curves are sampled approximations; multi-contour letters/holes and arbitrary installed-font outline extraction are not implemented. Exact-topology mode remains available. Optional gradient paint.
- 21 typed data channels including sRGB color, exact flat vector palette swatches, and base material color. Material shading is not an exact color swatch; use separate flat marks and precise numeric labels. No arbitrary object paths, external executable code, or unbounded simulation.
- A bounded custom cubic Bézier ribbon field with transverse spread and twist provides original decorative visual structures. It is not a quantitative flow representation.
- Both structured-data and prose directors retain actual candidate documents for in-app selection. Geometry chooses the initial candidate, not beauty. User can switch visible compositions; export/save concerns the selected work. Candidate sets are returned only for director requests. Initial MCP tools stay at four.

## Actual second-round works
Four exact archived first-round expressive PNGs were paired against newly authored revisions. Six additional themes are unfamiliar to the first-round suite. All are composed by the same development agent; not independent authorship or random task sampling. The separate Codex review received anonymous A/B contact sheets, task prompts, and six anonymous single works, with no identity key or source. Each was rated on the same six weighted criteria. The original first-round scores are not overwritten; the prior column here is a fresh re-rating by this reviewer.

| Paired work | Prior image score | Revised image score | Actual revised work | Real six-second animation |
| --- | ---: | ---: | --- | --- |
| Pigment | 60 | 71 | [PNG](examples/cva-quality-round2/pigment.png) | [MP4](examples/cva-quality-round2/pigment.mp4) |
| Silk | 64 | 77 | [PNG](examples/cva-quality-round2/silk.png) | [MP4](examples/cva-quality-round2/silk.mp4) |
| Dance | 51 | 75 | [PNG](examples/cva-quality-round2/dance.png) | [MP4](examples/cva-quality-round2/dance.mp4) |
| Letterform | 36 | 85 | [PNG](examples/cva-quality-round2/glyph.png) | [MP4](examples/cva-quality-round2/glyph.mp4) |
| Mean | 52.75 | 77 | Revised preferred 4/4 | |

| Unfamiliar work | Score | Actual render |
| --- | ---: | --- |
| River branching | 77 | [PNG](examples/cva-quality-round2/delta.png) |
| Glass | 75 | [PNG](examples/cva-quality-round2/glass.png) |
| Abstract sound | 78 | [PNG](examples/cva-quality-round2/sound.png) |
| Rainwater | 66 | [PNG](examples/cva-quality-round2/rain.png) |
| Temperature | 66 | [PNG](examples/cva-quality-round2/heat.png) |
| Orbit | 75 | [PNG](examples/cva-quality-round2/orbit.png) |

New unfamiliar mean 72.83, all ten new mean 74.5, minimum 66; no factual flags from this reviewer. The 80 mean gate is not passed; single work minimum 60 passes this review only. Do not confuse the absence of reviewer flags with exhaustive semantic proof. [Complete paired and single scoring reasons](examples/cva-quality-round2/blind-review-summary.json). No independent human or independent motion review yet. The four videos are silent six-second actual engine outputs, not narrated marketing videos; actual export durations 6.301, 3.300, 2.588, 1.789 seconds on one Mac Chromium run. Actual data-driven [color Explorer](examples/cva-quality-round2/color-explorer.png) and [director alternative](examples/cva-quality-round2/director-alternative.png) screenshots.

## Technical verification
141/141 unit tests, ten actual static works with no server geometry warnings, four animated actual 180-frame AVC exports and reverse-seek checks. Chromium, Firefox, WebKit and 390px viewport motion, actual color mapping and alternative switching. Prior data-art suite, two MCP protocol paths and real SDK AppBridge test all passed. Offline token benchmark: o200k_base compact inventory 3,698 (unchanged), reconstructed full-schema reference 272,598 (not billed tokens). Four tools, no added frontend dependencies. This benchmark does not certify native ChatGPT marketplace refresh or artistic quality.

## Next quality constraint
Stop optimizing only primitive count. Improve the art itself: relationship-specific motion rather than generic reveal, richer spatial composition and layered materials, scene silhouettes and skinning, font extraction/multi-contour morphing, and more ambitious independent authoring on unseen complex themes. Expand blinded evaluation beyond one AI reviewer and include actual motion/human review. Preserve original anonymous evidence, exact prompts, scores and selected outputs. Do not publish this candidate as aesthetically certified before the quality gate.
