Foundation page showing the categorical (8), sequential (7) and diverging (7) data-viz colors in all four modes, with direct labels on every series.

- **Use it** to check a chart palette after a brand-layer change: every series must stay distinct and labelled in all four columns.
- **Consumer provides:** series names and values. Colors come only from `color-dataviz-cat-*`, `-seq-*`, `-div-*`, `-axis`, `-grid`, `-label`.
- **Rules:** assign categorical colors in order; more than 8 series → group or facet; never rely on color alone (direct labels, patterns or a table view); diverging = blue below, orange above the midpoint, with both ends and the midpoint labelled. Red and green are status colors, never chart scales.
- Separation is proved on every build (ΔE ≥ 6 for every pair, normal vision and protan/deutan/tritan simulation) — numbers in the *Color* section.
- **The chart is a table:** names and values are real cells and each bar stands beside its value, so the card needs no second view. The title and a sentence with the finding come first. Bars take their corners from `chart-bar-radius` and the base line from `chart-grid-width`.
- **Forced colours:** bars and ramps keep their colours (`data-ak-forced-color-keep`); labels, values and the axis become system colours, and every bar keeps its name and value as text.
- **Direction:** the fifth card is the Arabic RTL rendering (bars grow from the inline start), with Arabic names and texts.
