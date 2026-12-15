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
  /** The steps, in order: three to five. */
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
  done: "bg-brand text-on-brand shadow-button-primary",
  current: "bg-surface-raised text-brand-text shadow-step-current",
  upcoming: "bg-surface-raised text-muted shadow-button-secondary",
};

/**
 * Where someone is in a task of three to five screens in a fixed order. Done
 * steps show a check and can be gone back to; the current one has a halo. On
 * a phone only the current step keeps its label on screen.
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
      className={cn("flex items-center gap-3 font-sans text-sm", className)}
      {...props}
    >
      {steps.map((step, index) => {
        const state: State =
          index < current ? "done" : index === current ? "current" : "upcoming";
        const last = index === steps.length - 1;
        const content = (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "flex size-step-size shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                MARKER[state],
              )}
            >
              {state === "done" ? <Icon icon={Check} size="xs" /> : index + 1}
            </span>
            <span
              className={cn(
                "whitespace-nowrap",
                state === "current"
                  ? "font-medium text-strong"
                  : "sr-only tablet:not-sr-only",
              )}
            >
              {step.label}
              {state === "done" ? (
                <span className="sr-only">{doneLabel}</span>
              ) : null}
              {step.hint ? (
                <span className="block text-xs font-regular text-muted">
                  {step.hint}
                </span>
              ) : null}
            </span>
          </>
        );
        const back = state === "done" && (step.href ?? onStepSelect);
        const rowClasses = "flex items-center gap-2 text-muted";
        const linkClasses = cn(
          rowClasses,
          "cursor-pointer rounded-sm text-left no-underline hover:text-strong touch-area",
        );
        return (
          <li
            key={index}
            aria-current={state === "current" ? "step" : undefined}
            className={cn(
              "flex min-w-0 items-center gap-3",
              last ? "flex-none" : "flex-1",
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
                className={linkClasses}
                onClick={() => onStepSelect?.(index)}
              >
                {content}
              </button>
            ) : (
              <span className={rowClasses}>{content}</span>
            )}
            {last ? null : (
              <span
                aria-hidden="true"
                className={cn(
                  "h-px min-w-2 flex-1 tablet:min-w-6",
                  state === "done" ? "bg-brand" : "bg-rule-strong",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
