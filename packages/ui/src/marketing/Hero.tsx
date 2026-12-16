import { duration } from "@rensaar/tokens";
import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Slot } from "radix-ui";
import { Icon } from "../components/Icon/Icon.tsx";
import { cn } from "../lib/cn.ts";

export interface HeroProps extends Omit<
  ComponentPropsWithRef<"section">,
  "title" | "children"
> {
  /** A `HeroAnnouncement`. */
  announcement?: ReactNode;
  /** The page's `h1`: the outcome, in eight to ten words. */
  title: ReactNode;
  /** One or two sentences. */
  lead?: ReactNode;
  /** Two buttons at `size="xl"`, the primary one first. */
  actions?: ReactNode;
  /** A line that removes a doubt: "14 days free · no card needed". */
  note?: ReactNode;
  /** The product, in a `HeroFrame`. */
  media?: ReactNode;
  /** Starts the background behind the `SiteNav` just above, which is clear at the top of the page. */
  underNav?: boolean;
  /**
   * A pattern at the sides, framing the headline: `dots` or `grid`. Default
   * `none`. Give at most one surface on a page a pattern, the hero and dark
   * bands counted together.
   */
  pattern?: HeroPattern;
  /**
   * `settle` (default): the glows behind the hero glide once into place when
   * it first renders, then hold. `still`: they start at rest. Nothing moves
   * for someone who asks their system for reduced motion.
   */
  motion?: HeroMotion;
}

export type HeroPattern = "none" | "dots" | "grid";
export type HeroMotion = "settle" | "still";

/** The longest a hero takes to settle, in milliseconds: also the default. */
export const HERO_SETTLE_MAX_MS = Number.parseFloat(
  duration["duration-hero-settle"],
);

/**
 * How long every hero inside takes to settle, from 0 (no motion) to
 * `HERO_SETTLE_MAX_MS`; a value outside that range is clamped to it. Spread it
 * on an element round the page, such as `<body>` or a layout:
 * `<body style={heroSettleStyle(3000)}>`.
 */
export function heroSettleStyle(ms: number): CSSProperties {
  const clamped = Number.isNaN(ms)
    ? HERO_SETTLE_MAX_MS
    : Math.min(Math.max(ms, 0), HERO_SETTLE_MAX_MS);
  // A share of the token, so the time keeps the token's own unit.
  return {
    "--rw-hero-settle-duration": `calc(var(--rw-duration-hero-settle) * ${String(clamped / HERO_SETTLE_MAX_MS)})`,
  } as CSSProperties;
}

const GLOWS = [
  "hero-glow-brand motion-safe:animate-hero-settle-brand",
  "hero-glow-teal motion-safe:animate-hero-settle-teal",
  "hero-glow-sun motion-safe:animate-hero-settle-sun",
];

/**
 * The top of a marketing page: what the product does for someone, what to do
 * next, and the product itself. One a page.
 */
export function Hero({
  announcement,
  title,
  lead,
  actions,
  note,
  media,
  underNav = false,
  pattern = "none",
  motion = "settle",
  className,
  ...props
}: HeroProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden bg-default focus-on-glow px-margin-mobile pt-16 pb-12 font-sans text-md text-default tablet:px-margin-tablet tablet:pt-24 tablet:pb-16 desktop:px-margin-desktop desktop:pt-32 desktop:pb-20",
        underNav && "-mt-topbar-height",
        className,
      )}
      {...props}
    >
      {motion === "still" ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hero-backdrop"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hero-settle"
        >
          {GLOWS.map((glow) => (
            <span
              key={glow}
              className={cn("pointer-events-none absolute block", glow)}
            />
          ))}
        </div>
      )}
      {pattern === "none" ? null : (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 hero-pattern",
            pattern === "dots" ? "pattern-dots" : "pattern-grid",
          )}
        />
      )}
      {underNav ? <div className="h-topbar-height" /> : null}
      <div className="relative mx-auto flex max-w-marketing flex-col items-center gap-5 text-center">
        {announcement}
        <h1 className="text-display-lg text-balance text-strong tablet:text-display-xl max-w-hero-headline-measure desktop:text-display-2xl">
          {title}
        </h1>
        {lead ? (
          <p className="max-w-lead text-xl text-pretty text-muted tablet:text-lead">
            {lead}
          </p>
        ) : null}
        {actions ? (
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {actions}
          </div>
        ) : null}
        {note ? <p className="text-sm text-muted">{note}</p> : null}
        {media ? <div className="mt-12 w-full">{media}</div> : null}
      </div>
    </section>
  );
}

export interface HeroAnnouncementProps extends ComponentPropsWithRef<"a"> {
  /** The word in the blue pill. Default "New". */
  tag?: ReactNode;
  /** Use your router's link, with the words inside it. */
  asChild?: boolean;
}

/** A link to one piece of news, over the headline. */
export function HeroAnnouncement({
  tag = "New",
  asChild = false,
  className,
  children,
  ...props
}: HeroAnnouncementProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-surface p-1 pr-3 text-left text-sm font-medium text-strong no-underline shadow-xs ring ring-brand-border touch-area",
        className,
      )}
      {...props}
    >
      <span className="inline-flex h-badge-height shrink-0 items-center rounded-full bg-brand px-2 text-xs text-on-brand">
        {tag}
      </span>
      <Slot.Slottable>{children}</Slot.Slottable>
      <Icon icon={ArrowRight} size="sm" className="text-muted" />
    </Comp>
  );
}

/**
 * A browser window for a real product screen, leaning back 8 degrees. Put an
 * image with alt text in it, or a drawing of the screen.
 */
export function HeroFrame({
  className,
  children,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div className="hero-stage">
      <div
        className={cn(
          "overflow-hidden rounded-lg bg-surface shadow-hero-frame hero-tilt",
          className,
        )}
        {...props}
      >
        <div
          aria-hidden="true"
          className="flex h-control-md items-center gap-1.5 border-b border-default bg-subtle px-3"
        >
          <span className="size-2.5 rounded-full bg-rule-strong" />
          <span className="size-2.5 rounded-full bg-rule-strong" />
          <span className="size-2.5 rounded-full bg-rule-strong" />
        </div>
        {children}
      </div>
    </div>
  );
}
