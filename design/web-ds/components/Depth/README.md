# Depth

Depth comes from light: six blue-tinted elevation levels, and button, field and thumb recipes that read as raised or recessed. Never from thick borders.

## Elevation levels
Pick the level from what the surface is: `shadow-xs` cards at rest (with their hairline) · `shadow-sm` raised panels · `shadow-md` hovered interactive cards, popovers · `shadow-lg` menus, toasts, a scrolled sticky header · `shadow-xl` dialogs, drawers, sheets · `shadow-2xl` marketing screenshots only. Each is a tight contact shadow plus a soft ambient one, tinted with the brand's dark steel. In dark, each level also takes a lighter surface (`color-surface` → `color-surface-raised-1` → `color-surface-raised` → `color-surface-overlay`) and a stronger lit edge and rim, because dark interfaces show height with lightness.

## Physical controls
- Raised: primary and danger buttons (`shadow-button-primary` / `-danger`: lit top edge, same-hue rim, contact shadow, soft coloured glow, over the `color-sheen` gradient); secondary buttons and pills (`shadow-button-secondary`); thumbs of switches and segmented controls (`shadow-thumb`).
- Pressed: down `button-press-offset` (1px) with `shadow-button-pressed` / `shadow-button-secondary-pressed`.
- Recessed: inputs, checkboxes, switch and segmented tracks, progress tracks (`shadow-field`).

## Don't
Add a grey ring or a border to a filled button, stack two elevation levels on one element, use `shadow-2xl` in the app, or give static content depth.
