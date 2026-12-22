# RecordList

The mobile form of an app's main collection: each row becomes a two-line record.

## Anatomy
`.rw-record-list` of `.rw-record`:
- first line: title (`.rw-record-title`), then the status badge;
- second line: `.rw-record-meta` (place, key figure, time).
- With row actions (`.rw-record--actions`): a ghost icon button with `ellipsis` at the end, centred on both lines.
- With selection (`.rw-record--select`): a Checkbox at the start, centred on both lines.

## Row actions
- **The same actions as the DataTable row, reached the same way:** the 3-dot button, named "Actions for {name}", opens the same Menu, anchored to it. Its items grow to `target-touch` on touch, as every Menu's do. No bottom sheet: a short list of actions next to the record keeps it in view.
- **Size:** drawn `control-sm`, with a `target-touch` (44 px) square on touch.
- **Order on the record:** checkbox, title, badge, actions. The badge stays on the first line, before the button; the meta line runs under the title and badge, never under the button.
- **Tap targets:** the title is a link stretched over the whole record, so a tap anywhere else on the record opens the item. The checkbox and the 3-dot button sit above it and do only their own job.
- Show the 3-dot button only when the row has actions. Destructive actions go last in the Menu, after a separator, as in the table.

## The consumer provides
The same data and actions as the DataTable; show the list with `rw-only-mobile` and the table with `rw-hide-mobile`. Pick at most three meta fields: the ones people scan for.
