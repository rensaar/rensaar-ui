import type { ComponentPropsWithRef, ReactNode } from "react";
import { Check } from "lucide-react";
import { Badge } from "../components/Badge/Badge.tsx";
import { Icon } from "../components/Icon/Icon.tsx";
import { cn } from "../lib/cn.ts";
import {
  Section,
  SectionHead,
  type SectionHeadingProps,
  type SectionProps,
} from "./Section.tsx";

export interface PricingProps
  extends Omit<SectionProps, "title" | "tone">, SectionHeadingProps {
  tone?: "default" | "subtle";
  /** Three `PricePlan`s, one of them `featured`. */
  children: ReactNode;
}

/** The plans, side by side. Say in the lead whether prices include GST. */
export function Pricing({
  eyebrow,
  title,
  lead,
  children,
  ...props
}: PricingProps) {
  return (
    <Section {...props}>
      <SectionHead align="center" eyebrow={eyebrow} title={title} lead={lead} />
      <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
        {children}
      </div>
    </Section>
  );
}

export interface PricePlanProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** The plan's name, as an `h3`. */
  name: ReactNode;
  /** Who it is for, in one line. */
  audience?: ReactNode;
  /** The price with Indian grouping, `<Amount value={4900} />`, or "Let's talk". */
  price: ReactNode;
  /** What the price is for: "per seat / month". */
  unit?: ReactNode;
  /** One `Button` with `size="lg"` and `block`: primary on the featured plan, secondary on the others. */
  action: ReactNode;
  /** What is included, three to five short lines. */
  features: readonly ReactNode[];
  /** The plan you recommend. Only one. */
  featured?: boolean;
  /** The featured plan's badge. Default "Most popular". */
  featuredLabel?: ReactNode;
}

/** One plan: its name, price and action, then what it includes. */
export function PricePlan({
  name,
  audience,
  price,
  unit,
  action,
  features,
  featured = false,
  featuredLabel = "Most popular",
  className,
  ...props
}: PricePlanProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-xl border bg-surface px-6 py-8",
        featured
          ? "border-brand plan-glow shadow-plan-featured"
          : "border-default shadow-xs",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-heading-3 text-strong">{name}</h3>
        {featured ? <Badge tone="brand">{featuredLabel}</Badge> : null}
      </div>
      {audience ? <p className="text-muted">{audience}</p> : null}
      <p className="flex flex-wrap items-baseline gap-x-2 text-muted">
        <span className="text-display-md text-strong tabular-nums">
          {price}
        </span>
        {unit}
      </p>
      {action}
      <ul className="flex flex-col gap-2">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-2">
            <Icon icon={Check} className="mt-0.5 text-brand-text" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
