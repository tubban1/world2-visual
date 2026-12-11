# CVA v0.28.0 candidate — content direction and continuous narrative motion

**Creative gate NOT PASSED.** Production remains v0.21.0. This iteration improves reusable authoring and motion, not a claim of an improved general aesthetic score.

## External research and content implications

| Reference | Observation | World2 application |
|---|---|---|
| [The Spark, Codrops, 9 January 2026](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/) | Establish story beats and a coherent world before choosing a technical stack. Character, space, UI and timing serve the story. | Design a single meaningful scene, keep identity across beats, let motion communicate a relationship. |
| [Ciel Rose, Codrops, 7 April 2025](https://tympanus.net/codrops/2025/04/07/case-study-ciel-rose/) | Subtle deformation, easing and visual continuity support the subject rather than replace it. | Support continuous curved journeys, explicit joins and review the actual transitions. |
| [The Pudding storytelling guide](https://pudding.cool/process/how-to-make-dope-shit-part-3/) | Focus on the audience and the central supported finding; let successive visual states convey an argument. | Separate content analysis, visual concept and storyboard from rendering; avoid filler and unrelated effects. |
| [The Pudding AI experiment, July 2024](https://pudding.cool/2024/07/ai/) | The creators separately assessed ideation, data work, storyboard/prototyping and development/writing. Fast generation did not remove the need for critical review. | Keep independent authoring, factual checks and image/motion assessment separate; retain failed attempts. |
| [Dear Data](https://www.dear-data.com/theproject) | Personal observations become unique hand-drawn visual languages with explicit decoding keys. | Start with a subject's lived meaning, not a generic chart. Supply a readable legend for quantitative marks. |

These principles are adapted, not copied designs/assets or trained model weights. Information is Beautiful's specific design page was not retrievable; it is not represented as a reviewed source.

## Implementation

- On-demand `creative/editorial`: audience question, supported discovery, source invariants, three structurally distinct visual propositions, hook/discovery/resolution, meaningful interaction and separate review criteria. Do not invent an insight when the content is insufficient. Compare actual revisions, preserve clarity.
- Story `follow` now accepts a distinct visible static single unfilled native M/L/Q/C vector as well as an open polyline. Each curve is sampled at 64 intervals; arc length is approximate, endpoints exact. Cache sampled route in the compiled semantic event. No arbitrary code. Full control hull and moving box must fit canvas. Multiple disconnected subpaths and closed/fill routes are rejected.
- Optional `continuous:true` requires the route start to match the authored step position, the end to match the next visible step's position, and the start to match the preceding visible step's endpoint. This is positional continuity, not a physical dynamics model or automatic path generation.
- Same four MCP tools, no new dependencies. All detailed grammar is on demand.

## Original short-story experiment

One fictional paper boat carries a message from the first bank, passes a bend and arrives at the opposite shore. Original paper-cut landscape and exact shared anchors; no measured travel distance, speed or geography. The 6.5-second duration is editorial timing, not travel data.

Three versions: initial outlined river, revised freer water silhouette with progressive stage labels, and third iteration with a gold trace synchronized with the boat. All are developer-authored, not independent author holdouts.

| Separate blind review | Initial | Alternative | Preference |
|---|---:|---:|---|
| 1 | 75 | 69 (revised) | Initial |
| 2 | 71 | 65 (third) | Initial |

Weighted rubric: novelty 25, impact 20, integration 20, composition 15, detail 10, clarity 10. Each reviewer is a separate Codex session; each saw four actual sampled frames per version. Both favored the first version for legibility; novelty was 3/5. No factual flags. The third version's perceived route/boat alignment was criticized despite the measured path and trace-fraction checks passing: perception and geometry differ. The result is a failed aesthetic experiment, not an improvement. Full video perception, actual human reviewers and independent-author generalization remain unverified. Do not promote the third version as superior or compare these scores with different earlier tasks.

[Initial](examples/cva-editorial/initial.png), [revised](examples/cva-editorial/revised.png), [final departure](examples/cva-editorial/departure.png), [bend](examples/cva-editorial/bend.png), [crossing](examples/cva-editorial/crossing.png), [arrival](examples/cva-editorial/arrival.png), [actual 6.5s AVC animation](examples/cva-editorial/journey.mp4), [all review results](examples/cva-editorial/review.json).

## Technical checks

162/162 final unit tests. Chromium, Firefox, WebKit desktop and 390px Chromium actual story: eleven sampled positions against independent browser SVG arc-length geometry, maximum error <0.029 canvas units in all sampled runs, exact start/bend/end and reverse seek. Synchronized traced fraction tested at both intermediate steps and completion; actual 195-frame AVC MP4 and SVG. Desktop render evidence found no measured label issues or server geometry warnings at final sampled state; mobile had five small-label warnings, retained. Earlier existing native motion and Three camera orbit regressions and both MCP protocols passed before final guide-only change and added trace example. Final build and units passed. No native marketplace-host verification.

Next: content-specific storyboards with genuine narrative discovery and stronger legible visual metaphors; independently authored unseen themes; human and full-motion review. Preserve mean >=80, min >=60 and factual/technical acceptance criteria. Keep candidate unmerged.
