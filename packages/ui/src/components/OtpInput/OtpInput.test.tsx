import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { hydrate, typeEarly } from "../../../test/hydrate.ts";
import { OtpInput, OtpResend } from "./OtpInput.tsx";

const boxes = () => screen.getAllByRole<HTMLInputElement>("textbox");
const code = () =>
  boxes()
    .map((b) => b.value || "-")
    .join("");

describe("OtpInput", () => {
  it("starts again when a check ends with the same error", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const wrong = { error: "Wrong", onValueChange };
    const { rerender } = render(<OtpInput {...wrong} />);
    await user.click(boxes()[0] as HTMLElement);
    await user.keyboard("222222");
    rerender(<OtpInput {...wrong} checking />);
    rerender(<OtpInput {...wrong} />);
    await vi.waitFor(() => {
      expect(code()).toBe("------");
    });
    expect(boxes()[0]).toHaveFocus();
    // Its own clearing isn't typing.
    expect(onValueChange).toHaveBeenLastCalledWith("222222");
  });

  it("has the whole code in the form by the time it is complete", async () => {
    const user = userEvent.setup();
    const sent = vi.fn();
    const { container } = render(
      <form>
        <OtpInput
          name="code"
          onComplete={() => {
            const form = container.querySelector("form");
            if (form) sent(new FormData(form).get("code"));
          }}
        />
      </form>,
    );
    await user.click(boxes()[0] as HTMLElement);
    await user.keyboard("482915");
    expect(sent).toHaveBeenCalledExactlyOnceWith("482915");
  });

  it("moves on as you type and sends the code on the sixth digit", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<OtpInput onComplete={onComplete} />);
    expect(
      screen.getByRole("textbox", { name: "Digit 1 of 6" }),
    ).toHaveAttribute("autocomplete", "one-time-code");
    await user.click(screen.getByRole("textbox", { name: "Digit 1 of 6" }));
    await user.keyboard("48x2 915");
    expect(code()).toBe("482915");
    expect(onComplete).toHaveBeenCalledExactlyOnceWith("482915");
  });

  it("goes back with Backspace and moves with the arrows", async () => {
    const user = userEvent.setup();
    render(<OtpInput />);
    await user.click(boxes()[0] as HTMLElement);
    await user.keyboard("123{Backspace}");
    expect(code()).toBe("12----");
    expect(boxes()[2]).toHaveFocus();
    await user.keyboard("{Backspace}");
    expect(code()).toBe("1-----");
    await user.keyboard("{ArrowLeft}7");
    expect(code()).toBe("7-----");
  });

  it("clears and starts again on an error", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<OtpInput />);
    await user.click(boxes()[0] as HTMLElement);
    await user.keyboard("482915");
    rerender(<OtpInput error="That code isn’t right." />);
    await vi.waitFor(() => {
      expect(code()).toBe("------");
    });
    expect(boxes()[0]).toHaveFocus();
    expect(boxes()[0]).toBeInvalid();
    expect(
      screen.getByRole("group", { name: "Verification code" }),
    ).toHaveAccessibleDescription("That code isn’t right.");
  });

  it("can't be typed in while it is checked", async () => {
    const user = userEvent.setup();
    render(<OtpInput value="482915" checking />);
    await user.click(boxes()[5] as HTMLElement);
    await user.keyboard("{Backspace}1");
    expect(code()).toBe("482915");
    expect(
      screen.getByRole("status", { name: "Checking the code" }),
    ).toBeInTheDocument();
  });
});

describe("OtpResend", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("counts down in plain words, then becomes a button", () => {
    vi.useFakeTimers();
    const onResend = vi.fn();
    render(<OtpResend seconds={42} onResend={onResend} />);
    expect(screen.getByText("Send a new code in 0:42")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(42_000);
    });
    const send = screen.getByRole("button", { name: "Send a new code" });
    act(() => {
      send.click();
    });
    expect(onResend).toHaveBeenCalledOnce();
    expect(screen.getByText("Send a new code in 0:42")).toBeInTheDocument();
  });
});

describe("OtpInput, before React runs the page", () => {
  const form = () => screen.getByRole<HTMLFormElement>("form");

  it("spreads a code typed into the first box, and sends it once", async () => {
    const sent: unknown[] = [];
    await hydrate(
      <form aria-label="Sign in">
        <OtpInput
          name="code"
          onComplete={() => {
            sent.push(new FormData(form()).get("code"));
          }}
        />
      </form>,
      () => {
        typeEarly(boxes()[0] as HTMLElement, "123456");
      },
    );
    expect(code()).toBe("123456");
    expect(sent).toEqual(["123456"]);
  });

  it("keeps digits typed box by box, and goes on after them", async () => {
    const onValueChange = vi.fn();
    await hydrate(<OtpInput onValueChange={onValueChange} />, () => {
      typeEarly(boxes()[0] as HTMLElement, "1");
      typeEarly(boxes()[1] as HTMLElement, "2");
    });
    expect(code()).toBe("12----");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("12");
    expect(boxes()[2]).toHaveFocus();
  });

  it("doesn't take the focus back from another field", async () => {
    await hydrate(
      <>
        <OtpInput />
        <button type="button">Help</button>
      </>,
      () => {
        typeEarly(boxes()[0] as HTMLElement, "12");
        screen.getByRole("button").focus();
      },
    );
    expect(code()).toBe("12----");
    expect(screen.getByRole("button")).toHaveFocus();
  });
});
