import type { ComponentPropsWithRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { BlueprintCorners } from "../Blueprint/Blueprint.tsx";
import type { HeadingLevel } from "../Heading/Heading.tsx";

/** `.card.blueprint`: a transparent line drawing with corner marks. */
export const cardVariants = cva(
  "relative flex flex-col gap-2 border border-divider bg-transparent p-3",
  {
    variants: {
      /** `.elev-*`: only when the card genuinely floats. Most sit flat. */
      elevation: {
        none: "",
        sm: "shadow-sm",
        md: "shadow-md",
        lg: "shadow-lg",
      },
    },
    defaultVariants: { elevation: "none" },
  },
);

export interface CardProps
  extends ComponentPropsWithRef<"div">, VariantProps<typeof cardVariants> {
  /** Use your own element, e.g. `<article>` or `<li>`. */
  asChild?: boolean;
}

/**
 * A card: never filled, never rounded, always with its corner marks. Lay
 * cards out in a `Grid`. Compose it from `CardKicker`, `CardTitle`,
 * `CardBody` and `CardMeta`.
 */
export function Card({
  elevation,
  asChild = false,
  className,
  children,
  ...props
}: CardProps) {
  const classes = cn(cardVariants({ elevation }), className);
  if (asChild) {
    return (
      <Slot.Root className={classes} {...props}>
        <Slot.Slottable>{children}</Slot.Slottable>
        <BlueprintCorners />
      </Slot.Root>
    );
  }
  return (
    <div className={classes} {...props}>
      {children}
      <BlueprintCorners />
    </div>
  );
}

/** `.card-kicker`: an uppercase `kicker` in `accent`, above the title. */
export function CardKicker({
  className,
  ...props
}: ComponentPropsWithRef<"p">) {
  return (
    <p
      className={cn("font-body text-kicker text-accent uppercase", className)}
      {...props}
    />
  );
}

export interface CardTitleProps extends ComponentPropsWithRef<"h3"> {
  /** The heading level in the page outline. Default 3. */
  level?: HeadingLevel;
}

/** `.card-title`: `title-card`, Barlow Condensed 17px. */
export function CardTitle({ level = 3, className, ...props }: CardTitleProps) {
  const Tag = `h${String(level)}` as "h3";
  return (
    <Tag
      className={cn(
        "font-heading text-title-card font-semibold text-ink",
        className,
      )}
      {...props}
    />
  );
}

/** `.card-body`: `body-sm` at 80% ink; it grows to fill the card. */
export function CardBody({ className, ...props }: ComponentPropsWithRef<"p">) {
  return (
    <p
      className={cn("flex-1 font-body text-body-sm text-ink/80", className)}
      {...props}
    />
  );
}

/** `.card-meta`: a 13px icon and `caption` text in `text-muted`. */
export function CardMeta({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "flex items-center gap-card-meta-gap font-body text-caption text-muted",
        className,
      )}
      {...props}
    />
  );
}
