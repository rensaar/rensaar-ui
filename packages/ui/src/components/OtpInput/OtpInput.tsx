"use client";

import {
  type ClipboardEvent,
  type ComponentPropsWithRef,
  Fragment,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "../../lib/cn.ts";
import { useTypedEarly } from "../../lib/use-typed-early.ts";
import { FieldError } from "../Field/FieldMessage.tsx";
import { joinIds } from "../Field/field-context.ts";
import { fieldClasses } from "../Input/control-classes.ts";
import { Spinner } from "../Spinner/Spinner.tsx";

export interface OtpInputProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "defaultValue" | "onChange"
> {
  /** The digits so far, for a controlled field. */
  value?: string;
  /** Called as the person types. Not when a wrong code clears the boxes. */
  onValueChange?: (value: string) => void;
  /** Called with the code as soon as it is whole. Check it here. */
  onComplete?: (code: string) => void;
  /** The code is being checked: a spinner, and no typing. */
  checking?: boolean;
  /**
   * What to do about a wrong code. Setting it clears the boxes and puts the
   * focus back in the first one. So does the end of `checking` while it is
   * set, so a second wrong code with the same message starts again too.
   */
  error?: ReactNode;
  disabled?: boolean;
  /** Put the focus in the first box at once. Only on a screen that is all about the code. */
  autoFocus?: boolean;
  /** In a form, the code is sent under this name. */
  name?: string;
  /** Names the group. Default "Verification code". */
  "aria-label"?: string;
  /** Each box's name. Default "Digit 3 of 6". */
  digitLabel?: (digit: number, of: number) => string;
  /** The spinner's name. Default "Checking the code". */
  checkingLabel?: string;
}

const LENGTH = 6;
const boxes = Array.from({ length: LENGTH }, (_, index) => index);

/**
 * Six boxes for a code sent by email or SMS. Typing moves on, Backspace moves
 * back, and pasting or the phone's own suggestion fills them all. The code is
 * sent on the sixth digit, with no button to press.
 */
export function OtpInput({
  value,
  onValueChange,
  onComplete,
  checking = false,
  error,
  disabled,
  autoFocus,
  name,
  "aria-label": label = "Verification code",
  "aria-describedby": describedBy,
  digitLabel = (digit, of) => `Digit ${String(digit)} of ${String(of)}`,
  checkingLabel = "Checking the code",
  className,
  ...props
}: OtpInputProps) {
  const errorId = useId();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  // A box can be empty between two that aren't, so keep a place for each.
  const [digits, setDigits] = useState<string[]>(() =>
    boxes.map((i) => value?.[i] ?? ""),
  );
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    if (value !== undefined && value !== digits.join(""))
      setDigits(boxes.map((i) => value[i] ?? ""));
  }

  const focus = (index: number) => {
    inputs.current[Math.min(Math.max(index, 0), LENGTH - 1)]?.focus();
  };
  // Told once the boxes hold it, so that sending the form sends all of it.
  const whole = useRef<string>(undefined);
  useEffect(() => {
    const code = whole.current;
    if (code === undefined || code !== digits.join("")) return;
    whole.current = undefined;
    onComplete?.(code);
  });
  const change = (next: string[]) => {
    const code = next.join("");
    setDigits(next);
    setSeen(value === undefined ? undefined : code);
    onValueChange?.(code);
    if (code.length === LENGTH && code !== digits.join(""))
      whole.current = code;
  };
  // Typing doesn't move on before React runs, so the first box may hold it all.
  const { id: firstId } = useTypedEarly(undefined, () => {
    fill(inputs.current.map((box) => box?.value ?? "").join(""), 0);
  });
  /** Puts digits in from a box on. A whole code starts at the first. */
  const fill = (text: string, from: number) => {
    const typed = text.replace(/\D/g, "").slice(0, LENGTH);
    if (typed === "") return;
    const start = typed.length === LENGTH ? 0 : from;
    const next = [...digits];
    Array.from(typed).forEach((digit, i) => {
      if (start + i < LENGTH) next[start + i] = digit;
    });
    change(next);
    // Unless the person has gone on to something else.
    if (inputs.current.some((box) => box === document.activeElement))
      focus(start + typed.length);
  };

  // A wrong code starts again: a new error, or a check that ends with one.
  const before = useRef({ error, checking });
  useEffect(() => {
    const { error: last, checking: was } = before.current;
    before.current = { error, checking };
    if (!error || checking || (error === last && !was)) return;
    setDigits(boxes.map(() => ""));
    inputs.current[0]?.focus();
  }, [error, checking]);

  function handleKeys(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key === "ArrowLeft") focus(index - 1);
    else if (event.key === "ArrowRight") focus(index + 1);
    else if (event.key === "Backspace" && !digits[index] && !checking) {
      const next = [...digits];
      if (index > 0) next[index - 1] = "";
      change(next);
      focus(index - 1);
    } else return;
    event.preventDefault();
  }

  return (
    <div className={cn("grid gap-3 font-sans", className)} {...props}>
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label={label}
          aria-describedby={joinIds(describedBy, error ? errorId : undefined)}
          className="inline-flex items-center gap-1 tablet:gap-2"
        >
          {boxes.map((index) => (
            <Fragment key={index}>
              {index === LENGTH / 2 ? (
                <span
                  aria-hidden="true"
                  className="h-canvas-line-weight w-2 rounded-full bg-rule-strong"
                />
              ) : null}
              <input
                id={index === 0 ? firstId : undefined}
                ref={(el) => {
                  inputs.current[index] = el;
                }}
                // Not limited to one character: a phone puts the whole code in the first.
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                autoFocus={autoFocus && index === 0}
                aria-label={digitLabel(index + 1, LENGTH)}
                aria-invalid={error ? true : undefined}
                disabled={disabled}
                readOnly={checking}
                value={digits[index]}
                onFocus={(event) => {
                  event.target.select();
                }}
                onChange={(event) => {
                  const typed = event.target.value;
                  const old = digits[index] ?? "";
                  if (typed === "") {
                    const next = [...digits];
                    next[index] = "";
                    change(next);
                  } else if (typed.length === 2 && old)
                    // Typed beside the old digit, in place of it.
                    fill(typed.replace(old, ""), index);
                  else fill(typed, index);
                }}
                onPaste={(event: ClipboardEvent) => {
                  event.preventDefault();
                  if (!checking)
                    fill(event.clipboardData.getData("text"), index);
                }}
                onKeyDown={(event) => {
                  handleKeys(event, index);
                }}
                className={cn(
                  fieldClasses,
                  "h-otp-cell-height w-otp-cell-width px-0 text-center text-2xl leading-none font-semibold tabular-nums",
                )}
              />
            </Fragment>
          ))}
        </div>
        {checking ? <Spinner label={checkingLabel} /> : null}
      </div>
      {error ? (
        <FieldError id={errorId} role="alert">
          {error}
        </FieldError>
      ) : null}
      {name ? (
        <input
          type="hidden"
          name={name}
          value={digits.join("")}
          disabled={disabled}
        />
      ) : null}
    </div>
  );
}

export interface OtpResendProps extends Omit<
  ComponentPropsWithRef<"p">,
  "children"
> {
  onResend: () => void;
  /** How long to wait before another code can be sent. Default 60. */
  seconds?: number;
  /** Default "Didn’t get it?". */
  question?: ReactNode;
  /** Default "Send a new code". */
  resendLabel?: string;
  /** Default "Send a new code in 0:42". */
  waitLabel?: (time: string) => string;
}

/**
 * "Didn’t get it? Send a new code": plain words while people wait, then a
 * button. The wait starts as it appears, and again on each new code.
 */
export function OtpResend({
  onResend,
  seconds = 60,
  question = "Didn’t get it?",
  resendLabel = "Send a new code",
  waitLabel = (time) => `Send a new code in ${time}`,
  className,
  ...props
}: OtpResendProps) {
  const [left, setLeft] = useState(seconds);
  const [round, setRound] = useState(0);
  const wait = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    // The button has gone; its place takes the focus.
    if (round > 0) wait.current?.focus();
  }, [round]);
  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    setLeft(seconds);
    // Against the clock: a background tab's timers are slow.
    const timer = setInterval(() => {
      const rest = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(rest);
      if (rest === 0) clearInterval(timer);
    }, 1000);
    return () => {
      clearInterval(timer);
    };
  }, [seconds, round]);
  const time = `${String(Math.floor(left / 60))}:${String(left % 60).padStart(2, "0")}`;
  return (
    <p className={cn("font-sans text-sm text-muted", className)} {...props}>
      {question}{" "}
      {left > 0 ? (
        <span ref={wait} tabIndex={-1} className="rounded-xs tabular-nums">
          {waitLabel(time)}
        </span>
      ) : (
        <button
          type="button"
          onClick={() => {
            setLeft(seconds);
            setRound(round + 1);
            onResend();
          }}
          className="cursor-pointer rounded-xs text-brand-text underline-offset-link touch-area hover:underline"
        >
          {resendLabel}
        </button>
      )}
    </p>
  );
}
