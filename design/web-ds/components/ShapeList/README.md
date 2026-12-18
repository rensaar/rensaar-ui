# ShapeList

The list of every shape in the draft: the review's way in by keyboard and screen reader, and the folder selection. It docks left of the map at `canvas-panel-width`.

## Anatomy
1. **Header:** "Shapes". Select area lives in the map tools, not here.
2. **Import summary** (ImportSummary).
3. **Find** a shape by name.
4. **Filters:** All, Not marked, Plots, Obstacles, Left out, **To resolve** (every shape behind a blocker), each with its count.
   - A **narrower filter**, opened from a line in ImportSummary, shows as a chip under the filters. The chip names the kind and has a remove button, which goes back to its parent filter (To resolve, or Not marked for notices).
   - Next to the chip, a status line says what it found ("2 shapes with an open defect").
   - There is one narrower filter per blocker and notice kind that has shapes: `open-defect`, `unanswered-match`, `no-type`, `no-height`, `split-plot`, `line-to-check`, `joined-plot`. `unmarked` is the Not marked filter.
5. **Tree:** the file's folders, then their shapes.
6. **Bulk bar,** while more than one shape is selected: the count, **Mark as** (Plot, Obstacle, Leave out) and Clear.

## A shape row
Built on the LayerPanel row:
- a checkbox;
- the shape's **use glyph,** drawn by the map's own rules, so the list and the map match;
- the name, with the use spelled out for screen readers;
- its flags, with labels: open defect, repair, to check, match to answer (or, in Changes, added, removed, corrected).

## Rules
- **The tree is virtualised.** It stays one `role="tree"` with `aria-multiselectable="true"`, and each folder states its size, so 15,672 rows cost a few dozen elements.
- **Click a row** to select it alone and fly the map to it. The map's selection shows here too, scrolled into view.
- **The checkbox** adds the row to the selection. Shift-click selects a range.
- **Blockers first:** inside a folder, shapes behind a blocker sort to the top.
- **The app supplies the shapes behind each kind** (from the API), and the counts come from `readiness`. Counts show at once, before the rows load. While the rows load, the list shows Skeleton rows, never "0" or an empty state. If the loaded rows disagree with the count, the rows win and the count updates.
- **Empty filters** say what they mean, in the filter's own words (all of them in SiteWords):
  - All: "No shapes in this file". Not marked: "Every shape is marked". Plots: "No plots yet". Obstacles: "No obstacles yet". Left out: "Nothing left out". Problems: "No problems left".
  - With a search: "No {filter} match “{text}”" (for example "No shapes left out match “Pump”"), "Try another name, or show all shapes.", with **Clear the search** and **Show all**.
  - **Narrower filters** use the words in SiteWords: the chip, what was found, the empty state and the phrase in "No {filter} match …".

## Keyboard
- ↑ ↓ move, ← → fold and unfold, Space ticks, Enter selects and flies to the shape.
- P, O and L mark the focused or selected shapes as plot, obstacle or left out.
- ⌘A selects all shown.
