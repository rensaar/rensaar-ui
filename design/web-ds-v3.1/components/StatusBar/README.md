# StatusBar

The thin bar under the canvas: where the pointer is, what is selected, snapping, background jobs and save state.

## Rules
- `.rw-statusbar` is a labelled `section`, not a `footer`. Height `canvas-statusbar-height`, and `target-touch` under `pointer: coarse` (the toggles fill it). `color-bg-subtle`, `font-size-xs`. Values are `<b>` in `color-text` with tabular figures; labels are `color-text-muted`.
- Order, left to right: pointer coordinates in the site's units, the selection count, then the Grid, Snap and Dimensions toggles (`.rw-status-toggle`, `aria-pressed`; on is `color-brand-text`). On the right: the background job (when there is one) and the save state (`.rw-status-dot`: `color-success` "Saved", `--busy` "Saving…").
- Below `bp-desktop` the toggles and the job item drop their text (icons, bar and percentage stay, with accessible names). Below `bp-tablet` the coordinates, the Dimensions toggle and the job item hide (`.rw-status-optional`); the selection count, Grid, Snap and the save state stay. A running job is then reached from the notification centre.
- Never put errors here: errors go next to their cause or into a toast.
