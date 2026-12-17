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
A shape has one **use** look (plot, obstacle, not marked, left out). Problems and changes add **markers**; they never replace the use look. Selection draws over everything.

Marker order where several apply: open defect, then to check (warning), then repair, then change. One marker per shape on the map; the list and the details show all of them.

## Markers and their glyphs
- **Open defect:** `octagon-alert` on danger.
- **To check:** `triangle-alert` on warning, for a voltage not known or a joined plot. A proposed match uses `link-2` on warning.
- **Repair:** `wrench` on neutral.
- **Added:** `plus` on success. **Removed:** `minus` on danger. **Corrected:** `pencil-line` on neutral.
- **Obstacle types,** on neutral:
  - tree `tree-deciduous`, building `building`, water body `droplet`, stream `spline`;
  - canal `waves`, road `route`, transmission line `utility-pole`, other `shapes`.
  A point obstacle is its marker. An area has the marker at its label point. A line has it every 200 px (`symbol-placement: line`).
