import type { ComponentPropsWithRef, ReactNode } from "react";
import {
  ChartColumn,
  type LucideIcon,
  RefreshCw,
  TriangleAlert,
} from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Button } from "../Button/Button.tsx";
import { EmptyIcon } from "../EmptyState/EmptyIcon.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Skeleton } from "../Skeleton/Skeleton.tsx";

type BoxProps = Omit<ComponentPropsWithRef<"div">, "title" | "children">;

export interface ChartLoadingProps extends BoxProps {
  /** For screen readers. Default "Loading chart". */
  label?: string;
}

/** In the chart's place while its numbers load, and as tall. */
export function ChartLoading({
  label = "Loading chart",
  className,
  ...props
}: ChartLoadingProps) {
  return (
    <div aria-busy="true" className={className} {...props}>
      <Skeleton className="h-chart-min-height" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export interface ChartEmptyProps extends BoxProps {
  /** "No yield data yet". */
  title: ReactNode;
  /** When the numbers will appear. */
  description?: ReactNode;
}

/** In the chart's place while there is nothing to draw. */
export function ChartEmpty({ title, description, ...props }: ChartEmptyProps) {
  return (
    <ChartMessage icon={ChartColumn} title={title} {...props}>
      {description ? <p className="text-muted">{description}</p> : null}
    </ChartMessage>
  );
}

export interface ChartErrorProps extends BoxProps {
  onRetry: () => void;
  /** Default "We couldn't load this chart". */
  title?: ReactNode;
  /** Default "Try again". */
  retryLabel?: string;
}

/** In the chart's place when its numbers didn't load. The rest of the page stays. */
export function ChartError({
  onRetry,
  title = "We couldn't load this chart",
  retryLabel = "Try again",
  ...props
}: ChartErrorProps) {
  return (
    <ChartMessage icon={TriangleAlert} title={title} role="status" {...props}>
      <Button size="sm" onClick={onRetry}>
        <Icon icon={RefreshCw} />
        {retryLabel}
      </Button>
    </ChartMessage>
  );
}

function ChartMessage({
  icon,
  title,
  className,
  children,
  ...props
}: BoxProps & { icon: LucideIcon; title: ReactNode; children: ReactNode }) {
  return (
    <div
      className={cn(
        "flex min-h-chart-min-height flex-col items-center justify-center gap-1.5 text-center font-sans text-md",
        className,
      )}
      {...props}
    >
      <EmptyIcon icon={icon} className="mb-1" />
      <p className="font-semibold text-strong">{title}</p>
      {children}
    </div>
  );
}
