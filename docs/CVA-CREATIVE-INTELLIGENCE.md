# Creative Intelligence 0.29.4 candidate

Base 51baf59. Host-led creative workflow, no new rendering operators, no server model/API key. Four public tools remain. Five portable instruction-only skills (director, author, critic, refiner, responsive) and five standard user-selected MCP prompts. The ZIP is intended for the existing remote-MCP listing's skill upload; it is not an installed or approved marketplace update. The root portable manifest and Codex compatibility manifest use the existing product name. See https://developers.openai.com/plugins/deploy/submission and https://ts.sdk.modelcontextprotocol.io/v2/servers/prompts.

## Review and authoring
- Input JSON Schema describes defaults as optional. Preflight catches nested draft and bare root envelopes, gives exact contrast path, measured ratio and suggested accessible tone. No silent repair or relaxed validation.
- Optional creative/preview returns a real PNG with hash, dimensions and byte receipt when a trusted renderer is configured. Production default has no renderer, reports unavailable. Local self-hosting: VISUAL_ENABLE_LOCAL_RENDER=1 VISUAL_ENABLE_RENDER_WORK=0. No public unbounded paid browser service.
- Explicit user-authorized review:host requests an actual JPEG handoff to negotiated image-capable AppBridge. Not an automatic model turn or independent review. Other hosts may require manual export. Canonical UI URI and optional asset paths unchanged.
- Design moves are short transferable principles and reference leads, not a visually audited corpus or copied artwork.
- After negative critiques, skills additionally require the main form to embody transformation and reject decorative connectors/positions implying unprovided data.

## Evidence and limitations
[Evidence directory](examples/creative-intelligence/).
Frozen prior baseline: 40 ordinary synthetic prompts, 17 valid/rendered, zero passed; no longer an unseen holdout. See preserved baseline records.
Controlled pilot: four selected development prompts across art, data, motion and interaction, four configurations with same candidate engine and independent Codex author sessions. Skill content and actual MCP prompt text explicitly injected for experimental isolation, NOT marketplace skill loading. All 16 originally failed, including nested envelope, contrast, extent and invalid JSON errors. D's actual visual revision was evaluated separately, not a completed four-arm trial. No causal skill advantage established.
Diagnostic recovery: first two responses per case, only explicitly recorded wrapper and palette repairs, six valid works rendered, six stills, no engine issues. Independent double critique: all six under gate or rejected, two data visuals fact-vetoed for implied spatial ordering. Art conditional mean 75.17; data conditional mean 75.5 (one eligible). These are not aggregate quality or independent host tests.
Revision selected the best fact-eligible case per rendered domain. One revised art work rendered; two reviewers in the SAME paired comparison rated prior 71 vs revised 84, no fact-error flags, still REVISE. Earlier unpaired art rating 84.5 differs; preserve both results. Data revision timed out, prior retained. No successful motion/interaction generation in this pilot. No claim of full behavior or human gate.
Technical checks: 252/252 unit, both protocol scripts, 14 presentation checks, sandboxed image context handoff, six headless exports, actual four-tool PNG preview (1600×1000, 80542 bytes). No complete browser suite rerun after this change; no marketplace automatic skill loading or real-host review verified.
Release remains candidate until technical and creative scope reviewed. No new production rendering cost or external AI call.
