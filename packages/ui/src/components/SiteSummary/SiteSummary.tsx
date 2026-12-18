"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { LocateFixed, X } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { Button } from "../Button/Button.tsx";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "../DescriptionList/DescriptionList.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Inspector, InspectorHeader } from "../Inspector/Inspector.tsx";
import {
  formatArea,
  formatCount,
  formatLength,
  lengthOf,
  sizeOf,
} from "../Map/describe.ts";
import { areaOf, rings } from "../Map/geometry.ts";
import { lacksVoltage } from "../Map/map-data.ts";
import { OBSTACLES } from "../Map/map-icons.ts";
import { MapSwatch } from "../Map/MapSwatch.tsx";
import type { ObstacleType, SiteShape } from "../Map/types.ts";
import { ShapeProblem } from "../ShapeDetails/ShapeProblem.tsx";
import { Switch } from "../Switch/Switch.tsx";

export interface SiteSummaryProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "onSelect"
> {
  /** The confirmed site: its plots and its obstacles. */
  shapes: readonly SiteShape[];
  /** The whole site in square metres, with shared land counted once. */
  area: number;
  /** Metres round all the plots together, without the edges they share. */
  outerEdge: number;
  /** The buildable-area preview, and whether the map shows it. */
  buildable?: {
    /** In square metres. */
    area: number;
    shown: boolean;
    onShownChange: (shown: boolean) => void;
  };
  selectedIds?: readonly string[];
  /** A plot or an obstacle was chosen: select it on the map. */
  onSelect?: (id: string) => void;
  /** Clear, or Escape: nothing is selected any more. */
  onClear?: () => void;
  /** An obstacle's setback in words, for its record: "Default for a building". */
  setbackOf?: (obstacle: SiteShape) => ReactNode;
  /** Fly the map to what is selected, or to a flagged line. */
  onShow?: (id: string) => void;
  /** Start an edit from the current revision. */
  onEditFacts?: () => void;
}

const count = (n: number, one: string) =>
  `${formatCount(n)} ${n === 1 ? one : `${one}s`}`;

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="border-b border-default p-4 last:border-b-0"
    >
      <div className="mb-2 flex items-center gap-2">
        <h2
          id={id}
          className="flex-1 text-sm leading-md font-semibold text-strong"
        >
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** What the confirmed site holds: its area, its plots and its obstacles. */
export function SiteSummary({
  shapes,
  area,
  outerEdge,
  buildable,
  selectedIds = [],
  onSelect,
  onClear,
  setbackOf,
  onShow,
  onEditFacts,
  className,
  ref,
  onKeyDown,
  ...props
}: SiteSummaryProps) {
  const root = useRef<HTMLDivElement>(null);
  const merged = useMergedRefs(root, ref);
  const plots = shapes.filter((shape) => shape.use === "plot");
  const obstacles = shapes.filter((shape) => shape.use === "obstacle");
  const sum = formatArea(
    plots.reduce((total, plot) => total + areaOf(plot.geometry), 0),
  );
  const byType = (Object.keys(OBSTACLES) as ObstacleType[])
    .map((type) => ({
      type,
      those: obstacles.filter((o) => o.obstacleType === type),
    }))
    .filter(({ those }) => those.length > 0);
  const unknown = obstacles.filter(lacksVoltage);

  const only =
    selectedIds.length === 1
      ? shapes.find((shape) => shape.id === selectedIds[0])
      : undefined;
  const [open, setOpen] = useState<ReadonlySet<ObstacleType>>(new Set());
  const toggle = (type: ObstacleType) => {
    const next = new Set(open);
    if (!next.delete(type)) next.add(type);
    setOpen(next);
  };
  // What is selected has its group open, until someone closes it.
  const [opened, setOpened] = useState<string>();
  if (opened !== only?.id) {
    setOpened(only?.id);
    if (only?.obstacleType) setOpen(new Set([...open, only.obstacleType]));
  }

  /** The last one selected here, or already when this opened: nothing scrolls. */
  const mine = useRef(only?.id);
  const select = (id: string) => {
    mine.current = id;
    onSelect?.(id);
  };
  const record = useRef<HTMLElement>(null);
  const shown = only?.id;
  useEffect(() => {
    if (shown !== undefined && shown !== mine.current)
      record.current?.scrollIntoView({ block: "nearest" });
    mine.current = undefined;
  }, [shown]);

  const clear = onClear
    ? () => {
        // The record takes its buttons with it, so its row gets the focus.
        if (record.current?.contains(document.activeElement))
          root.current
            ?.querySelector<HTMLElement>("li [aria-pressed=true]")
            ?.focus({ preventScroll: true });
        onClear();
      }
    : undefined;
  return (
    <div
      ref={merged}
      className={cn("bg-surface font-sans text-md text-default", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key !== "Escape" || event.defaultPrevented) return;
        if (!only || !clear) return;
        event.preventDefault();
        clear();
      }}
      {...props}
    >
      {only ? (
        <SelectedRecord
          ref={record}
          shape={only}
          setback={setbackOf?.(only)}
          onClear={clear}
          onShow={onShow}
          onEditFacts={onEditFacts}
        />
      ) : null}
      <Section title="Site">
        <DescriptionList size="sm">
          <DescriptionItem>
            <DescriptionTerm>Site area</DescriptionTerm>
            <DescriptionDetails numeric>
              {formatArea(area)}
              {formatArea(area) === sum ? null : (
                <span className="block font-sans text-sm text-muted">
                  Shared land counted once; the plots add up to {sum}
                </span>
              )}
            </DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>Outer edge</DescriptionTerm>
            <DescriptionDetails numeric>
              {formatLength(outerEdge)}
            </DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>Plots</DescriptionTerm>
            <DescriptionDetails numeric>
              {formatCount(plots.length)}
            </DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>Obstacles</DescriptionTerm>
            <DescriptionDetails numeric>
              {formatCount(obstacles.length)}
            </DescriptionDetails>
          </DescriptionItem>
        </DescriptionList>
      </Section>
      {buildable ? (
        <Section
          title="Buildable-area preview"
          action={
            <Switch
              checked={buildable.shown}
              onCheckedChange={buildable.onShownChange}
            >
              <span className="sr-only">
                Show the buildable-area preview on the map
              </span>
            </Switch>
          }
        >
          <p className="text-sm text-muted">
            <b className="text-md font-semibold text-strong tabular-nums">
              {formatArea(buildable.area)}
            </b>{" "}
            with the default setbacks. A preview, not a design.
          </p>
        </Section>
      ) : null}
      <Section title="Plots">
        <ul>
          {plots.map((plot) => {
            const selected = selectedIds.includes(plot.id);
            const holes = rings(plot.geometry).length - 1;
            return (
              <li
                key={plot.id}
                className={cn(
                  "relative -mx-4 px-4",
                  selected ? "bg-brand-subtle" : "has-[button:hover]:bg-subtle",
                )}
              >
                <div className="grid gap-0.5 border-b border-default py-3 in-[li:last-child]:border-b-0">
                  <div className="flex items-center gap-2">
                    <MapSwatch of={{ use: "plot" }} size="sm" />
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        select(plot.id);
                      }}
                      className="min-w-0 flex-1 cursor-pointer truncate text-left font-medium text-strong after:absolute after:inset-0 focus-visible:after:focus-inside"
                    >
                      {plot.name}
                    </button>
                    <span className="tabular-nums">
                      {formatArea(areaOf(plot.geometry))}
                    </span>
                  </div>
                  <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted tabular-nums">
                    <span>
                      Perimeter {formatLength(lengthOf(plot.geometry))}
                    </span>
                    {holes > 0 ? <span>{count(holes, "hole")}</span> : null}
                    {plot.overlaps?.map((other) => (
                      <span key={other.id}>
                        Overlaps {other.name} · {formatArea(other.area)}
                      </span>
                    ))}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>
      {obstacles.length > 0 ? (
        <Section title="Obstacles">
          <ul>
            {byType.map(({ type, those }) => (
              <ObstacleGroup
                key={type}
                type={type}
                obstacles={those}
                open={open.has(type)}
                onToggle={() => {
                  toggle(type);
                }}
                selectedIds={selectedIds}
                onSelect={select}
              />
            ))}
          </ul>
          {unknown.length > 0 ? (
            <div className="mt-3 grid gap-2">
              {unknown.map((line) => (
                <ShapeProblem
                  key={line.id}
                  kind="to-check"
                  title={`${line.name}: voltage not known.`}
                  actions={
                    <>
                      {onShow ? (
                        <Button
                          size="sm"
                          aria-label={`Show ${line.name}`}
                          onClick={() => {
                            onShow(line.id);
                          }}
                        >
                          <Icon icon={LocateFixed} />
                          Show
                        </Button>
                      ) : null}
                      {onEditFacts ? (
                        <Button size="sm" onClick={onEditFacts}>
                          Edit names and facts
                        </Button>
                      ) : null}
                    </>
                  }
                >
                  It takes the largest {line.current ?? "AC"} setback in the
                  table until you give the voltage.
                </ShapeProblem>
              ))}
            </div>
          ) : null}
        </Section>
      ) : null}
    </div>
  );
}

/** A line of a record. One without a value is left out. */
interface Fact {
  term: string;
  value: ReactNode;
  numeric?: boolean;
}

/** What is selected, to read: changing it starts an import. */
function SelectedRecord({
  ref,
  shape,
  setback,
  onClear,
  onShow,
  onEditFacts,
}: {
  ref: Ref<HTMLElement>;
  shape: SiteShape;
  setback: ReactNode;
  onClear?: () => void;
  onShow?: (id: string) => void;
  onEditFacts?: () => void;
}) {
  const { geometry, obstacleType: type, overlaps = [] } = shape;
  const plot = shape.use === "plot";
  const folder = shape.folder?.at(-1);
  const holes = rings(geometry).length - 1;
  const metres = (n: number | undefined) =>
    n === undefined ? undefined : `${String(n)} m`;
  const facts: Fact[] = plot
    ? [
        { term: "Area", value: formatArea(areaOf(geometry)), numeric: true },
        {
          term: "Perimeter",
          value: formatLength(lengthOf(geometry)),
          numeric: true,
        },
        { term: "Holes", value: holes > 0 ? formatCount(holes) : "None" },
        {
          term: "Overlaps",
          value:
            overlaps.length > 0
              ? overlaps.map((other) => (
                  <span key={other.id} className="block">
                    {other.name} · {formatArea(other.area)}
                  </span>
                ))
              : undefined,
        },
      ]
    : [
        { term: "Type", value: type && OBSTACLES[type].label },
        {
          term: geometry.type === "Polygon" ? "Area" : "Length",
          value: sizeOf(geometry),
          numeric: true,
        },
        { term: "Height", value: metres(shape.height), numeric: true },
        {
          term: "Width",
          value:
            geometry.type === "LineString" ||
            geometry.type === "MultiLineString"
              ? metres(shape.width)
              : undefined,
          numeric: true,
        },
        ...(type === "transmission-line"
          ? [
              {
                term: "Voltage",
                value:
                  shape.voltage === undefined
                    ? "Not known"
                    : `${String(shape.voltage)} kV`,
              },
              { term: "Current", value: shape.current ?? "AC" },
            ]
          : []),
        { term: "Setback", value: setback },
      ];
  return (
    <Inspector
      ref={ref}
      aria-label={plot ? "Selected plot" : "Selected obstacle"}
      aria-labelledby={undefined}
      className="border-b border-default bg-subtle"
    >
      <InspectorHeader
        className="pb-0"
        picture={
          <MapSwatch
            of={{ use: plot ? "plot" : "obstacle", form: geometry.type }}
          />
        }
        title={shape.name}
        description={[
          plot ? "Plot" : "Obstacle",
          folder ? `from ${folder}` : undefined,
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          onClear ? (
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              aria-label="Clear selection"
              onClick={onClear}
            >
              <Icon icon={X} />
            </Button>
          ) : undefined
        }
      />
      <div className="grid gap-3 px-4 pt-3 pb-4">
        <DescriptionList size="sm">
          {facts.map(({ term, value, numeric = false }) =>
            value === undefined ? null : (
              <DescriptionItem key={term}>
                <DescriptionTerm>{term}</DescriptionTerm>
                <DescriptionDetails numeric={numeric}>
                  {value}
                </DescriptionDetails>
              </DescriptionItem>
            ),
          )}
        </DescriptionList>
        {onShow || onEditFacts ? (
          <div className="flex flex-wrap gap-2">
            {onShow ? (
              <Button
                size="sm"
                aria-label={`Show ${shape.name}`}
                onClick={() => {
                  onShow(shape.id);
                }}
              >
                <Icon icon={LocateFixed} />
                Show
              </Button>
            ) : null}
            {onEditFacts ? (
              <Button size="sm" onClick={onEditFacts}>
                Edit names and facts
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </Inspector>
  );
}

/** One type of obstacle, with how many there are. It opens to list them. */
function ObstacleGroup({
  type,
  obstacles,
  open,
  onToggle,
  selectedIds,
  onSelect,
}: {
  type: ObstacleType;
  obstacles: readonly SiteShape[];
  open: boolean;
  onToggle: () => void;
  selectedIds: readonly string[];
  onSelect: (id: string) => void;
}) {
  const id = useId();
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={onToggle}
        className="flex min-h-target-compact w-full cursor-pointer items-center gap-2 rounded-sm text-left focus-visible:focus-inside pointer-coarse:min-h-touch"
      >
        <MapSwatch of={{ obstacle: type }} />
        {OBSTACLES[type].plural}{" "}
        <span className="ml-auto text-muted tabular-nums">
          {formatCount(obstacles.length)}
        </span>
      </button>
      {open ? (
        <ul id={id} className="mb-2 pl-8">
          {obstacles.map((obstacle) => {
            const selected = selectedIds.includes(obstacle.id);
            return (
              <li key={obstacle.id}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    onSelect(obstacle.id);
                  }}
                  className={cn(
                    "flex min-h-target-compact w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1 text-left text-strong focus-visible:focus-inside pointer-coarse:min-h-touch",
                    selected ? "bg-brand-subtle" : "hover:bg-state-hover",
                  )}
                >
                  <span className="min-w-0 truncate">{obstacle.name}</span>{" "}
                  {obstacle.height === undefined ? null : (
                    <span className="shrink-0 text-sm text-muted tabular-nums">
                      Height {obstacle.height} m
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </li>
  );
}
