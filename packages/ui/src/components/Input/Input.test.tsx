import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NumberInput } from "../NumberInput/NumberInput.tsx";
import { Input } from "./Input.tsx";

describe("the accepted mark", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  const said = () => screen.getByRole("status").textContent;

  it("is said for 2 seconds each time a value is accepted, not at first", () => {
    const field = (accepted: number) => (
      <Input aria-label="Name" accepted={accepted} acceptedLabel="Übernommen" />
    );
    const { rerender } = render(field(3));
    expect(said()).toBe("");
    for (const accepted of [4, 5]) {
      rerender(field(accepted));
      expect(said()).toBe("Übernommen");
      act(() => {
        vi.advanceTimersByTime(1999);
      });
      expect(said()).toBe("Übernommen");
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(said()).toBe("");
    }
  });

  it.each([
    ["Input", Input],
    ["NumberInput", NumberInput],
  ])("goes from %s as soon as the person types on", (_, Control) => {
    const { rerender } = render(<Control aria-label="Height" accepted={0} />);
    rerender(<Control aria-label="Height" accepted={1} />);
    expect(said()).toBe("Accepted");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "12" } });
    expect(said()).toBe("");
  });

  it.each([
    ["Input", Input],
    ["NumberInput", NumberInput],
  ])("never shows in %s for a value that is not valid", (_, Control) => {
    const field = (accepted: number) => (
      <Control aria-label="Height" aria-invalid accepted={accepted} />
    );
    const { rerender } = render(field(0));
    rerender(field(1));
    expect(said()).toBe("");
  });
});
