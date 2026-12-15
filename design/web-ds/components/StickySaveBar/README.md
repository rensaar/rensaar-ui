# StickySaveBar

The bar that appears when a settings page has unsaved changes.

## Rules
- `.rw-savebar`: the inverse surface (`color-surface-inverse`, `shadow-xl`, `radius-lg`), sticky at the bottom of the scrolling area, centred, up to `save-bar-width`. It rises in with `rw-anim-toast` on the first change and leaves when the changes are saved or discarded.
- It says how many changes there are, and which (as many names as fit). Discard is a ghost button on the inverse surface; Save changes is the primary button. ⌘S saves.
- Leaving the page with unsaved changes asks: "Discard 3 unsaved changes?" (Discard / Keep editing).
- While saving, the primary button shows its loading state and the bar stays. On error the bar stays, turns its message into the error, and the field at fault shows its own message.
- Pages that save each change on its own (toggles, inline edits) don't use the bar. Never mix the two on one page.
- On phones the bar spans the width at the bottom edge with two equal buttons, above the safe area.
- The focus ring inside the bar uses `color-focus-ring-on-inverse`.
