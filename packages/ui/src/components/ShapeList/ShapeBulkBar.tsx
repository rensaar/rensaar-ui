import { ChevronDown, Spline } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";
import { formatCount } from "../Map/describe.ts";
import type { ShapeUse, SiteShape } from "../Map/types.ts";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../Menu/Menu.tsx";
import { BulkBar, BulkBarAction, type BulkBarProps } from "../Table/Table.tsx";

/** The fewest points that make a plot. */
const CORNERS = 3;

export interface ShapeBulkBarProps extends Omit<
  BulkBarProps,
  "count" | "countLabel" | "clearText" | "children"
> {
  /** The selected shapes. */
  shapes: readonly SiteShape[];
  onMark: (use: ShapeUse) => void;
  /**
   * Joins the points into a plot, in the file's order. Offered instead of
   * Mark as while three or more points, and nothing else, are selected.
   */
  onJoin?: () => void;
  /** On the map of a phone: Done, which leaves Select mode, in place of the cross. */
  done?: boolean;
}

/** What to do with the selected shapes, at the foot of the list or on a phone's map. */
export function ShapeBulkBar({
  shapes,
  onMark,
  onJoin,
  onClear,
  done = false,
  className,
  ...props
}: ShapeBulkBarProps) {
  const count = shapes.length;
  const joins =
    onJoin !== undefined &&
    count >= CORNERS &&
    shapes.every((shape) => shape.geometry.type === "Point");
  return (
    <BulkBar
      count={count}
      countLabel={
        <>
          <strong className="font-semibold">{formatCount(count)}</strong>{" "}
          {joins ? "points selected" : "selected"}
        </>
      }
      onClear={onClear}
      clearText={done ? "Done" : undefined}
      className={cn("static w-full justify-start *:last:ml-auto", className)}
      {...props}
    >
      {joins ? (
        <BulkBarAction onClick={onJoin}>
          <Icon icon={Spline} />
          Join into a plot
        </BulkBarAction>
      ) : (
        <Menu>
          <MenuTrigger asChild>
            <BulkBarAction disabled={count === 0}>
              Mark as
              <Icon icon={ChevronDown} size="sm" />
            </BulkBarAction>
          </MenuTrigger>
          <MenuContent align="start">
            <MenuItem
              shortcut="P"
              onSelect={() => {
                onMark("plot");
              }}
            >
              Plot
            </MenuItem>
            <MenuItem
              shortcut="O"
              onSelect={() => {
                onMark("obstacle");
              }}
            >
              Obstacle
            </MenuItem>
            <MenuItem
              shortcut="L"
              onSelect={() => {
                onMark("left-out");
              }}
            >
              Leave out
            </MenuItem>
          </MenuContent>
        </Menu>
      )}
    </BulkBar>
  );
}
