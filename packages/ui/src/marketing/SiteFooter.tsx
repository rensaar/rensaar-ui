import type { ComponentPropsWithRef, ReactNode } from "react";
import { Slot } from "radix-ui";
import { cn } from "../lib/cn.ts";

export interface SiteFooterProps extends ComponentPropsWithRef<"footer"> {
  /** A `SiteLogo`. */
  brand: ReactNode;
  /** One line about the company. */
  description?: ReactNode;
  /** Three `SiteFooterColumn`s. */
  children: ReactNode;
  /** The legal line: "© 2026 Rensaar Private Limited". */
  legal: ReactNode;
  /** `SiteFooterLink`s beside it: Privacy, Terms. */
  legalLinks?: ReactNode;
}

/** The foot of a marketing page: the company, three columns of links and the legal line. */
export function SiteFooter({
  brand,
  description,
  legal,
  legalLinks,
  className,
  children,
  ...props
}: SiteFooterProps) {
  return (
    <footer
      className={cn(
        "border-t border-default bg-default px-margin-mobile pt-12 pb-8 font-sans text-md text-default tablet:px-margin-tablet desktop:px-margin-desktop",
        className,
      )}
      {...props}
    >
      <div className="mx-auto grid max-w-marketing grid-cols-2 gap-8 tablet:grid-cols-footer">
        <div className="flex min-w-0 flex-col items-start gap-4">
          {brand}
          {description ? (
            <p className="text-muted desktop:max-w-3/5">{description}</p>
          ) : null}
        </div>
        {children}
      </div>
      <div className="mx-auto mt-10 flex max-w-marketing flex-wrap items-center justify-between gap-3 border-t border-default pt-6 text-sm text-muted">
        <p>{legal}</p>
        {legalLinks ? <div className="flex gap-4">{legalLinks}</div> : null}
      </div>
    </footer>
  );
}

export interface SiteFooterColumnProps extends Omit<
  ComponentPropsWithRef<"div">,
  "title"
> {
  /** One word: "Products". */
  title: ReactNode;
  /** About three `SiteFooterLink`s. */
  children: ReactNode;
}

/** A titled column of links. */
export function SiteFooterColumn({
  title,
  className,
  children,
  ...props
}: SiteFooterColumnProps) {
  return (
    <div
      className={cn("flex min-w-0 flex-col items-start gap-1", className)}
      {...props}
    >
      <h2 className="mb-1.5 text-sm font-semibold text-strong">{title}</h2>
      {children}
    </div>
  );
}

export interface SiteFooterLinkProps extends ComponentPropsWithRef<"a"> {
  /** Use your router's link, e.g. Next's `<Link>`. */
  asChild?: boolean;
}

/** A quiet link, 44px tall on touch. */
export function SiteFooterLink({
  asChild = false,
  className,
  ...props
}: SiteFooterLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      className={cn(
        "inline-flex min-h-target-compact items-center rounded-xs text-muted no-underline hover:text-strong hover:underline pointer-coarse:min-h-touch",
        className,
      )}
      {...props}
    />
  );
}
