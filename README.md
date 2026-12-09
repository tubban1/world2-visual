# World2 Visual

A stateless MCP App for turning an agent's verified findings into interactive visual briefs. No paid model, database, account or content persistence is required. The caller performs semantic summarization. This service validates and renders bounded structured data; its optional text extractor selects verbatim candidate lines, not AI summaries.

Endpoint: https://visual.world2.co/mcp.
Tools: `extract_information`, `visualize_information`.
MCP Apps UI resource: `ui://world2-visual/studio-v3.html`.

Supported blocks: metrics, bar/line charts, linear flow, timeline, comparison, risks, sequential sketch story, notes. Rough.js draws hand-sketch marks; D3 handles scales. SVG and accessible HTML preserve the underlying data. No invented risk scores or dependencies; source references are optional, validated IDs. The visual style is switchable. Story playback is local, user-controlled, honors reduced-motion preference. No remote CDN or arbitrary HTML/JS execution. Tool content is request-scoped; the host and infrastructure have their own data handling policies. Do not submit secrets. The public endpoint has bounded requests and no external paid APIs; service-level quotas/rate limiting and private enterprise deployments are future work.

## Develop
Node 22; `npm ci`, `npm test`, `npm run build`, `npm run dev`.
Connect a compatible MCP Apps host to the /mcp endpoint; open the site to see an explicitly illustrative demo. No claims of ChatGPT app-directory approval.

## Visual scenes (v0.2.0)
Rough.js and D3 render free/automatic graph layouts; GSAP reveals strokes and steps. ECharts renders numeric series, p5.js draws exact quantity marks, Konva provides draggable concept boards, Three.js provides explicitly positioned spatial scenes with orbit/zoom. Optional engines load only when their scene is used from versioned same-service static assets; MCP UI CSP allows this origin for assets only. All labels and data are validated declarative input; arbitrary executable content is prohibited. Text/number/relationship evidence remains accessible if a renderer is unavailable. The spatial scene represents a diagram, not automatically inferred real measurements. Source data stays in the widget. No external AI call or database. Not every EDU library is included: unrelated UI frameworks, audio, utility and game libraries are intentionally excluded.

## Freeform studio (v0.3.0)
Use compose_visual to design a single visual composition from ordered, bounded scene primitives instead of fixed templates. Each step specifies visible IDs, focal IDs and optional positions to move the same objects. Charts use source-supplied values; shape/text layout is authored by the agent, not inferred measurement. Click elements to inspect attached evidence and exact chart values. Edit labels/positions locally, export JSON/SVG, or explicitly share the edited document with an MCP Apps host using updateModelContext when supported. The compose tool accepts an existing document and validated edits; there is no server-side persistence. Optional UI engines from v0.2 remain available through visualize_information. No arbitrary HTML/JS, remote content or extra model call. Use a small number of visual elements and retain important context in detail fields.
