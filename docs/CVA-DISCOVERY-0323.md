# Visual explanation discovery and independent review — 0.32.3

Status: candidate, not approved for public release.

## Discovery diagnosis

In a 0.32.2 direct diagnostic session, the agent reported four available tools, omitting explain, while the server's tool catalog contained all five (including the guide). The full explain input was 19,775 serialized bytes and advertised nested discriminated scene-part unions/positional tuples. This is model-reported visibility, not proof of a specific client filtering rule. After compacting the wire schema to 8,829 bytes, a Codex app-server mcpServerStatus/list call returned all five tools. Explicit full-catalog and explain-only diagnostic calls succeeded (the full-catalog run corrected invalid IDs on retry). The exact host filtering/selection mechanism is not isolated.

## Independent review and subsequent changes

Independent Codex CLI review completed (model identifier gpt-6-luna, not represented as Astra). Reviewer recommended source anchors on illustrated scenes, persistent beat captions and additional malformed geometry tests. All three implemented after review. Scene references cite the subject, not measured geometry; explicit localized detail and schematic notice preserve that distinction. Captions reproduce exact source facts. Runtime domain validation stays strict, including rejected extra fields, incorrect types and invalid vector commands.

The first compact natural-language trial used explain in 6/6 sessions, but created 0/6: untyped geometry and low-contrast authored palettes were common blockers. Follow-up gives shared scene fields explicit types without advertising the original nested unions/tuples, permits 16 parts per scene and retains the 96-part total limit. Optional semantic palette tones are corrected with a contrast receipt, preserving original geometry colors, paper and ink. Low-contrast paper/ink still rejected. No silent fact or structure changes. Public schema is approximately 10 KB.

## Evidence

Final full unit suite 308/308; build; dual MCP protocol; 3 illustrated-story browser states, 4 response-plot browser states, 14/14 presentation checks and real SDK AppBridge handshake passed. Actual desktop/mobile fixture screenshots inspected. No public ChatGPT-host or human comprehension test; fixture art is not autonomous.

Same six natural-language requests, independent local Codex sessions, no tool-name guidance: 0.32.2 first baseline 0/6 quick acceptance (five timeouts); 0.32.3 initial compact run 6/6 chose explain, 0/6 created, no timeouts; final post-review 6/6 chose explain, 5/6 created, 4/6 passed the source/phrase/exact-model oracle, no timeouts, 10 actual rendered PNGs. AE01's 25 eligible states matched the independent formula. AE02 used display labels "Time" and "Energy used" instead of exact source equation labels; exact-label oracle failed and the response plot was absent. This is not established arithmetic error. AS01 failed after repeated misuse of vector parts (fill rather than color, missing commands). All five successful works lack original scene groups. Thus autonomous original illustration acceptance remains 0/6; the fixes do not prove artistic improvement. Need a common, compact source-grounded scene authoring syntax and exact formula naming, then fresh autonomous art-and-content evaluation. No final independent post-change verdict beyond completed initial review and developer retests.

Evidence in examples/quick-0323, with separate initial/final natural-run reports, selected synthetic diagnostic receipts, Codex review, test logs and actual PNGs. No production deployment or merge.
