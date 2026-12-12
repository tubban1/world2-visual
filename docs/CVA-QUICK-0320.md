# Quick explanation candidate 0.32.0 — P0–P6

User goal: turn the preceding agent answer into a useful visual explanation in one short follow-up, not a decorative illustration. Shared semantics, separate medium-specific renderers; no separate backend or published MCP apps yet.

## Implementation
- P0: compile verbatim source excerpts, selected facts, relation phrases and typed scenario inputs/formulas into a portable shared model. Reimport rejects independent changes to displayed facts, narration, formula text, bindings, chart data and paths. This establishes consistency only; source selection, transcription, completeness and truth are not independently verified. Advanced authoring remains outside this guarantee.
- P1: new explain tool; first fresh-agent run 1/3. After simplifying schema, removing redundant relation declarations and allowing source-backed additive constants, 3/3 new sessions succeeded with one tool call each (14.994, 15.497, 17.861 seconds to first successful result). No shell, alternate tool or substitute. Three trials are not a population estimate. Rendered frames were captured before the final headline patch.
- P2: goal overview/process/explore selects brief/story/explorer; explicit mode override.
- P3: continuous node/edge transitions, caption/voice synchronization using device speech when supported, step-only PNG selection and early rejection of time-based request for step-only works. Browser uses mocked speech events, not audible playback.
- P4: one formula model drives all labels and graphics; exhaustively checked 861 tank combinations; explicit scenario assumptions. Authored formula and authored checks can still be mutually consistent but incorrectly transcribed.
- P5: shared engine with all/brief/story/explorer inventory profiles, verified through SDK. Do not split or deploy independently yet.
- P6: actual local HTTP, SDK, browser screenshots and autonomous model calls. No production host or human comprehension experiment.

## Independent review
Codex CLI GPT-6-Luna read-only reviewed code and actual screenshots; no writes and no independent tests run by reviewer. Review explicitly rejected formal release: P0, P2 and P5 pass within code scope, P1, P3, P4 and P6 partial. It identified a stale global Story headline conflicting with the active relationship. After review, changed the headline to the exact current narrated sentence, reserved height across steps, and added a regression asserting exactly one matching headline in every step. Full unit suite (293), build, browser and step PNG export passed after this patch. Earlier double protocol and SDK bridge tests passed before the headline-only patch. Fresh-agent results above postdate the review, predate the patch. No claim that Codex has re-reviewed the final patch.

## Evidence and release
See examples/quick-0320 for actual browser images, reports, unit and protocol logs and Codex review. The three initial failed/successful cases are preserved separately from the successful compact-model trials. Local Chrome path was required for headless exports. No production deployment, main merge, public-host audible narration, or human study. Release remains blocked on independent formula/source semantic checking, independent final review, and real published-host verification and user evaluation.
