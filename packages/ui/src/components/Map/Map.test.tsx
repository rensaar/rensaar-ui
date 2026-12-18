import { act, renderHook } from "@testing-library/react";
import type { Map as MapLibre } from "maplibre-gl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { describeShape, formatArea, formatLength, sizeOf } from "./describe.ts";
import { anchorOf, areaOf, contains, cornerOf } from "./geometry.ts";
import { legendOf } from "./MapChrome.tsx";
import { scaleAt, selectionFit } from "./map-engine.ts";
import type { MapTokens } from "./map-tokens.ts";
import { siteWords } from "./site-words.ts";
import { extentOf, featuresOf, type MapView, statusesOf } from "./map-data.ts";
import type { MapPosition, ShapeGeometry, SiteShape } from "./types.ts";
import { useImagery } from "./use-imagery.ts";

const square = (x: number, y: number, side: number): MapPosition[] => [
  [x, y],
  [x + side, y],
  [x + side, y + side],
  [x, y + side],
  [x, y],
];
const polygon = (...coordinates: MapPosition[][]): ShapeGeometry => ({
  type: "Polygon",
  coordinates,
});
const shape = (rest: Partial<SiteShape> = {}): SiteShape => ({
  id: "a",
  name: "Plot 2",
  use: "plot",
  geometry: polygon(square(0, 0, 0.001)),
  ...rest,
});
const featureOf = (s: SiteShape, kind: string, view: MapView = "use") =>
  featuresOf([s], view).find((f) => f.properties.kind === kind);

describe("sizes", () => {
  it("leaves a hole out of the area", () => {
    const whole = areaOf(polygon(square(0, 0, 0.001)));
    const holed = areaOf(
      polygon(square(0, 0, 0.001), square(0.0002, 0.0002, 0.0005)),
    );
    // 0.001° is 111.2 m at the equator.
    expect(whole).toBeCloseTo(111.195 ** 2, -2);
    expect(holed / whole).toBeCloseTo(0.75, 3);
  });

  it.each([
    [0.64, "0.6 m²"],
    [0.96, "1 m²"],
    [300, "300 m²"],
    [999.6, "0.10 ha"],
    [4_500, "0.45 ha"],
    [9_960, "1.0 ha"],
    [186_000, "18.6 ha"],
  ])("writes %d m² as %s", (area, text) => {
    expect(formatArea(area)).toBe(text);
  });

  it.each([
    [140.2, "140 m"],
    [1_742, "1,742 m"],
    [9_999.4, "9,999 m"],
    [9_999.6, "10.00 km"],
    [12_400, "12.40 km"],
  ])("writes %d m as %s", (length, text) => {
    expect(formatLength(length)).toBe(text);
  });
});

describe("where things sit", () => {
  it("fits a view to the shape before too, where that is drawn", () => {
    const before = polygon(square(1, 1, 0.001));
    const moved = shape({ change: "match", previous: before });
    expect(extentOf(moved, "changes")).toEqual([moved.geometry, before]);
    expect(extentOf(moved, "use")).toEqual([moved.geometry]);
  });

  it("keeps the label inside a shape whose centre is outside it", () => {
    const horseshoe = polygon([
      [0, 0],
      [9, 0],
      [9, 9],
      [8, 9],
      [8, 1],
      [1, 1],
      [1, 9],
      [0, 9],
      [0, 0],
    ]);
    expect(contains(horseshoe, anchorOf(horseshoe))).toBe(true);
  });

  it("keeps a plot's label off a small area inside it", () => {
    const plot = shape({ id: "plot", geometry: polygon(square(0, 0, 0.004)) });
    // A pump house right where the plot's centre is.
    const house = shape({
      id: "house",
      use: "obstacle",
      geometry: polygon(square(0.0019, 0.0019, 0.0002)),
    });
    const label = featuresOf([plot, house], "use").find(
      (f) => f.properties.shape === "plot" && f.properties.kind === "label",
    );
    if (label?.geometry.type !== "Point") throw new Error("no label");
    expect(contains(plot.geometry, label.geometry.coordinates)).toBe(true);
    expect(contains(house.geometry, label.geometry.coordinates)).toBe(false);
  });

  it("puts an area's marker on its highest corner, then the rightmost", () => {
    expect(cornerOf(polygon(square(2, 3, 4)))).toEqual([6, 7]);
  });

  it("gives a line in parts one label and one marker, on its longest part, and the length of every part", () => {
    const line = shape({
      use: "obstacle",
      obstacleType: "transmission-line",
      statuses: ["to-check"],
      geometry: {
        type: "MultiLineString",
        coordinates: [
          [
            [0, 0],
            [0, 0.001],
          ],
          [
            [0.01, 0],
            [0.01, 0.004],
          ],
        ],
      },
    });
    const kinds = featuresOf([line], "use").map((f) => f.properties.kind);
    expect(kinds.filter((kind) => kind === "label")).toHaveLength(1);
    expect(kinds.filter((kind) => kind === "status")).toHaveLength(1);
    for (const kind of ["label", "status"]) {
      const at = featureOf(line, kind)?.geometry.coordinates;
      expect(at?.[0]).toBeCloseTo(0.01);
      expect(at?.[1]).toBeCloseTo(0.002);
    }
    // 0.005° of latitude is 556 m.
    expect(sizeOf(line.geometry)).toBe("556 m");
  });

  it("puts a defect's marker at the defect, and a joined plot's in the middle", () => {
    const gap: ShapeGeometry = {
      type: "LineString",
      coordinates: [
        [0, 0],
        [0, 2],
      ],
    };
    expect(
      featureOf(shape({ statuses: ["defect"], defect: gap }), "status")
        ?.geometry.coordinates,
    ).toEqual([0, 1]);
    const joined = shape({
      geometry: polygon(square(0, 0, 2)),
      statuses: ["to-check"],
      joinedFrom: ["1", "2", "3", "4"],
    });
    const at = featureOf(joined, "status")?.geometry.coordinates;
    expect(at?.[0]).toBeCloseTo(1);
    expect(at?.[1]).toBeCloseTo(1);
  });
});

describe("markers", () => {
  it("shows one status, the most urgent", () => {
    const s = shape({ statuses: ["repair", "to-check", "defect"] });
    expect(statusesOf(s)).toEqual(["defect", "to-check", "repair"]);
    expect(
      featuresOf([s], "use").filter((f) => f.properties.kind === "status"),
    ).toHaveLength(1);
    expect(featureOf(s, "status")?.properties.icon).toBe("marker-defect");
  });

  it("asks to check an obstacle with no type", () => {
    const s = shape({ use: "obstacle" });
    expect(featureOf(s, "status")?.properties.icon).toBe("marker-to-check");
    expect(featureOf(s, "type")).toBeUndefined();
  });

  it("keeps an obstacle's type beside its status", () => {
    const s = shape({
      use: "obstacle",
      obstacleType: "tree",
      statuses: ["defect"],
    });
    expect(featureOf(s, "type")?.properties.icon).toBe("type-tree");
    expect(featureOf(s, "status")?.properties.icon).toBe("marker-defect");
  });

  it("shows the change in place of the status in Changes", () => {
    const s = shape({ statuses: ["defect"], change: "added" });
    expect(featureOf(s, "status", "changes")?.properties.icon).toBe(
      "marker-added",
    );
    expect(
      featureOf({ ...s, change: "unchanged" }, "status", "changes"),
    ).toBeUndefined();
  });

  it.each([
    ["added", "Plot 2, new"],
    ["removed", "Plot 2, removed"],
    ["corrected", "Plot 2, corrected"],
    ["match", "Plot 2?"],
    ["unchanged", "Plot 2"],
  ] as const)("labels a shape that is %s", (change, text) => {
    expect(
      featureOf(shape({ change }), "label", "changes")?.properties.text,
    ).toBe(text);
  });
});

it("counts only marked shapes as unchanged in the Changes legend", () => {
  const shapes = [
    shape({ id: "plot", change: "unchanged" }),
    shape({ id: "obstacle", use: "obstacle", change: "unchanged" }),
    shape({ id: "unmarked", use: "unmarked" }),
    shape({ id: "left-out", use: "left-out" }),
    shape({ id: "added", change: "added" }),
  ];
  const { items } = legendOf({
    shapes,
    visible: new Set(shapes.map(({ id }) => id)),
    view: "changes",
    leftOut: true,
  });
  expect(items.map(({ name, value }) => [name, value])).toEqual([
    ["Unchanged", "2"],
    ["Added", "1"],
  ]);
});

it("words the Changes view in the app's words", () => {
  const words = siteWords({
    "legend.changes": "Änderungen",
    "legend.added": "Neu",
    "map.change.added": ({ name }) => `${name}, neu`,
  });
  const added = shape({ change: "added" });
  expect(
    legendOf({
      shapes: [added],
      visible: new Set([added.id]),
      view: "changes",
      leftOut: false,
      words,
    }),
  ).toMatchObject({ title: "Änderungen", items: [{ name: "Neu" }] });
  expect(
    featuresOf([added], "changes", words).find(
      (f) => f.properties.kind === "label",
    )?.properties.text,
  ).toBe("Plot 2, neu");
});

it("describes a shape with its kind, its size and all that is open", () => {
  expect(
    describeShape(
      shape({
        name: "Pump house",
        use: "obstacle",
        obstacleType: "building",
        statuses: ["repair", "to-check"],
        change: "match",
      }),
    ),
  ).toBe("Pump house, building, 1.2 ha, to check, repaired, 1 match to answer");
});

describe("imagery", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  /** A map with imagery that reports its tiles when told to. */
  const start = () => {
    const on = new Map<string, (event: object) => void>();
    let whole = false;
    const map = {
      on: (name: string, run: (event: object) => void) => on.set(name, run),
      off: (name: string) => on.delete(name),
      getSource: () => ({}),
      isSourceLoaded: () => whole,
    } as unknown as MapLibre;
    const hook = renderHook(() => useImagery(map, true));
    const tell = (name: string, event: object) => {
      act(() => {
        on.get(name)?.(event);
      });
    };
    return {
      state: () => hook.result.current,
      wait: (ms: number) => {
        act(() => {
          vi.advanceTimersByTime(ms);
        });
      },
      tile: (last = false) => {
        whole = last;
        tell("sourcedata", {
          sourceId: "imagery",
          tile: { state: "loaded" },
        });
      },
      /** Every tile was missing, and the map is done. */
      idle: () => {
        whole = true;
        tell("sourcedata", {
          sourceId: "imagery",
          tile: { state: "errored" },
        });
        tell("idle", {});
      },
      error: () => {
        tell("error", { sourceId: "imagery" });
      },
    };
  };

  it("mentions imagery only once it is slow, and not after it has come", () => {
    const { state, wait, tile } = start();
    wait(900);
    expect(state().state).toBe("quiet");
    wait(200);
    expect(state().state).toBe("loading");
    tile(true);
    expect(state().state).toBe("quiet");
    wait(20_000);
    expect(state().state).toBe("quiet");
  });

  it("falls back to the plain ground when no tile came, until asked again", () => {
    const { state, error } = start();
    error();
    expect(state()).toMatchObject({ state: "failed", broken: true });
    act(() => {
      state().retry();
    });
    expect(state()).toMatchObject({ state: "quiet", broken: false });
  });

  it("puts the notice away until a failure after another try", () => {
    const { state, error, wait } = start();
    error();
    act(() => {
      state().dismiss();
    });
    error();
    wait(20_000);
    expect(state()).toMatchObject({ state: "quiet", broken: true });
    act(() => {
      state().retry();
    });
    error();
    expect(state().state).toBe("failed");
  });

  it("has failed when the map has finished and no tile came", () => {
    const { state, idle } = start();
    idle();
    expect(state()).toMatchObject({ state: "failed", broken: true });
  });

  it("keeps the tiles it has when the rest are late", () => {
    const { state, wait, tile } = start();
    tile();
    wait(10_000);
    expect(state()).toMatchObject({ state: "failed", broken: false });
  });
});

describe("zooming to a selection", () => {
  const t: MapTokens = {
    color: () => "",
    number: (name) =>
      ({ "space-6": 24, "map-casing-width": 4, "map-marker-size": 20 })[name] ??
      0,
    dash: () => [],
  };
  const room = { top: 60, right: 8, bottom: 40, left: 8 };

  it("keeps what is drawn, and a wider margin, clear of the chrome", () => {
    expect(selectionFit(room, t, false, 15.2).padding).toEqual({
      top: 86,
      right: 34,
      bottom: 66,
      left: 34,
    });
    // Half the marker as well, where a shape has one.
    expect(selectionFit(room, t, true, 15.2).padding.top).toBe(96);
  });

  it("never comes closer than 1 : 500", () => {
    for (const latitude of [0, 15.2, 47.5])
      expect(
        scaleAt(selectionFit(room, t, false, latitude).maxZoom, latitude),
      ).toBeCloseTo(500);
  });
});
