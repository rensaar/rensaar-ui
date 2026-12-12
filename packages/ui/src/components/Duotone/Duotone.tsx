import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";
import { BlueprintCorners } from "../Blueprint/Blueprint.tsx";

export type DuotoneProps = ComponentPropsWithRef<"div">;

/**
 * `.duotone.blueprint`: the treatment every content photograph goes through.
 * The photo is washed in `accent` (a `mix-blend-mode: color` overlay), so it
 * recolours with the theme, inside a square blueprint frame. Put one `<img>`
 * with real alt text inside.
 */
export function Duotone({ className, children, ...props }: DuotoneProps) {
  return (
    <div className={cn("relative border border-divider", className)} {...props}>
      <div className="relative overflow-hidden [&_img]:block [&_img]:h-auto [&_img]:w-full">
        {children}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-accent mix-blend-color"
        />
      </div>
      <BlueprintCorners />
    </div>
  );
}

export interface FigureProps extends ComponentPropsWithRef<"figure"> {
  /** The caption, in `caption` and `text-muted` below the image. */
  caption?: ReactNode;
}

/** A figure with an optional caption. Put a `Duotone` (or a chart) inside. */
export function Figure({
  caption,
  className,
  children,
  ...props
}: FigureProps) {
  return (
    <figure className={cn("m-0", className)} {...props}>
      {children}
      {caption ? (
        <figcaption className="mt-1 font-body text-caption text-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
