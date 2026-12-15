# Inspector

Properties of what is selected on the canvas, edited in place.

## Anatomy
`.rw-panel.rw-inspector` → `.rw-inspector-head` (the object's icon in its layer colour, an `h2` name, type and parent, more actions) → `.rw-inspector-section`s, each with an `.rw-inspector-title` → `.rw-field-grid` (two columns; `.rw-field--wide` spans both) of small fields, and `.rw-dl` for read-only values → `.rw-panel-footer`.

## Rules
- Fields are `rw-input--sm` with unit add-ons. A change applies on Enter or blur and is one undo step. Arrow keys nudge by the field's step; ⇧-arrow by ten.
- **Several objects selected:** the title counts them ("3 blocks selected"). A field whose values differ is empty with the placeholder "Mixed", and a help line says that a value entered applies to all of them. Totals replace single values.
- Read-only results (DC/AC ratio, string count, voltage) are an `.rw-dl` with tabular figures; a check result is a badge beside its value.
- Nothing selected: the inspector shows the site's own properties, never an empty panel.
- Docked at `canvas-inspector-width` on desktop. On tablets it floats over the canvas's right edge; on phones it is a bottom sheet that peeks with the title and opens on drag.
- Delete sits apart in the footer as a plain ghost button with the trash icon. It is undoable, so it needs neither danger colour nor a confirmation. Delete and Backspace also work on the canvas.
