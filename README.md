# World2 Visual v0.7.0
A stateless MCP App for turning verified information into visual briefs, narrated visual stories and interactive explorers. The caller performs semantic understanding and supplies a validated visual composition. No separate paid model, database or persistent content storage is required.

**MCP endpoint:** https://visual.world2.co/mcp
**Public tools:** `create_brief`, `create_story`, `create_explorer`
**MCP Apps UI resource:** `ui://world2-visual/studio-v7.html`

## Three modes, one composition model
- Brief: a clickable visual composition with evidence, exact values, local edits and zoom.
- Story: the same canvas with at least two explicit animation steps, optional device/browser narration, synchronized step progression, captions and controls.
- Explorer: bounded parameters, ordered arithmetic formulas and bindings to visual text, exact count marks, D3 charts or ECharts values. Undefined calculations are missing, never substituted with zero. Export JSON includes the model and the current parameter values.

## Hybrid visual engine
Rough.js draws hand-sketch shapes and annotations; D3 handles data scales and SVG charts; GSAP controls visual transitions. The same free-position composition can include up to four embedded panels using ECharts (series), p5.js (exact quantities), Konva (draggable concepts) and Three.js (spatial scenes). Choose only meaningful engines; no remote CDN, arbitrary HTML/JS or invented data. The explicit scene model validates bounds, references, evidence and numeric values. Source data remains accessible in the inspector. A 3D layout is a diagram unless genuine measurements are supplied. SVG export is supported for SVG-only compositions; mixed canvas works export JSON to preserve the interactive specification.

## Narration and host limitations
Narration uses browser/device speech synthesis when available, preferring local voices where offered. It does not capture or control native agent voice; no server TTS is used. Caption playback remains available. Host-specific voice permissions, embedded WebGL support and model-context handoff must be verified separately. The public endpoint uses bounded requests and no paid APIs; service-level quotas/rate limiting remain future work. Do not submit secrets; host, browser and infrastructure have their own data handling policies.

## Develop and verify
Node 22; `npm ci`, `npm test`, `npm run build`, `npm run dev`.
Run `node test/protocol.mjs`, `node test/presentation-browser.mjs`, `node test/studio-browser.mjs`, `node test/browser.mjs`; set VISUAL_TEST_URL for deployed verification and CHROME_PATH for a different Chromium executable. Voice synchronization tests use a simulated speech provider, not an audible-device test.
Open https://visual.world2.co/ for explicitly illustrative examples. No claim of ChatGPT app-directory approval. Old public tools from v0.1–v0.3 are retired, not aliases.

## Visual themes
Auto selects a visual theme using the presentation mode and scene structure. Sketch, Editorial (schema value clean), Technical, and Illustrative use a shared palette, typography, stroke, fill, surface and motion token system across SVG and the four embedded renderers. Switching does not alter data, equations, story position or current explorer inputs. Interactive engine panels are rebuilt when the theme changes; their local camera/drag state may reset. Theme selection is stored in the exported composition, not on the server.

## Semantic composition and quality
Each tool accepts exactly one of a freeform document or a semantic plan. A plan explicitly supplies a takeaway, 2–8 information units, intent (sequence, compare, network, layers, overview), optional focus, and evidence. The planner computes a bounded layout with stable item IDs, open pathway stations, aligned comparisons, a focus network, strata or editorial overview. Links are explicit and directed; sequence/layer ordering must come from the caller. No ungrounded ranking, causal inference or quantity is encoded by geometry. Story plans build progressive steps from the supplied items. Explorer plans can bind to item text or item-value IDs. Arbitrary visual composition remains possible with document.
Geometry-based layout review returns advisory warnings for label fit, small text, overlap, density and repeated title. This is not a subjective aesthetic score or a semantic fact checker. Long supporting facts remain in detail fields, with a mobile reading index and evidence inspector. No external AI calls are added.

## Research and visual feedback (v0.7)
Semantic plans produce up to three vertical-spacing candidates. The browser renders candidate canvases offscreen and measures actual SVG text overflow, overlap and font size. It chooses a candidate without changing meaning, source evidence or values; freeform and mixed-engine work is reviewed without unsafe geometry changes. These checks are geometry/readability heuristics, not vision-model aesthetic judgment. Users can explicitly share a review back to their agent and optionally contribute a 1–5 rating.
Production calls use a dedicated Cloudflare EU-jurisdiction D1 research database through an isolated Worker authenticated with verified Vercel production-project OIDC identity. No long-lived account-wide credential is needed. Operational rows contain bounded enum/numeric fields only, with random per-event IDs; no source text, account identifiers, IPs or original artwork. Tool handler events (not unique users or all HTTP requests) are retained for 90 days. Client feedback is optional. A separate explicitly reviewed text excerpt (up to 4000 characters), selected category and optional rating may be contributed with consent; no automatic raw conversation retention. Contributions expire after 30 days and may be deleted via a receipt; hourly cleanup handles expired active rows. Provider backups have their own retention. Public privacy notice: https://visual.world2.co/privacy.html. Statistics are queried via authenticated D1 console/CLI; no public data export endpoint. Storage failures never prevent generation of a visual work.

### Production workload verification
Vercel production OIDC is verified against the exact issuer, audience, subject, team, project, environment, signature and token validity times. The Worker currently uses a bounded 48-hour snapshot of official public JWKS because live key retrieval in the Worker failed in production. The source snapshot contains public keys only, expires on 2026-12-11 UTC, and must be renewed or live retrieval restored before expiry. Unknown keys trigger an authoritative refresh; expired snapshots are not trusted. Storage failures remain fail-open for the visual tool only, never for database authorization.

## Controlled visual research laboratory (v0.8)
Separate from the three product MCP tools: 130 curated introductory tasks in 13 domains, three initial arms, desktop/mobile rendering, evidence hashes, measured trial table and separate human/agent assessment table. See research/lab/PROTOCOL.md and https://visual.world2.co/lab/tasks.json. External submissions use operator-issued one-task invitations and remain pending until independent measurement. No automatic model purchases. The initial arms test style and pacing, not the full hypothesis space. Human comprehension is unknown until human studies are run. Research data from the user opt-in flow remains separate.

## v0.9.0 — responsive visual composition
Semantic plans (except focused networks and explorer) can carry a separate portrait document with preserved element IDs, facts and sources. The widget switches at 600px; freeform artwork is not automatically reinterpreted. Two matched 780-trial reruns, including final visual refinements, found zero small-label flags versus 390 in the original baseline. Results are versioned in D1; the three image-only Codex assessments apply to the pre-polish revision only, not human outcomes. The production Worker retains strict workload authentication; live JWKS retrieval remains unreliable. An independent twice-daily maintenance task renews the bounded official public-key cache via the authorized Mac CLI and reports failures. It requires that Mac and CLI remain available; keys are never accepted after expiry.
