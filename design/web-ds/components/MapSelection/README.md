# MapSelection

Selecting many shapes at once, by map area, by folder and on a touch screen. Selecting only selects; marking is a separate step in the bulk bar.

## By map area
- **Select area** (key S) in the map tools at the top left, at every width, or Shift-drag with Pan, draws a marquee: `.rw-map-marquee`, a `color-map-selection` dashed edge over its casing, with `color-map-selection-fill`.
- On release, every shape the marquee touches is selected. Shift adds to the selection; Alt removes from it.
- The marquee is a DOM overlay: the shapes inside are found with `queryRenderedFeatures` on its box.
- Selected shapes take the selected look (MapStates) through feature-state, so 1,000 selected shapes cost no more than 1.

## By folder
- Each folder from the file is a row with a tri-state checkbox.
  - Ticking it selects every shape in the folder, including those out of view. Some selected shows as mixed.
  - Folders mirror the file's own; they are never invented.
- The filters (All, Not marked, Plots, Obstacles, Left out, Problems) narrow the list, and **Select all shown** selects what the filter shows.

## On a touch screen
- **Select area** in the map tools, a long press on a shape, or ticking a row's checkbox in the shapes sheet, enters Select mode. The bulk bar shows at the top of the map with the count, **Mark as…** and **Done**.
- In Select mode:
  - a tap adds or removes one shape;
  - a one-finger drag sweeps a marquee;
  - two fingers pan and zoom.
- Done, or Escape on a keyboard, leaves Select mode. The selection stays.

## Where the bulk bar and toasts go
- **Bulk bar:** at the bottom of the shapes panel on desktop and tablet. On phones in Select mode, at the top of the map, in place of the map tools. Never at the bottom of the map.
- **Toasts on a page with a map:** inside the map area, at the bottom centre, above the attribution and over the bottom chrome while they show. On phones this is just above the sheet, so a toast never covers the bulk bar, the sheet or Confirm.

## Marking
The bulk bar's **Mark as** menu offers **Plot**, **Obstacle** and **Leave out** for the whole selection (keys P, O and L). Below 600 px the bar shows only the count, Mark as and Done.
- Marking as obstacle asks for the type once for all of them. Heights can follow.
- The live region announces the result: "312 shapes marked as left out. 868 not marked."
- Every bulk mark can be undone (⌘Z), with a toast that names it.
