import type { ComponentPropsWithRef, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Icon } from "../components/Icon/Icon.tsx";
import { cn } from "../lib/cn.ts";
import {
  Section,
  SectionHead,
  type SectionHeadingProps,
  type SectionProps,
} from "./Section.tsx";

export interface FeatureGridProps
  extends Omit<SectionProps, "title" | "tone">, SectionHeadingProps {
  tone?: "default" | "subtle";
  /** Three or six `Feature`s. */
  children: ReactNode;
}

/** What the product does, in three or six cards: one, two, then three across. */
export function FeatureGrid({
  eyebrow,
  title,
  lead,
  children,
  ...props
}: FeatureGridProps) {
  return (
    <Section {...props}>
      <SectionHead eyebrow={eyebrow} title={title} lead={lead} />
      <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
        {children}
      </div>
    </Section>
  );
}

export type FeatureProps = Omit<
  ComponentPropsWithRef<"div">,
  "title" | "children"
> & {
  /** Two to four words. */
  title: ReactNode;
  /** One or two sentences. */
  children: ReactNode;
} & (
    | {
        /** A Lucide icon, in a blue tile. */
        icon: LucideIcon;
        art?: undefined;
      }
    | {
        /** Or a spot illustration, such as `<SolarFieldArt />`. */
        art: ReactNode;
        icon?: undefined;
      }
  );

/** One feature. Use icons or illustrations in a grid, not both. */
export function Feature({
  icon,
  art,
  title,
  className,
  children,
  ...props
}: FeatureProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-xl border border-elevated bg-surface p-6 shadow-xs transition-lift hover:border-elevated-strong hover:shadow-md",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span className="flex size-feature-icon-tile items-center justify-center rounded-md bg-brand sheen text-on-brand shadow-button-primary">
          <Icon icon={icon} size="lg" />
        </span>
      ) : (
        <div className="w-empty-art-width max-w-full">{art}</div>
      )}
      <h3 className="mt-3 text-xl font-semibold tracking-tight text-strong">
        {title}
      </h3>
      <p className="text-muted">{children}</p>
    </div>
  );
}
