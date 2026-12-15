# DataTable

The app's main way to show a collection: search, filter, select, sort, page.

## Anatomy
`.rw-table-wrap` (card chrome) → `.rw-table-toolbar` (search, filters, bulk actions) → `.rw-table-scroll` → `table.rw-table` → `.rw-table-footer` with pagination.

## Rules
- Headers: 12px medium, `color-text-muted`, on `color-bg-subtle`, sentence case, sticky.
- Numbers right-aligned with tabular figures (`.rw-num` / `is-num`), units in the cell ("50.04 MWp").
- The first column carries the name (`.rw-cell-main`) and an optional sub-line (`.rw-cell-sub`).
- Status as a Badge or `.rw-status`; row actions in a trailing ghost icon button that opens a Menu.
- Selected rows tint with `color-brand-subtle`, and a floating bulk-action bar (`.rw-bulkbar`, `color-surface-inverse`, `shadow-lg`) rises at the bottom of the viewport with the count, the actions and a clear button.
- Show loading rows as Skeleton lines, and empty, no-results and error states inside the table body.
- Rows are 41px; `rw-table--compact` for dense data. On phones, scroll sideways.

## The consumer provides
Columns, rows, sorting, filtering, selection and pagination state.
