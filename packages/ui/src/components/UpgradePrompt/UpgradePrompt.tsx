import type { ComponentPropsWithRef, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Badge } from "../Badge/Badge.tsx";
import { EmptyIcon } from "../EmptyState/EmptyIcon.tsx";
import type { HeadingLevel } from "../Heading/Heading.tsx";

export interface UpgradePromptProps extends Omit<
  ComponentPropsWithRef<"div">,
  "title"
> {
  /** The feature's own icon. */
  icon: LucideIcon;
  /** What they could do: "Route cables with Pro". */
  title: ReactNode;
  /** The title's heading level. Default 3. */
  titleLevel?: HeadingLevel;
  /** The plan that has it, from billing: "Pro". */
  plan: string;
  /** What the feature does, and what their plan does include. */
  children: ReactNode;
  /**
   * The primary button last: Compare plans, Upgrade to Pro. For someone who
   * can't change the plan, one button that asks an admin.
   */
  actions: ReactNode;
}

/**
 * Stands where a feature would be that the person's plan doesn't include.
 * Never put it over work they already have, and never show it on page load.
 */
export function UpgradePrompt({
  icon,
  title,
  titleLevel = 3,
  plan,
  children,
  actions,
  className,
  ...props
}: UpgradePromptProps) {
  const Title = `h${String(titleLevel)}` as "h3";
  return (
    <div className={cn("@container font-sans text-md", className)} {...props}>
      <div className="flex flex-col gap-4 rounded-lg border border-brand-border bg-surface p-5 shadow-xs @tablet:flex-row">
        <EmptyIcon icon={icon} className="shrink-0 text-brand-text" />
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Title className="flex flex-wrap items-center gap-2 text-lg font-semibold text-strong">
              {title} <Badge tone="brand">{plan}</Badge>
            </Title>
            <p className="text-muted">{children}</p>
          </div>
          <div className="flex flex-wrap gap-2 *:flex-auto @tablet:*:flex-none">
            {actions}
          </div>
        </div>
      </div>
    </div>
  );
}
