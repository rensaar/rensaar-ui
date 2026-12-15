import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";

export interface AuthShellProps extends ComponentPropsWithRef<"div"> {
  /** The product's lockup, usually a link home: `<Logo name="SolarLayout" size="lg" />`. */
  logo: ReactNode;
  /** A link at the other end of the top: "Help". */
  help?: ReactNode;
  /** The form. With Clerk, its `<SignIn />` or `<SignUp />`, which brings the page's title. */
  children: ReactNode;
  /** At the foot: "© 2026 Rensaar Private Limited". */
  legal?: ReactNode;
  /** Links at the other end of the foot: Privacy, Terms. */
  links?: ReactNode;
  /** An `AuthPanel`, beside the form from 1024px. */
  panel?: ReactNode;
}

/**
 * The page around signing in, signing up and checking a code. It has no title
 * of its own: the form brings it.
 */
export function AuthShell({
  logo,
  help,
  children,
  legal,
  links,
  panel,
  className,
  ...props
}: AuthShellProps) {
  return (
    <div
      className={cn(
        "grid min-h-dvh grid-cols-1 bg-default font-sans text-md text-default",
        panel && "desktop:grid-cols-2",
        className,
      )}
      {...props}
    >
      <main className="flex min-w-0 flex-col px-5 py-6 desktop:px-12 desktop:py-8">
        <div className="flex items-center justify-between gap-3 text-sm text-muted [&_a]:touch-area">
          {logo}
          {help}
        </div>
        <div className="mx-auto mb-auto w-full max-w-auth-form-width pt-8 pb-10 tablet:mt-auto tablet:pt-10">
          {children}
        </div>
        {legal || links ? (
          <div className="flex flex-wrap justify-between gap-2 text-sm text-muted [&_a]:touch-area">
            <span>{legal}</span>
            <span>{links}</span>
          </div>
        ) : null}
      </main>
      {panel}
    </div>
  );
}
