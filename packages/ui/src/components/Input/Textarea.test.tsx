import { act, render, screen } from "@testing-library/react";
import { type ReactNode, Suspense, use, useState } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Textarea, type TextareaProps } from "./Textarea.tsx";

const SAVED = "Saved text";
const TYPED = "Saved, and more text";
const CARET = "Saved, and more".length;

const field = () => screen.getByRole<HTMLTextAreaElement>("textbox");

const Uncontrolled = (props: TextareaProps) => (
  <Textarea defaultValue={SAVED} {...props} />
);
const Controlled = ({ onChange, ...props }: TextareaProps) => {
  const [text, setText] = useState(SAVED);
  return (
    <Textarea
      {...props}
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        onChange?.(event);
      }}
    />
  );
};

describe("Textarea, before React runs the page", () => {
  let root: Root | undefined;
  afterEach(() => {
    act(() => root?.unmount());
    root = undefined;
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  /** The server's page, changed by `before`, and then taken over by React. */
  const hydrate = async (page: ReactNode, before: () => void) => {
    const box = document.body.appendChild(document.createElement("div"));
    box.innerHTML = renderToString(page);
    before();
    await act(async () => {
      root = hydrateRoot(box, page);
      await Promise.resolve();
    });
  };

  it.each([
    ["defaultValue", Uncontrolled],
    ["value", Controlled],
  ])("keeps what a person typed, with %s", async (_, Control) => {
    const problem = vi.spyOn(console, "error");
    const told: string[] = [];
    const page = (
      <form>
        <Control
          name="notes"
          onChange={(event) => told.push(event.target.value)}
        />
      </form>
    );
    await hydrate(page, () => {
      field().focus();
      field().value = TYPED;
      field().setSelectionRange(CARET, CARET);
    });
    expect(field()).toHaveValue(TYPED);
    expect(told).toEqual([TYPED]);
    // They go on typing where they were.
    expect(field().selectionStart).toBe(CARET);
    const { form } = field();
    if (!form) throw new Error("no form");
    expect(new FormData(form).get("notes")).toBe(TYPED);
    expect(problem).not.toHaveBeenCalled();
  });

  it("keeps it when React has to start again, as something beside it waits", async () => {
    const onChange = vi.fn();
    let arrive: (text: string) => void = () => undefined;
    const waiting = new Promise<string>((resolve) => {
      arrive = resolve;
    });
    let onServer = true;
    const Beside = () => <p>{onServer ? "Ready" : use(waiting)}</p>;
    await hydrate(
      <Suspense>
        <Controlled onChange={onChange} />
        <Beside />
      </Suspense>,
      () => {
        onServer = false;
        field().value = TYPED;
      },
    );
    await act(async () => {
      arrive("Ready");
      await waiting;
    });
    expect(field()).toHaveValue(TYPED);
    expect(onChange).toHaveBeenCalledOnce();
  });

  it("goes back to the saved text when the form is reset", async () => {
    await hydrate(
      <form>
        <Uncontrolled />
      </form>,
      () => {
        field().value = TYPED;
      },
    );
    act(() => field().form?.reset());
    expect(field()).toHaveValue(SAVED);
  });

  it("tells the app nothing when nobody typed", async () => {
    const onChange = vi.fn();
    await hydrate(<Controlled onChange={onChange} />, () => undefined);
    expect(field()).toHaveValue(SAVED);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("doesn't take the text of the field it replaces", () => {
    const { rerender } = render(<Uncontrolled key="1" id="notes" />);
    field().value = TYPED;
    rerender(<Uncontrolled key="2" id="notes" />);
    expect(field()).toHaveValue(SAVED);
  });
});
