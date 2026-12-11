# 0.29.3 presentation review evidence

Base: 59f70ac (0.29.2). All commands executed locally on Mac.
Build: npm run build, exit 0.
Unit: npm test, 246 tests / 246 passed / 0 failures / 0 skipped.

Browser and protocol scripts: all exited 0. PASS/TOTAL log-line counts are not assertion counts.

| Command | PASS/TOTAL lines | Exit |
|---|---:|---:|
| node test/protocol.mjs | 5 | 0 |
| node test/protocol-modern.mjs | 6 | 0 |
| node test/presentation-chrome-browser.mjs | 3 | 0 |
| node test/advanced-art-browser.mjs | 5 | 0 |
| node test/art-fields-browser.mjs | 6 | 0 |
| node test/artboard-browser.mjs | 1 | 0 |
| node test/authored-appearance-browser.mjs | 1 | 0 |
| node test/board-layout-browser.mjs | 1 | 0 |
| node test/creative-browser.mjs | 6 | 0 |
| node test/data-art-browser.mjs | 9 | 0 |
| node test/expressive-browser.mjs | 6 | 0 |
| node test/host-bridge-browser.mjs | 1 | 0 |
| node test/motion-primitives-browser.mjs | 3 | 0 |
| node test/next-visual-browser.mjs | 3 | 0 |
| node test/presentation-browser.mjs | 5 | 0 |
| node test/professional-browser.mjs | 5 | 0 |
| node test/research-browser.mjs | 1 | 0 |
| node test/shader-field-browser.mjs | 6 | 0 |
| node test/statistics-browser.mjs | 1 | 0 |
| node test/story-direction-browser.mjs | 3 | 0 |
| node test/studio-browser.mjs | 2 | 0 |
| node test/visual-evidence-browser.mjs | 1 | 0 |
| node test/visual-linkage-browser.mjs | 1 | 0 |
| node test/visual-plan-browser.mjs | 1 | 0 |
| node test/visual-quality-browser.mjs | 1 | 0 |
| node test/works-browser.mjs | 1 | 0 |
| node test/rescan-presentation-browser.mjs after | 0 | 0 |

Presentation chrome: 14 groups (7 desktop + 7 mobile). Shader: 6 browser/viewport configurations. Visual evidence: 6 configurations, 81 checks, zero failures/blockers.
Historical UI resource address continuity checked by both protocol scripts.
The before/after canonical documents are byte-identical. Screenshot SHA-256 values are recorded in the two report JSON files.
On mobile, dense native static works use a horizontally scrollable canvas sized for approximately 12 CSS px minimum text, within the renderer cap. This is not a full responsive rearrangement; authored portrait variants and engine/timeline layouts retain their own handling.
Compact node collision avoidance adjusts nearby plain text presentation only. No authored document mutations. Deliberate contained labels stay intact; arbitrary path collisions are not guaranteed to resolve.
Remaining content-quality issues: excessive on-canvas prose and decorative pointed GPU-flow silhouette. The fixture is intentionally unchanged.
Host production deployment, live ChatGPT app cache and physical mobile-device testing were not performed.
