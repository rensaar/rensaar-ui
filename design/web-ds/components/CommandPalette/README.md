# CommandPalette

One box to jump to any project or page and run any action. ⌘K (Ctrl K) anywhere, or the search field in the top bar.

## Anatomy
`.rw-palette` (`command-palette-width`, `shadow-xl`, over a `.rw-scrim`, a third of the way down) → `.rw-palette-search` (large input, Esc hint) → `.rw-palette-list` with `.rw-palette-group` labels → `.rw-palette-item`s (icon, title with matched letters in `<mark>`, a meta line, shortcut keys) → `.rw-palette-foot` with key hints.

## Rules
- Empty query: Recent (last 5), then suggested actions for the current screen. Typing ranks projects, then actions, then pages, with up to 5 per group and "Show all 12 projects" as the last row of a long group.
- The active row is `color-brand-subtle` with a `color-brand-text` icon. Arrows move it, Enter opens or runs it, and ⌘Enter opens it in a new tab.
- Actions that need input (Rename, Move to folder) continue inside the palette as a second step, with the path shown as a breadcrumb in the search field.
- No results: "No matches for 'xyz'" and a row to search the help centre.
- On phones the palette is full width from the top edge, with no margins, and the key hints and the shortcut caps on rows hide. The top bar's search icon opens it.
