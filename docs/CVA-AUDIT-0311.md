# World2 Visual creative capability audit — 0.30.11 candidate

Date: 2026-12-12. Base: 358d3d7. Candidate branch only.

## Independent reviewer access
Attempted actual GPT-6.3-Astra Codex CLI review and Claude Opus CLI review of the previous rejected render. Astra was refused for this ChatGPT account (listed in local model cache but unsupported for the account); Claude OAuth expired. No reviews from those models were obtained. No account credentials changed.

## Generalizable changes
- SceneGroup local geometry supports explicit ordered clipped layers, linear/radial paint, compact gradients, open strokes, and M/L/Q/C/Z curve paths. A mask must be an earlier closed unclipped geometry, not another masked part or actor. No fixed subject-to-layout template, no additional paid backend.
- Add a compact smooth contour through explicitly ordered normalized points; converts to bounded cubic controls without guessing the subject. Reject repeated points; the curve does not promise no self-intersections for arbitrary authored vertices.
- Fix an obsolete title diagnostic: hidden document metadata is not duplicate visible text. Only repeated titles in the same visible state are warned.
- Explicit visible title preservation, better errors for unknown operators, thin material surfaces and letter spacing, preview-first review in guide, prompts and skills. Fix mutable shared guide examples.
- Local headless review frames downsample to <=960px longest dimension and <=440000 base64 characters; full PNG export unchanged. This mitigates observed host result truncation; host-native image understanding is not verified. Production endpoint has no server renderer configured; host context or exported image review still required.

## Actual evaluation
- Final 274/274 unit tests, build passed. Earlier same candidate passed dual protocol, 14 presentation checks, native story replay and all 25 explorer values. Actual new layer render tested outside-mask background, inside-mask color and gradient variation. Final render tests and manual smooth-contour art passed.
- Fresh available Codex GPT-6-Luna medium-effort sessions, native candidate MCP only: The Sea Remembers completed (8 calls, 2 preview calls, 8 internal parts, 7 clipped, exact visible title). The Weight of Time session timed out after 11 completed/failed tool calls, including valid preflight and preview; no autonomous create. Its exact valid draft was replayed unchanged through the candidate MCP by the operator; original image had severe self-crossing geometry. The shell also remains flat and generic.
- Codex events wrapped large PNG image data in text JSON and truncated it; preview calls cannot prove the agent saw the image. Reduced-size review output verified locally. Example hourglass full render 922048 bytes, review 186864 bytes, same authored work.
- Assistant-authored corrective revision of the hourglass uses new smooth contours and layered clipping, exact title, continuous sand to layered sediment, zero structural warnings; it is a visual demonstration of the generic primitive, not an independent author success or proof of gallery quality.
- Evidence in [audit-0311](examples/audit-0311/). Neither the independent aesthetic gate nor public ChatGPT schema refresh/release gate has passed. Do not publish a breaking schema yet.
