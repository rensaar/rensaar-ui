"use client";

import {
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
  cloneElement,
  useId,
} from "react";
import { Check } from "lucide-react";
import { component } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";
import { HintedButton } from "../../lib/hinted-button.tsx";
import type { HeadingLevel } from "../Heading/Heading.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Progress } from "../Progress/Progress.tsx";

export interface OnboardingTask {
  id: string;
  /** "Upload a site boundary". */
  title: string;
  /** How long it takes, honestly: "2 min". */
  estimate?: string;
  /** Set by the app when it sees the thing happen, never by a tick. */
  done?: boolean;
  /** What to do, while it is the current task. */
  description?: ReactNode;
  /** One primary button and one other, both `sm`, while it is the current task. */
  actions?: ReactNode;
  /** An empty link to its page, if it has one: `<a href="/team" />`, `<Link href="/team" />`. */
  link?: ReactElement<{ className?: string; children?: ReactNode }>;
}

export interface OnboardingChecklistProps extends Omit<
  ComponentPropsWithRef<"section">,
  "title"
> {
  /** "Get started with SolarLayout". */
  title: ReactNode;
  /** The title's heading level. Default 2. */
  titleLevel?: HeadingLevel;
  /** Five at most. The first that isn't done is the current one. */
  tasks: OnboardingTask[];
  /** Hides the card. Show a `SetupPill` in the top bar in its place. */
  onHide: () => void;
  /** In place of the title once every task is done. */
  finishedTitle?: ReactNode;
  /** Default "<done> of <total> done". */
  countLabel?: (done: number, total: number) => string;
  /** The bar's name. Default "Setup progress". */
  progressLabel?: string;
  /** Default "Hide checklist". */
  hideLabel?: string;
  /** Before a finished task's name, for screen readers. Default "Done:". */
  doneLabel?: string;
}

/**
 * Takes a new workspace to its first result, at the top of Home. Once it is
 * finished it says so: show that once, and leave it out from the next visit.
 */
export function OnboardingChecklist({
  title,
  titleLevel = 2,
  tasks,
  onHide,
  finishedTitle = "Setup is done",
  countLabel = (done, total) => `${String(done)} of ${String(total)} done`,
  progressLabel = "Setup progress",
  hideLabel = "Hide checklist",
  doneLabel = "Done:",
  className,
  ...props
}: OnboardingChecklistProps) {
  const id = useId();
  const Title = `h${String(titleLevel)}` as "h2";
  const done = tasks.filter((t) => t.done).length;
  const current = tasks.find((t) => !t.done);
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "w-full max-w-checklist-width overflow-hidden rounded-lg border border-elevated bg-surface font-sans text-md shadow-sm",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-3 pt-4 pr-4 pb-3 pl-5">
        <div className="flex items-center gap-2">
          <Title
            id={id}
            className="min-w-0 flex-1 text-lg font-semibold text-strong"
          >
            {current ? title : finishedTitle}
          </Title>
          <span role="status" className="text-sm text-muted tabular-nums">
            {countLabel(done, tasks.length)}
          </span>
          <HintedButton label={hideLabel} onClick={onHide} />
        </div>
        <Progress value={done} max={tasks.length} aria-label={progressLabel} />
      </div>
      <ol className="px-2 pb-2">
        {tasks.map((t) => {
          const isCurrent = t === current;
          const row = cn(
            "flex items-start gap-3 rounded-md p-3",
            isCurrent && "bg-subtle shadow-hairline",
            t.link &&
              !isCurrent &&
              "text-inherit no-underline hover:bg-state-hover",
          );
          const content = (
            <>
              <TaskMark
                state={t.done ? "done" : isCurrent ? "current" : "next"}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-start gap-3 leading-icon-lg">
                  <span
                    className={cn(
                      "min-w-0 flex-1",
                      t.done ? "text-muted" : "font-medium text-strong",
                    )}
                  >
                    {t.done ? (
                      <span className="sr-only">{doneLabel} </span>
                    ) : null}
                    {t.title}
                  </span>
                  {t.estimate && !t.done ? (
                    <span className="text-sm whitespace-nowrap text-muted">
                      {t.estimate}
                    </span>
                  ) : null}
                </span>
                {isCurrent && (t.description ?? t.actions) ? (
                  <span className="flex flex-col items-start gap-3">
                    {t.description ? (
                      <span className="text-muted">{t.description}</span>
                    ) : null}
                    {t.actions ? (
                      <span className="flex flex-wrap gap-2">{t.actions}</span>
                    ) : null}
                  </span>
                ) : null}
              </span>
            </>
          );
          return (
            <li key={t.id} aria-current={isCurrent ? "step" : undefined}>
              {t.link && !isCurrent ? (
                cloneElement(t.link, {
                  className: cn(row, t.link.props.className),
                  children: content,
                })
              ) : (
                <div className={row}>{content}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// The card's mark: a ring 1.5 thick on a 20 by 20 board, filled once done.
function TaskMark({ state }: { state: "done" | "current" | "next" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex size-icon-lg shrink-0 items-center justify-center rounded-full",
        state === "done" && "bg-success text-on-brand",
      )}
    >
      {state === "done" ? (
        <Icon icon={Check} size="sm" />
      ) : (
        <svg viewBox="0 0 20 20" fill="none" strokeWidth={1.5}>
          <circle
            cx="10"
            cy="10"
            r="9.25"
            className={state === "current" ? "stroke-brand" : "stroke-control"}
          />
        </svg>
      )}
    </span>
  );
}

export interface SetupPillProps extends ComponentPropsWithRef<"button"> {
  done: number;
  total: number;
  /** Default "Setup · <done> of <total>". */
  pillLabel?: (done: number, total: number) => string;
  /** Its name for screen readers. Default "Setup, <done> of <total> done. Show checklist". */
  "aria-label"?: string;
}

const RING = 2 * Math.PI * 8;

/** The hidden checklist, in the top bar. Click it to bring the card back. */
export function SetupPill({
  done,
  total,
  pillLabel = (d, t) => `Setup · ${String(d)} of ${String(t)}`,
  "aria-label":
    label = `Setup, ${String(done)} of ${String(total)} done. Show checklist`,
  className,
  ...props
}: SetupPillProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "relative inline-flex h-control-sm shrink-0 cursor-pointer touch-area items-center gap-2 rounded-full bg-brand-subtle pr-3 pl-2 font-sans text-sm font-medium whitespace-nowrap text-brand-text",
        className,
      )}
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        strokeWidth={component["progress-ring-stroke"]}
        className="size-icon-md -rotate-90"
      >
        <circle cx="10" cy="10" r="8" className="stroke-brand-border" />
        <circle
          cx="10"
          cy="10"
          r="8"
          strokeLinecap="round"
          strokeDasharray={`${String(
            total > 0 ? (done / total) * RING : 0,
          )} ${String(RING)}`}
          className="stroke-brand"
        />
      </svg>
      {pillLabel(done, total)}
    </button>
  );
}
