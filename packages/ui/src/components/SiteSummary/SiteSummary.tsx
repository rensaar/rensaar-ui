"use client";

import { type ComponentPropsWithRef, type ReactNode, useId } from "react";
import { LocateFixed } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Button } from "../Button/Button.tsx";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "../DescriptionList/DescriptionList.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { formatArea, formatCount, lengthOf } from "../Map/describe.ts";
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
  /** A plot was chosen: select it on the map. */
  onSelect?: (id: string) => void;
  /** Fly the map to a flagged line. */
  onShow?: (id: string) => void;
  /** Start an edit from the current revision. */
  onEditFacts?: () => void;
  /** The setback in metres that a line takes while its voltage is not known. */
  setbackNotKnown?: number;
  /** Other lines to look at, each a `ShapeProblem`: one above the setback table. */
  flags?: ReactNode;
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
  onShow,
  onEditFacts,
  setbackNotKnown,
  flags,
  className,
  ...props
}: SiteSummaryProps) {
  const plots = shapes.filter((shape) => shape.use === "plot");
  const obstacles = shapes.filter((shape) => shape.use === "obstacle");
  const sum = formatArea(
    plots.reduce((total, plot) => total + areaOf(plot.geometry), 0),
  );
  const byType = (Object.keys(OBSTACLES) as ObstacleType[])
    .map((type) => ({
      type,
      total: obstacles.filter((o) => o.obstacleType === type).length,
    }))
    .filter(({ total }) => total > 0);
  const unknown = obstacles.filter(lacksVoltage);
  return (
    <div
      className={cn("bg-surface font-sans text-md text-default", className)}
      {...props}
    >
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
              {formatCount(outerEdge)} m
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
                      onClick={() => onSelect?.(plot.id)}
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
                      Perimeter {formatCount(lengthOf(plot.geometry))} m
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
            {byType.map(({ type, total }) => (
              <li
                key={type}
                className="flex min-h-target-compact items-center gap-2 text-sm"
              >
                <MapSwatch of={{ obstacle: type }} />
                {OBSTACLES[type].plural}
                <span className="ml-auto text-muted tabular-nums">
                  {formatCount(total)}
                </span>
              </li>
            ))}
          </ul>
          {unknown.length > 0 || flags ? (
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
                  It takes the largest {line.current ?? "AC"} setback
                  {setbackNotKnown === undefined
                    ? ""
                    : `, ${formatCount(setbackNotKnown)} m,`}{" "}
                  until you give the voltage.
                </ShapeProblem>
              ))}
              {flags}
            </div>
          ) : null}
        </Section>
      ) : null}
    </div>
  );
}
