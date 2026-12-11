# UI resource release contract (0.29.2)

Production MCP metadata and the published plugin's approved metadata are distinct.
On 2026-12-11 a ChatGPT screenshot reported unrecognized art.roughness while the
production tools/call and resources/read HTML rendered that field successfully.
The actual host's cached HTML was not inspected. The installed plugin's tool
descriptions still exposed the retired plan path and fifth tool, establishing
metadata lag, not the exact cause of that specific iframe's cached bytes.

The canonical UI resource address is now frozen at studio-v291.html.
Historical studio-v21 through studio-v29 addresses return exactly the same
latest built HTML, with the same strict document schema and origin/CSP.
These are address aliases, not older implementations or old creation contracts.
Keep asset URLs immutable when changing asset contents; do not rotate the
published UI resource URI on routine releases. The footer identifies the
renderer release; creation metadata also records the renderer version.

Release checks: unit tests 244/244; legacy and modern protocol read all nine
historical addresses and compare exact HTML against the canonical resource;
actual sandboxed AppBridge browser regression through studio-v28.html with
authored roughness and palette passed. This is not a test of the real
ChatGPT marketplace's current cached frame or approval state.

See OpenAI's remote MCP server review requirements, ongoing maintenance:
https://developers.openai.com/plugins/deploy/app-review
Published tool metadata changes and UI resource references undergo continuous
review. Content updates to an existing resource may remain cached by ChatGPT
for up to an hour. Do not claim the marketplace has updated from /health alone.
