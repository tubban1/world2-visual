# GPU shader vertical slice — actual rendered evidence

Pinned baseline: 2a2c0c1 (0.28.0). Each side was actually rendered through local MCP and Chromium. These are three developer-authored redesigns of frozen art tasks, not a shader-only ablation or a full benchmark rerun. The image digests in the render reports were verified against these committed PNG files.

| Task | Baseline 0.28 | GPU redesign | Paired AI scores (old → new) |
|---|---|---|---|
| E024 Winter light on folded paper | ![Baseline](comparison/before/render/E024-main.png) | ![GPU](comparison/after/render/E024-main.png) | 73 → 69 |
| E027 Fictional migrating flock | ![Baseline](comparison/before/render/E027-main.png) | ![GPU](comparison/after/render/E027-main.png) | 66.5 → 69 |
| E029 Distant imaginary planet | ![Baseline](comparison/before/render/E029-main.png) | ![GPU](comparison/after/render/E029-main.png) | 67.5 → 82 |

[Anonymous paired review](comparison/appearance-report.json) · [Frozen task prompts](comparison/before/tasks.json) · [Before inputs](comparison/before/authored.json) · [After inputs](comparison/after/authored.json) · [Before render report](comparison/before/render-report.json) · [After render report](comparison/after/render-report.json)

Two separate AI critic sessions per candidate. New mean 73.33 vs baseline re-review 69.00; strict appearance gate 0/3, formal status incomplete. Conservative selection keeps the baseline for E024 and E027, the new candidate for E029 (selected mean 73.83). No human review or claim of generalization. The original benchmark's historical individual scores are not the paired re-review scores.

## Actual browser evidence

| Browser | Desktop (1120px) | Narrow (390px) |
|---|---|---|
| Chromium | ![Chromium](technical/chromium-1120.png) | ![Chromium narrow](technical/chromium-390.png) |
| Firefox | ![Firefox](technical/firefox-1120.png) | ![Firefox narrow](technical/firefox-390.png) |
| WebKit | ![WebKit](technical/webkit-1120.png) | ![WebKit narrow](technical/webkit-390.png) |

| t=0 | t=5 | CPU fallback |
|---|---|---|
| ![Initial](technical/time-0.png) | ![Five seconds](technical/time-5.png) | ![CPU](technical/chromium-1120-fallback.png) |

[Strengthened six-case report](technical/verified-report.json) · [Initial report](technical/report.json) · [SVG](technical/chromium-1120.svg) · [PNG](technical/chromium-1120-export.png) · [Actual MP4](technical/actual.mp4) · [MCP token/byte audit](technical/contract.json) · [Combined original regression](technical/regression-combined.json) · [First regression failures](technical/original-regression.json) · [Retry](technical/regression-retry.json) · [Final two](technical/regression-final-two.json).
