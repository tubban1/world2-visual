# CVA v0.26.0 candidate — learn visual grammar from exceptional work

**NOT PASSED.** Production remains v0.21.0. This is an aesthetic research iteration, not a release certification or automatic aesthetic learning.

## Research atlas

Reference works are studied for principles, never used as copied templates or assets. The first four entries were examined through the creators' project descriptions and available work imagery; the remaining sources form a broader research map, not a claim of exhaustive inspection of their galleries.

| Reference | Transferable observation | Engineering implication |
|---|---|---|
| [Film Flowers](https://www.datasketch.es/project/film-flowers) | Visual form itself can encode multiple data attributes. | Custom bounded glyphs, exact count mapping, explicit legends. |
| [Olympic Feathers](https://www.datasketch.es/project/olympic-feathers) | Repeated marks and radial hierarchy can build a cohesive whole. | Shared geometry, intentional density, locally controlled arrangement. |
| [Marble Butterflies](https://www.datasketch.es/project/marble-butterflies) | Data participates in creating the artistic gesture. | Study meaningful trajectory and mark texture rather than ornamental animation. |
| [Hamilton](https://www.datasketch.es/project/an-interactive-visualization-of-every-line-in-hamilton) | A subject-derived visual language can communicate relationships. | Derive layout and shape from the subject rather than a generic dashboard. |
| [The Pudding](https://pudding.cool/) | Reader-led visual explanation. | Sequence revelations and focus the primary claim. |
| [Codrops](https://tympanus.net/codrops/) | Motion should serve content; remove effects that compete for attention. | Assess first frame, transitions and final state, not merely playback. |
| [Awwwards](https://www.awwwards.com/) / [Dribbble](https://dribbble.com/) | Broader sources for visual identity, editorial composition and illustration. | Study distinct silhouette, typography and hierarchy. |
| [OpenProcessing](https://openprocessing.org/) / [CodePen](https://codepen.io/) / [CSSDeck](https://cssdeck.com/) | Broader sources for generative and interaction mechanisms. | Research new composable art primitives rather than copying executable demos. |
| [Three.js examples](https://threejs.org/examples/) / [Observable](https://observablehq.com/) / [D3](https://d3js.org/) | Broader sources for spatial and data-driven geometry. | Only use techniques with meaningful data relationships and adequate reading clarity. |

## Actual implementation

- New `dataArt` mapping `motif_collection`: user-authored closed vector contours, ellipse or rectangle; deterministic grid/radial/phyllotaxis arrangements; optional disjoint cells, size, density, orientation, color and outline. No extra MCP tool or dependency, no arbitrary code or external assets.
- One mark per integer unit, with a globally shared feasible diameter across the collection. Counts outside the exact supported range use exact labels instead of invented marks. Missing values remain missing. This is a univariate exact-count mechanism, not a general multivariate glyph engine.
- Explorer projects the underlying dataset into the same geometry; Story reveals the collection using existing timeline controls. Per-mark native data animation is not implemented.
- Updated on-demand creative/art-direction and creative/motifs guides: derive visual grammar from subject, consider three structurally distinct concepts, subtract competing ornament, inspect at reading size, assess first frame, transitions and final state. These are explicit instructions, not learned model weights.

## Evidence

Two authored original studies use illustrative counts of 24, 12 and 8. First render was visually sparse. A revised deterministic density calculation, stronger label treatment and simpler composition increased mark diameters while preserving exact counts and identical sizes.

| Study | Initial diameter | Revised diameter | Initial score | Revised score |
|---|---:|---:|---:|---:|
| Cabinet | 12.985 | 18.168 | 53.33 | 63.33 |
| Register | 13.856 | 18.008 | 50.00 | 66.67 |
| Mean | | | 51.67 | 65.00 |

Scores are six equally weighted 1–5 criteria converted to 100, from one independent Codex review session of two anonymous same-task pairs. The reviewer preferred the revised image in both pairs. The register was called atlas by that reviewer; matched by pair order and description, not silently renamed in the raw record. Initial fact-error flags refer to ambiguous/incorrect caption wording, not counts; browser-measured counts were correct in both iterations. Originality remained 2/5 for both revised studies. These paired, developer-authored examples are not an independent author holdout, human review, or dynamic aesthetic assessment and must not be compared directly with prior release-gate means.

- [Cabinet initial](examples/cva-aesthetic-study/cabinet-initial.png), [revised](examples/cva-aesthetic-study/cabinet.png)
- [Register initial](examples/cva-aesthetic-study/register-initial.png), [revised](examples/cva-aesthetic-study/register.png)
- [Explorer with changed data](examples/cva-aesthetic-study/explorer36.png)
- [Actual four-second Story export](examples/cva-aesthetic-study/register.mp4)
- [Browser report](examples/cva-aesthetic-study/render-report.json), [raw review](examples/cva-aesthetic-study/independent-review.json), [decoded comparison](examples/cva-aesthetic-study/comparison.json)

Technical evidence: 154/154 unit tests, actual Chromium 1250px renderer, two 44-mark compositions with exactly equal size, no measured issues or quality warnings in revised runs, SVG exports, exact Explorer counts including fractional fallback, actual 120-frame MP4. The research update does not change the mean 80/minimum 60 gate. No claim of full native marketplace verification.

## Direction after this study

Prioritize visual invention over accumulation of primitives: data-defined multivariate forms, subject-specific composition, richer meaningful surface detail, semantic motion and subtractive critique. Use original unseen tasks across artistic families and independent authors, retain unsuccessful attempts, and require motion and human review. The next breakthrough needs originality, not more decorative marks.
