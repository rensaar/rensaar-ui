import type { ComponentPropsWithRef, ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

export interface StepperStep {
  /** One or two words: "Boundary". */
  label: ReactNode;
  /** A short line under the label, such as "Optional". */
  hint?: ReactNode;
  /** Where a done or open step links to. */
  href?: string;
  /**
   * The step's state, when the app knows more than its place in the order:
   * after going back, later steps can still be done.
   *
   * - `done`: finished. It shows a check and can be chosen.
   * - `current`: the step someone is on.
   * - `open`: not finished, but can be chosen. Its circle is solid.
   * - `locked`: can't be chosen yet. Its circle is dashed.
   *
   * Without it, steps before the current one are done and steps after it are
   * locked.
   */
  state?: "done" | "current" | "open" | "locked";
}

export interface StepperProps extends Omit<
  ComponentPropsWithRef<"ol">,
  "children"
> {
  /** Names the task for screen readers, as a landmark: "New project". */
  "aria-label": string;
  /** The steps, in order: three to five. */
  steps: readonly StepperStep[];
  /**
   * The index of the step someone is on. It shows as current whatever `state`
   * it has. Leave it out when a step has the state `current`.
   */
  current?: number;
  /**
   * Called when someone chooses a done or open step. These steps are buttons
   * when you pass this and links when a step has an `href`.
   */
  onStepSelect?: (index: number) => void;
  /** Read after a done step's label. Default ", done". */
  doneLabel?: string;
  /** Read after an open step's label, such as ", not started". */
  openLabel?: string;
  /**
   * Read after a locked step's label. Say why it is locked: ", locked until
   * the steps before it are done".
   */
  lockedLabel?: string;
}

type State = NonNullable<StepperStep["state"]>;

const MARKER: Record<State, string> = {
  done: "bg-brand text-on-brand shadow-button-primary",
  current: "bg-surface-raised text-brand-text shadow-step-current",
  open: "bg-surface-raised text-muted shadow-button-secondary",
  // Told apart by shape, so that a phone with no hover shows it too.
  locked: "border border-dashed border-strong text-muted",
};

/**
 * Where someone is in a task of three to five screens in a fixed order. Done
 * steps show a check and can be gone back to; the current one has a halo. On
 * a phone only the current step keeps its label on screen, on a line of its
 * own below the circles. Give the steps a `state` when someone who goes back
 * keeps what they finished.
 */
export function Stepper({
  steps,
  current,
  onStepSelect,
  doneLabel = ", done",
  openLabel,
  lockedLabel,
  "aria-label": label,
  className,
  ...props
}: StepperProps) {
  const currentIndex =
    current ?? steps.findIndex((step) => step.state === "current");
  const spoken: Partial<Record<State, string>> = {
    done: doneLabel,
    open: openLabel,
    locked: lockedLabel,
  };
  const currentStep = steps[currentIndex];
  return (
    <nav
      aria-label={label}
      className={cn("relative font-sans text-sm", className)}
    >
      <ol className="flex items-center gap-3" {...props}>
        {steps.map((step, index) => {
          const byOrder: State = index < currentIndex ? "done" : "locked";
          // Only one step is current, so a second one falls back to its place.
          const state: State =
            index === currentIndex
              ? "current"
              : step.state === undefined || step.state === "current"
                ? byOrder
                : step.state;
          const last = index === steps.length - 1;
          const content = (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-step-size shrink-0 items-center justify-center rounded-full text-sm font-semibold tablet:text-xs tabular-nums",
                  MARKER[state],
                )}
              >
                {state === "done" ? <Icon icon={Check} size="sm" /> : index + 1}
              </span>
              <span
                className={cn(
                  "whitespace-nowrap",
                  state === "current"
                    ? "absolute bottom-0 left-0 font-medium text-strong tablet:static"
                    : "sr-only group-hover/step:text-strong group-hover/step:underline group-hover/step:underline-offset-link tablet:not-sr-only",
                )}
              >
                {step.label}
                {spoken[state] ? (
                  <span className="sr-only">{spoken[state]}</span>
                ) : null}
                {step.hint ? (
                  <span className="block text-xs font-regular text-muted">
                    {step.hint}
                  </span>
                ) : null}
              </span>
            </>
          );
          const choosable =
            (state === "done" || state === "open") &&
            (step.href ?? onStepSelect);
          const rowClasses = "flex items-center gap-2 text-muted";
          const linkClasses = cn(
            rowClasses,
            "group/step cursor-pointer rounded-sm text-left no-underline touch-area",
          );
          return (
            <li
              key={index}
              aria-current={state === "current" ? "step" : undefined}
              aria-disabled={state === "locked" || undefined}
              className={cn(
                "flex min-w-0 items-center gap-3",
                last ? "flex-none" : "flex-1",
              )}
            >
              {choosable && step.href ? (
                <a
                  href={step.href}
                  className={linkClasses}
                  onClick={() => onStepSelect?.(index)}
                >
                  {content}
                </a>
              ) : choosable ? (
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
      {/* The room the current label takes below the circles on a phone. */}
      {currentStep ? (
        <span aria-hidden="true" className="mt-2 block tablet:hidden">
          &nbsp;
          {currentStep.hint ? (
            <span className="block text-xs">&nbsp;</span>
          ) : null}
        </span>
      ) : null}
    </nav>
  );
}
