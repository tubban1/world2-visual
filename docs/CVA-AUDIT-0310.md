# World2 Visual — candidate audit 0.30.10

Date: 2026-12-12.

## Changes
- Keep artwork first; timeline and explorer controls below the canvas. No focus, overview, reset-view or fullscreen-edit chrome. On narrow screens fit the full canvas instead of automatically enlarging and clipping it. Dense text may be smaller; accessible reading index and authored portrait layouts remain available.
- Rebuild generated assets into the current version path only, removing the stale build directory. HTML/assets use no-store. The existing single advertised resource identifier remains its actual identity, not an alias. No legacy draft wrapper or historical resource aliases are restored.
- Add individual-mark absolute rotation/scale poses to compact scene sequences, with continuous interpolation, visibility and swept-bound validation. This is rigid pose transformation, not arbitrary deformation or a hinge solver.
- Explicit scene sequences display the first authored state at t=0 rather than applying a default entrance wipe. Empty event lists are supported for pose-only sequences.
- Explain exact count groups, group remainder formulas and valid binding targets in authoring guidance, skills and diagnostics.

## Verification and self-review
- 0.30.9: 270/270 unit tests, build, two protocol suites, 14 presentation checks, 17 dynamic state checks, shader browser checks, motion browser (including 3D reverse camera), six browser/device evidence configurations, SDK bridge and six headless exports passed.
- 0.30.10: 270/270 unit tests, build, two protocol suites, 14 presentation checks, 17 dynamic state checks, motion browser and SDK bridge passed again. Exact native-authored replay passed all three requested fin poses and all 25 distinct integer slider values (0–24); actual glyph counts always totaled 24, no browser errors.
- Native fresh Codex CLI sessions called only the candidate MCP. Initial 0.30.9 art and story calls succeeded; explorer timed out after invalid binding attempts. The art output is not accepted aesthetically: flat generic hourglass, insufficient integration of sand and strata, visible title differs from the requested title. The story had an unwanted initial blank frame. After fixes, the fresh 0.30.10 explorer session succeeded in four tool calls, with zero warnings, and the exact original story replay was visible from t=0. These are functional tests, not an aesthetic acceptance of the product.
- Reports and real render evidence: [audit-0310](examples/audit-0310/). No private session logs included.

## Release gate
Production remains 0.30.7. Public ChatGPT connector inventory still requires old draft.arguments, while the candidate deliberately rejects it. The management page did not load an operable rescan control during this audit. Candidate CLI tests and SDK bridge are not a substitute for a fresh public ChatGPT connector test. Do not ship a breaking schema into production until inventory refresh can be verified. The latest public and private plugin release has not been updated by this audit.
