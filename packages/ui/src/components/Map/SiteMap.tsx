"use client";

import {
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import type { RasterTileSource } from "maplibre-gl";
import {
  Hand,
  Info,
  List,
  MonitorX,
  SquareDashedMousePointer,
} from "lucide-react";
import { component, duration, size } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { CompactContext } from "../Canvas/canvas-context.ts";
import { useCanvasSize } from "../Canvas/use-canvas-size.ts";
import { CanvasLegend } from "../CanvasLegend/CanvasLegend.tsx";
import { NorthArrow } from "../CanvasLegend/NorthArrow.tsx";
import { ScaleBar } from "../CanvasLegend/ScaleBar.tsx";
import {
  CanvasToolbar,
  type CanvasToolGroup,
} from "../CanvasToolbar/CanvasToolbar.tsx";
import { EmptyState } from "../EmptyState/EmptyState.tsx";
import { Icon } from "../Icon/Icon.tsx";
import {
  Segment,
  SegmentedControl,
} from "../SegmentedControl/SegmentedControl.tsx";
import { MapScaleControls } from "../ZoomControls/ZoomControls.tsx";
import { describeShape, formatCount } from "./describe.ts";
import { type SiteLabels, siteWords } from "./site-words.ts";
import { fitPadding } from "./fit-padding.ts";
import {
  anchorOf,
  type Bounds,
  boundsOf,
  distance,
  touches,
} from "./geometry.ts";
import { extentOf, featuresOf, type MapView, markerOf } from "./map-data.ts";
import {
  fitTo,
  metresPerPixel,
  type ScreenBox,
  scaleAt,
  selectionFit,
  setFeatures,
  shapesIn,
  shapeUnder,
  zoomForScale,
} from "./map-engine.ts";
import { MARKER_IMAGES } from "./map-icons.ts";
import {
  type Buildable,
  type MapPick,
  type MapPreview,
  overlayOf,
  taggedOf,
} from "./map-overlay.ts";
import { IMAGERY, OVERLAY, SHAPES } from "./map-style.ts";
import { readMapTokens } from "./map-tokens.ts";
import {
  ImageryStatus,
  LayersMenu,
  legendOf,
  MapAttribution,
  type MapLayers,
  PickStatus,
} from "./MapChrome.tsx";
import { GLYPH_STROKE } from "./MapSwatch.tsx";
import type { ShapeUse, SiteShape } from "./types.ts";
import { useImagery } from "./use-imagery.ts";
import { startZoom, useMap } from "./use-map.ts";

export type MapTool = "pan" | "select";

/** Satellite imagery. The app supplies it: the library holds no key. */
export interface MapImagery {
  /** The address of a tile, with `{z}`, `{x}` and `{y}` in it. */
  tiles: string;
  /** A tile's side in pixels. Default 256. */
  tileSize?: number;
  /** The closest zoom the imagery has. Default 19. */
  maxZoom?: number;
}

/** What a page can ask of its map. */
export interface SiteMapHandle {
  /** Show the whole site. */
  fit: () => void;
  /** Fly to these shapes. */
  zoomTo: (ids: readonly string[]) => void;
  focus: () => void;
  /**
   * Starts Select mode on a phone, where the bulk bar is on the map. Call it
   * when a checkbox of the list was used. Elsewhere it does nothing.
   */
  startSelecting: () => void;
}

export interface SiteMapProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** Every shape of the site or the draft. Keep the same array while it is the same. */
  shapes: readonly SiteShape[];
  selectedIds: readonly string[];
  onSelectedIdsChange: (ids: string[]) => void;
  /** Pan and Select area. Off where people only look. Default true. */
  tools?: boolean;
  /** The tool in use, when the page needs to know or to change it. */
  tool?: MapTool;
  onToolChange?: (tool: MapTool) => void;
  /** What the shapes are for, or what changed. Default "use". */
  view?: MapView;
  /** Shows the Use and Changes switch: give it when the project has a site. */
  onViewChange?: (view: MapView) => void;
  /** What is drawn, when the page keeps it for the project. */
  layers?: MapLayers;
  onLayersChange?: (layers: MapLayers) => void;
  /** Without it the map is the plain ground. */
  imagery?: MapImagery;
  /** The buildable-area preview, which Map layers then offers. */
  buildable?: Buildable;
  /** P, O and L mark the selection as a plot, an obstacle or left out. */
  onMark?: (use: ShapeUse) => void;
  /** Choosing a shape as the answer to something. */
  pick?: MapPick;
  /** What a fix would do. */
  preview?: MapPreview;
  /**
   * The bulk bar for phones: on a narrow map it takes the tools' place while
   * shapes are being selected.
   */
  bar?: ReactNode;
  /**
   * The page's `<ToastViewport within="map" />`: toasts then show at the foot
   * of the map, clear of a phone's sheet.
   */
  toasts?: ReactNode;
  /**
   * What people can still do where the browser can't show a map, where it
   * differs from `map.noMap.body`: on a site page, "The site’s figures and
   * revisions are in the panel."
   */
  noMapDescription?: string;
  /** The app's words, in place of the defaults in the SiteWords card. */
  labels?: SiteLabels;
  /** Something that just happened, for screen readers: "312 shapes marked as left out." */
  announcement?: string;
  mapRef?: Ref<SiteMapHandle>;
}

const TOOLS: CanvasToolGroup[] = [
  {
    label: "Map tools",
    tools: [
      { value: "pan", label: "Pan", icon: Hand, shortcut: "H" },
      {
        value: "select",
        label: "Select area",
        icon: SquareDashedMousePointer,
        shortcut: "S",
      },
    ],
  },
];

const LAYERS: MapLayers = {
  ground: "imagery",
  labels: true,
  preview: false,
  leftOut: true,
};

const FLIGHT = Number.parseFloat(duration["duration-slower"]);
const POINT = Number.parseFloat(size["map-point-radius"]);
/** A finger covers more than a mouse's tip does. */
const REACH = { mouse: 0, pen: POINT, touch: 2 * POINT };
/** How long a finger rests on a shape to start selecting. */
const LONG_PRESS = 400;
/** The closest the map goes when it flies to something small. */
const CLOSE = 19;
/** From this many shapes in view, the map says how many. */
const MANY = 500;
/** From this zoom on, every shape has its full look and its name. */
const DETAIL = Number.parseFloat(component["map-detail-zoom"]);

interface Press {
  id: number;
  x: number;
  y: number;
  touch: boolean;
  sweeping: boolean;
  moved: boolean;
  timer?: number;
}

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * A site over satellite imagery: its plots, its obstacles and whatever is not
 * marked yet. People select on it, by pointing, by area or with the keyboard;
 * what to do with the selection is the page's. MapLibre draws it. Every value
 * comes from the tokens, read when it loads and when the theme changes.
 */
export function SiteMap({
  shapes,
  selectedIds,
  onSelectedIdsChange,
  tools = true,
  tool: toolProp,
  onToolChange,
  view = "use",
  onViewChange,
  layers: layersProp,
  onLayersChange,
  imagery,
  buildable,
  onMark,
  pick,
  preview,
  bar,
  toasts,
  noMapDescription,
  labels,
  announcement,
  mapRef,
  className,
  ref,
  ...props
}: SiteMapProps) {
  const words = useMemo(() => siteWords(labels), [labels]);
  const own = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(own, ref);
  const surface = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const icons = useRef<HTMLDivElement>(null);
  const { compact } = useCanvasSize(own);

  const [ownTool, setOwnTool] = useState<MapTool>("pan");
  const tool = tools ? (toolProp ?? ownTool) : "pan";
  const setTool = (next: MapTool) => {
    setOwnTool(next);
    onToolChange?.(next);
  };
  const [ownLayers, setOwnLayers] = useState(LAYERS);
  const layers = layersProp ?? ownLayers;
  const setLayers = (next: MapLayers) => {
    setOwnLayers(next);
    onLayersChange?.(next);
  };

  const byId = useMemo(() => new Map(shapes.map((s) => [s.id, s])), [shapes]);
  const boxes = useMemo(
    () => shapes.map((s) => [s, boundsOf([s.geometry])] as const),
    [shapes],
  );
  const features = useMemo(
    () => featuresOf(shapes, view, words),
    [shapes, view, words],
  );
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  // In the file's order, whatever order they were chosen in.
  const chosen = useMemo(
    () => shapes.filter((s) => selected.has(s.id)),
    [shapes, selected],
  );

  const wantsImagery = imagery !== undefined && layers.ground === "imagery";
  const previewing = buildable !== undefined && layers.preview;
  const [imageryBroken, setImageryBroken] = useState(false);
  const { map, failed, camera, settled } = useMap(
    host,
    icons,
    {
      imagery:
        wantsImagery && !imageryBroken
          ? {
              tiles: imagery.tiles,
              tileSize: imagery.tileSize ?? 256,
              maxZoom: imagery.maxZoom ?? 19,
            }
          : undefined,
      labels: layers.labels,
      leftOut: layers.leftOut,
      preview: previewing,
    },
    shapes.flatMap((s) => extentOf(s, view)),
    shapes.map((s) => s.label ?? s.name),
  );
  const tiles = useImagery(map, wantsImagery);
  if (tiles.broken !== imageryBroken) setImageryBroken(tiles.broken);

  const [hovered, setHovered] = useState<string>();
  /** The shape reached with [ and ]. */
  const [stepped, setStepped] = useState<string>();
  const [marquee, setMarquee] = useState<Box>();
  const [said, setSaid] = useState("");
  const press = useRef<Press | null>(null);
  const pointers = useRef(new Set<number>());

  // --- What is drawn -------------------------------------------------------

  useEffect(() => {
    if (map) setFeatures(map, SHAPES, features);
  }, [map, features]);

  // Until the shapes are drawn there is nothing to press or to select.
  const [ready, setReady] = useState<typeof map>(null);
  useEffect(() => {
    if (!map) return;
    const onRender = () => {
      if (!map.isSourceLoaded(SHAPES)) return;
      map.off("render", onRender);
      setReady(map);
    };
    map.on("render", onRender);
    return () => {
      map.off("render", onRender);
    };
  }, [map]);

  const pointed = stepped ?? hovered;
  const named = pick || stepped ? byId.get(pointed ?? "") : undefined;
  useEffect(() => {
    if (!map) return;
    setFeatures(
      map,
      OVERLAY,
      overlayOf({
        shapes: byId,
        selected: chosen,
        named,
        preview,
        pick,
        buildable: previewing ? buildable : undefined,
      }),
    );
  }, [map, byId, chosen, named, preview, pick, previewing, buildable]);

  const previewed = preview?.shape;
  const drawn = useRef(new Set<string>());
  useEffect(() => {
    if (!map) {
      drawn.current = new Set();
      return;
    }
    const next = new Set(selected);
    if (previewed) next.delete(previewed);
    for (const id of drawn.current)
      if (!next.has(id))
        map.removeFeatureState({ source: SHAPES, id }, "selected");
    for (const id of next)
      if (!drawn.current.has(id))
        map.setFeatureState({ source: SHAPES, id }, { selected: true });
    drawn.current = next;
  }, [map, selected, previewed]);

  // Its tag says its name, so its label stands down.
  const tagged = taggedOf({ selected: chosen, named, preview })?.id;
  useEffect(() => {
    if (!map || tagged === undefined) return;
    map.setFeatureState({ source: SHAPES, id: tagged }, { tagged: true });
    return () => {
      if (map.getSource(SHAPES))
        map.removeFeatureState({ source: SHAPES, id: tagged }, "tagged");
    };
  }, [map, tagged]);

  const outlined =
    pointed !== undefined && !selected.has(pointed) ? pointed : undefined;
  useEffect(() => {
    if (!map || outlined === undefined) return;
    map.setFeatureState({ source: SHAPES, id: outlined }, { hover: true });
    return () => {
      // The map may have gone in the same breath.
      if (map.getSource(SHAPES))
        map.removeFeatureState({ source: SHAPES, id: outlined }, "hover");
    };
  }, [map, outlined]);

  // --- What is in view -----------------------------------------------------

  const visible = useMemo(() => {
    if (!map || settled < 0) return shapes;
    const b = map.getBounds();
    const inside: Bounds = [
      b.getWest(),
      b.getSouth(),
      b.getEast(),
      b.getNorth(),
    ];
    return boxes
      .filter(([, box]) => box && touches(box, inside))
      .map(([shape]) => shape);
  }, [map, boxes, shapes, settled]);
  const visibleIds = useMemo(
    () => new Set(visible.map((s) => s.id)),
    [visible],
  );
  const legend = useMemo(
    () =>
      legendOf({
        shapes,
        visible: visibleIds,
        view,
        leftOut: layers.leftOut,
        buildable: previewing ? buildable.total : undefined,
        words,
      }),
    [shapes, visibleIds, view, layers.leftOut, previewing, buildable, words],
  );

  // --- Moving --------------------------------------------------------------

  const start = useRef<() => void>(undefined);
  useEffect(() => {
    start.current = () => {
      if (!map || !own.current) return;
      const t = readMapTokens(own.current);
      fitTo(
        map,
        shapes.flatMap((s) => extentOf(s, view)),
        {
          padding: fitPadding(own.current, t, compact),
          duration: 0,
          maxZoom: startZoom(t),
        },
      );
    };
  });
  // The controls come with the map, so only now is there something to clear.
  useEffect(() => {
    if (map) start.current?.();
  }, [map]);

  const begin = useRef<() => void>(undefined);
  useEffect(() => {
    begin.current = () => {
      if (compact && tools && tool !== "select") setTool("select");
    };
  });

  const fly = useCallback(
    (ids?: readonly string[]) => {
      if (!map || !own.current) return;
      const t = readMapTokens(own.current);
      if (!ids) {
        fitTo(
          map,
          [...byId.values()].flatMap((s) => extentOf(s, view)),
          {
            padding: fitPadding(own.current, t, compact),
            duration: FLIGHT,
            maxZoom: CLOSE,
          },
        );
        return;
      }
      const those = ids.flatMap((id) => byId.get(id) ?? []);
      const drawn = those.flatMap((s) => extentOf(s, view));
      const bounds = boundsOf(drawn);
      if (!bounds) return;
      const marked = those.some(
        (s) =>
          markerOf(s, view) !== undefined ||
          (s.use === "obstacle" && s.obstacleType !== undefined),
      );
      fitTo(map, drawn, {
        ...selectionFit(
          fitPadding(own.current, t, compact, true),
          t,
          marked,
          (bounds[1] + bounds[3]) / 2,
        ),
        duration: FLIGHT,
      });
    },
    [map, byId, view, compact],
  );
  useImperativeHandle(
    mapRef,
    () => ({
      fit: () => {
        fly();
      },
      zoomTo: (ids) => {
        fly(ids);
      },
      focus: () => surface.current?.focus(),
      startSelecting: () => {
        begin.current?.();
      },
    }),
    [fly],
  );
  const zoomBy = (by: number) => {
    map?.easeTo({ zoom: map.getZoom() + by, duration: FLIGHT });
  };
  const zoomTo = (zoom: number) => {
    map?.easeTo({ zoom, duration: FLIGHT });
  };

  // --- Choosing ------------------------------------------------------------

  const choose = (
    id: string | undefined,
    how: "only" | "toggle" | "add" | "remove",
  ) => {
    const shape = id === undefined ? undefined : byId.get(id);
    if (pick) {
      if (shape && (pick.canPick?.(shape) ?? true)) pick.onPick(shape.id);
      return;
    }
    if (!shape) {
      if (how === "only" && selectedIds.length > 0) onSelectedIdsChange([]);
      return;
    }
    const has = selected.has(shape.id);
    const add = how === "add" || (how === "toggle" && !has);
    if (how === "only") onSelectedIdsChange([shape.id]);
    else if (add && !has) onSelectedIdsChange([...selectedIds, shape.id]);
    else if (!add && has)
      onSelectedIdsChange(selectedIds.filter((other) => other !== shape.id));
  };

  const sweep = (box: Box, how: "only" | "add" | "remove") => {
    if (!map) return;
    const corners: ScreenBox = [
      [box.left, box.top],
      [box.left + box.width, box.top + box.height],
    ];
    const found = new Set(shapesIn(map, corners));
    if (how === "remove")
      onSelectedIdsChange(selectedIds.filter((id) => !found.has(id)));
    else
      onSelectedIdsChange([
        ...(how === "add" ? selectedIds.filter((id) => !found.has(id)) : []),
        ...shapes.filter((s) => found.has(s.id)).map((s) => s.id),
      ]);
  };

  /** Whether a drag draws an area instead of moving the map. */
  const sweeps = useRef((shift: boolean): boolean => shift);
  useEffect(() => {
    sweeps.current = (shift) => !pick && tools && (tool === "select" || shift);
  });
  useEffect(() => {
    if (!map) return;
    // MapLibre asks here before it moves the map. A second finger always may.
    const onMouse = (e: {
      originalEvent: MouseEvent;
      preventDefault(): void;
    }) => {
      if (
        e.originalEvent.button === 0 &&
        sweeps.current(e.originalEvent.shiftKey)
      )
        e.preventDefault();
    };
    const onTouch = (e: {
      originalEvent: TouchEvent;
      preventDefault(): void;
    }) => {
      if (e.originalEvent.touches.length === 1 && sweeps.current(false))
        e.preventDefault();
    };
    map.on("mousedown", onMouse);
    map.on("touchstart", onTouch);
    return () => {
      map.off("mousedown", onMouse);
      map.off("touchstart", onTouch);
    };
  }, [map]);

  const place = (event: { clientX: number; clientY: number }) => {
    const box = host.current?.getBoundingClientRect();
    return {
      x: event.clientX - (box?.left ?? 0),
      y: event.clientY - (box?.top ?? 0),
    };
  };
  const under = (at: { x: number; y: number }, pointerType: string) =>
    map
      ? shapeUnder(
          map,
          at,
          byId,
          pointerType in REACH
            ? REACH[pointerType as keyof typeof REACH]
            : REACH.mouse,
        )
      : undefined;

  const letGo = () => {
    window.clearTimeout(press.current?.timer);
    press.current = null;
    setMarquee(undefined);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.add(event.pointerId);
    setStepped(undefined);
    // Two fingers move the map, whatever the first had started.
    if (event.button !== 0 || pointers.current.size > 1) {
      letGo();
      return;
    }
    const at = place(event);
    const touch = event.pointerType === "touch";
    const next: Press = {
      id: event.pointerId,
      ...at,
      touch,
      sweeping: sweeps.current(event.shiftKey),
      moved: false,
    };
    press.current = next;
    if (touch && tools && tool === "pan" && !pick)
      next.timer = window.setTimeout(() => {
        const id = under(at, "touch");
        if (press.current !== next || id === undefined) return;
        press.current = null;
        setTool("select");
        choose(id, "add");
      }, LONG_PRESS);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const at = place(event);
    const now = press.current;
    if (!now) {
      if (event.pointerType !== "touch" && event.buttons === 0)
        setHovered(under(at, event.pointerType));
      return;
    }
    if (now.id !== event.pointerId) return;
    if (!now.moved) {
      const slack = now.touch ? 2 * POINT : POINT;
      if (Math.hypot(at.x - now.x, at.y - now.y) < slack) return;
      now.moved = true;
      window.clearTimeout(now.timer);
      setHovered(undefined);
      if (now.sweeping) event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (now.sweeping)
      setMarquee({
        left: Math.min(now.x, at.x),
        top: Math.min(now.y, at.y),
        width: Math.abs(at.x - now.x),
        height: Math.abs(at.y - now.y),
      });
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    const now = press.current;
    if (now?.id !== event.pointerId) return;
    const selecting = tool === "select" && now.touch;
    if (now.moved) {
      if (now.sweeping && marquee)
        sweep(
          marquee,
          event.altKey
            ? "remove"
            : event.shiftKey || selecting
              ? "add"
              : "only",
        );
    } else
      choose(
        under(now, event.pointerType),
        event.altKey
          ? "remove"
          : selecting
            ? "toggle"
            : event.shiftKey
              ? "add"
              : "only",
      );
    letGo();
  };

  // --- The keyboard --------------------------------------------------------

  const step = (by: 1 | -1) => {
    if (!map) return;
    const { lng, lat } = map.getCenter();
    const order = visible
      .filter((s) => layers.leftOut || s.use !== "left-out")
      .map((s) => ({ s, far: distance([lng, lat], anchorOf(s.geometry)) }))
      .sort((a, b) => a.far - b.far)
      .map(({ s }) => s);
    const from = order.findIndex((s) => s.id === stepped);
    const next =
      order[
        from === -1
          ? by === 1
            ? 0
            : order.length - 1
          : (from + by + order.length) % order.length
      ];
    if (!next) return;
    setStepped(next.id);
    setSaid(pick?.tagOf ? pick.tagOf(next) : describeShape(next));
  };

  const escape = (): boolean => {
    if (marquee) letGo();
    else if (pick) pick.onCancel();
    else if (tool === "select") setTool("pan");
    else if (stepped) setStepped(undefined);
    else if (selectedIds.length > 0) onSelectedIdsChange([]);
    else return false;
    return true;
  };

  const act = (event: KeyboardEvent): boolean => {
    if (!map) return false;
    const { clientWidth: width, clientHeight: height } = map.getContainer();
    const pan = (x: number, y: number) => {
      map.panBy([(x * width) / 4, (y * height) / 4], { duration: FLIGHT });
    };
    const mark = (use: ShapeUse) => {
      if (!onMark || pick || selectedIds.length === 0) return false;
      onMark(use);
      return true;
    };
    switch (event.key.length === 1 ? event.key.toLowerCase() : event.key) {
      case "ArrowLeft":
        pan(-1, 0);
        return true;
      case "ArrowRight":
        pan(1, 0);
        return true;
      case "ArrowUp":
        pan(0, -1);
        return true;
      case "ArrowDown":
        pan(0, 1);
        return true;
      case "+":
      case "=":
        zoomBy(1);
        return true;
      case "-":
      case "_":
      case "−":
        zoomBy(-1);
        return true;
      case "f":
        fly();
        return true;
      case "z":
        if (selectedIds.length > 0) fly(selectedIds);
        return selectedIds.length > 0;
      case "[":
        step(-1);
        return true;
      case "]":
        step(1);
        return true;
      case "Enter":
        if (stepped === undefined) return false;
        choose(stepped, event.shiftKey ? "toggle" : "only");
        return true;
      case "p":
        return mark("plot");
      case "o":
        return mark("obstacle");
      case "l":
        return mark("left-out");
      case "s":
        if (!tools || pick) return false;
        setTool("select");
        return true;
      case "h":
        if (!tools || pick) return false;
        setTool("pan");
        return true;
      case "Escape":
        return escape();
      default:
        return false;
    }
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (act(event)) event.preventDefault();
  };

  // --- What is said --------------------------------------------------------

  const counted = chosen.length;
  const only = counted === 1 ? chosen[0] : undefined;
  const summary = only
    ? describeShape(only)
    : counted > 0
      ? `${formatCount(counted)} shapes selected`
      : "";
  const [before, setBefore] = useState({ selectedIds, announcement });
  if (
    before.selectedIds !== selectedIds ||
    before.announcement !== announcement
  ) {
    setBefore({ selectedIds, announcement });
    // What the page has to say is about the same act, and says more.
    if (before.announcement !== announcement && announcement)
      setSaid(announcement);
    else if (before.selectedIds !== selectedIds)
      setSaid(summary || "Nothing selected");
  }

  const name = words["map.label"]({
    n: shapes.length,
    selected: only ? 1 : counted > 0 ? counted : undefined,
  });

  const zoom = camera?.zoom ?? 0;
  const latitude = camera?.latitude ?? 0;
  const bearing = camera?.bearing ?? 0;
  const scale = camera ? scaleAt(zoom, latitude) : undefined;
  const barred = compact && tool === "select" && bar !== undefined && !pick;
  const below = compact ? "bottom-map-foot-narrow" : "bottom-map-foot";
  const frame = cn(
    "@container/map relative isolate min-h-chart-min-height overflow-hidden bg-map-ground font-sans map-surface",
    className,
  );
  const bulkBar = barred ? (
    <div data-chrome="top" className="absolute inset-x-3 top-3 z-sticky">
      {bar}
    </div>
  ) : null;
  const live = (
    <div role="status" className="sr-only">
      {said}
    </div>
  );

  if (failed)
    return (
      <div
        ref={mergedRef}
        role="region"
        aria-label={name}
        className={frame}
        {...props}
      >
        <div className="absolute inset-0 grid place-items-center overflow-y-auto">
          <EmptyState
            icon={MonitorX}
            title={words["map.noMap.title"]}
            description={noMapDescription ?? words["map.noMap.body"]}
          />
        </div>
        {bulkBar}
        {toasts}
        {live}
      </div>
    );

  return (
    <div ref={mergedRef} className={frame} {...props}>
      <CompactContext value={compact}>
        <div
          ref={surface}
          role="application"
          aria-label={name}
          aria-busy={map === null || ready !== map}
          // One tab stop, with keys of its own: a map is worked, not read.
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={(event) => {
            pointers.current.delete(event.pointerId);
            letGo();
          }}
          onPointerLeave={() => {
            setHovered(undefined);
          }}
          className="peer absolute inset-0 outline-none"
        >
          <div
            ref={host}
            className={cn(
              "absolute inset-0 touch-none overflow-hidden select-none [&_canvas]:absolute [&_canvas]:top-0 [&_canvas]:left-0",
              hovered !== undefined && !marquee
                ? "cursor-pointer"
                : tool === "select" || pick
                  ? "cursor-crosshair"
                  : "cursor-grab active:cursor-grabbing",
            )}
          />
          {marquee ? (
            <div
              data-marquee=""
              className="pointer-events-none absolute map-marquee"
              // Where the drag is.
              style={marquee}
            />
          ) : null}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-sticky hidden map-focus peer-focus-visible:block"
        />

        {bulkBar ??
          (pick ? null : (
            <>
              {tools || onViewChange ? (
                <div
                  data-chrome="top"
                  className="absolute top-3 left-3 z-sticky flex items-start gap-2"
                >
                  {tools ? (
                    <CanvasToolbar
                      row
                      compact={false}
                      aria-label="Map tools"
                      groups={TOOLS}
                      value={tool}
                      onValueChange={(next) => {
                        setTool(next as MapTool);
                      }}
                    />
                  ) : null}
                  {onViewChange ? (
                    <SegmentedControl
                      label={words["map.show"]}
                      hideLabel
                      value={view}
                      onValueChange={(next) => {
                        onViewChange(next as MapView);
                      }}
                      className="rounded-sm glass-chrome [&_[role=radiogroup]]:bg-transparent [&_[role=radiogroup]]:shadow-none"
                    >
                      <Segment value="use">{words["map.view.use"]}</Segment>
                      <Segment value="changes">
                        {words["map.view.changes"]}
                      </Segment>
                    </SegmentedControl>
                  ) : null}
                </div>
              ) : null}
              <div
                data-chrome="top"
                className="absolute top-3 right-3 z-sticky"
              >
                <LayersMenu
                  layers={layers}
                  onChange={setLayers}
                  imagery={imagery !== undefined}
                  preview={buildable !== undefined}
                  leftOut={shapes.some((s) => s.use === "left-out")}
                />
              </div>
            </>
          ))}
        {pick ? (
          <PickStatus onCancel={pick.onCancel}>{pick.prompt}</PickStatus>
        ) : null}
        <ImageryStatus
          words={words}
          state={wantsImagery ? tiles.state : "quiet"}
          onRetry={() => {
            if (map?.getSource(IMAGERY) && imagery)
              map
                .getSource<RasterTileSource>(IMAGERY)
                ?.setTiles([imagery.tiles]);
            tiles.retry();
            // The notice takes its buttons with it.
            surface.current?.focus({ preventScroll: true });
          }}
          onDismiss={() => {
            tiles.dismiss();
            surface.current?.focus({ preventScroll: true });
          }}
        />

        <div
          data-chrome="bottom"
          className={cn(
            "pointer-events-none absolute inset-x-3 z-sticky flex items-end justify-between gap-3",
            below,
          )}
        >
          <div className="pointer-events-auto grid min-w-0 justify-items-start gap-2">
            {visible.length > MANY ? (
              <div className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-strong glass-chrome">
                <Icon icon={Info} className="text-muted" />
                {words["map.inView"]({
                  shown: visible.length,
                  total: shapes.length,
                })}
                {zoom < DETAIL ? " · zoom in to see labels" : null}
              </div>
            ) : null}
            <div className="flex items-end gap-2">
              {legend.items.length > 0 ? (
                <CanvasLegend
                  title={legend.title}
                  items={legend.items}
                  icon={List}
                />
              ) : null}
              <div className="flex flex-col items-start gap-2">
                <NorthArrow
                  bearing={-bearing}
                  onReset={() => {
                    map?.easeTo({ bearing: 0, duration: FLIGHT });
                    // On a narrow map it goes once north is up.
                    if (compact)
                      surface.current?.focus({ preventScroll: true });
                  }}
                  className={
                    bearing % 360 === 0 ? "@max-tablet/map:hidden" : undefined
                  }
                />
                {scale === undefined ? null : (
                  <ScaleBar metresPerPixel={metresPerPixel(zoom, latitude)} />
                )}
              </div>
            </div>
          </div>
          {scale === undefined ? null : (
            <div className="pointer-events-auto flex-none">
              <MapScaleControls
                scale={scale}
                scaleLabel={(scale) => words["map.scale"]({ scale })}
                onScaleChange={(next) => {
                  zoomTo(zoomForScale(next, latitude));
                }}
                onZoomIn={() => {
                  zoomBy(1);
                }}
                onZoomOut={() => {
                  zoomBy(-1);
                }}
                onFit={() => {
                  fly();
                }}
                onFitSelection={
                  selectedIds.length > 0
                    ? () => {
                        fly(selectedIds);
                      }
                    : undefined
                }
                atMin={map ? zoom <= map.getMinZoom() : false}
                atMax={map ? zoom >= map.getMaxZoom() : false}
              />
            </div>
          )}
        </div>
        {wantsImagery ? <MapAttribution /> : null}
        {toasts}
        {live}
        <div ref={icons} hidden>
          {MARKER_IMAGES.map(({ id, icon: Glyph }) => (
            <Glyph
              key={id}
              data-marker={id}
              size={size["icon-xs"]}
              strokeWidth={GLYPH_STROKE}
            />
          ))}
        </div>
      </CompactContext>
    </div>
  );
}
