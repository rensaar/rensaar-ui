import type { MapPosition, ShapeGeometry, SiteShape } from "@rensaar/ui";

// The site the design cards draw. Places are written as the card has them,
// across and down, and turned into longitude and latitude here.

const WEST = 77.6;
const NORTH = 15.2;
const METRES_PER_STEP = 0.66;
const METRES_PER_DEGREE = 111_320;

export const at = (x: number, y: number): MapPosition => [
  WEST +
    (x * METRES_PER_STEP) /
      (METRES_PER_DEGREE * Math.cos((NORTH * Math.PI) / 180)),
  NORTH - (y * METRES_PER_STEP) / METRES_PER_DEGREE,
];

type Place = readonly [number, number];

const ring = (places: readonly Place[]): MapPosition[] => {
  const line = places.map(([x, y]) => at(x, y));
  return line[0] ? [...line, line[0]] : line;
};
export const area = (...rings: Place[][]): ShapeGeometry => ({
  type: "Polygon",
  coordinates: rings.map(ring),
});
export const line = (...places: Place[]): ShapeGeometry => ({
  type: "LineString",
  coordinates: places.map(([x, y]) => at(x, y)),
});
export const point = (x: number, y: number): ShapeGeometry => ({
  type: "Point",
  coordinates: at(x, y),
});

export const PLOT_1: SiteShape = {
  id: "plot-1",
  name: "Plot 1",
  folder: ["Boundaries"],
  use: "plot",
  statuses: ["repair"],
  geometry: area(
    [
      [157, 48],
      [480, 66],
      [487, 260],
      [277, 279],
      [148, 224],
    ],
    [
      [277, 140],
      [342, 135],
      [352, 188],
      [286, 196],
    ],
  ),
};

export const PLOT_2: SiteShape = {
  id: "plot-2",
  name: "Plot 2",
  folder: ["Boundaries"],
  use: "plot",
  geometry: area([
    [480, 66],
    [712, 85],
    [703, 251],
    [487, 260],
  ]),
};

export const PLOT_3: SiteShape = {
  id: "plot-3",
  name: "Plot 3",
  folder: ["Boundaries"],
  use: "plot",
  geometry: area([
    [591, 223],
    [795, 240],
    [785, 381],
    [582, 366],
  ]),
};

export const PUMP_HOUSE: SiteShape = {
  id: "pump-house",
  name: "Pump house",
  folder: ["Obstacles"],
  use: "obstacle",
  obstacleType: "building",
  geometry: area([
    [185, 85],
    [243, 85],
    [243, 131],
    [185, 131],
  ]),
};

export const POWER_LINE: SiteShape = {
  id: "power-line",
  name: "132 kV line",
  folder: ["Obstacles"],
  label: "132 kV line · voltage not known",
  use: "obstacle",
  obstacleType: "transmission-line",
  height: 28,
  geometry: line([-20, -8], [277, 10], [924, 57], [1200, 78]),
};

export const CANAL: SiteShape = {
  id: "canal",
  name: "Canal",
  folder: ["Obstacles"],
  use: "obstacle",
  obstacleType: "canal",
  height: 0,
  geometry: line([18, 464], [258, 426], [480, 452], [620, 485]),
};

/** An edge that was never closed: 60 m between its ends. */
export const OPEN_BOUNDARY: SiteShape = {
  id: "polygon-0412",
  name: "Polygon 0412",
  folder: ["Survey 2019"],
  use: "unmarked",
  statuses: ["defect"],
  geometry: line([831, 1], [900, 10], [899, 85], [860, 94]),
  defect: line([860, 94], [831, 1]),
};

const unmarked = (
  id: string,
  name: string,
  geometry: ShapeGeometry,
): SiteShape => ({
  id,
  name,
  folder: ["Survey 2019"],
  use: "unmarked",
  geometry,
});

export const SITE: SiteShape[] = [
  PLOT_1,
  PLOT_2,
  PLOT_3,
  PUMP_HOUSE,
  POWER_LINE,
  CANAL,
  {
    id: "neem",
    name: "Neem",
    folder: ["Obstacles"],
    use: "obstacle",
    obstacleType: "tree",
    height: 9,
    geometry: point(80, 400),
  },
  {
    id: "old-fence",
    name: "Old fence",
    folder: ["Boundaries"],
    use: "left-out",
    geometry: area([
      [28, 251],
      [120, 243],
      [127, 302],
      [37, 307],
    ]),
  },
  OPEN_BOUNDARY,
  unmarked(
    "polygon-0413",
    "Polygon 0413",
    area([
      [823, 279],
      [888, 271],
      [895, 334],
      [832, 343],
    ]),
  ),
  unmarked(
    "polygon-0414",
    "Polygon 0414",
    area([
      [812, 380],
      [878, 372],
      [885, 444],
      [805, 450],
    ]),
  ),
  ...[
    [565, 149],
    [646, 154],
    [591, 177],
    [878, 177],
    [905, 223],
  ].map(([x = 0, y = 0], i) =>
    unmarked(`point-${String(i + 1)}`, `BP-0${String(i + 1)}`, point(x, y)),
  ),
  ...[
    [65, 177],
    [92, 195],
  ].map(([x = 0, y = 0], i): SiteShape => ({
    id: `stone-${String(i + 1)}`,
    name: `Stone ${String(i + 1)}`,
    folder: ["Survey 2019"],
    use: "left-out",
    geometry: point(x, y),
  })),
];
