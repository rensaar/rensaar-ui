# ShapeDetails

The details of the selected shape. It uses the Inspector, docked right at `canvas-inspector-width` on desktop; on smaller screens see SiteImportSizes.

## Sections
- **Head:** use glyph, name, then folder, kind and size: "Survey 2019 · area · 4.6 ha", "Obstacles · line · 1,840 m", "Trees · point".
  - Every shape shows its kind and size, marked or not, so the person deciding what to mark sees what the shape is. Both come from the API.
  - Kind is area, line or point; a line in several parts reads "line in 3 parts · 1,840 m". A point has no size.
  - The use is not repeated here: the glyph and the Use section say it ("Not marked: it is left out when you confirm.").
  - **Zoom to** flies the map to the shape.
- **Use:** Plot, Obstacle, Leave out. Not marked shows with none chosen, and "it is left out when you confirm".
- **Plot:** name, area, perimeter, and what it overlaps.
- **Obstacle:** the fields shown depend on the type and the shape.
  - **Type:** tree, building, water body, stream, canal, road, transmission line or other. Every obstacle.
  - **Height** in m: every obstacle. 0 means on the surface; above 0 it casts a shadow. A missing height blocks the confirmation.
  - **Width** in m, optional: only for a road, stream or canal drawn as a line. It is added before the setback, half on each side.
  - **Voltage** in kV, with **Voltage not known**, and **AC or DC**: only for a transmission line. A new line starts as not known and AC.
- **Changing the type clears the facts that no longer apply** (width, voltage, AC or DC). A note names what was cleared, with **Undo**, and the live region says it. Height always stays.
  - The note sits in the Obstacle section, under its fields, not in Problems: it is not a problem.
  - It stays until another shape is selected or the type changes again.
- **Area in the file:** when the file states an area, it shows on its own row next to the measured area, "for information". No rule uses it.
- **Overlaps:** the plots this one overlaps, with the shared area. Overlaps never block the confirmation.
- **Problems,** one block each:
  - an open defect says what and how far, with Show, the fix and Leave out;
  - a repair says what was done, with Show and **Undo repair**.
- **Matched to the current site:** the proposal and its overlap, with Confirm match, Choose another and Mark as new.

## A defect that can only be left out
A defect of kind `other` comes with a `reason`. It shows as a danger block whose title and sentence come from the reason (SiteWords):
- `too-few-corners`;
- `hole-cannot-be-cut`;
- `loop-in-a-hole`;
- no reason, as a fallback.
Its only fix is **Leave out**, next to **Show**. While it is open, Plot and Obstacle are disabled in Use, with "Only Leave out is possible while this defect is open." On the map its marker sits on the shape's highest vertex, as it has no single place.

## A mark the shape can't have
When the API's `marks` leaves out Plot or Obstacle (a point is not a plot, A27; joined points make plots only, Q29), that option in Use stays shown and disabled. A help line under the switch gives the API's reason (`details.markOff.*` in SiteWords), tied to the option with `aria-describedby`. The library never works the reason out from the geometry.

## A match by distance
An obstacle drawn as a line or a point is matched by distance, up to 10 m (Q39). Its proposal reads "It lies within 3.2 m of the current 132 kV line." in place of the overlap, with the same three actions. The distance has 1 decimal.

## Words
- **Nothing selected:** "Nothing selected" and "Select a shape on the map or in the list to see its details." On the desktop this fills the details column; on smaller screens the side panel or sheet shows the list instead.
- **An open boundary** is fixed with **Close with a straight line**, never "Close the gap".

## Rules
- A block uses the status colour for its icon only. Its words say the problem without the colour.
- Every change here can be undone (⌘Z), and the live region announces it.
- With several shapes selected, the details show what they share and "Mixed" where they differ, as the Inspector does.
