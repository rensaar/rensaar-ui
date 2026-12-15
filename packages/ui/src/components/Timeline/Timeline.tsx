import type { ComponentPropsWithRef, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import type { HeadingLevel } from "../Heading/Heading.tsx";
import { Icon } from "../Icon/Icon.tsx";

const DOT = {
  neutral: "bg-surface-raised text-muted shadow-button-secondary",
  success:
    "bg-success-subtle text-success inset-ring inset-ring-success-border",
  danger: "bg-danger-subtle text-danger inset-ring inset-ring-danger-border",
} as const;

export type TimelineProps = ComponentPropsWithRef<"ol">;

/** Who did what, and when, newest first. Put `TimelineItem`s in it, or a `TimelineDay` for each day. */
export function Timeline({ className, ...props }: TimelineProps) {
  return <ol className={cn("flex flex-col font-sans", className)} {...props} />;
}

export interface TimelineDayProps extends ComponentPropsWithRef<"li"> {
  /** The day, as people read it: `formatActivityDay(date)`. */
  label: ReactNode;
  /** The heading level that fits the page. Default 3. */
  level?: HeadingLevel;
  /** That day's `TimelineItem`s, newest first, each with only its time: `formatActivityClock(date)`. */
  children: ReactNode;
}

/**
 * One day of a `Timeline`, under a heading that stays at the top while the
 * day scrolls past. The line between events breaks at each heading.
 */
export function TimelineDay({
  label,
  level = 3,
  className,
  children,
  ...props
}: TimelineDayProps) {
  const Tag = `h${String(level)}` as "h3";
  return (
    <li className={cn("mt-4 first:mt-0", className)} {...props}>
      <Tag className="sticky top-0 z-1 mb-2 bg-default py-1 text-xs font-medium text-muted in-data-card:bg-surface">
        {label}
      </Tag>
      <ol className="flex flex-col">{children}</ol>
    </li>
  );
}

export interface TimelineItemProps extends ComponentPropsWithRef<"li"> {
  /** What kind of event it was. */
  icon: LucideIcon;
  /** A tint for an outcome only: something finished, or failed. */
  tone?: keyof typeof DOT;
  /** When, as people read it: `formatActivityTime(date)`. */
  time: ReactNode;
  /** The same moment for machines, as ISO 8601. */
  dateTime?: string;
  /** One sentence, with who did it in `<strong>`. */
  children: ReactNode;
}

export function TimelineItem({
  icon,
  tone = "neutral",
  time,
  dateTime,
  className,
  children,
  ...props
}: TimelineItemProps) {
  return (
    <li className={cn("group/event flex gap-3", className)} {...props}>
      <div className="flex flex-col items-center">
        <span
          className={cn(
            "flex size-timeline-dot shrink-0 items-center justify-center rounded-full",
            DOT[tone],
          )}
        >
          <Icon icon={icon} size="2xs" />
        </span>
        {/* The line to the next event. */}
        <span
          aria-hidden="true"
          className="my-1 flex-1 border-l border-default group-last/event:hidden"
        />
      </div>
      <div className="min-w-0 flex-1 pb-4">
        <p className="text-md wrap-anywhere text-default [&_strong]:font-semibold [&_strong]:text-strong">
          {children}
        </p>
        <time
          dateTime={dateTime}
          className="block text-xs leading-md text-muted"
        >
          {time}
        </time>
      </div>
    </li>
  );
}
