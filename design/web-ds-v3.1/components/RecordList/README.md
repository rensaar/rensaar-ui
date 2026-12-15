# RecordList

The mobile form of an app's main collection: each row becomes a two-line record.

## Anatomy
`.rw-record-list` of `.rw-record`: title (`.rw-record-title`) and status badge on the first line, `.rw-record-meta` (place, key figure, time) on the second. Tap opens the item.

## The consumer provides
The same data as the DataTable; show the list with `rw-only-mobile` and the table with `rw-hide-mobile`. Pick at most three meta fields — the ones people scan for.
