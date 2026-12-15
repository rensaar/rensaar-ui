# Tree

Nested items people browse or choose from: project files, export contents, equipment libraries.

## Rules
- `.rw-tree` (`role="tree"`) of `.rw-tree-row`s (`role="treeitem"`, `aria-expanded` on parents). Indent with `--depth`, one `space-5` per level. The caret slot is kept on leaves so labels line up. Rows share the layer panel's caret and name styles.
- The selected row is `color-brand-subtle` with a `color-brand-text` icon. Metadata (counts, sizes) sits right-aligned in `color-text-muted` with tabular figures.
- Keyboard: Up and Down move; Right opens or moves to the first child; Left closes or moves to the parent; Enter opens the item; typing jumps to the next match.
- **Choosing:** with checkboxes, a parent is ticked when all its children are, indeterminate when some are, and ticking it ticks them all. The row carries the state (`aria-checked` true, false or mixed); the checkbox and caret inside are drawing only. The tree is one tab stop, Space toggles the focused row, and rows hold nothing focusable.
- Deep trees load their children when opened; show a `.rw-spinner` in place of the caret while loading.
- Rows are `menu-item-height`, and `target-touch` on touch. Beyond four levels, use breadcrumbs and a list instead.
