import type { ComponentPropsWithRef, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { EmptyIcon } from "../EmptyState/EmptyIcon.tsx";
import type { HeadingLevel } from "../Heading/Heading.tsx";

export type SystemPageProps = Omit<ComponentPropsWithRef<"div">, "title"> & {
  /** Over the title, in mono: "404", "No access", "Offline". */
  code: ReactNode;
  /** What happened, in the product's words: "This page isn't on the map". */
  title: ReactNode;
  /** The title's heading level. Default 1. */
  titleLevel?: HeadingLevel;
  /** One or two sentences: why, and what to do. */
  children: ReactNode;
  /** One primary button, and at most one secondary. */
  actions?: ReactNode;
  /** Small facts in mono: a reference and the time, who is signed in. */
  meta?: ReactNode;
  /** Plain links under everything: "Contact support". */
  links?: ReactNode;
} & (
    | {
        /** An illustration, such as `<NoResultsArt />`. */
        art: ReactNode;
        icon?: undefined;
      }
    | {
        /** An icon on a tile, in place of an illustration. */
        icon: LucideIcon;
        art?: undefined;
      }
  );

/**
 * A whole page that says why there is nothing else: not found, our error, no
 * access, offline. It fills the screen. Inside the app, keep the shell around
 * it and pass `className="min-h-full"`.
 */
export function SystemPage({
  art,
  icon,
  code,
  title,
  titleLevel = 1,
  children,
  actions,
  meta,
  links,
  className,
  ...props
}: SystemPageProps) {
  const Title = `h${String(titleLevel)}` as "h1";
  return (
    <div
      className={cn(
        "grid min-h-dvh place-items-center bg-default px-5 py-10 text-center font-sans text-md text-muted",
        className,
      )}
      {...props}
    >
      <div className="flex w-full max-w-auth-form-width flex-col items-center gap-4">
        {icon ? (
          <EmptyIcon icon={icon} />
        ) : (
          <div className="w-empty-art-width">{art}</div>
        )}
        <p
          className="font-mono text-sm leading-none font-semibold text-brand-text"
          style={{ letterSpacing: "0.04em" }}
        >
          {code}
        </p>
        <Title className="text-3xl font-semibold tracking-tight text-balance text-strong">
          {title}
        </Title>
        <p>{children}</p>
        {actions ? (
          <div className="flex flex-wrap justify-center gap-2">{actions}</div>
        ) : null}
        {meta ? (
          <div className="font-mono text-xs [&_a]:touch-area">{meta}</div>
        ) : null}
        {links ? (
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm [&_a]:touch-area">
            {links}
          </div>
        ) : null}
      </div>
    </div>
  );
}
