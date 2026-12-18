# ImportSummary

The top of the shapes panel: what the draft holds, what stops the confirmation, and what is good to know. **The app's API decides both** (`readiness`: `blockers` and `notices`, each `{ kind, count }`). The library shows them and works none out.

## Order and look
1. **Counts:** shapes, plots, obstacles, not marked, left out, repairs, as tabular numbers.
2. **Before you confirm:** one line per blocker kind, in this order:
   - `out-of-date`, `no-plot`, `open-defect` (danger icon);
   - `unanswered-match`, `no-type`, `no-height` (warning icon).
   With none: "Nothing stops the confirmation", with a success icon.
   **Out of date stands alone:** when `out-of-date` is among the blockers, it is the only line listed, because nothing else can be fixed until the file is imported again.
3. **Good to know:** one line per notice kind, in this order: `split-plot`, `line-to-check`, `joined-plot`, `unmarked`.
   - Each has a muted icon and `color-text`, and no status colour, because notices never stop anything.
   - The heading is always there when there is at least one notice.
4. **Not shown:** the disclosure of what the file holds and the map doesn't draw.

**In the shapes panel** (above the list), the summary stays short: counts and blockers in full. Good to know and Not shown fold into one closed disclosure line each ("Good to know · 3"), so the list keeps its room. The standalone summary and the Confirm dialog show them open.

**Each line is a link.** It opens the list filtered to that kind (ShapeList). `no-plot` and `out-of-date` have no shapes, so they are plain text.

**Overlaps are not in this panel.** They aren't in `readiness`, so the summary doesn't count them. They stay on the map and in ShapeDetails. If the domain wants them here, the API adds a notice kind and SiteWords gives its words.

## Words
Every line's words, with one and many, are in **SiteWords**: blockers and notices, the alerts, and the filter words.

## Confirm
- **Confirm stays enabled.** Pressed with blockers left, it moves focus here and shows a warning alert.
  - The alert names each blocker kind with its count.
  - It ends with what confirming will leave out: the `unmarked` count, and the `joined-plot` count when there is one.
- **Out of date** replaces all of that with one danger alert: "This import can’t be confirmed. The site changed after it began. Import the file again to review it against the current site.", with **Import again**.
  - Nothing else is listed, because nothing else can be fixed until the file is imported again.
  - It doesn't mention unmarked shapes.
- With no blockers, a dialog confirms the counts and the notices, then makes the site revision.
