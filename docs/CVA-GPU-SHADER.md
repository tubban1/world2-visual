# CVA GPU shader — first vertical slice

## Scope and pinned baseline

Branch feat/cva-gpu-shader from origin/feat/cva-integrated-evolution at 2a2c0c1c11b1d3cb622b1845501678e7cfbc03e6 (0.28.0). Core implementation 55057a9. Main, production version and deployment unchanged. No new runtime dependency or MCP tool. No bloom, refraction, gradient mesh, GPU exact-count, new director, scrolling or Story+Explorer integration. The existing full 100-task review is 73.23 overall, art 58.87 (15/15 below 80), multimedia 66.20; formal gate not passed. See [FULL-REVIEW](examples/full-visual-benchmark/FULL-REVIEW.md).

## Design decisions

- Extending kind:field adds only a bounded discriminant to the existing decorative field contract, reusing validation, silhouette, layer, clock and CPU paths. A separate kind:shader would introduce a new element lifecycle, rendering/export branches and tool grammar. Choose field.type gpu-noise (noise-field) or gpu-flow (flow-advection).
- Strict schema; exactly three hexadecimal colors, decorative only, no sources/quantitative detail, no data bindings, no custom GLSL/script/URL/texture, no legacy motion cycles, guided silhouette or print finish. Reject invalid/out-of-range input, not silently truncate it. Display raster sizing is separately budgeted (up to four GPU fields; longest raster side 1024, sum raster pixels at most 2,097,152). Those are configured limits, not measured hardware performance.
- Noise uniforms: scale 0.5–8 default 3, warp 0–1.5 default 0.6, contrast 0.5–2 default 1.2; flow scale 0.5–6 default 2, strength 0–1 default 0.55, curl 0–2 default 1. Both speed 0–0.35 cycles/s default 0.1; seed and phase reuse field contract. Fixed GLSL only; seeded integer hash, bounded loops, explicit color conversion. Ridge uses fwidth-based attenuation and frequency 11 instead of 18; domain orbit and deformation make clock changes visible. Antialias improvement is an implementation change, not a quantified visual-quality result.
- Raw WebGL2, not a second Three bundle. Lazily load a standalone backend. One active shader context per page, one shared framebuffer allocated once to max dimensions at mount; viewport/scissor per layer; immediate drawImage into layer canvas, no preserveDrawingBuffer, no per-frame resize or schema parsing. Dispose buffers/programs/shaders/context. Context creation/compile/draw/loss errors switch to existing CPU wash or stream and actual renderer/reason is recorded in evidence.
- Native Three/sculpture budget: for a document containing any kind:engine, shader deliberately starts on CPU, adding zero shader contexts to existing native engine contexts. Existing engines retain their original lifecycles and may own more than one context; this slice does not claim a new page-wide native-context cap. Shader-only view uses at most one. Conservative policy also applies to non-WebGL native engines.
- Story phase is a pure function of absolute time, field phase and speed. No separate clock or frame accumulation. Briefs render at t=0. Seek and backwards seek reproduce the same absolute frame. CPU wash fallback is static (existing washRaster), CPU stream follows phase; fallback is not GPU pixel-identical or fully parameter-equivalent. Context loss stays on CPU for the view lifecycle.
- SVG stores embedded raster snapshots only for shader layers; existing vector geometry/text remain vector. PNG and MP4 use the same frame-markup/render path; MP4 awaits readiness and pins backend tier, aborts if tier changes rather than silently mixing renderers. Existing render_work is not required or expanded by this work.

## Changed files

| Area | Files |
|---|---|
| Strict schema / compiler | lib/shader-field.mjs, lib/art-fields.mjs, lib/composition.mjs, lib/presentation.mjs |
| Discovery | lib/visual-guide.mjs, lib/server.mjs (guide description only) |
| Shader/backend | ui/shaders/field.js, ui/engines/shader-field.js, ui/shader-layer.js |
| Integration/evidence | ui/composition.js, ui/render-evidence.js, ui/optional-engine.js |
| Assets | scripts/build.mjs, scripts/dev.mjs |
| Tests | test/shader-field.test.mjs, test/shader-field-browser.mjs |
| Existing test contract maintenance | test/{advanced-art,art-fields,creative,data-art,expressive,motion-primitives,presentation,research,visual-quality}-browser.mjs |
| Reproduction | benchmark/gpu-shader-studies.mjs, benchmark/shader-contract.mjs, benchmark/shader-regression.mjs |
| Evidence | docs/examples/gpu-shader/ |

## Actual test results

- node --test test/*.test.mjs: 229/229 passed (223 original + 6 new). Build passed.
- Original browser/protocol script inventory: 29/29 successful runs, combined across original run and corrected retests (not one uninterrupted green suite). Initial 20/29; corrected 7/9, final 2/2. The existing protocol scripts (modern and legacy) passed. All nine modifications are test-only: six stale 4-tool expectations changed to exact five names, data-art director expected candidate count 3→5 (as already asserted in baseline unit test), presentation top-level SVG selector and explicit local voice mock (baseline narrator requires localService), local research intercept uses actual origin, visual-quality resource intercept uses actual v0280 asset path. Preserve raw failures and retries; no changes to Director or speech implementation.
- Shader browser: Chromium, Firefox, WebKit at 1120 and 390 viewport, 6/6, WebGL2 used in all. Two fields of different dimensions share one actual WebGL2 context. Decoded pixel SHA-256 same seed/time repeat, seed change differs, ordered/random seek and actual playback paused-frame re-seek match, context-loss injection switches both families to CPU. Chromium desktop additional forced unavailable WebGL2 and forced compile failure passed. SVG raster payload + preserved text and PNG actual download pass in all six.
- Chromium 0.2 s MP4 at 30 fps: actual 51,833-byte file, six paint frames. In the strengthened test, each actual pre-encoding board-pixel SHA-256 equals the corresponding exported SVG independently rasterized at the same dimensions and clock time. This does not claim decoded lossy MP4 is pixel-identical, nor cross-browser MP4 encoding support. The report includes all six hashes.
- t=0 vs t=5 Chromium: mean absolute RGB differences 22.90899 and 21.55244 (0–255), fraction pixels with max channel difference >=8: 0.88450 and 0.87887 for noise and flow. Demonstrates movement rather than only uniform/metadata change. Firefox/WebKit values and per-frame digests in the report.

[Evidence gallery](examples/gpu-shader/README.md) · [Browser report](examples/gpu-shader/technical/verified-report.json) · [Regression combined](examples/gpu-shader/technical/regression-combined.json).

## Token and build footprint — measured

Actual in-memory MCP client tools/list + guide structuredContent serialized JSON, o200k_base (not envelope/model output). Baseline → candidate: catalog 5273→5279 (+6); creative 546→546; field 2562→2803 (+241); generative 2829→3070 (+241); new shader 140, shader:noise-field 262, shader:flow-advection 256. Five tool names unchanged. Widget 1,117,185→1,121,342 bytes (+4,157); independent lazy shader asset 4,751 bytes. No new runtime dependency. [Raw measurement](examples/gpu-shader/technical/contract.json).

## Art comparison

Actual frozen prompts E024/E027/E029, historical scores 59/53/57, rendered before/after on pinned baseline and new candidate. Anonymous paired double AI review, actual digest-verified stills. Baseline re-review 73/66.5/67.5 (mean 69.00); new 69/69/82 (mean 73.33). Strict pass 0/3; conservative selection prior/prior/current, selected mean 73.83. No fact errors in reviewed candidates. Not a full benchmark, human judgment or shader-only ablation: redesigned composition also changes. E024 paper folds/material and focal light insufficient, E027 coherent flock insufficiently recognizable, E029 atmosphere stronger but ring/occlusion/depth need revision. [Before/after screenshots, inputs, reviews](examples/gpu-shader/README.md). Full formal quality gate remains unpassed.

## Known limits / pending verification

Real GPU/mobile device performance, GPU memory, frame time and long-run stability not measured. Desktop browsers with 390px viewport do not represent real phones. Cross-device and cross-GPU pixel identity not measured or promised; the tested deterministic criterion is within a browser/configuration. CPU fallback substitutes existing art fields; static wash cannot preserve noise animation. Exporting long/high-resolution stories may be expensive due to per-frame raster copy and PNG serialization; performance pending. Mixed native-engine policy is deliberately conservative; no measured mixed-context performance claim. No new aesthetic gate pass. No production deployment.

## render_work recommendation

The fifth tool remains registered and unchanged. Separate follow-up: introduce an explicit default-off server flag for render_work; when off, ensure instructions, discovery and output delivery references no longer advertise it, and test exact four-tool modern/legacy catalogs and both flag states. Audit existing consumers first rather than silently remove a tool during shader work. This slice does not implement, call or depend on render_work; direct headless GPU shader support through that tool is not asserted.

## Local reproduction

Run build and unit tests; run test/shader-field-browser.mjs (VIS_OUT for output folder); run benchmark/shader-regression.mjs with explicit output path (VIS_TEST_FILES optionally selects scripts); run benchmark/shader-contract.mjs against the pinned baseline worktree as in script source. Browser tests require locally installed Playwright browsers/Chrome. Paired art evidence generated by benchmark/gpu-shader-studies.mjs, actual render-full and existing review-appearance workflow. No production calls are required.
