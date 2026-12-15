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
