---
name: visual-author
description: Compile reliable original World2 Visual compositions using focused schemas, exact evidence and actionable preflight corrections. Use after deciding a visual concept or when correcting creation failures.
---

# Author and validate

- Use one grammar. Prefer artboard for free composition (absolute canvas coordinates, marks, box); choose document for canonical elements or precise advanced bindings. Never mix mark syntax and element syntax.
- Ask authoring-kit for the chosen mode, grammar and up to six required operators. Use accepted INPUT schemas. Omit defaulted properties. Include required art, canvas and root fields. Read more operators individually when needed; do not load the entire grammar indiscriminately.
- Create arguments must be exactly {artboard: ROOT} or {document: ROOT}, with story/explorer as sibling fields when required. Only preflight uses draft:{mode,arguments: CREATE_ARGS}. Do not return a bare root or nest mode/arguments in create.
- Text color in artboard is color, not fill. Paths use fill and stroke according to their exact schema. Use six-digit hex, contrast-safe ink and semantic palette tones (each 4.5:1 against paper); omit optional palette entries rather than use low-contrast decoration there. Leave space for stroke width and curve control points. Preserve explicit exact values and units. Never convert null to zero. Use detail for supporting explanations. Decorative fields have a conceptual purpose, not data or source references.
- Story: preserve stable object IDs, define real steps inside the artwork, consult timeline schema for actual time. Explorer: read variables, expressions and binding schemas; use an actual changing visual, verify minimum, initial and maximum. Do not invent measured motion.
- Preflight the complete create envelope (not a bare document) using creative/preflight, draft:{mode,arguments}. Repair exact paths and invariants; do not simplify away user requirements just to pass. Stop after two targeted corrections if blocked. Submit through create_brief/story/explorer only when valid.
- Do not add code, URLs or unknown fields to the grammar. Do not claim rendered success until the actual work is returned.
