import type { ComponentPropsWithRef, ReactNode } from "react";
import {
  CircleCheck,
  CircleDashed,
  FileText,
  type LucideIcon,
  Minus,
  TriangleAlert,
  X,
} from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { HintedButton } from "../../lib/hinted-button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Progress } from "../Progress/Progress.tsx";

export interface JobStep {
  /** "Render sheets". */
  label: string;
  state: "done" | "active" | "waiting";
  /** How long it took, or how far it is: "3 s", "3 of 8". */
  detail?: ReactNode;
}

const STATUS = {
  running: { icon: FileText, tile: "bg-brand-subtle text-brand-text" },
  done: { icon: CircleCheck, tile: "bg-success-subtle text-success-text" },
  failed: { icon: TriangleAlert, tile: "bg-danger-subtle text-danger-text" },
} as const;

export interface JobProgressProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "title"
> {
  status: keyof typeof STATUS;
  /** "Exporting layout PDF", "Layout PDF is ready", "Export failed". */
  title: string;
  /**
   * Running: the step and the time left. Done: what was made. Failed: the
   * reason in plain words and what to do, never "Something went wrong".
   */
  description?: ReactNode;
  /** What the job makes. Default: a document while running, a tick or a warning after. */
  icon?: LucideIcon;
  /** How far along, from 0 to 100. Shown while it runs. */
  value?: number;
  /** Names the bar. Default: the title. */
  progressLabel?: string;
  /** Shown while it runs. */
  steps?: JobStep[];
  /** Cancel; or Open and Download; or Show on canvas and Try again. */
  actions?: ReactNode;
  /** Move a running job to the status bar. */
  onMinimise?: () => void;
  /** Close a finished one. */
  onDismiss?: () => void;
  /** Default "Minimise". */
  minimiseLabel?: string;
  /** Default "Dismiss". */
  dismissLabel?: string;
}

/**
 * Long work, such as an export, that people can leave and come back to. Screen
 * readers hear its title politely, and a failure at once.
 */
export function JobProgress({
  status,
  title,
  description,
  icon,
  value,
  progressLabel = title,
  steps,
  actions,
  onMinimise,
  onDismiss,
  minimiseLabel = "Minimise",
  dismissLabel = "Dismiss",
  className,
  ...props
}: JobProgressProps) {
  const running = status === "running";
  const onCorner = running ? onMinimise : onDismiss;
  return (
    <div
      className={cn(
        "grid w-full max-w-toast-width gap-3 rounded-lg border border-elevated bg-surface-overlay p-4 font-sans text-md text-default shadow-lg",
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "grid size-file-icon-tile shrink-0 place-items-center rounded-sm",
            STATUS[status].tile,
          )}
        >
          <Icon icon={icon ?? STATUS[status].icon} />
        </span>
        <div
          role={status === "failed" ? "alert" : "status"}
          className="min-w-0 flex-1"
        >
          <p className="font-semibold text-strong">{title}</p>
          {description ? (
            <p
              // The time left changes all the time: not worth saying each time.
              aria-live={running ? "off" : undefined}
              className="text-sm leading-md text-muted tabular-nums"
            >
              {description}
            </p>
          ) : null}
        </div>
        {/* One button, so it keeps the focus when the job finishes. */}
        {onCorner ? (
          <HintedButton
            icon={running ? Minus : X}
            label={running ? minimiseLabel : dismissLabel}
            onClick={onCorner}
          />
        ) : null}
      </div>
      {running && value !== undefined ? (
        <Progress value={value} aria-label={progressLabel} />
      ) : null}
      {running && steps?.length ? (
        <ul className="grid gap-2 text-sm leading-md">
          {steps.map((step) => (
            <li
              key={step.label}
              aria-current={step.state === "active" ? "step" : undefined}
              className={cn(
                "flex items-center gap-2",
                step.state === "done" && "text-default",
                step.state === "active" && "font-medium text-strong",
                step.state === "waiting" && "text-muted",
              )}
            >
              {step.state === "active" ? (
                <span
                  aria-hidden="true"
                  className="size-icon-sm shrink-0 animate-spinner spinner-track motion-reduce:animation-reduced"
                />
              ) : (
                <Icon
                  icon={step.state === "done" ? CircleCheck : CircleDashed}
                  size="sm"
                  label={step.state === "done" ? "Done" : undefined}
                  className={step.state === "done" ? "text-success" : undefined}
                />
              )}
              {step.label}
              {step.detail === undefined ? null : (
                <span className="ml-auto font-regular text-muted tabular-nums">
                  {step.detail}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {actions ? (
        <div className="flex flex-wrap justify-end gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
