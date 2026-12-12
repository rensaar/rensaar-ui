import type { ComponentPropsWithRef, ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

export interface StepperStep {
  /** One or two words: "Boundary". */
  label: ReactNode;
  /** A short line under the label, such as "Optional". */
  hint?: ReactNode;
  /** Where a done step links back to. */
  href?: string;
}

export interface StepperProps extends Omit<
  ComponentPropsWithRef<"ol">,
  "children"
> {
  /** Names the task for screen readers: "New project". */
  "aria-label": string;
  /** The steps, in order: three to six. */
  steps: readonly StepperStep[];
  /** The index of the step someone is on. Steps before it are done. */
  current: number;
  /**
   * Called when someone chooses a done step to go back to it. Done steps are
   * buttons when you pass this and links when a step has an `href`.
   */
  onStepSelect?: (index: number) => void;
  /** Read after a done step's label. Default ", done". */
  doneLabel?: string;
}

type State = "done" | "current" | "upcoming";

const MARKER: Record<State, string> = {
  done: "border-accent text-accent",
  current: "border-accent bg-accent text-bg",
  upcoming: "border-control text-muted",
};

/**
 * `.stepper`: where someone is in a task of several screens in a fixed order.
 * Each step is a `step-marker-size` square like a page button, joined to the
 * next by a hairline. The current step is filled `accent` with its number in
 * `bg`; done steps keep an accent edge, an accent tick and an accent line;
 * steps to come are muted inside a control edge. Below 600px only the
 * current step keeps its label on screen.
 */
export function Stepper({
  steps,
  current,
  onStepSelect,
  doneLabel = ", done",
  className,
  ...props
}: StepperProps) {
  return (
    <ol
      className={cn("m-0 flex list-none items-start p-0", className)}
      {...props}
    >
      {steps.map((step, index) => {
        const state: State =
          index < current ? "done" : index === current ? "current" : "upcoming";
        const last = index === steps.length - 1;
        const content = (
          <>
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-step-marker-size shrink-0 place-items-center border font-dense text-body-sm tabular-nums",
                  MARKER[state],
                )}
              >
                {state === "done" ? (
                  <Icon icon={Check} size="button" />
                ) : (
                  index + 1
                )}
              </span>
              {last ? null : (
                <span
                  aria-hidden="true"
                  className={cn(
                    "mr-2 h-px flex-1",
                    state === "done" ? "bg-accent" : "bg-divider",
                  )}
                />
              )}
            </span>
            <span
              className={cn(
                "block pr-2 font-body text-label-step",
                state === "upcoming" ? "text-muted" : "text-ink",
                state === "current" ? "" : "sr-only tablet:not-sr-only",
              )}
            >
              {step.label}
              {state === "done" ? (
                <span className="sr-only">{doneLabel}</span>
              ) : null}
              {step.hint ? (
                <span className="block font-body text-hint text-muted">
                  {step.hint}
                </span>
              ) : null}
            </span>
          </>
        );
        const back = state === "done" && (step.href ?? onStepSelect);
        const linkClasses =
          "group flex flex-col gap-2 text-left no-underline text-inherit hover:[&>span:last-child]:text-accent pointer-coarse:min-h-touch";
        return (
          <li
            key={index}
            aria-current={state === "current" ? "step" : undefined}
            className={cn(
              "flex min-w-0 flex-col gap-2",
              last ? "flex-none" : "flex-1",
              state === "current" && !last && "grow-2 tablet:grow",
            )}
          >
            {back && step.href ? (
              <a
                href={step.href}
                className={linkClasses}
                onClick={() => onStepSelect?.(index)}
              >
                {content}
              </a>
            ) : back ? (
              <button
                type="button"
                className={cn(
                  linkClasses,
                  "cursor-pointer border-0 bg-transparent p-0",
                )}
                onClick={() => onStepSelect?.(index)}
              >
                {content}
              </button>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ol>
  );
}
