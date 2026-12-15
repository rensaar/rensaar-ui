"use client";

import {
  type ComponentPropsWithRef,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { breakpoint, component } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { CompactContext, ShortContext } from "./canvas-context.ts";

const TABLET = Number.parseFloat(breakpoint["bp-tablet"]);
/** Below this, a column of tools doesn't fit: a phone on its side. */
const SHORT = 2 * Number.parseFloat(component["chart-min-height"]);

/**
 * The surface a plan is drawn on: a quiet ground with a dot grid. Your drawing
 * fills it, and the tools float over it in `CanvasSlot`s. When the canvas is
 * narrower than a tablet, whatever the window's width, the tools inside it
 * take their phone form; when it is only too short, the toolbar does.
 */
export function Canvas({
  className,
  children,
  ref,
  ...props
}: ComponentPropsWithRef<"div">) {
  const own = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(own, ref);
  const [compact, setCompact] = useState(false);
  const [short, setShort] = useState(false);
  useLayoutEffect(() => {
    const el = own.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = el;
      setCompact(width > 0 && width < TABLET);
      setShort(height > 0 && height < SHORT);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, []);
  return (
    <div
      ref={mergedRef}
      className={cn(
        "@container/canvas relative isolate min-h-chart-min-height overflow-hidden bg-canvas canvas-dots font-sans",
        className,
      )}
      {...props}
    >
      <CompactContext value={compact}>
        <ShortContext value={short}>{children}</ShortContext>
      </CompactContext>
    </div>
  );
}

const SLOT = {
  tools:
    "bottom-3 left-1/2 -translate-x-1/2 @tablet/canvas:top-3 @tablet/canvas:bottom-auto @tablet/canvas:left-3 @tablet/canvas:translate-x-0",
  legend: "bottom-canvas-above-tools left-3 items-end @tablet/canvas:bottom-3",
  zoom: "right-3 bottom-canvas-above-tools flex-col items-end @tablet/canvas:bottom-3",
} as const;

export interface CanvasSlotProps extends ComponentPropsWithRef<"div"> {
  /**
   * `tools` top left, `legend` bottom left, `zoom` bottom right. On a narrow
   * canvas the tools are a centred row at the bottom, and the other two sit
   * above them.
   */
  position: keyof typeof SLOT;
}

/** A place over the canvas for one group of its tools. */
export function CanvasSlot({ position, className, ...props }: CanvasSlotProps) {
  return (
    <div
      className={cn("absolute z-sticky flex gap-2", SLOT[position], className)}
      {...props}
    />
  );
}
