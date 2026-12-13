import type { ComponentPropsWithRef, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

export interface EmptyStateProps extends Omit<
  ComponentPropsWithRef<"div">,
  "title"
> {
  /** A Lucide icon that names the content: `Inbox`, `FolderOpen`, `SearchX`. */
  icon: LucideIcon;
  /** What is missing: "No layouts yet". */
  title: ReactNode;
  /** One sentence: what will appear here and how to get it. */
  description?: ReactNode;
  /** At most one button: the way forward. */
  action?: ReactNode;
  /**
   * The title's heading level, to fit the page outline. Default 3. Use 1
   * when the empty state is the whole page, such as a 404; it looks the same.
   */
  titleLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}

/**
 * `.empty`: what a table, list or page shows when it has nothing in it yet,
 * or when a filter matches nothing. Plain and centred in its region, which
 * keeps its own frame: a 20px muted icon, a `heading-5` title, one line of
 * muted `body-sm` at most `empty-max-width` wide, and one button.
 */
export function EmptyState({
  icon,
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
        "grid justify-items-center gap-2 px-4 py-8 text-center",
        className,
      )}
      {...props}
    >
      <Icon icon={icon} size="standalone" className="text-muted" />
      <Title className="m-0 font-heading text-heading-5 font-semibold text-ink">
        {title}
      </Title>
      {description ? (
        <p className="m-0 max-w-empty-max-width font-body text-body-sm text-muted">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
