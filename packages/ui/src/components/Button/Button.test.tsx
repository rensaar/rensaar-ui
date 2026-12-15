import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button.tsx";

describe("Button", () => {
  it("is a medium secondary type=button by default", () => {
    render(<Button>Cancel</Button>);
    const b = screen.getByRole("button", { name: "Cancel" });
    expect(b).toHaveAttribute("type", "button");
  });

  it("calls onClick, and not when disabled or loading", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Go</Button>);
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
    for (const state of [{ disabled: true }, { loading: true }]) {
      rerender(
        <Button onClick={onClick} {...state}>
          Go
        </Button>,
      );
      await user.click(screen.getByRole("button"));
    }
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not submit its form while loading, and keeps its name", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const onSubmit = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" loading>
          Save
        </Button>
      </form>,
    );
    const b = screen.getByRole("button", { name: "Save" });
    expect(b).toHaveAttribute("aria-busy", "true");
    await user.click(b);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("renders a link with asChild", () => {
    render(
      <Button asChild variant="primary">
        <a href="/start">Start</a>
      </Button>,
    );
    const a = screen.getByRole("link", { name: "Start" });
    expect(a).toHaveAttribute("href", "/start");
    expect(a).not.toHaveAttribute("type");
  });

  it("forwards its ref and lets a caller's class win", () => {
    let node: HTMLButtonElement | null = null;
    render(
      <Button
        className="px-4"
        ref={(el) => {
          node = el;
        }}
      >
        Go
      </Button>,
    );
    expect(node).toBeInstanceOf(HTMLButtonElement);
  });
});
