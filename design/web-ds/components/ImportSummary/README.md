# ImportSummary

The top of the shapes panel: what the draft holds, what stops the confirmation, and what is good to know. **The app's API decides both** (`readiness`: `blockers` and `notices`, each `{ kind, count }`). The library shows them and works none out.

## Order and look
1. **Counts:** shapes, plots, obstacles, not marked, left out, repairs, as tabular numbers.
2. **Before you confirm:** one line per blocker kind, in this order:
   - `out-of-date`, `no-plot`, `open-defect` (danger icon);
   - `unanswered-match`, `no-type` (warning icon). There is no `no-height`: a height never blocks.
   With none: "Nothing stops the confirmation", with a success icon.
   **Out of date stands alone:** when `out-of-date` is among the blockers, it is the only line listed, because nothing else can be fixed until the file is imported again.
3. **Good to know:** one line per notice kind, in this order: `removed`, `split-plot`, `line-to-check`, `joined-plot`, `unmarked`.
   - Each has a muted icon and `color-text`, and no status colour, because notices never stop anything.
   - The heading is always there when there is at least one notice.
4. **Not shown:** the disclosure of what the file holds and the map doesn't draw.

**In the shapes panel** (above the list), the summary stays short: counts and blockers in full. Good to know and Not shown fold into one closed disclosure line each ("Good to know · 3"), so the list keeps its room. The standalone summary and the Confirm dialog show them open.

**Each line is a link.** It opens the list filtered to that kind (ShapeList). `no-plot` and `out-of-date` have no shapes, so they are plain text.

**Removed plots and obstacles (`removed`, Q55).** A plot or obstacle of the current site that confirming removes: the new file has no shape for it, or its shape was chosen for another plot or obstacle. It is a notice, never a blocker.
- It comes first in Good to know, because it changes what the site already holds.
- A removed one has no shape in the draft, so the shape list cannot show it. Its line is plain text with a `circle-minus` icon, followed by a **Show on the map** link (`rw-import-act`). The link switches the map to Changes and fits it to the removed plots and obstacles, which Changes already draws dash-dot with a `minus` marker (MapChanges). The app gets which ones from the changes list (`kind=removed`), never by working it out.
- The Confirm alert and the confirm dialog add a sentence of their own after the "left out" one: "2 plots or obstacles of the current site will be removed." (`confirm.removed`).

**The confirm dialog** opens only when nothing stops the confirmation (Q26). Its body, in this order, each a sentence of its own:
1. `confirmImport.body`: "Confirming makes revision 4 of the site from Solapur.kmz."
2. `confirm.leftOut`, when the count is above 0: "1,180 shapes not marked will be left out."
3. `confirm.removed`, when the count is above 0.
4. `confirmImport.revisionNote`, in `color-text-muted`, `text-sm`.

Then Cancel and Confirm import. The Confirm alert keeps `confirm.blocked.body`, which already ends with the left-out clause.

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
