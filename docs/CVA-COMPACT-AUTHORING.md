# Creative Intelligence 0.30.0 — compiler increment, candidate only

Base: e96e4f1, feat/cva-review-loop. No production release or marketplace submission.

## Changes
- One flat draft contract for preflight and preview: draft contains mode plus the actual create fields (artboard/document and mode settings). Remove mode and frame for create. Obsolete nested arguments are rejected rather than silently repaired. Guides, prompts, skills, benchmark harnesses and tests updated together.
- Existing artboard path accepts points (optional closed polygon) or explicit commands, exclusively. Optional box establishes local numeric 0–100 geometry for points and curves. Absolute paths/anchors still have their distinct explicit meaning. Coordinates and stroke extents are validated; IDs, evidence and facts are unchanged.
- A gradient shorthand expresses colors and local direction (0 right, 90 down), lowering to canonical linear paint with evenly spaced stops. No new renderer, topic presets, public tool or model calls. Full paint remains available for exact stops.
- Preflight reports the actual ink contrast and a suggested accessible color without changing the input.
- Unified version 0.30.0 in server, health, manifests, telemetry, widget and tests.

## Reproducible evidence
See examples/compact-authoring-0300. npm test: 255/255; build passed; legacy and modern protocol scripts passed; 14/14 desktop/mobile presentation checks; six actual non-UI exports passed. Four public tools and five prompts/skills remain. Local opt-in Chrome renderer used, not a production service. The first attempt without CHROME_PATH failed because bundled Chromium was unavailable; explicitly selecting installed Chrome resolved it.

The developer-authored abstract geometry fixture generated two byte-identical PNGs (1600x1000, 198318 bytes, SHA-256 e9d90e2e07c214a3080181cb093807cdc49c8a18c23bb5b4d392c59a564373a8) via actual preflight/create/preview. Final compact input 984 vs 1237 bytes for explicit geometry, a 20.45% reduction for this fixture only. Initial frame visually inspected; title spacing and caption size revised, two advisory warnings became zero. Final frame inspected; it is still a simple flat composition. No independent aesthetic score or creative generalization claim.

## Remaining gates
This is a first compiler increment, not completion of the v0.30 roadmap. Higher-level compositional spatial/material/lighting transforms, robust revision workflows, independent author A/B/C/D and 36 unseen cross-domain tasks, real host/online candidate deployment tests and final release gate remain. The previous 0/16 pilot failure is not replaced by this hand-authored fixture. No new cost or production changes.
