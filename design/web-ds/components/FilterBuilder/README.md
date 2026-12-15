# FilterBuilder

Narrow a table with conditions, and keep a combination as a named view.

## Anatomy
- **Saved views** (`.rw-views`): one `.rw-view` per view, the current one raised (`aria-current`), with a count on "All". A `color-warning-solid` dot means the current view has unsaved changes. New view sits last.
- **Filter chips** (`.rw-filters`): one `.rw-chip` per condition ("Capacity ≥ **50 MWp**"). Click a chip to edit it; its × removes it (a `target-compact` hit area). Add filter is the dashed chip. Reset returns to the view's saved filters; Save view stores them (with "Save as new view" in its menu).
- **Builder** (`.rw-filter-builder`): rows of Where / and → field → condition → value (a select, a number with its unit, or a multi-select) → remove. The footer shows the live count, Clear all, and "Show 24 projects".

## Rules
- Conditions join with "and". "or" is a later feature; don't draw it.
- In the builder, operators read as words: is, is not, is any of, is at least, is at most, between, contains, is empty. Chips may use ≥ and ≤ to stay short; their accessible names always use the words ("Edit filter: Capacity is at least 50 MWp").
- Under `pointer: coarse` the builder's remove buttons are `target-touch`.
- The count updates as people edit. The table changes only when they press Show.
- The URL carries the filters, so a filtered table can be shared.
- On phones the chips collapse to a "Filters · 3" button that opens the builder as a bottom sheet, with each row stacked.
