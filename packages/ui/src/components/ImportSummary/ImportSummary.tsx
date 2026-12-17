"use client";

import { type ComponentPropsWithRef, useMemo, useState } from "react";
import {
  CircleCheck,
  EyeOff,
  Layers2,
  Link2,
  type LucideIcon,
  OctagonAlert,
  Ruler,
  Shapes,
  TriangleAlert,
} from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Alert } from "../Alert/Alert.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { formatCount } from "../Map/describe.ts";
import type { SiteShape } from "../Map/types.ts";
import { countOf, type ShapeFilter } from "../ShapeList/shape-filter.ts";
import { type ImportBlocker, importTotals } from "./summary-of.ts";

/** Something the file holds that the map can't draw. */
export interface HiddenItem {
  kind: "overlay" | "model" | "link";
  /** Its name, or the address of a link, which is never followed. */
  name: string;
}

export interface ImportSummaryProps extends Omit<
  ComponentPropsWithRef<"section">,
  "children"
> {
  shapes: readonly SiteShape[];
  /** Show the shapes a line is about in the list. */
  onFilter: (filter: ShapeFilter) => void;
  /** What the file holds that the map doesn't draw. */
  hiddenItems?: readonly HiddenItem[];
  /** Whether those are listed at first: leave it on the first time, then keep what people chose. Default true. */
  defaultHiddenOpen?: boolean;
  onHiddenOpenChange?: (open: boolean) => void;
  /**
   * Confirm was pressed with something left: says what. Move the focus here
   * too, with the `ref`.
   */
  blocked?: boolean;
}

const BLOCKER: Record<
  ImportBlocker["kind"],
  { icon: LucideIcon; ink: string }
> = {
  defect: { icon: OctagonAlert, ink: "text-danger" },
  match: { icon: Link2, ink: "text-warning" },
  facts: { icon: Ruler, ink: "text-warning" },
  joined: { icon: TriangleAlert, ink: "text-warning" },
  plot: { icon: Shapes, ink: "text-warning" },
};

const HIDDEN: { kind: HiddenItem["kind"]; one: string; many: string }[] = [
  { kind: "overlay", one: "image overlay", many: "image overlays" },
  { kind: "model", one: "3D model", many: "3D models" },
  { kind: "link", one: "link to another file", many: "links to other files" },
];

const lines = new Intl.ListFormat("en-GB", {
  style: "long",
  type: "conjunction",
});

/**
 * The top of the shapes panel: what the draft holds and what stops the
 * confirmation, each line a way to the shapes it is about.
 */
export function ImportSummary({
  shapes,
  onFilter,
  hiddenItems = [],
  defaultHiddenOpen = true,
  onHiddenOpenChange,
  blocked = false,
  className,
  ...props
}: ImportSummaryProps) {
  const totals = useMemo(() => importTotals(shapes), [shapes]);
  const { blockers, overlap, unmarked } = totals;
  const [hiddenOpen, setHiddenOpen] = useState(defaultHiddenOpen);
  return (
    <section
      aria-label="Import summary"
      tabIndex={-1}
      className={cn(
        "grid gap-2 border-b border-default px-4 py-3 font-sans text-sm text-default focus-visible:focus-inside",
        className,
      )}
      {...props}
    >
      {blocked && blockers.length > 0 ? (
        <Alert
          tone="warning"
          role="alert"
          title={`Resolve ${countOf(blockers.length, "thing")} before you confirm`}
        >
          {sentence(lines.format(blockers.map((b) => b.text)))}
          {unmarked > 0
            ? ` ${countOf(unmarked, "shape")} not marked will be left out.`
            : null}
        </Alert>
      ) : null}
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-muted">
        {totals.counts.map(({ count, label }) => (
          <li key={label}>
            <b className="font-semibold text-strong tabular-nums">{count}</b>{" "}
            {label}
          </li>
        ))}
      </ul>
      <ul aria-label="Before you confirm" className="grid gap-1">
        {blockers.length === 0 ? (
          <li className="flex min-h-target-compact items-center gap-2 text-muted">
            <Icon icon={CircleCheck} className="text-success" />
            Nothing left to resolve
          </li>
        ) : (
          blockers.map(({ kind, text, filter }) => (
            <Line
              key={kind}
              {...BLOCKER[kind]}
              onClick={() => {
                onFilter(filter);
              }}
            >
              {text}
            </Line>
          ))
        )}
      </ul>
      {overlap ? (
        <ul aria-label="For information" className="grid gap-1">
          <Line
            icon={Layers2}
            ink="text-muted"
            onClick={() => {
              onFilter("overlap");
            }}
          >
            {overlap}
          </Line>
        </ul>
      ) : null}
      {hiddenItems.length > 0 ? (
        <details
          open={hiddenOpen}
          onToggle={(event) => {
            const { open } = event.currentTarget;
            if (open === hiddenOpen) return;
            setHiddenOpen(open);
            onHiddenOpenChange?.(open);
          }}
          className="border-t border-default pt-2"
        >
          <summary className="flex min-h-target-compact cursor-pointer list-none items-center gap-2 rounded-xs text-strong pointer-coarse:min-h-touch [&::-webkit-details-marker]:hidden">
            <Icon icon={EyeOff} className="text-muted" />
            {countOf(hiddenItems.length, "item")} in the file{" "}
            {hiddenItems.length === 1 ? "is" : "are"} not shown
          </summary>
          <ul className="mt-1 grid gap-1 pl-6">
            {HIDDEN.map(({ kind, one, many }) => {
              const names = hiddenItems
                .filter((item) => item.kind === kind)
                .map((item) => item.name);
              if (names.length === 0) return null;
              return (
                <li key={kind}>
                  <b className="font-semibold text-strong tabular-nums">
                    {formatCount(names.length)}
                  </b>{" "}
                  {names.length === 1 ? one : many}
                  <span className="block text-xs wrap-anywhere text-muted">
                    {names.join(", ")}
                    {kind === "link" ? " · never followed" : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </details>
      ) : null}
      {unmarked > 0 ? (
        <p className="text-muted">
          Shapes not marked are left out when you confirm.
        </p>
      ) : null}
    </section>
  );
}

const sentence = (text: string) =>
  `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;

function Line({
  icon,
  ink,
  children,
  ...props
}: ComponentPropsWithRef<"button"> & { icon: LucideIcon; ink: string }) {
  return (
    <li>
      <button
        type="button"
        className="flex min-h-target-compact w-full cursor-pointer items-center gap-2 rounded-xs text-left text-strong hover:underline pointer-coarse:min-h-touch"
        {...props}
      >
        <Icon icon={icon} className={cn("shrink-0", ink)} />
        {children}
      </button>
    </li>
  );
}
