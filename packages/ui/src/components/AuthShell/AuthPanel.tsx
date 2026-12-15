import type { ComponentPropsWithRef, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

export interface AuthPoint {
  icon: LucideIcon;
  /** "Layout in about a minute". */
  title: string;
  /** One line. */
  text: ReactNode;
}

export interface AuthPanelProps extends Omit<
  ComponentPropsWithRef<"aside">,
  "children"
> {
  /** The product: "SolarLayout". */
  product: string;
  /** What the product does, in one sentence. Not a quote. */
  statement: ReactNode;
  /** Three. */
  points: readonly AuthPoint[];
  /** "SolarLayout · by Rensaar". */
  byline?: ReactNode;
  /** Default "About <product>". */
  "aria-label"?: string;
}

/** What the product does, on a dark panel beside the form. Shown from 1024px. */
export function AuthPanel({
  product,
  statement,
  points,
  byline,
  "aria-label": label = `About ${product}`,
  className,
  ...props
}: AuthPanelProps) {
  return (
    <aside
      aria-label={label}
      className={cn(
        "relative hidden focus-on-band overflow-hidden bg-inverse font-sans text-inverse desktop:block",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 auth-glow"
      />
      <div
        className="relative flex h-full flex-col justify-center gap-5 px-12 py-16"
        style={{
          maxWidth: "calc(var(--rw-measure-body) + 2 * var(--rw-space-12))",
        }}
      >
        <span className="text-eyebrow text-brand-text-inverse">{product}</span>
        <p className="text-display-sm text-balance">{statement}</p>
        <ul className="mt-3 flex flex-col gap-4">
          {points.map((point) => (
            <li key={point.title} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="flex size-file-icon-tile shrink-0 items-center justify-center rounded-sm bg-inverse-band-hover text-brand-text-inverse inset-ring inset-ring-inverse-ring"
              >
                <Icon icon={point.icon} />
              </span>
              <span className="flex flex-col gap-0.5 text-md text-inverse-muted">
                <span className="font-medium text-inverse">{point.title}</span>
                {point.text}
              </span>
            </li>
          ))}
        </ul>
        {byline ? (
          <span className="mt-4 text-sm text-inverse-muted">{byline}</span>
        ) : null}
      </div>
    </aside>
  );
}
