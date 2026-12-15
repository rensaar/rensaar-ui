# CommandPaletteStates

The palette while results come from a server (`onQueryChange` is async). Additive to CommandPalette.

## Rules
- The search field shows a small spinner before the Esc hint while a request is open. The groups that come from the server label themselves "Searching…" (`.rw-palette-status`, `role="status"`).
- The previous results stay, dimmed to `color-text-muted` (`.is-stale`) and still usable; local results (actions, pages) are never dimmed. New results replace them in place when they arrive.
- Wait 150 ms before showing any of this, so fast answers show no flicker. On error the group shows "Couldn't search projects" with Try again; the rest still works.
