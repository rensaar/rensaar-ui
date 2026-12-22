import type { ComponentPropsWithRef, ReactNode } from "react";
import { CircleAlert, Clock, type LucideIcon, Sparkles, X } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";

const tones = {
  brand: {
    icon: Sparkles,
    ink: undefined,
    bar: "bg-brand text-on-brand [&_a:focus-visible]:outline-current [&_button:focus-visible]:outline-current",
  },
  warning: {
    icon: Clock,
    ink: "text-warning",
    bar: "border-b border-warning-border bg-warning-subtle text-default",
  },
  danger: {
    icon: CircleAlert,
    ink: "text-danger",
    bar: "border-b border-danger-border bg-danger-subtle text-default",
  },
} as const;

interface BannerBaseProps extends ComponentPropsWithRef<"div"> {
  /** One sentence: what happens and when. News may hold one link. */
  children: ReactNode;
  /** Default: one that fits the tone. */
  icon?: LucideIcon;
  /** At most one, a secondary Button: `<Button size="sm">Choose a plan</Button>`. Under the text on a phone. */
  action?: ReactNode;
}

export type BannerProps = BannerBaseProps &
  (
    | {
        /** `brand` for news. */
        tone?: "brand";
        /** Shows a dismiss button. For news only. */
        onDismiss?: () => void;
        /** The dismiss button's name. Default "Dismiss". */
        dismissLabel?: string;
      }
    | {
        /** `warning` for something that will happen, `danger` for something that already blocks people. */
        tone: "warning" | "danger";
        onDismiss?: undefined;
        dismissLabel?: undefined;
      }
  );

/**
 * A full-width message across the top of the app, above the top bar, about
 * the whole account or product. One at a time, the most urgent first. For a
 * message about one page or section use an `Alert`.
 */
export function Banner({
  tone = "brand",
  icon,
  action,
  onDismiss,
  dismissLabel = "Dismiss",
  className,
  children,
  ...props
}: BannerProps) {
  const t = tones[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "region"}
      aria-label={tone === "danger" ? undefined : "Announcement"}
      {...props}
      className={cn(
        "flex flex-wrap items-center gap-3 px-6 py-2.5 font-sans text-md",
        // `:where` keeps this weaker than a class, so a Button that is a link
        // keeps its own look.
        "[&_a]:touch-area [:where(&)_a]:font-medium [:where(&)_a]:text-inherit [:where(&)_a]:underline",
        t.bar,
        className,
      )}
    >
      <Icon icon={icon ?? t.icon} className={cn("shrink-0", t.ink)} />
      <div className="min-w-0 flex-1 basis-2/3 tablet:basis-1/2">
        {children}
      </div>
      {action}
      {onDismiss ? (
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label={dismissLabel}
          onClick={onDismiss}
          className="text-inherit hover:text-inherit"
        >
          <Icon icon={X} />
        </Button>
      ) : null}
    </div>
  );
}
