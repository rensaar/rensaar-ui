import type { HiddenItem, SiteRevision, SiteShape } from "@rensaar/ui";
import { HIDDEN, REVIEW } from "../components/Map/review-demo";
import { area, line, PLOT_2, point } from "../components/Map/site-demo";

// A land file under review, with one of everything that can need an answer.

type Place = readonly [number, number];
const METRES = 0.66;

/** Land inside a ring, in square metres. The app's server works these out. */
export const landIn = (places: readonly Place[]) =>
  (Math.abs(
    places.reduce((sum, [x, y], i) => {
      const [nx, ny] = places[(i + 1) % places.length] ?? [x, y];
      return sum + x * ny - nx * y;
    }, 0),
  ) /
    2) *
  METRES ** 2;

export const metresBetween = (a: Place, b: Place) =>
  Math.hypot(a[0] - b[0], a[1] - b[1]) * METRES;

const OPEN: Place[] = [
  [831, 1],
  [1010, -20],
  [1040, 190],
  [880, 207],
];
export const GAP = metresBetween([880, 207], [831, 1]);
const OPEN_ID = "polygon-0412";

const CROSSING: Place = [305, 680];
const PART_A: Place[] = [
  CROSSING,
  [125, 770],
  [110, 560],
  [425, 545],
  [440, 755],
];
const PART_B: Place[] = [CROSSING, [350, 860], [425, 830]];
const CROSSED_ID = "plot-4";
export const PARTS = {
  a: { geometry: area(PART_A), area: landIn(PART_A) },
  b: { geometry: area(PART_B), area: landIn(PART_B) },
};

const CORNERS: Place[] = Array.from({ length: 12 }, (_, i) => {
  const turn = (i / 12) * 2 * Math.PI;
  return [760 + 160 * Math.sin(turn), 680 - 110 * Math.cos(turn)];
});
const corner = (i: number): Place => CORNERS[i] ?? [0, 0];
export const CLOSING = metresBetween(corner(11), corner(0));
export const JOINED: SiteShape = {
  id: "joined-plot",
  name: "Joined plot",
  use: "plot",
  statuses: ["to-check"],
  joinedFrom: CORNERS.map((_, i) => `bp-${String(i + 1)}`),
  geometry: area(CORNERS),
};

/** The file as it was uploaded, where a shape was repaired on the way in. */
export const UPLOADED = new Map<string, SiteShape>();

export const IMPORT: SiteShape[] = [
  ...REVIEW.map((shape): SiteShape => {
    if (shape.id === "plot-1")
      UPLOADED.set(shape.id, {
        ...shape,
        statuses: ["defect"],
        defect: point(480, 66),
      });
    if (shape.id === OPEN_ID)
      return {
        ...shape,
        use: "plot",
        geometry: line(...OPEN),
        defect: line([880, 207], [831, 1]),
      };
    if (shape.name.startsWith("BP-"))
      return { ...shape, name: shape.name.replace("BP", "TP") };
    if (shape.id === PLOT_2.id)
      return {
        ...shape,
        previous: area([
          [490, 72],
          [700, 92],
          [694, 244],
          [494, 250],
        ]),
      };
    return shape;
  }),
  {
    id: CROSSED_ID,
    name: "Plot 4",
    folder: ["Boundaries"],
    use: "plot",
    statuses: ["defect"],
    defect: point(...CROSSING),
    geometry: area([...PART_A, CROSSING, [425, 830], [350, 860]]),
  },
  {
    id: "polygon-0533",
    name: "Polygon 0533",
    folder: ["Survey 2019"],
    use: "unmarked",
    geometry: area([
      [498, 80],
      [722, 96],
      [694, 240],
      [500, 246],
    ]),
  },
  ...CORNERS.map(([x, y], i): SiteShape => ({
    id: `bp-${String(i + 1)}`,
    name: `BP-${String(i + 1).padStart(2, "0")}`,
    folder: ["Survey points"],
    use: "unmarked",
    geometry: point(x, y),
  })),
];

/** How much of the current Plot 2 each shape covers. */
export const OVERLAP: Readonly<Record<string, number>> = {
  "plot-2": 0.92,
  "polygon-0533": 0.91,
  "plot-3": 0.05,
};

export const FILE = "pavagada-site-2026.kmz";
export const NOT_SHOWN: HiddenItem[] = HIDDEN;

// The site once the import is confirmed.

const inset = (places: Place[], by: number) => {
  const x = places.reduce((sum, p) => sum + p[0], 0) / places.length;
  const y = places.reduce((sum, p) => sum + p[1], 0) / places.length;
  return places.map((p): [number, number] => [
    x + (p[0] - x) * by,
    y + (p[1] - y) * by,
  ]);
};
const PLOTS: Record<string, Place[]> = {
  "plot-1": [
    [157, 48],
    [480, 66],
    [487, 260],
    [277, 279],
    [148, 224],
  ],
  "plot-2": [
    [480, 66],
    [712, 85],
    [703, 251],
    [487, 260],
  ],
  "plot-3": [
    [591, 223],
    [795, 240],
    [785, 381],
    [582, 366],
  ],
};
const hectares = (squareMetres: number) =>
  `${(squareMetres / 10_000).toFixed(1)} ha`;

const HOLE: Place[] = [
  [277, 140],
  [342, 135],
  [352, 188],
  [286, 196],
];
const sizeOfPlot = (id: string) =>
  landIn(PLOTS[id] ?? []) - (id === "plot-1" ? landIn(HOLE) : 0);

export const CONFIRMED: SiteShape[] = REVIEW.filter(
  (shape) => shape.use === "plot" || shape.use === "obstacle",
).map((shape) => ({
  ...shape,
  height: shape.height ?? 4,
  change: undefined,
  statuses: undefined,
  label: PLOTS[shape.id]
    ? `${shape.name} · ${hectares(sizeOfPlot(shape.id))}`
    : shape.label,
}));
export const SITE_AREA =
  Object.keys(PLOTS).reduce((sum, id) => sum + sizeOfPlot(id), 0) - 4_000;
export const OUTER_EDGE = 1_304;

const BUILDABLE = Object.entries(PLOTS).map(([id, places]) => {
  const left = inset(places, 0.88);
  return {
    geometry: id === "plot-1" ? area(left, inset(HOLE, 1.3)) : area(left),
    area: landIn(left) - (id === "plot-1" ? landIn(inset(HOLE, 1.3)) : 0),
  };
});
export const BUILDABLE_AREA = BUILDABLE.reduce((sum, b) => sum + b.area, 0);
export const BUILDABLE_LAND = {
  areas: BUILDABLE.map((b) => b.geometry),
  total: hectares(BUILDABLE_AREA),
};

export const REVISIONS: SiteRevision[] = [
  {
    number: 3,
    time: "17 Dec 2026, 14:32",
    by: "Arun Patra",
    file: {
      name: FILE,
      type: "KMZ",
      size: 412_000,
      coordinateSystem: "WGS 84",
      accuracy: "±0.5 m",
      surveyed: "2 Dec 2026",
    },
  },
  {
    number: 2,
    time: "10 Dec 2026, 11:05",
    by: "Kavya S.",
    editedFrom: 1,
  },
  {
    number: 1,
    time: "2 Dec 2026, 09:18",
    by: "Arun Patra",
    file: {
      name: "pavagada-boundary.kml",
      type: "KML",
      size: 38_000,
      coordinateSystem: "WGS 84",
    },
  },
];
