import type { ComponentPropsWithRef, ReactNode } from "react";
import {
  Info,
  Link2,
  type LucideIcon,
  OctagonAlert,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

export type ShapeProblemKind =
  "defect" | "to-check" | "repair" | "match" | "note";

const KINDS: Record<ShapeProblemKind, { icon: LucideIcon; ink: string }> = {
  defect: { icon: OctagonAlert, ink: "text-danger" },
  "to-check": { icon: TriangleAlert, ink: "text-warning" },
  repair: { icon: Wrench, ink: "text-muted" },
  match: { icon: Link2, ink: "text-warning" },
  note: { icon: Info, ink: "text-muted" },
};

export interface ShapeProblemProps extends Omit<
  ComponentPropsWithRef<"div">,
  "title"
> {
  kind: ShapeProblemKind;
  /** The problem in a few words: "The boundary is open." Leave it out when the sentence says it all. */
  title?: string;
  /** What and how far, in a sentence. */
  children?: ReactNode;
  /** A choice to make before acting, such as which part to keep. */
  choice?: ReactNode;
  /** Small buttons: Show, the fix, then Leave out. */
  actions?: ReactNode;
}

/**
 * One thing to look at on a shape: what is wrong or was changed, and what to
 * do about it. Only the icon takes the status colour; the words carry it all.
 */
export function ShapeProblem({
  kind,
  title,
  children,
  choice,
  actions,
  className,
  ...props
}: ShapeProblemProps) {
  const { icon, ink } = KINDS[kind];
  return (
    <div
      className={cn(
        "flex gap-2 rounded-sm bg-subtle px-3 py-2.5 font-sans text-sm text-default",
        className,
      )}
      {...props}
    >
      <Icon icon={icon} className={cn("mt-0.5 shrink-0", ink)} />
      <div className="grid min-w-0 flex-1 gap-2">
        <p>
          {title ? (
            <>
              <b className="font-semibold text-strong">{title}</b>{" "}
            </>
          ) : null}
          {children}
        </p>
        {choice}
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}
