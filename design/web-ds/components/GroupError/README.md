# GroupError

An error on a checkbox group, radio group or segmented control.

## Rules
- The group (`.rw-group`, a `fieldset` with a `legend`) carries the error, not each option: one `.rw-error-text` under the last option, linked with `aria-describedby`.
- Checkbox and radio edges turn `color-danger` until the person picks one; the segmented control's track gets a `color-danger` inset edge. Labels stay `color-text`.
- Shown on submit or when the person leaves the group, never on first view. Focus moves to the first option of the first group in error.
