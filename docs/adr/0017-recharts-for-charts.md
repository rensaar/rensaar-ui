# 0017. Recharts for charts

- Status: accepted
- Date: 2026-12-15

## Context

The design system draws bar, line, stacked bar and donut charts, and says any
library will do, as long as it reads the chart tokens. Apps need them in both
themes, at any width, in server-rendered pages.

## Decision

- **Recharts**, chosen by the owner. SVG takes `var(--rw-color-chart-1)`
  directly, so a theme change needs no redraw, and the parts are React.
- Apps use our `BarChart`, `LineChart` and `StackedBarChart`, not Recharts.
  Their colours, text and spacing come from tokens and can't be passed in.
- `DonutChart` and the small trend line in `StatCard` are plain SVG. They have
  no axes, so Recharts would add nothing.

## Consequences

- Two more dependencies, pinned: `recharts`, and `react-is`, which it asks for
  as a peer. Keep `react-is` on React's version.
- Recharts needs its size before it can draw, so a server-rendered page has the
  table for screen readers and an empty space of the right height until the
  browser takes over.
- Recharts doesn't mark its files `"use client"`. Our charts do.
- The hint and the arrow keys are our own, shared by every chart, as the design
  system's ChartHint card describes. Recharts only draws.
