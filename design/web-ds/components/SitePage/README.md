# SitePage

The site page of SolarLayout ground-mount after confirmation: the site over imagery, its figures, its obstacles with flagged lines, the buildable-area preview, and its revisions with their original files. Built from the Map cards and SiteSummary.

## Layout by width
- **Desktop and tablet:** a 56 px bar, then two columns:
  - the bar holds back, "Site" with the project, revision and area, **Edit names and facts** and **Import a new file**;
  - the Site and Revisions tabs (`canvas-inspector-width`) | the map.
- **Phone:** the map above, and a sheet with the Site and Revisions tabs below. Import stays in the bar, as "Import".

## The map
- Only plots and obstacles: nothing not marked or left out exists in a revision. Plots are labelled with their areas, and a flagged line carries its warning marker.
- Map layers: Imagery or Plain, Labels, and the buildable-area preview, the same switch as on the Site tab.
- Selecting a plot or an obstacle on the map selects its record, and the reverse.

## Flow
- **Import a new file** opens the review (SiteImportPage) with Changes available.
- **Edit names and facts** opens the review from the current revision. Every shape is already marked and matched, so only names and obstacle facts change.

Placeholders — **do not ship**: the imagery is a stand-in built from the brief's example grounds.

Use it as the reference for spacing and composition when building a new screen; every class here is documented on its component card.
