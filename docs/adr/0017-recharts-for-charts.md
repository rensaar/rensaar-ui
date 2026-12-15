# 0017. Recharts for charts

- Status: accepted
- Date: 2026-12-15

## Context

The design system has a bar chart card and says any library will do, as long
as it reads the chart tokens. Line, area, stacked and donut charts are still to
be drawn. Apps already need charts in both themes, at any width, in server-rendered pages.

Versions were checked with `npm view` on 2026-12-15:

| Package      | Version | Notes                                                   |
| ------------ | ------- | ------------------------------------------------------- |
| `recharts`   | 3.11.3  | React components that draw SVG; arrow keys built in     |
| `@visx/visx` | 4.0.0   | Low-level parts: axes, hints and keyboard would be ours |
| `echarts`    | 6.1.0   | Draws on a canvas from one options object; not React    |

## Decision

- **Recharts**, chosen by the owner. SVG takes `var(--rw-color-chart-1)`
  directly, so a theme change needs no redraw, and the parts are React.
- Apps use our `BarChart`, not Recharts. Its colours, text and spacing come
  from tokens and can't be passed in.
- Only the bar chart is built. The others wait for their cards.

## Consequences

- Two more dependencies, pinned: `recharts`, and `react-is`, which it asks for
  as a peer. Keep `react-is` on React's version.
- Recharts needs its size before it can draw, so a server-rendered page has the
  table for screen readers and an empty space of the right height until the
  browser takes over.
- Recharts doesn't mark its files `"use client"`. `BarChart` does.
- The hint over a bar is our own component on an overlay card, as the design
  system's Chart card describes. Recharts only says which group is active.
