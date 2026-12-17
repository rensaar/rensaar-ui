# ImportSummary

The top of the shapes panel: what the draft holds, and what stops the confirmation.

## Rules
- **Counts:** shapes, plots, obstacles, not marked, left out, repairs, in that order, as tabular numbers.
- **Before you confirm:** one link per blocker, each opening the list filtered to it.
  - Open defects in shapes that are used.
  - Matches to answer.
  - Obstacles without a type or height.
  - No plot.
  When none are left: "Nothing left to resolve".
- **For information,** never a blocker: overlapping plots ("2 plots overlap · 0.40 ha"), which opens the list filtered to them.
- **Not shown:** what the file holds that the map doesn't draw — image overlays, 3D models and links to other files — counted, then listed by name in a disclosure, open the first time. A link is shown as text and never followed. With none, the line is left out.
- **Confirm stays enabled.** Pressed with blockers left, it moves focus here and shows the alert, which names each blocker and how many unmarked shapes will be left out.
  - Never disable Confirm without a reason the user can read.
  - With none left, a dialog confirms the counts and makes the site revision.
