"use client";

import {
  type ComponentPropsWithRef,
  createContext,
  type ReactNode,
  useContext,
  useId,
  useRef,
  useState,
} from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import type { LayerColor } from "../CanvasLegend/LayerSwatch.tsx";
import { Icon } from "../Icon/Icon.tsx";

interface SheetState {
  titleId: string;
  sheet: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  labels: { open: string; close: string };
}
const InspectorContext = createContext<SheetState | null>(null);

function useInspector(part: string): SheetState {
  const ctx = useContext(InspectorContext);
  if (!ctx) throw new Error(`${part} must be inside an Inspector`);
  return ctx;
}

/** How far a drag of the handle must go to open or close the sheet. */
const DRAG = 24;

export interface InspectorProps extends ComponentPropsWithRef<"section"> {
  /**
   * On phones, a bottom sheet that shows only its header until it is opened,
   * by a tap or a drag on its handle. From tablet width it is always open.
   */
  sheet?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The handle's name while closed. Default "Show properties". */
  openLabel?: string;
  /** The handle's name while open. Default "Hide properties". */
  closeLabel?: string;
}

/**
 * The properties of what is selected on the canvas, edited in place. With
 * nothing selected, show the site's own.
 */
export function Inspector({
  sheet = false,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  openLabel = "Show properties",
  closeLabel = "Hide properties",
  className,
  children,
  ...props
}: InspectorProps) {
  const titleId = useId();
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    if (next !== open) onOpenChange?.(next);
  };
  return (
    <InspectorContext
      value={{
        titleId,
        sheet,
        open,
        setOpen,
        labels: { open: openLabel, close: closeLabel },
      }}
    >
      <section
        aria-labelledby={titleId}
        className={cn(
          "flex min-h-0 flex-col bg-surface font-sans text-md text-default",
          sheet &&
            "rounded-t-lg shadow-lg tablet:rounded-lg tablet:shadow-xl desktop:rounded-none desktop:shadow-none",
          className,
        )}
        {...props}
      >
        {sheet ? <Handle /> : null}
        {children}
      </section>
    </InspectorContext>
  );
}

function Handle() {
  const { open, setOpen, labels } = useInspector("Handle");
  const start = useRef<number>(undefined);
  const dragged = useRef(false);
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={open ? labels.close : labels.open}
      onPointerDown={(event) => {
        start.current = event.clientY;
        dragged.current = false;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (start.current === undefined) return;
        const by = event.clientY - start.current;
        if (Math.abs(by) < DRAG) return;
        start.current = undefined;
        dragged.current = true;
        setOpen(by < 0);
      }}
      onPointerUp={() => {
        start.current = undefined;
      }}
      onPointerCancel={() => {
        start.current = undefined;
      }}
      onClick={(event) => {
        // The click that ends a drag has already done its work. One from
        // assistive technology (no detail) always counts.
        const ended = dragged.current && event.detail > 0;
        dragged.current = false;
        if (!ended) setOpen(!open);
      }}
      // Within reach when the sheet scrolls.
      className="sticky top-0 z-1 flex rounded-t-lg bg-surface shrink-0 cursor-pointer touch-none justify-center pt-2 pb-1 touch-area-y focus-visible:focus-inside tablet:hidden"
    >
      <span className="h-1 w-control-md rounded-full bg-rule-strong" />
    </button>
  );
}

/** Hidden in a closed sheet on phones. */
const useCollapsed = (part: string) => {
  const { sheet, open } = useInspector(part);
  return sheet && !open ? "max-tablet:hidden" : undefined;
};

export interface InspectorHeaderProps extends Omit<
  ComponentPropsWithRef<"div">,
  "title"
> {
  /** What kind of thing it is. */
  icon?: LucideIcon;
  /** A small picture in the icon's place, such as how the map draws it. */
  picture?: ReactNode;
  /** The colour its layer is drawn in. */
  color?: LayerColor;
  /** "Inverter B-07", or a count: "3 blocks selected". */
  title: ReactNode;
  /** Its type and where it belongs: "Central inverter · Block B". */
  description?: ReactNode;
  /** A menu of further actions. */
  actions?: ReactNode;
}

/** What is selected. It names the inspector. */
export function InspectorHeader({
  icon,
  picture,
  color,
  title,
  description,
  actions,
  className,
  ...props
}: InspectorHeaderProps) {
  const { titleId, sheet } = useInspector("InspectorHeader");
  return (
    <div
      className={cn(
        "flex items-start gap-3 p-4",
        sheet && "pt-2 tablet:pt-4",
        className,
      )}
      {...props}
    >
      <span
        className="flex shrink-0"
        // The colour is data: which token this layer is drawn in.
        style={color ? { color: `var(--rw-color-${color})` } : undefined}
      >
        {icon ? <Icon icon={icon} /> : picture}
      </span>
      <div className="min-w-0 flex-1">
        <h2
          id={titleId}
          className="text-lg font-semibold tracking-tight text-strong"
        >
          {title}
        </h2>
        {description ? (
          <p className="text-sm leading-md text-muted">{description}</p>
        ) : null}
      </div>
      {actions}
    </div>
  );
}

export interface InspectorSectionProps extends Omit<
  ComponentPropsWithRef<"div">,
  "title"
> {
  /** "Position", "Electrical". Without one, give it an `aria-label`. */
  title?: ReactNode;
}

/** A few properties that belong together, under a heading. */
export function InspectorSection({
  title,
  className,
  children,
  ...props
}: InspectorSectionProps) {
  const id = useId();
  const collapsed = useCollapsed("InspectorSection");
  return (
    <div
      role="group"
      aria-labelledby={title ? id : undefined}
      className={cn(
        "flex flex-col gap-3 border-t border-default px-4 pt-3 pb-4",
        collapsed,
        className,
      )}
      {...props}
    >
      {title ? (
        <h3 id={id} className="text-sm leading-md font-semibold text-strong">
          {title}
        </h3>
      ) : null}
      {children}
    </div>
  );
}

/**
 * Small fields, two to a row. Give a wide one, such as a model, the class
 * `col-span-full`.
 */
export function InspectorFields({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return <div className={cn("grid grid-cols-2 gap-3", className)} {...props} />;
}

/** Duplicate, then Delete at the far end. */
export function InspectorFooter({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  const collapsed = useCollapsed("InspectorFooter");
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 border-t border-default px-3 py-2",
        collapsed,
        className,
      )}
      {...props}
    />
  );
}
