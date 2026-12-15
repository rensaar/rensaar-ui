import { cva, type VariantProps } from "class-variance-authority";

const PRESS =
  "active:translate-y-button-press-offset motion-reduce:active:translate-y-0";

/** Button's classes, for an element that only needs to look like one. */
export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer disabled:cursor-not-allowed aria-disabled:cursor-not-allowed items-center justify-center gap-button-gap rounded-sm",
    "font-sans font-medium whitespace-nowrap no-underline select-none transition-control",
    "disabled:translate-y-0 disabled:bg-muted disabled:bg-none disabled:text-disabled disabled:shadow-none",
    "aria-disabled:translate-y-0 aria-disabled:bg-muted aria-disabled:bg-none aria-disabled:text-disabled aria-disabled:shadow-none",
  ],
  {
    variants: {
      variant: {
        primary: [
          "bg-brand sheen text-on-brand shadow-button-primary hover:bg-brand-hover hover:sheen-hover hover:shadow-button-primary-hover",
          "active:bg-brand-active active:bg-none active:shadow-button-pressed",
          PRESS,
        ],
        secondary: [
          "bg-surface-raised text-strong shadow-button-secondary hover:bg-subtle hover:shadow-button-secondary-hover",
          "active:bg-muted active:shadow-button-secondary-pressed",
          PRESS,
        ],
        soft: [
          "bg-brand-subtle text-brand-text inset-ring inset-ring-brand-border hover:bg-brand-subtle-hover",
          "disabled:inset-ring-0 aria-disabled:inset-ring-0",
          PRESS,
        ],
        ghost: [
          "bg-transparent text-default hover:bg-state-hover hover:text-strong active:bg-state-pressed",
          "disabled:bg-transparent aria-disabled:bg-transparent",
        ],
        danger: [
          "bg-danger-solid sheen text-on-brand shadow-button-danger hover:bg-danger-solid-hover",
          "active:bg-none active:shadow-button-pressed",
          PRESS,
        ],
        "danger-secondary": [
          "bg-surface-raised text-danger shadow-button-secondary hover:bg-danger-subtle",
          PRESS,
        ],
        /** The second button on a dark marketing band (`bg-inverse`), and nowhere else. */
        "inverse-outline": [
          "bg-transparent text-inverse inset-ring inset-ring-inverse-ring hover:bg-inverse-band-hover",
          "disabled:bg-transparent disabled:text-inverse-muted aria-disabled:bg-transparent aria-disabled:text-inverse-muted",
          PRESS,
        ],
        link: [
          "bg-transparent text-brand-text underline-offset-link hover:underline",
          "disabled:bg-transparent disabled:no-underline aria-disabled:bg-transparent aria-disabled:no-underline",
        ],
      },
      // One size up on touch screens, or a wider touch area.
      size: {
        xs: "h-control-xs gap-1 rounded-xs px-button-padding-xs text-xs pointer-coarse:h-control-md [&_svg]:size-icon-xs",
        sm: "h-control-sm gap-1.5 px-button-padding-sm text-sm pointer-coarse:h-control-md [&_svg]:size-icon-sm",
        md: "h-control-md px-button-padding-md text-md pointer-coarse:h-control-lg [&_svg]:size-icon-md",
        lg: "h-control-lg px-button-padding-lg text-lg [&_svg]:size-icon-md",
        xl: "h-control-xl rounded-md px-button-padding-xl text-lg [&_svg]:size-icon-lg",
        "2xl":
          "h-control-2xl rounded-md px-button-padding-2xl text-xl [&_svg]:size-icon-lg",
      },
      iconOnly: { true: "aspect-square px-0", false: "" },
      block: { true: "w-full", false: "" },
      /** Inside a ButtonGroup, which draws the ring and the dividers. */
      grouped: {
        true: [
          "rounded-none border-default bg-transparent bg-none text-strong shadow-none not-first:border-l first:rounded-l-sm last:rounded-r-sm",
          "hover:bg-state-hover hover:bg-none hover:shadow-none active:translate-y-0 active:bg-state-pressed active:shadow-none",
          "aria-pressed:bg-state-pressed",
        ],
        false: "",
      },
    },
    compoundVariants: [
      { variant: "link", class: "h-auto px-0" },
      { variant: "link", grouped: false, class: "touch-area" },
      { size: ["xs", "sm"], grouped: false, class: "touch-area" },
      // Grouped buttons touch, so each grows itself, not into its neighbour.
      {
        size: ["xs", "sm"],
        grouped: true,
        class: "touch-area-y pointer-coarse:min-w-touch",
      },
    ],
    defaultVariants: {
      variant: "secondary",
      size: "md",
      iconOnly: false,
      block: false,
      grouped: false,
    },
  },
);

type Variants = VariantProps<typeof buttonVariants>;
export type ButtonVariant = NonNullable<Variants["variant"]>;
export type ButtonSize = NonNullable<Variants["size"]>;
