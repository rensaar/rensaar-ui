"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useRef,
  useState,
} from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { StatusDot } from "../Badge/Badge.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Progress } from "../Progress/Progress.tsx";
import { Tooltip, TooltipProvider } from "../Tooltip/Tooltip.tsx";

export interface StatusBarProps extends ComponentPropsWithRef<"section"> {
  /** Names the bar. Default "Status". */
  "aria-label"?: string;
  /** The right side: a background job, then the save state. */
  end?: ReactNode;
}

/**
 * The thin bar under a canvas: where the pointer is, what is selected, what
 * snaps, and whether it is saved. It drops text, then items, as it narrows.
 * Errors don't belong here: put them next to their cause, or in a toast.
 */
export function StatusBar({
  "aria-label": label = "Status",
  end,
  className,
  children,
  ...props
}: StatusBarProps) {
  return (
    <section
      aria-label={label}
      className={cn(
        // On touch its own height plus the line, so that what fills it is tall enough.
        "@container/status h-canvas-statusbar-height pointer-coarse:box-content pointer-coarse:h-touch border-t border-default bg-subtle font-sans text-xs whitespace-nowrap text-muted",
        className,
      )}
      {...props}
    >
      {/* A container can't query itself, so the row inside it does. */}
      <div className="flex h-full items-center gap-3 overflow-hidden px-3 @desktop/status:gap-4">
        {children}
        <div className="ml-auto flex items-center gap-3 @desktop/status:gap-4">
          {end}
        </div>
      </div>
    </section>
  );
}

const OPTIONAL = "hidden @tablet/status:inline-flex";

export interface StatusItemProps extends ComponentPropsWithRef<"span"> {
  icon?: LucideIcon;
  /** Left out when the bar is narrower than a tablet. */
  optional?: boolean;
}

/** A fact: put its value in a `<b>`, "<b>1</b> selected". */
export function StatusItem({
  icon,
  optional = false,
  className,
  children,
  ...props
}: StatusItemProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 [&_b]:font-medium [&_b]:text-default [&_b]:tabular-nums",
        optional && OPTIONAL,
        className,
      )}
      {...props}
    >
      {icon ? <Icon icon={icon} size="xs" /> : null}
      {children}
    </span>
  );
}

/** A hairline between groups. Left out of a narrow bar. */
export function StatusSeparator({
  className,
  ...props
}: ComponentPropsWithRef<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "hidden h-icon-sm w-px shrink-0 bg-rule @tablet/status:block",
        className,
      )}
      {...props}
    />
  );
}

/** Its text is there for screen readers when the bar is narrower than a desktop. */
const LABEL = "sr-only @desktop/status:not-sr-only";

export interface StatusToggleProps extends Omit<
  ComponentPropsWithRef<"button">,
  "children"
> {
  icon: LucideIcon;
  /** "Grid", "Snap". */
  label: string;
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
  /** Left out when the bar is narrower than a tablet. */
  optional?: boolean;
}

/** A canvas aid that is on or off. */
export function StatusToggle({
  icon,
  label,
  pressed,
  onPressedChange,
  optional = false,
  className,
  onClick,
  onPointerEnter,
  onFocus,
  ...props
}: StatusToggleProps) {
  const text = useRef<HTMLSpanElement>(null);
  const [named, setNamed] = useState(false);
  // The bar's width decides whether the text shows, and only CSS knows it.
  const look = () => {
    setNamed((text.current?.offsetWidth ?? 0) > 1);
  };
  return (
    <TooltipProvider>
      {/* Only while its text is hidden. */}
      <Tooltip content={label} className={named ? "hidden" : undefined}>
        <button
          type="button"
          onPointerEnter={(event) => {
            look();
            onPointerEnter?.(event);
          }}
          onFocus={(event) => {
            look();
            onFocus?.(event);
          }}
          aria-pressed={pressed}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented) onPressedChange(!pressed);
          }}
          className={cn(
            "relative inline-flex h-statusbar-toggle cursor-pointer items-center justify-center gap-1 rounded-xs px-1.5 transition-control hover:bg-state-hover hover:text-strong focus-visible:focus-inside aria-pressed:text-brand-text pointer-coarse:h-touch pointer-coarse:min-w-touch",
            optional && OPTIONAL,
            className,
          )}
          {...props}
        >
          <Icon icon={icon} size="xs" />
          <span ref={text} className={LABEL}>
            {label}
          </span>
        </button>
      </Tooltip>
    </TooltipProvider>
  );
}

export interface StatusJobProps extends Omit<
  ComponentPropsWithRef<"button">,
  "children" | "value"
> {
  /** "Exporting PDF". */
  label: string;
  /** How far along, from 0 to 100. */
  value: number;
  /** Open the job's `JobProgress` again. */
  onClick: () => void;
}

/** A job running in the background. A click opens it again. */
export function StatusJob({
  label,
  value,
  className,
  ...props
}: StatusJobProps) {
  return (
    <button
      type="button"
      className={cn(
        "h-statusbar-toggle cursor-pointer items-center gap-1.5 rounded-xs px-1.5 transition-control hover:bg-state-hover hover:text-strong focus-visible:focus-inside pointer-coarse:h-touch",
        OPTIONAL,
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="size-icon-xs shrink-0 animate-spinner spinner-track motion-reduce:animation-reduced"
      />
      <span className={LABEL}>{label}</span>
      <span aria-hidden="true">
        <Progress
          value={value}
          aria-label={label}
          className="h-1 w-control-2xl"
        />
      </span>
      <b className="font-medium text-default tabular-nums">
        {Math.round(value)}%
      </b>
    </button>
  );
}

export interface StatusSaveProps extends Omit<
  ComponentPropsWithRef<"span">,
  "children"
> {
  saving?: boolean;
  /** Default "Saved". */
  savedLabel?: string;
  /** Default "Saving…". */
  savingLabel?: string;
}

/** Whether the work is saved. */
export function StatusSave({
  saving = false,
  savedLabel = "Saved",
  savingLabel = "Saving…",
  className,
  ...props
}: StatusSaveProps) {
  return (
    <StatusDot
      tone={saving ? "warning" : "success"}
      className={cn("text-xs text-muted", className)}
      {...props}
    >
      {saving ? savingLabel : savedLabel}
    </StatusDot>
  );
}
