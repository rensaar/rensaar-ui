# SplitPane

Two panes with a divider you can drag: layers beside the canvas, the bill of quantities under it.

## Anatomy
`.rw-split` (columns) or `.rw-split--rows` → `.rw-pane` · `.rw-splitter` · `.rw-pane`. The splitter is a `splitter-size` hit area with a hairline in its centre; `.rw-splitter-grip` appears on hover, focus and drag. Shown here: the lower splitter mid-drag.

## Rules
- The splitter is a focusable `role="separator"` with `aria-orientation`, `aria-valuenow`, `-min` and `-max` in pixels. Arrow keys move it by 16 px, Home and End jump to the limits, and Enter collapses or restores the pane.
- On hover, focus and drag the hairline thickens to 2px in `color-focus-ring`. The cursor is `col-resize` or `row-resize`.
- Panes have minimum sizes; dragging past a minimum snaps the pane shut, and a double click restores its last size. Sizes persist per person.
- No split panes on phones: below `bp-tablet` a `.rw-pane--secondary` and its splitter hide, and the app offers that pane as a sheet or a tab.
