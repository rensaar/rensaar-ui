import type { ComponentPropsWithRef, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

interface SharedProps extends Omit<ComponentPropsWithRef<"div">, "title"> {
  /** What is missing: "No projects yet", `No projects match "Kar"`. */
  title: ReactNode;
  /** One sentence: the value of adding one, or how to find it. */
  description?: ReactNode;
  /** One primary button, and at most one secondary. */
  action?: ReactNode;
  /**
   * The title's heading level, to fit the page outline. Default 3. Use 1
   * when the empty state is the whole page, such as a 404; it looks the same.
   */
  titleLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}

export type EmptyStateProps = SharedProps &
  (
    | {
        /** First run, when nothing exists yet: a spot illustration. */
        art: ReactNode;
        icon?: undefined;
      }
    | {
        /** No results from a filter or a search: an icon that names the content. */
        icon: LucideIcon;
        art?: undefined;
      }
  );

/** What a list or page shows when there is nothing in it. */
export function EmptyState({
  icon,
  art,
  title,
  description,
  action,
  titleLevel = 3,
  className,
  ...props
}: EmptyStateProps) {
  const Title = `h${String(titleLevel)}` as "h3";
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 px-6 py-12 text-center font-sans text-md",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span className="mb-2 flex size-empty-icon-tile items-center justify-center rounded-md bg-surface-raised text-muted shadow-button-secondary">
          <Icon icon={icon} size="lg" />
        </span>
      ) : (
        <div className="mb-2 w-empty-art-width">{art}</div>
      )}
      <Title className="text-lg font-semibold text-strong">{title}</Title>
      {description ? (
        <p className="max-w-lead text-muted">{description}</p>
      ) : null}
      {action ? (
        <div className="mt-3 flex flex-wrap justify-center gap-2">{action}</div>
      ) : null}
    </div>
  );
}
