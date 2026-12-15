"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Check, Pencil, X } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { useEscapeToClose } from "../../lib/use-escape-to-close.ts";
import { touchQuery } from "../../lib/media.ts";
import { useMedia } from "../../lib/use-media.ts";
import { Button } from "../Button/Button.tsx";
import { FieldError } from "../Field/FieldMessage.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Input } from "../Input/Input.tsx";
import { InputAddon, InputGroup } from "../Input/InputGroup.tsx";

export interface InlineEditProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "onChange"
> {
  /** What it changes, with the value it shows: "Rename Pavagada Phase 2", "Change the tilt, 18°". */
  editLabel: string;
  /** The field's name: "Project name". */
  label: string;
  value: string;
  /**
   * Saves the new value. While its promise runs the field says "Saving". If it
   * returns or resolves with a text, that is what went wrong: the field stays
   * open with it as the message.
   */
  onSave: (value: string) => unknown;
  /** Checks the value first: what to fix, or nothing. */
  validate?: (value: string) => string | undefined;
  /** How the value reads at rest, when it isn't just the text: "18°". */
  children?: ReactNode;
  /** `title` for a page's title. Default `md`, for lists and tables. */
  size?: "md" | "title";
  /** At rest, the value is a heading of this level. */
  headingLevel?: 1 | 2 | 3;
  /** A unit, beside the field. */
  unit?: ReactNode;
  /** The keyboard a phone shows. */
  inputMode?: "text" | "numeric" | "decimal";
  /** ✓ and × beside the field. Default: for titles, and on touch. */
  buttons?: boolean;
  saveLabel?: string;
  cancelLabel?: string;
  savingLabel?: string;
  savedLabel?: string;
  /** Shown when `onSave` fails without saying why. */
  failedLabel?: string;
}

type State = "rest" | "editing" | "saving" | "saved";

/**
 * Changes one value where it is shown. Click it, or press Enter or F2, and it
 * becomes a field: Enter or leaving it saves, Escape doesn't. Only for a value
 * that changes nothing else; a change with consequences goes through an
 * `Inspector` or a `Dialog`.
 */
export function InlineEdit({
  editLabel,
  label,
  value,
  onSave,
  validate,
  children,
  size = "md",
  headingLevel,
  unit,
  inputMode,
  buttons,
  saveLabel = "Save",
  cancelLabel = "Cancel",
  savingLabel = "Saving",
  savedLabel = "Saved",
  failedLabel = "It wasn’t saved. Try again.",
  className,
  ...props
}: InlineEditProps) {
  const touch = useMedia(touchQuery);
  const errorId = useId();
  const [state, setState] = useState<State>("rest");
  const [text, setText] = useState(value);
  const [error, setError] = useState<string>();
  const box = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  const editing = state === "editing" || state === "saving";
  const withButtons = buttons ?? (size === "title" || touch);

  const opened = useRef(false);
  useEffect(() => {
    if (editing && !opened.current) {
      input.current?.focus();
      input.current?.select();
    }
    if (!editing && refocus.current) {
      refocus.current = false;
      button.current?.focus();
    }
    opened.current = editing;
  }, [editing]);
  useEffect(() => {
    if (state !== "saved") return;
    const timer = setTimeout(() => {
      setState("rest");
    }, 2000);
    return () => {
      clearTimeout(timer);
    };
  }, [state]);

  const edit = () => {
    setText(value);
    setError(undefined);
    setState("editing");
  };
  const close = (next: State, focus: boolean) => {
    refocus.current = focus;
    setState(next);
  };
  // Escape cancels the edit, not the dialog around it as well.
  useEscapeToClose(
    state === "editing",
    () => {
      close("rest", true);
    },
    box,
  );
  /** `focus`: the person is still here, not on their way elsewhere. */
  const save = async (focus: boolean) => {
    if (state !== "editing") return;
    // The Save button goes while it saves; the field stays.
    if (focus) input.current?.focus();
    const next = text.trim();
    if (next === value) {
      close("rest", focus);
      return;
    }
    const wrong = validate?.(next);
    if (wrong) {
      setError(wrong);
      return;
    }
    setError(undefined);
    setState("saving");
    let failed: string | undefined;
    try {
      const answer = await onSave(next);
      if (typeof answer === "string") failed = answer;
    } catch {
      failed = failedLabel;
    }
    if (failed) {
      setError(failed);
      setState("editing");
    } else {
      // They may have moved on while it was saving.
      close(
        "saved",
        focus && box.current?.contains(document.activeElement) === true,
      );
    }
  };

  const field = (
    <Input
      ref={input}
      size={size === "title" ? "md" : "sm"}
      inputMode={inputMode}
      aria-label={label}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      readOnly={state === "saving"}
      value={text}
      onChange={(event) => {
        setText(event.target.value);
      }}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Enter") {
          event.preventDefault();
          void save(true);
        }
      }}
      className={cn(
        "min-w-0 flex-1",
        size === "title" && "h-control-lg px-2 text-2xl font-semibold",
        unit !== undefined && "tabular-nums",
      )}
    />
  );
  const Heading = headingLevel
    ? (`h${String(headingLevel)}` as "h2")
    : undefined;
  const rest = (
    <button
      ref={button}
      type="button"
      aria-label={editLabel}
      onClick={edit}
      onKeyDown={(event) => {
        if (event.key !== "F2") return;
        event.preventDefault();
        edit();
      }}
      className={cn(
        "group/inline -my-1 inline-flex max-w-full cursor-text items-center gap-1 rounded-xs px-1.5 py-1 text-left hover:bg-state-hover touch-area",
        size === "title" && "text-2xl font-semibold text-strong",
      )}
    >
      <span className="min-w-0 truncate">{children ?? value}</span>
      <Icon
        icon={Pencil}
        size="sm"
        className="shrink-0 text-muted opacity-0 transition-opacity group-hover/inline:opacity-100 group-focus-visible/inline:opacity-100 pointer-coarse:opacity-100"
      />
    </button>
  );

  return (
    <div
      className={cn(
        "min-w-0 font-sans",
        size === "md" && "text-md text-default",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-2">
        {editing ? (
          <span
            ref={box}
            onBlur={(event) => {
              if (event.currentTarget.contains(event.relatedTarget)) return;
              void save(false);
            }}
            className="flex min-w-0 flex-1 items-center gap-1"
          >
            {unit === undefined ? (
              field
            ) : (
              <InputGroup className="min-w-0 flex-1">
                {field}
                <InputAddon>{unit}</InputAddon>
              </InputGroup>
            )}
            {withButtons && state === "editing" ? (
              <>
                <Button
                  variant="primary"
                  iconOnly
                  size={size === "title" ? "md" : "sm"}
                  aria-label={saveLabel}
                  // The field keeps the focus: leaving it would save.
                  onMouseDown={(event) => {
                    event.preventDefault();
                  }}
                  onClick={() => {
                    void save(true);
                  }}
                >
                  <Icon icon={Check} />
                </Button>
                <Button
                  iconOnly
                  size={size === "title" ? "md" : "sm"}
                  aria-label={cancelLabel}
                  onMouseDown={(event) => {
                    event.preventDefault();
                  }}
                  onClick={() => {
                    close("rest", true);
                  }}
                >
                  <Icon icon={X} />
                </Button>
              </>
            ) : null}
          </span>
        ) : Heading ? (
          <Heading className="-mx-1.5 min-w-0">{rest}</Heading>
        ) : (
          // The margin sits around the button: on it, the text would be cut.
          <span className="-mx-1.5 inline-flex min-w-0">{rest}</span>
        )}
        <span
          role="status"
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 text-sm empty:hidden",
            state === "saved" ? "text-success-text" : "text-muted",
          )}
        >
          {state === "saving" ? (
            <>
              <span
                aria-hidden="true"
                className="size-icon-sm animate-spinner spinner-track motion-reduce:animation-reduced"
              />
              {savingLabel}
            </>
          ) : state === "saved" ? (
            <>
              <Icon icon={Check} size="sm" />
              {savedLabel}
            </>
          ) : null}
        </span>
      </div>
      {editing && error ? (
        <FieldError id={errorId} role="alert" className="mt-1">
          {error}
        </FieldError>
      ) : null}
    </div>
  );
}
