# MultiSelectStates

Three opt-in MultiSelect behaviours. Off by default.

## Create a value (`creatable`)
- When the typed text matches no option exactly, the first row is `.rw-option-create`: a plus icon and Create "<text>", active by default so Enter creates it. It becomes a tag at once.
- Trim spaces; compare case-insensitively, so "rooftop" selects Rooftop rather than creating a duplicate.

## Limit (`max`)
- The label shows the count ("3 of 3") once anything is chosen. At the limit, unselected options are disabled (`.is-disabled`, `color-text-disabled`, `aria-disabled`) and a `.rw-listbox-note` at the top of the list says the limit and what to do. Selected ones can still be removed.
- Screen readers hear the note through `role="status"` when the limit is reached.

## Server search (`loadOptions`)
- Search starts after 2 characters, 250 ms after typing stops. While waiting: a `.rw-listbox-status` row with a small spinner and "Searching…", above the previous results, which stay (so the list doesn't jump). The field gets `aria-busy`.
- Error: `.rw-listbox-status.is-error` with "Couldn't load …" and Try again; the field stays usable.
- No matches: one muted row that says what to try. With `creatable`, the Create row replaces it.
- Chosen values stay as tags even when a new search doesn't return them.
