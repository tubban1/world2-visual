# World2 Visual

A stateless MCP App for turning an agent's verified findings into interactive visual briefs. No paid model, database, account or content persistence is required. The caller performs semantic summarization. This service validates and renders bounded structured data; its optional text extractor selects verbatim candidate lines, not AI summaries.

Endpoint: https://visual.world2.co/mcp (planned until verified).
Tools: `extract_information`, `visualize_information`.
MCP Apps UI resource: `ui://world2-visual/brief-v1.html`.

Supported blocks: metrics, bar/line charts, linear flow, timeline, comparison, risks, sequential sketch story, notes. Rough.js draws hand-sketch marks; D3 handles scales. SVG and accessible HTML preserve the underlying data. No invented risk scores or dependencies; source references are optional, validated IDs. The visual style is switchable. Story playback is local, user-controlled, honors reduced-motion preference. No remote CDN or arbitrary HTML/JS execution. Tool content is request-scoped; the host and infrastructure have their own data handling policies. Do not submit secrets. The public endpoint has bounded requests and no external paid APIs; service-level quotas/rate limiting and private enterprise deployments are future work.

## Develop
Node 22; `npm ci`, `npm test`, `npm run build`, `npm run dev`.
Connect a compatible MCP Apps host to the /mcp endpoint; open the site to see an explicitly illustrative demo. No claims of ChatGPT app-directory approval.
