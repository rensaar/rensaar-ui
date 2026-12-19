# ToolButton

An icon button on floating canvas chrome (`.rw-tool`), and **ToolHint**, its tooltip with the shortcut key (`.rw-tool-tip`). CanvasToolbar, ZoomControls and the map chrome are made of them. Both are public parts of `@rensaar/ui`.

## ToolButton
- **Look, complete in every state:** `control-md` (36 px), `target-touch` (44 px) under `pointer: coarse`, `radius-sm`, an `icon-md` icon in `color-text-muted`.
  - hover `color-state-hover` and `color-text-strong`; active `color-state-pressed`;
  - pressed (`aria-pressed="true"`) `color-brand-subtle`, `color-brand-text`, a `color-brand-border` inner edge;
  - disabled `color-text-disabled`, no hover;
  - focus: the global `color-focus-ring`, 2 px, offset 2 px;
  - `.rw-tool--flyout`: a small corner triangle when it opens a set of tools.
- **It has no surface of its own.** It is drawn only on floating chrome: inside `.rw-chrome`, as one of a `.rw-toolbar`, a `.rw-zoom` or another chrome group.
- **Used alone, it is a chrome of one:** `.rw-chrome.rw-toolbar` holding 1 ToolButton, 44 px in all (52 px on touch), as the map's **Map layers** button. Its height matches the tools bar beside it. Never make the button itself the floating surface (`.rw-btn.rw-chrome`).
- **Name:** `aria-label`, with the key in brackets and in `aria-keyshortcuts` when it has one: "Pan (H)". A key comes only from the KeyboardShortcuts card; the keys on this card are the site map's. A button with no key has neither: "Map layers".
- **State:** `aria-pressed` only for a tool or a mode that stays on. A one-off action (Zoom in, Fit the site) has none. A button that opens a menu, such as Map layers, has `aria-haspopup` and `aria-expanded` instead.
- **Use it** on a canvas or a map, over the content. **Don't use it** in a page, a form, a panel or a header: use a Button (`.rw-btn--ghost.rw-btn--icon`) there.

## ToolHint
- The inverse Tooltip with the name and, when the button has one, a `.rw-kbd` key. It opens after 400 ms of hover, at once on keyboard focus, and closes on Escape, as every Tooltip.
- **Placement** faces into the canvas, away from the edge the chrome sits on: right of a tool on the left edge (the default), `.rw-tool-tip--left` on the right edge, `--top` on the bottom edge, `--bottom` on the top edge. Gap `space-2`.
- **Touch:** no hint, since nothing hovers. The name stays in `aria-label`.
- Only on a ToolButton. Any other control with a key uses the Tooltip with a `.rw-kbd`.
