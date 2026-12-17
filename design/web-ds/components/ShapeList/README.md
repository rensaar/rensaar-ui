# ShapeList

The list of every shape in the draft: the review's way in by keyboard and screen reader, and the folder selection. It docks left of the map at `canvas-panel-width`.

## Anatomy
1. **Header:** "Shapes". Select area lives in the map tools, not here.
2. **Import summary** (ImportSummary).
3. **Find** a shape by name.
4. **Filters:** All, Not marked, Plots, Obstacles, Left out, Problems, each with its count.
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
- **Problems first:** inside a folder, shapes with an open defect or a match to answer sort to the top.
- **Empty filters** say what they mean, in the filter's own words:
  - All: "No shapes in this file". Not marked: "Every shape is marked". Plots: "No plots yet". Obstacles: "No obstacles yet". Left out: "Nothing left out". Problems: "No problems left".
  - With a search: "No {filter} match “{text}”" (for example "No shapes left out match “Pump”"), "Try another name, or show all shapes.", with **Clear the search** and **Show all**.
  - **Narrower filters** (from the summary's links), as {filter} in that sentence, and on their own when empty:

    | Filter | In "No {filter} match “Pump”" | Empty, with no search |
    |---|---|---|
    | Open defects | shapes with an open defect | No open defects |
    | Matches to answer | matches to answer | No matches to answer |
    | Missing facts | obstacles missing a type or height | No obstacles missing a type or height |
    | Joined plots | joined plots to check | No joined plots to check |
    | Overlapping plots | overlapping plots | No plots overlap |

## Keyboard
- ↑ ↓ move, ← → fold and unfold, Space ticks, Enter selects and flies to the shape.
- P, O and L mark the focused or selected shapes as plot, obstacle or left out.
- ⌘A selects all shown.
