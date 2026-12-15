import type { ComponentPropsWithRef, ElementType } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn.ts";

/** The design system's text styles, by name. */
export const textVariants = cva("", {
  variants: {
    variant: {
      /** The opening paragraph of a marketing or auth page. */
      lead: "font-sans text-lead",
      xl: "font-sans text-xl",
      lg: "font-sans text-lg",
      /** The app's body text. */
      md: "font-sans text-md",
      "md-strong": "font-sans text-md-strong",
      /** Help text, meta and secondary lines. */
      sm: "font-sans text-sm",
      /** Captions and timestamps. */
      xs: "font-sans text-xs",
      /** A short label over a marketing heading. */
      eyebrow: "font-sans text-eyebrow",
      /** A number in a table, a card or a total. */
      figure: "font-sans text-figure tabular-nums",
      "figure-lg": "font-sans text-figure-lg tabular-nums",
      "figure-xl": "font-sans text-figure-xl tabular-nums",
      code: "font-mono text-code",
    },
    tone: {
      default: "text-default",
      strong: "text-strong",
      muted: "text-muted",
      brand: "text-brand-text",
      danger: "text-danger",
    },
  },
  defaultVariants: { variant: "md", tone: "default" },
});

type TextElement = "p" | "span" | "div" | "small" | "strong" | "em" | "code";

export type TextProps<E extends TextElement = "p"> = {
  /** The element to render. Default `p`. */
  as?: E;
} & Omit<ComponentPropsWithRef<E>, "as"> &
  VariantProps<typeof textVariants>;

/**
 * Text in one of the design system's styles. Use `tone="muted"` for meta and
 * notes rather than fading text with opacity.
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
