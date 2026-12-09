# World2 Visual v0.5.0
A stateless MCP App for turning verified information into visual briefs, narrated visual stories and interactive explorers. The caller performs semantic understanding and supplies a validated visual composition. No separate paid model, database or persistent content storage is required.

**MCP endpoint:** https://visual.world2.co/mcp
**Public tools:** `create_brief`, `create_story`, `create_explorer`
**MCP Apps UI resource:** `ui://world2-visual/studio-v5.html`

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
