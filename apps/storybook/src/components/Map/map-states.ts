import type { SiteMapProps, SiteShape } from "@rensaar/ui";
import { area, line, point } from "./site-demo";

// One small drawing for each row of the MapStates card.

const EDGE: [number, number][] = [
  [30, 20],
  [260, 12],
  [268, 118],
  [42, 128],
];
const shape = (
  id: string,
  name: string,
  use: SiteShape["use"],
  geometry: SiteShape["geometry"],
  rest: Partial<SiteShape> = {},
): SiteShape => ({ id, name, use, geometry, ...rest });
const plot = (rest: Partial<SiteShape> = {}) =>
  shape("plot", "Plot 2", "plot", area(EDGE), rest);

type State = Pick<
  SiteMapProps,
  "shapes" | "view" | "buildable" | "layers" | "pick"
> & { selectedIds?: string[] };

const corners = EDGE.map(([x, y], i) =>
  shape(`bp-${String(i + 1)}`, `BP-0${String(i + 1)}`, "unmarked", point(x, y)),
);

export const STATES = {
  plot: { shapes: [plot()] },
  plotsOverlapping: {
    shapes: [
      shape(
        "a",
        "Plot 1",
        "plot",
        area(
          [
            [20, 18],
            [190, 12],
            [196, 118],
            [28, 122],
          ],
          [
            [78, 44],
            [128, 40],
            [132, 86],
            [82, 90],
          ],
        ),
      ),
      shape(
        "b",
        "Plot 3",
        "plot",
        area([
          [166, 34],
          [290, 24],
          [294, 120],
          [172, 126],
        ]),
      ),
    ],
  },
  obstacleArea: {
    shapes: [
      shape("o", "Pump house", "obstacle", area(EDGE), {
        obstacleType: "building",
        height: 4,
      }),
    ],
  },
  obstacleLine: {
    shapes: [
      shape("o", "Canal", "obstacle", line([14, 98], [140, 50], [310, 74]), {
        obstacleType: "canal",
        height: 0,
      }),
    ],
  },
  lineInParts: {
    shapes: [
      shape(
        "o",
        "132 kV line",
        "obstacle",
        {
          type: "MultiLineString",
          coordinates: [
            line([-20, 110], [90, 86]),
            line([110, 82], [250, 52]),
            line([270, 48], [330, 36]),
          ].map((part) => (part.type === "LineString" ? part.coordinates : [])),
        },
        { obstacleType: "transmission-line", height: 28, voltage: 132 },
      ),
    ],
    selectedIds: ["o"],
  },
  obstaclePoint: {
    shapes: [
      shape("t1", "Neem", "obstacle", point(90, 76), {
        obstacleType: "tree",
        height: 9,
      }),
      shape("t2", "Banyan", "obstacle", point(180, 56), {
        obstacleType: "tree",
        height: 12,
      }),
      shape("t3", "Well", "obstacle", point(250, 96), {
        obstacleType: "other",
        height: 1,
      }),
    ],
  },
  notMarked: {
    shapes: [
      shape("u", "Polygon 0412", "unmarked", area(EDGE)),
      shape("p1", "BP-01", "unmarked", point(310, 40)),
      shape("p2", "BP-02", "unmarked", point(330, 96)),
    ],
  },
  leftOut: {
    shapes: [
      shape("u", "Old fence", "left-out", area(EDGE)),
      shape("p1", "Stone 1", "left-out", point(310, 40)),
      shape("p2", "Stone 2", "left-out", point(330, 96)),
    ],
  },
  selected: {
    shapes: [plot(), ...corners],
    selectedIds: ["plot", ...corners.map((point) => point.id)],
  },
  openDefect: {
    shapes: [
      shape(
        "u",
        "Polygon 0412",
        "unmarked",
        line([90, 16], [260, 12], [268, 118], [42, 128], [34, 60]),
        { statuses: ["defect"], defect: line([34, 60], [90, 16]) },
      ),
    ],
  },
  repair: { shapes: [plot({ statuses: ["repair"] })] },
  voltageNotKnown: {
    shapes: [
      shape("o", "132 kV line", "obstacle", line([-60, 120], [400, 20]), {
        label: "132 kV line · voltage not known",
        obstacleType: "transmission-line",
        height: 28,
      }),
    ],
  },
  joinedPlot: {
    shapes: [
      plot({
        name: "Joined plot",
        statuses: ["to-check"],
        joinedFrom: corners.map((c) => c.id),
      }),
      ...corners,
    ],
  },
  added: { view: "changes", shapes: [plot({ change: "added" })] },
  removed: { view: "changes", shapes: [plot({ change: "removed" })] },
  corrected: {
    view: "changes",
    shapes: [
      plot({
        change: "corrected",
        previous: area([
          [52, 36],
          [236, 30],
          [244, 112],
          [62, 112],
        ]),
      }),
    ],
  },
  proposedMatch: {
    view: "changes",
    shapes: [
      shape(
        "m",
        "Plot 5",
        "plot",
        area([
          [190, 20],
          [310, 32],
          [304, 134],
          [184, 126],
        ]),
        {
          change: "match",
          previous: area([
            [20, 28],
            [130, 24],
            [134, 118],
            [24, 124],
          ]),
        },
      ),
    ],
  },
  obstacleWithAProblem: {
    shapes: [
      shape(
        "o1",
        "Pump house",
        "obstacle",
        area([
          [18, 34],
          [118, 28],
          [122, 124],
          [24, 128],
        ]),
        { obstacleType: "building" },
      ),
      shape("o2", "Canal", "obstacle", line([150, 110], [250, 60]), {
        obstacleType: "canal",
      }),
      shape("o3", "Neem", "obstacle", point(310, 86), {
        obstacleType: "tree",
        height: 9,
        statuses: ["defect"],
      }),
    ],
  },
  buildableArea: {
    shapes: [plot()],
    layers: { ground: "plain", labels: true, preview: true, leftOut: true },
    buildable: {
      areas: [
        area([
          [64, 42],
          [226, 36],
          [234, 96],
          [74, 102],
        ]),
      ],
      total: "0.40 ha",
    },
  },
} satisfies Record<string, State>;

const ACROSS = 144;
const TOTAL = 15_672;

/** A file with 15,672 shapes, one of them a plot. Always the same ones. */
export function manyShapes(): SiteShape[] {
  let seed = 7;
  const next = () => {
    seed = (seed * 16_807) % 2_147_483_647;
    return seed / 2_147_483_647;
  };
  const rest = Array.from({ length: TOTAL - 1 }, (_, i) => {
    const x = (i % ACROSS) * 46 + next() * 30;
    const y = Math.floor(i / ACROSS) * 46 + next() * 30;
    const w = 12 + next() * 26;
    const h = 12 + next() * 22;
    const lean = next() * 8;
    const name = `Polygon ${String(i + 1).padStart(5, "0")}`;
    return shape(
      `s-${String(i + 1)}`,
      name,
      "unmarked",
      area([
        [x, y],
        [x + w, y + lean],
        [x + w - lean, y + h],
        [x + lean, y + h - lean],
      ]),
    );
  });
  return [
    shape(
      "plot",
      "Plot 1",
      "plot",
      area([
        [2500, 1700],
        [4100, 1800],
        [4000, 3200],
        [2400, 3100],
      ]),
    ),
    ...rest,
  ];
}
