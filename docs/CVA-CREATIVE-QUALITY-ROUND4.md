# CVA v0.25.0 candidate — compact artboard and bounded independent quality loop

**NOT PASSED.** Production stays v0.21.0. No reduction in the mean 80 / minimum 60 creative gate, semantic correctness, human and motion review requirements.

## Generic authoring layer
The same four MCP tools accept a compact Artboard instead of a plan, director or canonical document. Paths use absolute canvas coordinates and typed M/L/Q/C/Z tuple commands. Named anchors resolve to identical points; the compiler derives conservative bounds, including thin lines, and produces the same canonical document. No executable markup or remote resources. Text, ellipse, rect, path, count and native advanced elements can be composed. Wide strokes up to 96 canvas units, explicit decorative-only stroke bleed, and count size in canvas units (maximum requested diameter, uniformly shrunk within a group when needed) reduce coordinate errors. Native advanced rendering, Story and Explorer continue to use the canonical engine.

## Bounded autonomous quality loop
Run test/creative-quality/round4/loop.mjs with VIS_ROUNDS=1..3 and optional VIS_TASKS JSON, local synthetic tasks only. Each cycle invokes a separate Codex author, actual MCP validation, actual Chromium capture, exact label/anchor/count checks, independent visual reviewer with anonymous image names, scoring, and feedback to the next author. Every failed/unreviewed task scores zero; no cherry picking. External sessions are sequential and timeout bounded. This is a local development test harness, not a production AI service or continuous background scheduler. Final structured output constrains the outer envelope and isolates each artwork JSON parse; the inner payload is still strictly validated.

| Actual run | Rendered / total | Mean including failures |
|---|---:|---:|
| Original four, cycle 1 | 1/4 | 18.25 |
| Original four, cycle 2 | 3/4 | 52.5 |
| Different holdout four, cycle 1 | 0/4 | 0 |
| Holdout cycle 2 | 2/4 | 35 |
| Holdout, structured envelope fresh author | 1/4 | 17.5 |

No run meets the AI static sample gate; not a human panel or motion assessment. Original cycle 2 successful scores 69, 80, 61. Its route was geometrically continuous but visually obscured, flagged by reviewer. Holdout first batch had malformed raw JSON (unquoted word seventy); structured envelope prevents one invalid inner JSON from losing valid siblings, but remaining independent authoring errors persist. Holdout cycle 2 reviewer miscounted gold marks (actual count 9, blue 18); measured rendered diameters 29.191632 and 28.298193, respectively, failed the requested equal-size constraint. Original results and reviewer flags preserved. Equal-size check added after runs; no claim it has passed in a fresh author run. Final structured output actual acceptance 1/4. Do not compare different task sets as a controlled aesthetic trend.

- [Original run scores](examples/cva-quality-round4/original-history.json)
- [Holdout run scores](examples/cva-quality-round4/holdout-history.json)
- [Structured run scores](examples/cva-quality-round4/structured-history.json)
- [Lantern, actual independent 80-point image](examples/cva-quality-round4/lantern.png)
- [Repaired letter, actual 73-point image](examples/cva-quality-round4/repaired-letter.png)
- [Four-second 120-frame actual Story export](examples/cva-quality-round4/artboard-story.mp4), technical fixture, not aesthetic motion proof.

## Technical evidence
151/151 final unit tests. Actual Chromium, Firefox, WebKit and 390px viewport Artboard Brief/Story/Explorer checks passed, including shared endpoints, 12 -> 24 -> 0 exact marks, timeline seek; Chromium actual 120-frame MP4. Both MCP protocols passed; four tools, earlier v0.25 inventory 4169 o200k_base tokens (offline serialized JSON, not billed usage). No additional front-end dependencies. The final changes after browser tests were guide wording, local benchmark structured output and equal-size check, not renderer changes. Native marketplace host, independent dynamic aesthetics and human review remain unverified. Preserve original evidence in NAS; keep candidate out of production.

## Next engineering priority
Make authoring constrained at the actual mark schema level (not merely JSON string packaging), with short exact error paths and bounded per-work revisions; guarantee shared sizes for explicitly grouped count encodings and prevent semantic path occlusion. Expand independent unseen task sets and reviewers, and separately measure Story/Explorer visual quality. Do not infer success from a single 80-point picture.
