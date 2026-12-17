# SiteSummary

The panels of the site page: what the confirmed site holds (Site), and how it came to be (Revisions). They dock left of the map at `canvas-inspector-width` on desktop and tablet, and sit in a sheet on phones.

## Site
- **Site:**
  - **site area,** with shared land counted once, and a note when it differs from the sum of the plots;
  - the **outer edge,** the perimeter of all plots together without shared edges;
  - plot and obstacle counts.
- **Buildable-area preview:** its area with the default setbacks, and a switch that shows it on the map (MapChanges). It says "A preview, not a design."
- **Plots:** a record per plot, with area, perimeter, holes and overlaps. Selecting one selects it on the map.
- **Obstacles:** a group per type, with its marker and count. Each group opens to list its obstacles by name, with their height.
- **Selecting** a plot or an obstacle, on the map or in these lists, always puts its record at the top of the Site tab, read-only, with **Show**, **Edit names and facts** and Clear. For an obstacle, its group also opens, and its row shows as selected (`aria-pressed`). Escape or Clear removes the record. With nothing selected, there is no record and every group is closed.
  - **Head:** the name, then what it is and where it came from ("Plot · from Boundaries", "Obstacle · from Obstacles"). Never the area, which is in the list below, so it doesn't show twice.
  - **A plot lists:** area, perimeter, holes ("None" or how many) and overlaps (with which plots, and the shared area).
  - **An obstacle lists:** type, area or length (a point has neither), height, width (lines given one), voltage and current (transmission lines), and setback ("Default for a building", or for a line "Default for 132 kV").
- **Areas** follow the brand book's map units: 300 m² for the pump house, not 0.03 ha.
  - **Flagged lines:** a transmission line whose voltage is not known gets a warning block with **Show** and **Edit names and facts**. It stays until the user gives the voltage.
- **Edit names and facts** starts an import from the current revision. Only names and obstacle facts can change there (type, height, width, voltage, AC or DC).

## Revisions
- One record per revision, newest first: number, **Current** on the latest, date and time, and who added it.
- **Source:**
  - from a file: its name, type, size and coordinate system, with accuracy and survey date when given;
  - otherwise: "Edited from revision N" and "No file".
- **Download the original file:** a download button on each revision that has one. It gives the file exactly as uploaded, under its own name. Its accessible name says which file and which revision.
- A note says revisions never change, and that designs keep theirs.
