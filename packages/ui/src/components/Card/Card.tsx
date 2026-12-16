import type { ComponentPropsWithRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import type { HeadingLevel } from "../Heading/Heading.tsx";

export const cardVariants = cva(
  "flex min-w-0 flex-col rounded-md border bg-surface font-sans text-md text-default",
  {
    variants: {
      /**
       * `flat` drops the shadow, for a card on another surface. A raised card's
       * edge in dark is its shadow's ring; a flat card keeps its border.
       */
      variant: {
        raised: "border-elevated shadow-xs",
        flat: "border-default",
      },
      /** The whole card is a link or button: it lifts on hover. Use with `asChild`. */
      interactive: {
        true: "cursor-pointer no-underline transition-lift hover:-translate-y-card-hover-lift hover:border-elevated-strong hover:shadow-md motion-reduce:hover:translate-y-0",
        false: "",
      },
    },
    defaultVariants: { variant: "raised", interactive: false },
  },
);

export interface CardProps
  extends ComponentPropsWithRef<"div">, VariantProps<typeof cardVariants> {
  /** Use your own element, e.g. `<article>`, `<li>` or, when interactive, `<a>`. */
  asChild?: boolean;
}

/**
 * A group of related content. Compose it from `CardHeader`, `CardBody` and
 * `CardFooter`. Don't put a card in a card.
 */
export function Card({
  variant,
  interactive,
  asChild = false,
  className,
  ...props
}: CardProps) {
  const Tag = asChild ? Slot.Root : "div";
  return (
    <Tag
      data-card=""
      className={cn(cardVariants({ variant, interactive }), className)}
      {...props}
    />
  );
}

/** The title row: a `CardHeading`, then any actions on the right. */
export function CardHeader({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-default px-5 py-4",
        className,
      )}
      {...props}
    />
  );
}

/** Holds the title and description, and takes the space the actions leave. */
export function CardHeading({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return <div className={cn("max-w-full flex-1", className)} {...props} />;
}

export interface CardTitleProps extends ComponentPropsWithRef<"h3"> {
  /** The heading level in the page outline. Default 3. */
  level?: HeadingLevel;
}

export function CardTitle({ level = 3, className, ...props }: CardTitleProps) {
  const Tag = `h${String(level)}` as "h3";
  return (
    <Tag className={cn("text-heading-4 text-strong", className)} {...props} />
  );
}

export function CardDescription({
  className,
  ...props
}: ComponentPropsWithRef<"p">) {
  return <p className={cn("text-sm text-muted", className)} {...props} />;
}

export function CardBody({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return <div className={cn("flex-1 p-5", className)} {...props} />;
}

/** Actions for the whole card, on the right. */
export function CardFooter({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-2 rounded-b-md-inner border-t border-default bg-subtle px-5 py-3",
        className,
      )}
      {...props}
    />
  );
}
