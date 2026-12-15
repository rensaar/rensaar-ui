# TableColumns

Three opt-in column features for DataTable: resize, choose which show, and pin the first column. All are off by default, so a table that doesn't turn them on looks and behaves as before.

## Resize (`resizable`)
- Each header has a `.rw-col-resize` handle on its right edge: an 8 px hit area, invisible until the header is hovered, then a 2 px `color-border-strong` line; `color-focus-ring` while dragging or focused (`.is-active`), with the width shown in a small `.rw-col-width` tag.
- Keyboard: the handle is a focusable `separator` with `aria-valuenow` in px. ← → change it by 16 px (Shift: 64 px), Home sets the minimum, Enter or a double-click fits the column to its content.
- Minimum `table-col-min-width` (80 px); the name column's minimum is 160 px. Widths are remembered per table, per person.
- Not on touch: no handles below 600 px or on coarse pointers.

## Choose columns (`columnChooser`)
- A "Columns" button at the end of the toolbar, with the count shown ("7 of 9"), opens `.rw-col-menu`: a checkbox per column in table order, and Reset. The name column is always shown (`.is-locked`, a lock icon, its checkbox disabled).
- Changes apply at once and are remembered per table, per person. At least one other column stays on.

## Pin the first column (`pinFirstColumn`)
- The name column (`.rw-cell-pin`) stays put while the rest scrolls sideways. When scrolled (`.rw-table-scroll.is-scrolled`) it gets a `shadow-sm`-like edge on its right (`.rw-pin-shadow`) so the scrolled content visibly passes under it.
- Its cells keep the row's background, including hover and selected tints. A pinned checkbox column pins with it.
- On phones the RecordList replaces the table, so nothing pins there.
