import assert from "node:assert/strict";
// Exercise the same user-facing controls, not forced clicks or hidden DOM events.
export async function openEditor(p){const e=p.locator(".composition-editor");if(await e.getAttribute("open")===null)await e.locator(":scope > summary").click();await p.locator('.composition[data-editing="true"]').waitFor();assert.ok(await e.locator(".editor-body").isVisible());}
export async function openExport(p){await openEditor(p);const e=p.locator(".export-menu");if(await e.getAttribute("open")===null)await e.locator(":scope > summary").click();assert.ok(await e.isVisible());}
export async function clickExport(p,name,exact=true){await openExport(p);await p.getByRole("button",{name,exact}).click();}
