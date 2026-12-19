# Checkbox

Checkboxes for independent on/off choices; radios for one choice from a small set.

## The consumer provides
A `<label class="rw-check">` wrapping a native `<input type="checkbox|radio">` and its text. For a two-line option put the text in `.rw-check-text` with a `<small>` description. Set `indeterminate` from script for "select all" when some rows are selected.

## Rules
- The box is 16px, `radius-xs`, edged in `color-border-control`; checked fills with `color-brand`.
- Labels are clickable; never place a checkbox without a label. In a list or table row whose name sits beside it (a ShapeList row, a DataTable select column), the label may be visually hidden as an `aria-label` that names the row: "Select Plot 1".
- In a row that is itself the control (an option, a tree row), draw a CheckboxMark instead.
- Use a Switch instead when the change takes effect immediately.
