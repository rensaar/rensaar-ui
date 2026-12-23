# TextField

A text input with its label, optional help text and error message.

## Anatomy
`.rw-field` stacks `.rw-label`, the control (`.rw-input`, `.rw-textarea`), then `.rw-help` or `.rw-error-text`. Units and prefixes sit in `.rw-input-group` with `.rw-addon` ("MWp", "₹", "https://").

## The consumer provides
A visible label (never placeholder-only), `id`/`for` pairing, the value, and on error `is-invalid` + `aria-invalid="true"` + an error message that says how to fix it ("Enter all 15 characters."). Mark optional fields, not required ones.

## Rules
- Inputs are 36px tall (`control-md`), `radius-sm`, edged in the soft `color-border-field` with `shadow-field-rest` (hover: `color-border-control`, 3:1); focus adds a 3px `color-brand-subtle-hover` halo and a `color-focus-ring` edge.
- Right-align and use `.rw-num` for numeric inputs that sit in tables; in forms keep them left-aligned.
- Use `.rw-input--sm` only in toolbars and table filters.

## A value that is used as it is typed
Some boxes have no Save or Apply: their value is used on its own, as in a details panel on a map.
- **The value is accepted** when typing stops for `duration-accept` (1 s) or the box loses focus, if it is valid. Each accepted value is 1 step for Undo; typing on in the same box before it is accepted does not add steps.
- **To show it,** the app adds `.rw-accepted` inside the box, at its right end: the input goes in an `.rw-input-wrap` (inside the `.rw-input-group` when there is a unit), and the mark follows it, a `check` icon at `icon-md` in `color-success` (4.7:1 in light, 7.7:1 in dark). It fades in over `duration-fast` and the app removes it after 2 s. Under reduced motion it shows and goes without a fade.
- The mark is `aria-hidden`; the box already holds the value, so nothing is read out.
- **Don't** show it for a value that is not valid: show the error instead, and keep the last accepted value in use.
