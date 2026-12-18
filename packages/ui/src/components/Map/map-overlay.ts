import { anchorOf, cornerOf, rings } from "./geometry.ts";
import type { MapPosition, ShapeGeometry, SiteShape } from "./types.ts";

/** What a fix would do, shown before anyone presses it. */
export type MapPreview = {
  /** The shape being fixed. */
  shape: string;
} & (
  | {
      /** The straight line that would close the boundary. */
      closing: ShapeGeometry;
      /** "140 m, closes as a straight line". */
      label: string;
    }
  | {
      keep: { geometry: ShapeGeometry; label: string };
      drop: { geometry: ShapeGeometry; label: string };
    }
);

/** Choosing one shape on the map, as the answer to something. */
export interface MapPick {
  /** "Choose the shape that replaces Plot 2". */
  prompt: string;
  /** What is being replaced, drawn dash-dot, with its name: "Plot 2 now". */
  current?: { geometry: ShapeGeometry; label: string };
  /**
   * What the pointed-at shape's tag says. Default its name. ShapeList shows
   * it without the name the tag starts with, since its row has the name.
   */
  tagOf?: (shape: SiteShape) => string;
  /** False for a shape that can't be chosen. Its tag says why. */
  canPick?: (shape: SiteShape) => boolean;
  onPick: (id: string) => void;
  onCancel: () => void;
}

export interface Buildable {
  areas: readonly ShapeGeometry[];
  /** The whole area, for the legend: "41.8 ha". */
  total: string;
  /** A label in one of the areas: "Buildable 31.2 ha". */
  labels?: readonly { at: MapPosition; text: string }[];
}

/** Something drawn over the site for a moment: a tag, a preview, a number. */
export interface OverlayFeature {
  type: "Feature";
  properties: {
    kind:
      | "buildable"
      | "closing"
      | "kept"
      | "dropped"
      | "previous"
      | "note"
      | "tag";
    text?: string;
    /** Clear of the marker at the same place. */
    below?: boolean;
    /** Where a note sits: in an area, under a marker, or beside a point. */
    place?: "centre" | "below" | "left" | "right";
  };
  geometry: SiteShape["geometry"];
}

const point = (coordinates: MapPosition): ShapeGeometry => ({
  type: "Point",
  coordinates,
});

const lowest = (geometry: ShapeGeometry): MapPosition =>
  rings(geometry)
    .flat()
    .reduce((low, at) => (at[1] < low[1] ? at : low), cornerOf(geometry));

/** The numbers beside points, on the side away from the others. */
function ordered(points: readonly SiteShape[]): OverlayFeature[] {
  const at = points.map((p) => anchorOf(p.geometry));
  const middle = at.reduce((sum, [x]) => sum + x, 0) / at.length;
  return at.map((position, i) => ({
    type: "Feature",
    properties: {
      kind: "note",
      text: String(i + 1),
      place: position[0] < middle ? "left" : "right",
    },
    geometry: point(position),
  }));
}

export interface OverlayOptions {
  shapes: ReadonlyMap<string, SiteShape>;
  selected: readonly SiteShape[];
  /** The shape reached with the keyboard, or pointed at while picking. */
  named?: SiteShape;
  preview?: MapPreview;
  pick?: MapPick;
  buildable?: Buildable;
}

/**
 * The shape whose name is on a tag, in place of its label. One selected shape
 * has one. Many would hide the map.
 */
export function taggedOf({
  selected,
  named,
  preview,
}: Pick<OverlayOptions, "selected" | "named" | "preview">):
  SiteShape | undefined {
  const tagged = named ?? (selected.length === 1 ? selected[0] : undefined);
  return tagged && tagged.id !== preview?.shape ? tagged : undefined;
}

/** Everything drawn over the site for a moment. */
export function overlayOf({
  shapes,
  selected,
  named,
  preview,
  pick,
  buildable,
}: OverlayOptions): OverlayFeature[] {
  const list: OverlayFeature[] = [];
  const add = (
    kind: OverlayFeature["properties"]["kind"],
    geometry: ShapeGeometry,
    rest: Partial<OverlayFeature["properties"]> = {},
  ) => {
    list.push({ type: "Feature", properties: { kind, ...rest }, geometry });
  };

  for (const area of buildable?.areas ?? []) add("buildable", area);
  for (const { at, text } of buildable?.labels ?? [])
    add("note", point(at), { text, place: "centre" });

  if (preview && "closing" in preview) {
    add("closing", preview.closing);
    add("note", point(anchorOf(preview.closing)), {
      text: preview.label,
      place: "below",
    });
  } else if (preview) {
    add("dropped", preview.drop.geometry);
    add("kept", preview.keep.geometry);
    add("note", point(anchorOf(preview.keep.geometry)), {
      text: preview.keep.label,
      place: "centre",
    });
    add("note", point(lowest(preview.drop.geometry)), {
      text: preview.drop.label,
      place: "below",
    });
  }

  if (pick?.current) {
    add("previous", pick.current.geometry);
    add("note", point(lowest(pick.current.geometry)), {
      text: pick.current.label,
      place: "below",
    });
  }

  // Points are joined in the file's order, so they show it.
  if (selected.length > 1 && selected.every((s) => s.geometry.type === "Point"))
    list.push(...ordered(selected));
  for (const shape of shapes.values())
    if (shape.joinedFrom)
      list.push(
        ...ordered(shape.joinedFrom.flatMap((id) => shapes.get(id) ?? [])),
      );

  const tagged = taggedOf({ selected, named, preview });
  if (tagged)
    add("tag", point(anchorOf(tagged.geometry)), {
      text:
        pick && tagged === named && pick.tagOf
          ? pick.tagOf(tagged)
          : (tagged.label ?? tagged.name),
      below: tagged.use === "obstacle" || tagged.geometry.type !== "Polygon",
    });
  return list;
}
