import type { ComponentPropsWithRef, ElementType } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn.ts";

/** The design system's body and data styles (type groups Body, Dense, Code). */
export const textVariants = cva("", {
  variants: {
    variant: {
      body: "font-body text-body",
      "body-lg": "font-body text-body-lg",
      "body-sm": "font-body text-body-sm",
      caption: "font-body text-caption",
      kicker: "font-body text-kicker uppercase",
      data: "font-dense text-data tabular-nums",
      "data-strong": "font-dense text-data-strong tabular-nums",
      "data-label": "font-dense text-data-label uppercase",
      code: "font-mono text-code",
    },
    tone: {
      default: "text-ink",
      muted: "text-muted",
      accent: "text-accent",
    },
  },
  defaultVariants: { variant: "body", tone: "default" },
});

type TextElement = "p" | "span" | "div" | "small" | "strong" | "em" | "code";

export type TextProps<E extends TextElement = "p"> = {
  /** The element to render. Default `p`. */
  as?: E;
} & Omit<ComponentPropsWithRef<E>, "as"> &
  VariantProps<typeof textVariants>;

/**
 * Body copy and data text in the design system's styles. Use `tone="muted"`
 * for captions, meta and notes rather than fading the ink with opacity;
 * `data` sets figures in Barlow Semi Condensed with tabular numerals.
 */
export function Text<E extends TextElement = "p">({
  as,
  variant,
  tone,
  className,
  ...props
}: TextProps<E>) {
  // `as` and its props are checked together by TextProps; the element itself
  // only needs to be renderable.
  const Tag: ElementType = as ?? "p";
  return (
    <Tag
      {...(props as object)}
      className={cn(textVariants({ variant, tone }), className)}
    />
  );
}
