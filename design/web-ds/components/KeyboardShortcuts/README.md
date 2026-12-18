# KeyboardShortcuts

Every keyboard shortcut in one place, opened with `?` or from the Help menu.

## Rules
- A `rw-dialog` at `dialog-width-lg` with `.rw-shortcuts`: a search field, then groups (`section` → `h3` → `dl`), action on the left, caps on the right, one `.rw-kbd` per key, following "Keyboard shortcuts" in the brand book.
- Two columns from 600 px of dialog width, one below. The body scrolls; the header and search stay put.
- Groups follow where the shortcut works: General and Editing everywhere, the editor groups only list in the editor but are always searchable. **Viewer** lists only while a Viewer is open. **Site map** lists the keys of a map over imagery (SiteImportPage, SitePage); on a map, "View" is replaced by it, as zoom there is a scale and Fit the site is F.
- The list comes from the same registry the app uses to bind the keys, so it can never disagree with the app. Show only the person's platform; the footer link switches to the other one.
- `?` does nothing while typing in a field. On touch-only devices there is no `?` and no Help entry for it.
- Typing filters by action name and by key ("⌘D", "duplicate"); no results shows "No shortcut for "…"" in `color-text-muted`.
