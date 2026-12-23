# SiteImportPage

The site import review of SolarLayout ground-mount: the user checks every shape in an uploaded land file on the map, marks shapes as plots or obstacles, fixes problems and confirms. Built from the Map cards.

## Layout by width
The breakpoints are container queries on `.rw-root`, so the same markup serves every width.
- **Desktop (1024 px and up):**
  - a 56 px bar: back, "Review import" with the file name, the "3 to resolve" link, Discard and **Confirm import**;
  - below it three columns: shapes (`canvas-panel-width`) | map | details (`canvas-inspector-width`).
  The details show the selection, or what to do when nothing is selected.
- **Tablet (600–1023 px):** two columns, shapes | map.
  - Selecting a shape turns the side panel into its details, with **All shapes** to go back.
  - The map keeps the width, so marking and looking stay side by side.
- **Phone (below 600 px):**
  - the map on top;
  - a sheet below, with Shapes and Details tabs, starting at half height. Drag or tap the grabber to resize it;
  - the bar keeps Back, the title, **More** (⋯) and **Confirm**. More opens a menu with **Discard import…**, which asks to confirm;
  - the sheet has three stops: peek (`sheet-peek-height`: grabber, tabs and one line), half (the default), and three quarters. Drag the grabber, or tap it to step up; at the top stop a tap goes back to half. Escape goes down a stop. The map keeps the rest, so it never disappears.
  - The grabber is a button named "Make the panel taller", or "Make the panel shorter" at the top stop. Its bar is 40 × 5 px in `color-border-control` (3:1 or more on the sheet in both themes), and its 44 px row is the place to drag.
  The attribution runs full width at the bottom of the map, above the sheet.

## Leaving
**Back** is a soft icon button (`rw-btn--soft`), so it reads as a button on the bar, with a Tooltip that says where it goes ("Back to the project"). It never discards. The import is a draft until it is confirmed or discarded, so Back leaves it as it is: its accessible name says "The draft is kept", and the project page shows "Import in review" to come back to. Discard (desktop and tablet in the bar, phones in More) asks to confirm, then deletes the draft.

## Flow
1. The map fits the draft; the summary says what to resolve.
2. The user marks shapes, one at a time or many at once (MapSelection), and answers problems and matches in the details.
3. **Confirm** checks for blockers (ImportSummary). If there are none, a dialog confirms the counts and makes the site revision.

## Keyboard and screen reader
- **Every shape is reachable without the map.** The shapes tree lists all of them, with use and problems in words. Selecting a row selects the shape on the map and flies to it.
- **Tab order:** bar, shapes panel, map, details. The map is one stop, `role="application"`, labelled "Site map, 1,284 shapes, Plot 2 selected". Its focus ring is drawn inside its edge in the map's own colours (MapChrome).
- **Map keys while it has focus:**
  - arrows pan, + and − zoom, F fits the site;
  - [ and ] step through the shapes in view, nearest the centre first, and Enter selects;
  - P, O and L mark the selection; Escape clears it.
  - The keys are listed in KeyboardShortcuts, in the "Site map" group.
- **A polite live region announces:** selection ("Plot 2, plot, 18.6 ha, 1 match to answer"), marking ("Polygon 0412 marked as obstacle. 1,179 not marked") and imagery state.
- The shape reached with [ and ] takes the hover look and its name tag; Enter selects it.

Placeholders — **do not ship**: the imagery is a stand-in built from the brief's example grounds.

Use it as the reference for spacing and composition when building a new screen; every class here is documented on its component card.
