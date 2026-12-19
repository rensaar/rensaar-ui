# CheckboxMark

The look of a checkbox, drawn in a row that is itself the control: an option in MultiSelect, a row in a Tree with checkboxes. Public in `@rensaar/ui`.

- **It is a picture, not a control:** a `span` with `aria-hidden="true"`, never an `input`, never focusable. The row carries the name and the state: `role="option"` with `aria-selected`, or `role="treeitem"` with `aria-checked` (true, false or mixed). Clicking anywhere in the row toggles it.
- **Look:** the Checkbox's box, `choice-size`, in every state:
  - off; on (`.is-checked`); mixed (`.is-mixed`);
  - disabled (`.is-disabled`), off or on, with the tick in `color-text-disabled`;
  - invalid (`.is-invalid`), a `color-danger` edge when off;
  - the row's hover or active (`.is-active`) darkens an off box's edge to `color-text-muted`.
  - No focus ring of its own: the row shows focus.
- **Use it** only inside a row whose role and state say what the mark shows. **Don't use it** alone, in a form, or where the checkbox is a control of its own beside another action, as in a ShapeList row: use a Checkbox there.
