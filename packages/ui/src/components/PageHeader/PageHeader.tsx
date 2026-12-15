import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";
import { Heading } from "../Heading/Heading.tsx";

export interface PageHeaderProps extends Omit<
  ComponentPropsWithRef<"header">,
  "title"
> {
  /** The page's name, as its `<h1>`. */
  title: ReactNode;
  /** One line about the page. */
  description?: ReactNode;
  /** A `Breadcrumb`, on a nested page. */
  breadcrumb?: ReactNode;
  /** A `Badge` beside the title, for the state of what the page shows. */
  badge?: ReactNode;
  /** The page's buttons, the primary one last. On a phone they go under the title. */
  actions?: ReactNode;
  /** Goes directly below, such as the page's `Tabs`. */
  children?: ReactNode;
}

/** The top of a page: where it sits, its name and what you can do on it. */
export function PageHeader({
  title,
  description,
  breadcrumb,
  badge,
  actions,
  className,
  children,
  ...props
}: PageHeaderProps) {
  return (
    <header
      className={cn("flex flex-col gap-4 font-sans", className)}
      {...props}
    >
      <div className="flex flex-col gap-4 tablet:flex-row tablet:items-end">
        <div className="min-w-0 flex-1">
          {breadcrumb ? <div className="mb-1.5">{breadcrumb}</div> : null}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Heading level={1} className="min-w-0 wrap-anywhere">
              {title}
            </Heading>
            {badge}
          </div>
          {description ? (
            <p className="mt-0.5 text-md text-muted">{description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2 tablet:shrink-0">
            {actions}
          </div>
        ) : null}
      </div>
      {children}
    </header>
  );
}
