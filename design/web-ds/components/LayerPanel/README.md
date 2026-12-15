# LayerPanel

What is on the canvas, in drawing order, with visibility and locking.

## Anatomy
`.rw-panel` → `.rw-panel-header` (title, Add, options) → `.rw-panel-search` (`.rw-input--sm`) → `.rw-panel-body` (`role="tree"`) → `.rw-layer` rows (`role="treeitem"`): caret, swatch, name, count, Lock, Hide.

## Rules
- Indent with `--depth` (0, 1, 2): one `space-5` step per level. Groups have a caret (`aria-expanded`); leaves keep the caret's space so names line up.
- The swatch is the layer's canvas colour: fill (`.rw-swatch`), line (`--line`), dashed (`--dashed`) or zone (`--zone`). It's the same swatch the legend uses.
- Counts are `color-text-muted`, tabular, in the layer's own unit (tables, km).
- Selected (`aria-selected`): `color-brand-subtle`. It follows the canvas selection both ways.
- Hidden: the name turns `color-text-muted`, the swatch fades, and the eye-off button stays visible. Locked: the lock stays visible and the layer can't be selected on the canvas.
- The buttons' names never change ("Hide Tables", "Lock Tables"); `aria-pressed` carries the state. Under `pointer: coarse` they are `target-touch`, and the row's gap tightens to `space-1-5` with no right padding, so third-level names still fit.
- Keyboard: arrows move and expand or collapse, H hides, L locks, F2 renames. Drag to reorder, with a 2px `color-focus-ring` insertion line.
- Docked at `canvas-panel-width` on desktop. Below desktop it opens from the top bar as a sheet (from the left on tablets, from the bottom on phones), with a close button in its header.
