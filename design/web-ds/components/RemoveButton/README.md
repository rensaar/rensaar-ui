# RemoveButton

The small × that removes a tag or a filter chip (`.rw-tag-remove`). **The button is the public part;** the tag and the chip stay parts of MultiSelect, FilterBuilder and ShapeList.

- **Look:** drawn at `icon-lg` (20 px), an `icon-xs` ×, `color-text-muted`, `radius-xs`, no background; hover `color-state-hover` and `color-text-strong`; focus, the global ring. It has no disabled state: a tag that cannot be removed has no ×.
- **Hit area:** always with `.rw-hit`. With a mouse, `target-compact` (24 px); under `pointer: coarse`, `target-touch` (44 px), centred on the ×. The drawn × stays 20 px.
- **Touch, in a chip:** the × moves `space-2` further from the chip's edit button, so its 44 px area does not cover that button; chips in a row keep at least `space-3` between them on touch. MultiSelect still swaps its tags for a summary on touch.
- **Name:** "Remove" and what it removes: "Remove Karnataka", "Remove filter: Status is Exported".
- **Use it** only at the end of a tag or a chip. **Don't use it** to close a dialog, a panel or a toast: those have their own close button.
