// Authoring directions, not aesthetic scores or capability claims.
// Current operator names are documented in the existing typed grammar.
const p=(intents,approaches,checks,review)=>Object.freeze({intents,approaches,checks,review});
export const cvaDomains=Object.freeze({
 information:p(["comparison","hierarchy","culture","distribution"],[
 ["Editorial silhouette","Make the represented subject itself the dominant image; integrate exact labels into the composition.","artboard, vector, lettering, repeat"],
 ["Information landscape","Organize meaning by scale, proximity and rhythm; separate background texture from measured marks.","sceneGroup, field, text"],
 ["Material metaphor","Use original material or object forms to express the claim; keep comparable quantities on a common encoding.","dataArt, repeat, paint"]],["Exact values and units","Legible hierarchy at mobile size","No invented order or association"],"Full canvas and mobile-size inspection"),
 art:p(["creative","culture"],[
 ["Emergent sculpture","Use a coherent silhouette driven by one generative law, with differentiated density and focal tension.","field:stream, growth, volume"],
 ["Material gesture","Create a purposeful relation between deposit, grain, color, and negative space.","field:wash, pigment, brush"],
 ["Structured textile","Build interlocking thread families or relief; coordinate all layers rather than adding unrelated textures.","field:woven, sceneGroup, paint"]],["Original subject-led form","No decorative quantitative claims","Depth, texture and negative space"],"Actual render; compare with high-end reference principles"),
 science:p(["mechanism","space","change"],[
 ["Mechanism choreography","Reveal a component by its function, maintaining its identity across the causal sequence.","sceneGroup, rig, timeline"],
 ["Invisible field","Expose a qualitatively illustrated field around a real component, separating decorative flow from validated quantities.","field:stream, particles, vector"],
 ["Manipulable explanation","Tie controls to the stated equation or geometric relationship and show the consequences in the same composition.","explorer, bindings, engine"]],["Correct component relations","Assumptions and model limits explicit","No fabricated simulation accuracy"],"Key states plus real playback and parameter tests"),
 data:p(["comparison","change","distribution","uncertainty"],[
 ["Data-grown form","Encode eligible integer counts as exact fiber lanes or meaningful unit marks; let the supplied data determine the occupied structure.","dataArt:fiber_count, repeat"],
 ["Engraved evidence","Shape measured profiles or observations as engraved geometry with visible exact scale and labels.","dataArt:profile_engraving, vector"],
 ["Uncertainty landscape","Use aligned uncertainty extents and translucency without implying a probability distribution.","dataArt:uncertainty_ink, paint"]],["Exact encoding and legend","Zero differs from missing","No decoration masquerading as evidence"],"Check values against dataset and inspect actual marks"),
 motion:p(["sequence","change","mechanism"],[
 ["Continuous identity","Keep the same object through coordinated transformations instead of replacing slides.","timeline, glyphMorph, sceneGroup"],
 ["Rhythmic field","Make phase and movement communicate a relationship, not merely decorative activity.","field, particles, timeline"],
 ["Cinematic passage","Reveal scale, detail and time by deliberate camera or group movement; keep captions tied to relevant moments.","camera, sceneGroup, timeline"]],["Motion has explanatory or artistic purpose","Temporal order correct","Seek and reduced-motion paths"],"Actual playback recording, keyframe and seek tests"),
 knowledge:p(["relationship","hierarchy","exploration"],[
 ["Organic topology","Use an organic contour or branching metaphor only where supplied topology supports it.","dataArt:network_constellation, vector"],
 ["Constellation of meaning","Make links and groups readable at focus and overview scales; decorative background never creates edges.","dataArt, sceneGroup, text"],
 ["Conceptual layers","Reveal containment and dependency through coordinated foreground/background structure.","sceneGroup, paint, vector"]],["Every edge grounded","No implied unsupplied hierarchy","Readable labels and links"],"Edge audit, dense and mobile render"),
 interaction:p(["interaction","exploration","comparison"],[
 ["Responsive sculpture","Give controls direct visible consequences on an exact bound geometry or count.","explorer, repeat, dataArt"],
 ["Linked detail","Keep visual identity stable across parameter changes and reveal meaningful differences.","explorer, bindings, sceneGroup"],
 ["Visual experiment","Let the user manipulate a real model parameter, with explicit boundaries and reset.","explorer, engine, formula"]],["Control discoverable","Actual bounded results and reset","No unsupported model"],"Interact at min, max and intermediate values"),
 space:p(["space","mechanism","exploration"],[
 ["Spatial sculpture","For artistic subjects use depth-coherent particle geometry and intentional lighting; distinguish projected art from rotatable 3D.","field:volume, engine"],
 ["Measured assembly","Preserve exact world positions and dimensions; frame geometry with controlled materials and clear labels.","engine:space, world coordinates"],
 ["Section and material","Reveal interior or surface relations through sectioning and camera movement without inventing geometry.","engine:space, material_surface"]],["Exact units when supplied","Orbit/section actual behavior","Projection not claimed as world-space"],"Actual orbit/section tests, multiple camera views"),
 simulation:p(["mechanism","interaction","change"],[
 ["Model as moving form","Use a bounded, explicit state model to drive visual changes; avoid fake scientific fluid or growth claims.","explorer, formula, bindings"],
 ["Emergent artistic behavior","Use seeded procedural growth or particles as an artistic process, with no calibrated scientific assertion.","field:growth, particles"],
 ["Conservation sculpture","Maintain an exact invariant through responsive unit/shape redistribution.","repeat, explorer, dataArt"]],["Model equations and invariants","Bounded states and reset","Distinguish artistic from scientific simulation"],"State oracle, actual parameter changes and playback where applicable"),
 multimedia:p(["sequence","culture","mechanism"],[
 ["Visual score","Build a subject-specific composition whose visual rhythm supports narration and captions.","story, timeline, sceneGroup"],
 ["Layered explanation","Synchronize formula, illustration and paced reveal; preserve each medium's meaning.","math, vector, timeline"],
 ["Atmospheric narrative","Use original generated textures and movement as a supporting medium, never as ungrounded evidence.","field, timeline, narration"]],["Captions match the content","Silent fallback and readable text","No claimed audio capability without testing"],"Actual playback with and without sound")
});
export function domainDirection(domain){return cvaDomains[domain]??null}
