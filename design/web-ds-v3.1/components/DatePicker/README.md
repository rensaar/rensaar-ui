# DatePicker

Pick a date or a range from a calendar that opens under a field.

## The consumer provides
The trigger (a `.rw-input`-styled button showing the formatted value), the popover position, and keyboard navigation (arrows move a day, PageUp/PageDown a month). Weeks start on Monday. Format dates as `15 Dec 2026` (day, short month, year), ranges with an en dash.

## States
`is-today`, `is-selected` (range ends), `is-range` (between), `is-out` (adjacent months).
