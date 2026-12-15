# DatePicker

Pick a date or a range from a calendar that opens under a field.

## The consumer provides
A text field you can type into (`.rw-input` in a `.rw-input-wrap`) with a calendar button inside it (`.rw-input-action`, labelled "Choose dates"), the popover position, and keyboard navigation (arrows move a day, PageUp/PageDown a month). Weeks start on Monday. Format dates as `15 Dec 2026` (day, short month, year), ranges as two full dates with a spaced en dash (`1 Dec 2026 – 15 Dec 2026`), so typed text is always complete. Parse what people type and reformat it on blur.

## States
`is-today`, `is-selected` (range ends), `is-range` (between), `is-out` (adjacent months: `color-text-muted`, because they can be chosen).
