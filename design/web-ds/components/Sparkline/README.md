# Sparkline

A tiny trend line under a stat: the shape of the last 12 periods, with no axes.

## Rules
- `.rw-spark`: full width of the stat card, `sparkline-height` tall, one `color-chart-1` line at `chart-line-weight` (non-scaling) over a fading `color-chart-area` fill. No axes, gridlines, dots or hint.
- It always shows the same period as the stat's comparison ("vs November" → the last 12 months). The colour never changes with direction; the delta badge above says whether it went up or down.
- It is decorative next to the number, so it is `aria-hidden`; if the trend matters on its own, give the stat a "View trend" link to a full LineChart.
- Only inside StatCard. Elsewhere, use a LineChart.
