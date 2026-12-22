# MapStates

Every state the map shows, on the brief's three example grounds and on the plain ground in both themes. No state relies on colour alone: each also differs by line style, fill, marker or label (second column).

## Lines and edges
The map colour or its casing reaches 3:1 on every ground; which one does it is named. Fills are decoration: the edge carries the shape.

| Token | Against its casing | Trees | Soil | Sand | Plain, light | Plain, dark |
|---|---|---|---|---|---|---|
| `color-map-plot` | 10.04 | 5.76 line | 3.69 casing | 8.54 casing | 14.65 casing | 11.70 line |
| `color-map-obstacle` | 12.31 | 7.06 line | 3.69 casing | 8.54 casing | 14.65 casing | 14.34 line |
| `color-map-unmarked` | 16.60 | 9.52 line | 4.50 line | 8.54 casing | 14.65 casing | 19.34 line |
| `color-map-left-out` | 7.09 | 4.06 line | 3.69 casing | 8.54 casing | 14.65 casing | 8.26 line |
| `color-map-selection` | 12.35 | 7.08 line | 3.69 casing | 8.54 casing | 14.65 casing | 14.40 line |
| `color-map-defect` | 9.45 | 5.42 line | 3.69 casing | 8.54 casing | 14.65 casing | 11.01 line |
| `color-map-previous` | 9.77 | 5.60 line | 3.69 casing | 8.54 casing | 14.65 casing | 11.39 line |
| `color-map-link` | 16.60 | 9.52 line | 4.50 line | 8.54 casing | 14.65 casing | 19.34 line |
| `color-map-label` | 16.60 | 9.52 line | 4.50 line | 8.54 casing | 14.65 casing | 19.34 line |

## Markers
A marker is a `map-marker-size` disc in its colour, a 1.5 px `color-map-label` ring and a 1 px `color-map-casing` rim. So the disc, the ring or the rim always reaches 3:1, and the glyph reaches 3:1 against its disc.

| Marker | Glyph against disc | Trees | Soil | Sand | Plain, light | Plain, dark |
|---|---|---|---|---|---|---|
| `color-map-marker` | 12.93 | 9.52 ring | 4.50 ring | 8.54 rim | 14.65 rim | 19.34 ring |
| `color-map-marker-danger` | 5.36 | 9.52 ring | 4.50 ring | 8.54 rim | 14.65 rim | 19.34 ring |
| `color-map-marker-warning` | 7.04 | 9.52 ring | 4.50 ring | 8.54 rim | 14.65 rim | 19.34 ring |
| `color-map-marker-success` | 4.69 | 9.52 ring | 4.50 ring | 8.54 rim | 14.65 rim | 19.34 ring |

## Which state wins
A shape has one **use** look (plot, obstacle, not marked, left out). Problems and changes add markers; they never replace the use look. Selection draws over everything.

### Two kinds of marker
- **Type markers** belong to obstacles only: they say what the obstacle is.
- **Status markers** say what needs attention, or what changed. A shape shows **at most one status marker** on the map, by this order: open defect, then to check, then repair. In Changes, the change marker replaces them. The list and the details show every status.
- An obstacle keeps its type markers **and** shows its status marker. The status marker never takes a type marker's place.

### Where the status marker goes
- **Area** (plot or obstacle): on the vertex that is highest, then rightmost. The type marker stays at the label point.
- **Line:** at the middle of the line (`symbol-placement: line-center`). Type markers repeat every `map-symbol-spacing` along it, and collision keeps them clear of the status marker.
- **Point obstacle:** beside its type marker, up and to the right by half `map-marker-size` (`icon-offset`), drawn above it.
- **Defect:** at the defect itself (the gap or the crossing), not at a vertex.

### A line in several parts
A file can draw one line in parts (a `MultiLineString`). It is one shape:
- each part is drawn exactly as a single line would be, with casing, dashes and type markers along it;
- the gaps between parts are not drawn and are not defects;
- it has **one label and at most one status marker**, both placed on the middle of its longest part. The app or library gives the symbol layer that point, so MapLibre doesn't label every part;
- hover, selection and focus cover every part at once;
- in the list it is one row. Its length is the sum of the parts, and its details say "line in 3 parts · 1,840 m".

### To check
Shown with `triangle-alert` on warning:
- a transmission line whose voltage is not known;
- a joined plot not accepted yet;
- an obstacle with no type, which blocks the confirmation, so it is marked on the map as well as in the list.

An obstacle's height never blocks and is never "to check": a tree starts at 10 m, a building or another obstacle drawn as an area at 0 m, and a point or a line has no height. People change it in the obstacle's details.

## Markers and their glyphs
- **Open defect:** `octagon-alert` on danger.
- **To check:** `triangle-alert` on warning, for a voltage not known or a joined plot. A proposed match uses `link-2` on warning.
- **Repair:** `wrench` on neutral.
- **Added:** `plus` on success. **Removed:** `minus` on danger. **Corrected:** `pencil-line` on neutral.
- **Obstacle types,** on neutral:
  - tree `tree-deciduous`, building `building`, water body `droplet`, stream `spline`;
  - canal `waves`, road `route`, transmission line `utility-pole`, other `shapes`.
  A point obstacle is its marker. An area has the marker at its label point. A line has it every 200 px (`symbol-placement: line`).
