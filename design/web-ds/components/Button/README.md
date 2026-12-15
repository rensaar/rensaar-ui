# Button

Buttons trigger an action; use exactly one primary button per view for the action that matters most.

## Variants
- **Primary** (`rw-btn--primary`): the main action on a page, dialog or form. One per view.
- **Secondary** (`rw-btn--secondary`): every other action. White fill, `color-border-strong` edge, `shadow-xs`.
- **Ghost** (`rw-btn--ghost`): low-emphasis actions in toolbars and dialogs ("Cancel").
- **Danger** (`rw-btn--danger`): only to confirm a destructive action, usually inside a dialog.
- **Link** (`rw-btn--link`): inline navigation-like actions ("View all").

## Sizes
`rw-btn--xs` (24px) inline in dense tables, `rw-btn--sm` (28px) in toolbars and table rows, default 36px, `rw-btn--lg` (44px) on auth pages and as the touch default, `rw-btn--xl` (52px) for marketing hero calls to action. On touch screens every size grows one step automatically.

## Recipe
- **Primary:** `color-brand` with a top-down `color-sheen` gradient (12% white → transparent, drawn to the border box), and `shadow-button-primary`: a 1px lit top edge, a same-hue 1px rim (`brand-700` in light, a lit rim in dark), a contact shadow and a soft blue glow. No grey ring, no inner bottom shade, no border. Hover: `color-brand-hover` (one small step) and a slightly bigger glow. Pressed: `color-brand-active`, sheen off, `shadow-button-pressed`, down 1px.
- **Secondary:** `color-surface-raised` with `shadow-button-secondary` — a crisp 14% ring instead of a border, plus a whisper of lift. Hover ring 22%; pressed sinks.
- **Soft:** tinted (`color-brand-subtle`, brand text, brand-border ring) for in-card actions like "Preview change".
- **Ghost:** a `color-state-hover` / `color-state-pressed` layer only.
- **Danger** (confirming a destructive action) and **Danger secondary** (a destructive entry point, e.g. "Delete workspace").
- **Disabled** uses colour (`color-bg-muted` + `color-text-disabled`), never opacity. **Loading** keeps the width; the spinner takes the label colour.
- **Group:** one object with one ring and hairline dividers; the selected segment takes `color-state-pressed`. For view switching prefer a Segmented control. Icon-only buttons add `rw-btn--icon` and always carry an `aria-label`.

## The consumer provides
A `<button>` (or `<a>` for navigation) with a label in sentence case that starts with a verb: "Export layout", not "Export Layout" or "OK". Optional leading Lucide icon at 16px.

## Do / don't
- Do put the primary action on the right of a button row.
- Do show `is-loading` while a request runs; keep the width.
- Don't use two primary buttons side by side, or a primary button for "Cancel".
