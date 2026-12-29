import { act, render, screen } from "@testing-library/react";
import { type ComponentType, Suspense, use, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrate, typeEarly } from "../../test/hydrate.ts";
import { Input } from "../components/Input/Input.tsx";
import { Textarea } from "../components/Input/Textarea.tsx";

const SAVED = "Saved text";
const TYPED = "Saved, and more text";
const CARET = "Saved, and more".length;

type Element = HTMLInputElement | HTMLTextAreaElement;
const field = () => screen.getByRole<Element>("textbox");

interface FieldProps {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (event: { target: Element }) => void;
}
type Field = ComponentType<FieldProps>;

const Uncontrolled = ({ of: Of, ...props }: FieldProps & { of: Field }) => (
  <Of defaultValue={SAVED} {...props} />
);
const Controlled = ({
  of: Of,
  onChange,
  ...props
}: FieldProps & { of: Field }) => {
  const [text, setText] = useState(SAVED);
  return (
    <Of
      {...props}
      value={text}
      onChange={(event) => {
        setText(event.target.value);
        onChange?.(event);
      }}
    />
  );
};

describe("a text field, before React runs the page", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ["Textarea with defaultValue", Uncontrolled, Textarea],
    ["Textarea with value", Controlled, Textarea],
    ["Input with defaultValue", Uncontrolled, Input],
    ["Input with value", Controlled, Input],
  ])("keeps what a person typed: %s", async (_, Control, Of) => {
    const problem = vi.spyOn(console, "error");
    const told: string[] = [];
    await hydrate(
      <form>
        <Control
          of={Of as Field}
          name="notes"
          onChange={(event) => told.push(event.target.value)}
        />
      </form>,
      () => {
        typeEarly(field(), TYPED);
        field().setSelectionRange(CARET, CARET);
      },
    );
    expect(field()).toHaveValue(TYPED);
    expect(told).toEqual([TYPED]);
    // They go on typing where they were.
    expect(field().selectionStart).toBe(CARET);
    const { form } = field();
    if (!form) throw new Error("no form");
    expect(new FormData(form).get("notes")).toBe(TYPED);
    expect(problem).not.toHaveBeenCalled();
  });

  it("tells the app when the text was emptied", async () => {
    const told: string[] = [];
    await hydrate(
      <Controlled
        of={Input as Field}
        onChange={(event) => told.push(event.target.value)}
      />,
      () => {
        typeEarly(field(), "");
      },
    );
    expect(field()).toHaveValue("");
    expect(told).toEqual([""]);
  });

  it("keeps an email address, a field whose caret can't be read", async () => {
    const problem = vi.spyOn(console, "error");
    await hydrate(<Input type="email" defaultValue="" />, () => {
      typeEarly(field(), "name@example.com");
    });
    expect(field()).toHaveValue("name@example.com");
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
        <Controlled of={Textarea as Field} onChange={onChange} />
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
        <Uncontrolled of={Textarea as Field} />
      </form>,
      () => {
        field().value = TYPED;
      },
    );
    act(() => field().form?.reset());
    expect(field()).toHaveValue(SAVED);
  });

  it.each([
    ["text", SAVED],
    // A slider starts at 50 with no value given. Nobody moved it.
    ["range", undefined],
  ])("tells the app nothing when nobody typed: %s", async (type, value) => {
    const onChange = vi.fn();
    await hydrate(
      <Input type={type} defaultValue={value} onChange={onChange} />,
      () => undefined,
    );
    expect(onChange).not.toHaveBeenCalled();
  });

  it("doesn't take the text of the field it replaces", () => {
    const { rerender } = render(
      <Uncontrolled of={Textarea as Field} key="1" id="notes" />,
    );
    field().value = TYPED;
    rerender(<Uncontrolled of={Textarea as Field} key="2" id="notes" />);
    expect(field()).toHaveValue(SAVED);
  });
});
