# DonutChart

One whole split into a few parts, when the share matters more than the exact value.

## Rules
- Five parts at most, largest first, clockwise from 12 o'clock, with "Other" (`color-chart-5`) last whatever its size. More parts than that: use a bar chart.
- A ring (stroke 14 on a 100 viewBox), with a 1.2-unit gap between segments and a `color-bg-muted` track. The centre holds the total in `font-size-xl` and what it is.
- The legend beside it is the data: swatch, name, value and percentage, in tabular figures, in the same order as the ring (`.rw-legend--values`). Below 480 px it moves under the ring.
- Hovering or focusing a segment or a legend row lifts that segment (others fade to 40%) and shows the chart hint with its value and share.
- Never two donuts side by side to compare: use one bar chart.
