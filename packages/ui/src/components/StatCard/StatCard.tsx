import type { ComponentPropsWithRef, ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Card } from "../Card/Card.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Sparkline } from "./Sparkline.tsx";

export interface DeltaProps extends ComponentPropsWithRef<"span"> {
  /** Which way the number moved. */
  direction: "up" | "down";
  /**
   * Whether the move is good news, which sets the colour. Default: up is good.
   * Set it for a number that should fall, such as a cost.
   */
  good?: boolean;
  /** What a screen reader says for the arrow. Default "Up" or "Down". */
  directionLabel?: string;
}

/** How much a number changed: an arrow and the amount, such as `12.4%`. */
export function Delta({
  direction,
  good = direction === "up",
  directionLabel = direction === "up" ? "Up" : "Down",
  className,
  children,
  ...props
}: DeltaProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-sans text-sm font-medium tabular-nums",
        good ? "text-success" : "text-danger",
        className,
      )}
      {...props}
    >
      <Icon
        icon={direction === "up" ? ArrowUpRight : ArrowDownRight}
        size="sm"
      />
      <span className="sr-only">{directionLabel} </span>
      {children}
    </span>
  );
}

export interface StatCardProps extends Omit<
  ComponentPropsWithRef<"div">,
  "title"
> {
  /** What the number is: "Layouts exported". */
  label: ReactNode;
  /** The number, already formatted: `318`, `<Amount value={482500} />`. */
  value: ReactNode;
  /** Small text after the number, such as its limit: "/ 50". */
  suffix?: ReactNode;
  /** A `Delta`. */
  delta?: ReactNode;
  /** What the change is measured against: "vs November". */
  period?: ReactNode;
  /**
   * Its last few values, oldest first, as a small line under the number. Use
   * the same period as the change: the last 12 months for "vs November".
   */
  trend?: number[];
  /** Goes under the number, such as a `Progress` bar. */
  children?: ReactNode;
}

/** One headline number with its label and how it changed. */
export function StatCard({
  label,
  value,
  suffix,
  delta,
  period,
  trend,
  className,
  children,
  ...props
}: StatCardProps) {
  return (
    <Card className={cn("p-5", className)} {...props}>
      <dl className="flex flex-col gap-1">
        <dt className="text-sm text-muted">{label}</dt>
        <dd className="text-3xl font-semibold tracking-heading text-strong tabular-nums tablet:text-figure-xl">
          {value}
          {suffix ? (
            <>
              {" "}
              <span className="text-lg font-medium text-muted">{suffix}</span>
            </>
          ) : null}
        </dd>
        {delta || period ? (
          <dd className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
            {delta}
            {period}
          </dd>
        ) : null}
      </dl>
      {trend ? <Sparkline values={trend} /> : null}
      {children ? <div className="mt-3">{children}</div> : null}
    </Card>
  );
}

const COLUMNS = {
  3: "grid-cols-1 gap-gutter-mobile tablet:grid-cols-3 tablet:gap-gutter-tablet desktop:gap-gutter-desktop",
  4: "grid-cols-2 gap-3 *:p-4 tablet:gap-gutter-tablet tablet:*:p-5 desktop:gap-4 wide:grid-cols-4",
} as const;

export interface StatGridProps extends ComponentPropsWithRef<"div"> {
  /**
   * How many fit across a wide screen. 4 are two across until then; 3 are one
   * across on a phone. Default 4.
   */
  columns?: keyof typeof COLUMNS;
}

/** Lays out a row of `StatCard`s. */
export function StatGrid({ columns = 4, className, ...props }: StatGridProps) {
  return <div className={cn("grid", COLUMNS[columns], className)} {...props} />;
}
