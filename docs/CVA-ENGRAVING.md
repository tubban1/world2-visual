# CVA v0.27.0 candidate — free-axis data engraving

**NOT PASSED.** Production remains v0.21.0; no approval to release. Read the previous [aesthetic study](CVA-AESTHETIC-STUDY.md) for its different same-task comparison.

## Design research and translation

[Visual Cinnamon's Sony Music Gold Record project](https://www.visualcinnamon.com/portfolio/sony-music-data-art/) and its [design process](https://www.visualcinnamon.com/2020/06/sony-music-data-art/) demonstrate subject-derived data fingerprints, layered detail and iteration. The [creators' interview about animation in Data Sketches](https://valhead.com/2017/04/27/animation-in-dataviz-data-sketches/) emphasizes getting the static form right before applying purposeful motion. These are principles, not copied templates/assets.

## Implementation

- New profile_engraving mapping in the same canonical engine and four-tool surface. Three to eight metrics in one supplied series, each with its own explicit positive display maximum and optionally distinct unit. Other dataArt mappings reject mixed units.
- Default radial scales or fully authored free-axis zero/limit/label positions; all axes use one layout mode. Custom axes must have meaningful extent and remain inside the plot area. Exact marker point is the linear interpolation from zero to maximum at value / maximum. Maximums are chosen display scales, not physical/safety limits.
- Tapered curved ribbons, strands, gradient, spread and twist create an authored visual silhouette. Ribbon width, overlap, orientation and finish are decorative rather than quantities or measured relationships. Quantitative endpoints are drawn above decorative ribbons. Missing and out-of-domain values have no marker; zero has a marker at the zero point. No fabricated values or causal claims.
- Story sequentially highlights complete measurements without changing positions or inventing intermediate measurements. Explorer updates the geometry and exact values with explicit scenario status; out-of-scale values retain their exact labels.
- Mobile companion table exposes all current metric values and maxima, including missing values and out-of-domain state. The artwork itself remains intact.
- Full engraving schema disclosed through creative/engraving. No additional library or tool. Automatic director does not invent axes/maxima.

## Actual original outputs

Both examples use six hypothetical readings (84 lux, 35 °C, 64%, 7 units, 12 mm, 80 kPa), with stated arbitrary visualization maxima. They are developer-authored studies, not real instrument data or independent author tasks.

| Artwork | Output | Independent weighted static score |
|---|---|---:|
| Anatomy of a signal | [PNG](examples/cva-engraving/signal.png) / [SVG](examples/cva-engraving/signal.svg) | 71 |
| The six winds of an instrument | [PNG](examples/cva-engraving/portrait.png) / [SVG](examples/cva-engraving/portrait.svg) | 78 |

[Explorer scenario](examples/cva-engraving/explorer40.png) and [actual four-second 120-frame Story export](examples/cva-engraving/signal.mp4). [Independent raw review and scoring](examples/cva-engraving/review.json). One separate Codex reviewer, two anonymous static images; weighted mean 74.5 using novelty 25, impact 20, integration 20, composition 15, detail 10, clarity 10. The reviewer considered the radial design polished but still chart-like, and the free-axis fan more distinctive but less immediately readable due to overlaps and scale geometry. No reviewer factual flags. This is not a controlled comparison with v0.26's different tasks and unweighted scores. Human and independent motion review remain pending; no claim of generalized creative quality.

## Technical evidence

158/158 final unit tests. Actual Chromium, Firefox, WebKit desktop: both works have six exact value/max markers, zero measured label issues and zero server geometry warnings; SVG export and exact source inspector verified. Foreground markers after artwork, Story highlight/reverse seek with unchanged geometry, actual 120-frame AVC MP4, Explorer 84→40→120 (no quantitative marker)→0 all verified. At 390px, both works remain functional but have 15 small-label warnings each; a separate 14px HTML exact-data table is visible and tracks scenario values and out-of-scale state. Small-label warnings remain genuine defects, not waived. Both MCP protocol tests, prior five data-art mappings and motif collection regression passed. [Desktop evidence](examples/cva-engraving/chromium-report.json), [mobile evidence](examples/cva-engraving/mobile-report.json). No new native marketplace host acceptance.

Keep the mean >=80 and minimum >=60 criterion and independent author, motion and human checks. Next improvements: genuinely different data-driven structures, meaningful motion beyond highlights, unobscured scale grammar, original authorship across unfamiliar subjects and better narrow-screen artistic composition.
