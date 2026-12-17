# SiteSummary

The panels of the site page: what the confirmed site holds (Site), and how it came to be (Revisions). They dock left of the map at `canvas-inspector-width` on desktop and tablet, and sit in a sheet on phones.

## Site
- **Site:**
  - **site area,** with shared land counted once, and a note when it differs from the sum of the plots;
  - the **outer edge,** the perimeter of all plots together without shared edges;
  - plot and obstacle counts.
- **Buildable-area preview:** its area with the default setbacks, and a switch that shows it on the map (MapChanges). It says "A preview, not a design."
- **Plots:** a record per plot, with area, perimeter, holes and overlaps. Selecting one selects it on the map.
- **Obstacles:** counts by type, with their markers.
  - **Flagged lines:** a line whose voltage is not known, or above the table, gets a warning block with **Show** and **Edit names and facts**. It stays until the user gives the voltage.
- **Edit names and facts** starts an import from the current revision. Only names and obstacle facts can change there (type, height, width, voltage, AC or DC).

## Revisions
- One record per revision, newest first: number, **Current** on the latest, date and time, and who added it.
- **Source:**
  - from a file: its name, type, size and coordinate system, with accuracy and survey date when given;
  - otherwise: "Edited from revision N" and "No file".
- **Download the original file:** a download button on each revision that has one. It gives the file exactly as uploaded, under its own name. Its accessible name says which file and which revision.
- A note says revisions never change, and that designs keep theirs.
