import type { HiddenItem, SiteShape } from "@rensaar/ui";
import { PLOT_1, PLOT_2, PLOT_3, point, SITE } from "./site-demo";

// A land file being imported into a project that has a site already: the
// design cards' "pavagada-site-2026.kmz".

/** The site of the map's cards, with what the review finds in it. */
export const REVIEW: SiteShape[] = SITE.map((shape) => {
  switch (shape.id) {
    case PLOT_2.id:
      return {
        ...shape,
        change: "match",
        fileArea: 184_000,
        overlaps: [{ id: PLOT_3.id, name: PLOT_3.name, area: 4_000 }],
      };
    case PLOT_3.id:
      return {
        ...shape,
        overlaps: [{ id: PLOT_2.id, name: PLOT_2.name, area: 4_000 }],
      };
    case PLOT_1.id:
      return shape;
    default:
      return shape;
  }
});

export const HIDDEN: HiddenItem[] = [
  { kind: "overlay", name: "Satellite 2019" },
  { kind: "overlay", name: "Drone survey" },
  { kind: "model", name: "substation.dae" },
  { kind: "link", name: "http://…/phase2.kml" },
];

const many = (
  n: number,
  make: (i: number) => Omit<SiteShape, "id" | "geometry">,
): SiteShape[] =>
  Array.from({ length: n }, (_, i) => {
    const shape = make(i);
    return {
      ...shape,
      id: `${shape.use}-${String(i)}`,
      geometry: point(i % 100, i / 100),
    };
  });

const four = (n: number) => String(n).padStart(4, "0");

/** The whole file, 1,284 shapes, for what shows its counts and not its map. */
export const WHOLE_FILE: SiteShape[] = [
  ...REVIEW,
  ...many(42, (i) => ({
    name: `Tree ${String(i + 1)}`,
    folder: ["Obstacles"],
    use: "obstacle",
    obstacleType: "tree",
    height: 9,
    statuses: i < 2 ? ["defect"] : i < 6 ? ["repair"] : undefined,
  })),
  ...many(1_172, (i) => ({
    name: `Polygon ${four(415 + i)}`,
    folder: ["Survey 2019"],
    use: "unmarked",
  })),
  ...many(52, (i) => ({
    name: `Stone ${String(i + 3)}`,
    folder: ["Survey 2019"],
    use: "left-out",
  })),
];
