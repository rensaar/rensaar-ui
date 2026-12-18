# Viewer

A full-window surface that shows 1 thing large, such as a diagram on a Canvas, over the current page. It is modal, like a Dialog, but has no scrim, no footer and no width of its own: the thing it shows gets every pixel the header leaves.

Use it to look at 1 thing closely, alone or together on a projector. A decision or a short task goes in a Dialog; a longer task, in a Drawer or its own page.

## Anatomy
`.rw-viewer` (`role="dialog"`, `aria-modal="true"`, `aria-labelledby` the title) → `.rw-viewer-head` → `.rw-viewer-body`.
- **Head:** `.rw-viewer-title` (an `h2` and an optional status `Badge`), `.rw-viewer-meta` (1 line of quiet text: version and commit, file, "3 of 9"), `.rw-viewer-actions` (`role="toolbar"`) and `.rw-viewer-close`.
- **Body:** no padding and no scroll of its own. Its content fills it: a `Canvas` reaches every edge, with ZoomControls and CanvasLegend in their usual canvas slots.

## Layout
- `position: fixed; inset: 0` at `z-modal`, on `color-bg`. It fills the window at every width.
- **Head:** `color-surface` with a `color-border` bottom edge, as the editor bar over a Canvas, `space-3` padding (`space-4` at the sides), `control-sm` ghost buttons, which grow to `target-touch` under `pointer: coarse`. The title is `text-md-strong`; the quiet text is `text-sm` in `color-text-muted`. The title and the quiet text cut off with an ellipsis; the badge, actions and close never shrink.
- **Safe areas:** the head pads by the top, left and right safe-area insets, and the canvas slots move in by the bottom, left and right ones. The content itself runs to the edges.
- **Width** is read from the Viewer itself (`container: rw-viewer`), not from the window.
  - **600 px and up, 1 line:** title and badge, quiet text, actions, close.
  - **Under 600 px, 2 lines:** title, badge and close on the first; quiet text, Previous, Next and More on the second. More holds Keyboard shortcuts, Hide header and Full screen.

## How it differs from a page
- Its head has **Close** where a page head has breadcrumbs.
- Opening it adds a browser history entry: **Back closes it**, and returns to the page as it was.
- It enters with the Dialog's entry animation (`rw-anim-dialog`), so it reads as laid over the page.

## Rules
- **No scrim:** it covers the window. The page behind is inert (`inert` on the app root) and does not scroll.
- **Focus:** moves to the Viewer's first action when it opens, is trapped inside, and returns to what opened it when it closes.
- **Close:** the last item in the head, set apart by a `color-border` rule and `space-2`. It reads "Close" from 600 px up and shows only its icon below, named "Close" for a screen reader. Escape is named in its tooltip ("Close" with an Esc key), not on the button.
- **Escape:** in the browser's full screen, the first Escape belongs to the browser and leaves full screen; the next one closes the Viewer. Do not try to change this.
- **Full screen** asks the browser for full screen on the document (`document.documentElement`), not on the Viewer element. The Viewer already covers the window, so it looks the same, and tooltips, menus and dialogs that open on the page body (Close's Esc tooltip, the phone's More menu, KeyboardShortcuts) stay visible. Nothing has to be moved inside the Viewer for it.
  - The button toggles between "Full screen" (`maximize`) and "Exit full screen" (`minimize`), and follows the browser's state, so it is right after Escape too.
  - Closing the Viewer leaves full screen if the Viewer turned it on.
  - Hide the button where the browser offers no full screen, as on iPhone.
- **Hide header:** the person hides the head with its button or ⇧H; it never hides by itself. While hidden, a `rw-chrome` "Show header" button stays at the top right, inside the safe area, and ⇧H brings the head back. Escape still closes the Viewer.
- **Previous and Next** move between the items of a set, with "3 of 9" in the quiet text. They are disabled at the ends, never hidden. Their keys are Page Up and Page Down, which presentation clickers send; the arrow keys stay with the Canvas, which pans with them.
- **Reduced motion:** with `prefers-reduced-motion: reduce` the Viewer appears and goes at once, with no rise and no fade.
- **Themes:** the same in light and dark; only tokens.

## Keys
In KeyboardShortcuts, group **Viewer**: Previous and Next (Page Up, Page Down), Hide or show header (⇧H), Full screen (⇧F), Close (Esc). Plain letters stay free for the content's own tools.

## Don't
- Don't give the body padding, or a width of its own: the content decides how to use the space.
- Don't use a Viewer for a form or a decision.
- Don't open a Dialog over a Viewer, except KeyboardShortcuts and a confirmation of leaving with unsaved work.
