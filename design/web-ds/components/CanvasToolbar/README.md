# CanvasToolbar

The editor's tools: one is active at a time. It floats over the canvas on the left, and becomes a row at the bottom on phones.

## Anatomy
`.rw-chrome.rw-toolbar` (`role="toolbar"`, `aria-orientation`) → `.rw-tool` icon buttons → `.rw-toolbar-sep` between groups: navigate (Select, Pan) · draw (Boundary, Block, Exclusion zone, Cable) · annotate (Measure, Note) · history (Undo, Redo).

## Rules
- The active tool has `aria-pressed="true"`: `color-brand-subtle` fill, `color-brand-text` icon and a `color-brand-border` edge. Other tools are `color-text-muted` icons on clear, with a `color-state-hover` hover.
- Every tool has a single-key shortcut, shown in its tooltip (`.rw-tool-tip`, the inverse tooltip with a `.rw-kbd`) and in its accessible name: "Draw boundary (B)". Tooltips open after 400 ms of hover, like every tooltip, and at once on keyboard focus. Every icon-only button in the canvas chrome (tools, zoom, north arrow, lock, hide, status toggles) has one.
- A tool with variants (Place block: string inverter or central; Measure: distance or area) shows a corner mark (`.rw-tool--flyout`); press and hold, or right-click, to choose.
- Undo and Redo are disabled when there is nothing to undo or redo; they never disappear, on phones included.
- On phones the drawing tools collapse behind Draw boundary, which then shows the corner mark (`.rw-tool--flyout-phone`). On a phone held sideways (landscape, under 520 px tall) the tools are the same short row, top left.
- Tools are `control-md` (36 px), and `target-touch` (44 px) under `pointer: coarse`. Arrow keys move between tools; Enter or Space picks one.
- The surface is `.rw-chrome`: strong glass with `shadow-glass-float`, so the tools stay legible over the plan.
