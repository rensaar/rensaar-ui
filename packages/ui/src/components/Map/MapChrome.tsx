import type { ReactNode } from "react";
import {
  CircleDashed,
  ImageOff,
  LandPlot,
  Layers,
  MousePointer2,
  Satellite,
  Square,
  Tag,
  X,
} from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Button } from "../Button/Button.tsx";
import type { CanvasLegendItem } from "../CanvasLegend/CanvasLegend.tsx";
import { ToolButton } from "../CanvasToolbar/ToolButton.tsx";
import { ToolHint } from "../CanvasToolbar/ToolHint.tsx";
import { Icon } from "../Icon/Icon.tsx";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "../Menu/Menu.tsx";
import { Spinner } from "../Spinner/Spinner.tsx";
import { TooltipProvider } from "../Tooltip/Tooltip.tsx";
import { formatCount } from "./describe.ts";
import {
  type MapView,
  type MarkerKind,
  markerOf,
  statusesOf,
} from "./map-data.ts";
import { MapSwatch } from "./MapSwatch.tsx";
import type { ImageryState, ShapeUse, SiteShape } from "./types.ts";
import { SITE_WORDS, type SiteWords } from "./site-words.ts";

/** What the map shows. Keep it with the project, so it is the same next time. */
export interface MapLayers {
  ground: "imagery" | "plain";
  labels: boolean;
  /** The buildable-area preview. */
  preview: boolean;
  /** Shapes left out. */
  leftOut: boolean;
}

/** Word for word, as Esri asks. */
const ATTRIBUTION =
  "Powered by Esri · Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community";

export function MapAttribution() {
  return (
    <p
      data-chrome="attribution"
      className="absolute right-0 bottom-0 z-sticky m-0 max-w-full rounded-tl-sm bg-surface-overlay px-2 py-0.5 font-sans text-2xs text-default @max-tablet/map:left-0 @max-tablet/map:rounded-none @max-tablet/map:text-center"
    >
      {ATTRIBUTION}
    </p>
  );
}

/** One line over the map: what is loading, or what to choose. */
function MapStatus({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    // Always there, so a screen reader hears what appears in it.
    <div
      role="status"
      className={cn(
        "pointer-events-none absolute inset-x-3 top-canvas-beside-tools z-sticky flex justify-center",
        className,
      )}
    >
      {children ? (
        <div
          // The next fit goes under it. The map never moves because it came.
          data-chrome="top"
          className="pointer-events-auto flex items-center gap-2 rounded-md py-1.5 pr-3 pl-3 font-sans text-sm text-strong glass-chrome has-[button]:pr-1.5"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function ImageryStatus({
  state,
  onRetry,
  onDismiss,
  words,
}: {
  state: ImageryState;
  onRetry: () => void;
  onDismiss: () => void;
  words: SiteWords;
}) {
  return (
    <MapStatus>
      {state === "loading" ? (
        <>
          <Spinner size="sm" role="presentation" aria-hidden="true" />
          {words["map.imagery.loading"]}
        </>
      ) : state === "failed" ? (
        <>
          <Icon icon={ImageOff} className="text-warning" />
          {words["map.imagery.failed"]}
          <Button variant="ghost" size="sm" onClick={onRetry}>
            {words["map.imagery.retry"]}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label={words["map.imagery.dismiss"]}
            onClick={onDismiss}
          >
            <Icon icon={X} />
          </Button>
        </>
      ) : null}
    </MapStatus>
  );
}

export function PickStatus({
  children,
  onCancel,
}: {
  children: ReactNode;
  onCancel: () => void;
}) {
  return (
    <MapStatus className="top-3">
      <Icon icon={MousePointer2} className="text-muted" />
      {children}
      <Button variant="ghost" size="sm" onClick={onCancel}>
        Cancel
      </Button>
    </MapStatus>
  );
}

/** What is drawn, at the map's top right. */
export function LayersMenu({
  layers,
  onChange,
  imagery,
  leftOut,
  preview,
}: {
  layers: MapLayers;
  onChange: (layers: MapLayers) => void;
  /** The workspace has imagery. */
  imagery: boolean;
  /** There is something for each of these to show. */
  leftOut: boolean;
  preview: boolean;
}) {
  return (
    <TooltipProvider>
      <Menu>
        <ToolHint label="Map layers" side="left">
          <MenuTrigger asChild>
            <ToolButton
              icon={Layers}
              label="Map layers"
              className="rounded-md glass-chrome"
            />
          </MenuTrigger>
        </ToolHint>
        <MenuContent align="end" aria-label="Map layers">
          <MenuLabel>Ground</MenuLabel>
          <MenuRadioGroup
            value={imagery ? layers.ground : "plain"}
            onValueChange={(ground) => {
              onChange({ ...layers, ground: ground as MapLayers["ground"] });
            }}
          >
            <MenuRadioItem value="imagery" checkAt="end" disabled={!imagery}>
              <Icon icon={Satellite} />
              {imagery ? (
                "Imagery"
              ) : (
                <span className="grid">
                  Imagery
                  <span className="text-xs">
                    Imagery is not set up for this workspace.
                  </span>
                </span>
              )}
            </MenuRadioItem>
            <MenuRadioItem value="plain" checkAt="end">
              <Icon icon={Square} />
              Plain
            </MenuRadioItem>
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuGroup>
            <MenuLabel>Show</MenuLabel>
            <MenuCheckboxItem
              checked={layers.labels}
              onCheckedChange={(labels) => {
                onChange({ ...layers, labels });
              }}
            >
              <Icon icon={Tag} />
              Labels
            </MenuCheckboxItem>
            {preview ? (
              <MenuCheckboxItem
                checked={layers.preview}
                onCheckedChange={(on) => {
                  onChange({ ...layers, preview: on });
                }}
              >
                <Icon icon={LandPlot} />
                Buildable-area preview
              </MenuCheckboxItem>
            ) : null}
            {leftOut ? (
              <MenuCheckboxItem
                checked={layers.leftOut}
                onCheckedChange={(on) => {
                  onChange({ ...layers, leftOut: on });
                }}
              >
                <Icon icon={CircleDashed} />
                Shapes left out
              </MenuCheckboxItem>
            ) : null}
          </MenuGroup>
        </MenuContent>
      </Menu>
    </TooltipProvider>
  );
}

const USE_ROWS: readonly [ShapeUse, string][] = [
  ["plot", "Plots"],
  ["obstacle", "Obstacles"],
  ["unmarked", "Not marked"],
  ["left-out", "Left out"],
];
const STATUS_ROWS: readonly [MarkerKind, string][] = [
  ["defect", "Open defects"],
  ["repair", "Repairs"],
  ["to-check", "To check"],
];
const CHANGE_ROWS: readonly [
  MarkerKind,
  "legend.added" | "legend.corrected" | "legend.removed" | "legend.match",
][] = [
  ["added", "legend.added"],
  ["corrected", "legend.corrected"],
  ["removed", "legend.removed"],
  ["match", "legend.match"],
];

/** What is on screen, with how many the whole site has of each. */
export function legendOf({
  shapes,
  visible,
  view,
  leftOut,
  buildable,
  words = SITE_WORDS,
}: {
  shapes: readonly SiteShape[];
  visible: ReadonlySet<string>;
  view: MapView;
  leftOut: boolean;
  /** The preview's whole area, while it is on. */
  buildable?: string;
  words?: SiteWords;
}): { title: string; items: CanvasLegendItem[] } {
  const row = (
    id: string,
    name: string,
    swatch: CanvasLegendItem["swatch"],
    test: (shape: SiteShape) => boolean,
  ): CanvasLegendItem[] => {
    const those = shapes.filter(test);
    return those.some((s) => visible.has(s.id))
      ? [{ id, name, swatch, value: formatCount(those.length) }]
      : [];
  };
  const marker = (kind: MarkerKind) => <MapSwatch of={{ marker: kind }} />;

  if (buildable !== undefined)
    return {
      title: "Preview",
      items: [
        {
          id: "buildable",
          name: "Buildable-area preview",
          swatch: <MapSwatch of={{ buildable: true }} />,
          value: buildable,
        },
        ...row(
          "plot",
          "Plots, edge only",
          <MapSwatch of={{ use: "plot", edgeOnly: true }} />,
          (s) => s.use === "plot",
        ),
        ...row(
          "obstacle",
          "Obstacles",
          <MapSwatch of={{ use: "obstacle" }} />,
          (s) => s.use === "obstacle",
        ),
      ],
    };
  if (view === "changes")
    return {
      title: words["legend.changes"],
      items: [
        ...row(
          "unchanged",
          words["legend.unchanged"],
          <MapSwatch of={{ use: "plot" }} />,
          // A shape not marked as a plot or obstacle is not on the site.
          (s) =>
            (s.use === "plot" || s.use === "obstacle") &&
            markerOf(s, view) === undefined,
        ),
        ...CHANGE_ROWS.flatMap(([kind, key]) =>
          row(kind, words[key], marker(kind), (s) => s.change === kind),
        ),
      ],
    };
  return {
    title: "Legend",
    items: [
      ...USE_ROWS.flatMap(([use, name]) =>
        use === "left-out" && !leftOut
          ? []
          : row(use, name, <MapSwatch of={{ use }} />, (s) => s.use === use),
      ),
      ...STATUS_ROWS.flatMap(([kind, name]) =>
        row(kind, name, marker(kind), (s) =>
          statusesOf(s).some((status) => status === kind),
        ),
      ),
    ],
  };
}
