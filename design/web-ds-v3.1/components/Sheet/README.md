# Sheet

On mobile, dialogs rise from the bottom as sheets, and the sidebar slides in from the left.

## Rules
- A Dialog inside `.rw-sheet-host` is a bottom sheet below `bp-tablet` (full width, top corners `radius-lg`, a grabber, stacked full-width buttons with the action on top) and a centred dialog from tablet up. Enter with `rw-anim-dialog` in `duration-slower` on mobile.
- The navigation sheet is the desktop sidebar at 280px over a scrim, with a close button; it closes on navigation, Escape and scrim tap.
- Drawers become full width on mobile.
