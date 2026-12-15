import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Settings } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { Icon } from "../Icon/Icon.tsx";
import { Button, ButtonGroup } from "./Button.tsx";

describe("Button", () => {
  it("is a medium secondary type=button by default", () => {
    render(<Button>Cancel</Button>);
    const b = screen.getByRole("button", { name: "Cancel" });
    expect(b).toHaveAttribute("type", "button");
    expect(b).toHaveClass("h-control-md", "shadow-button-secondary");
  });

  it.each([
    ["primary", ["bg-brand", "hover:bg-brand-hover", "active:bg-brand-active"]],
    ["secondary", ["bg-surface-raised", "hover:bg-subtle", "active:bg-muted"]],
    ["soft", ["bg-brand-subtle", "hover:bg-brand-subtle-hover"]],
    ["ghost", ["hover:bg-state-hover", "active:bg-state-pressed"]],
    ["danger", ["bg-danger-solid", "hover:bg-danger-solid-hover"]],
    ["danger-secondary", ["text-danger", "hover:bg-danger-subtle"]],
    ["link", ["text-brand-text", "hover:underline", "h-auto"]],
  ] as const)(
    "%s has its rest, hover and pressed colours",
    (variant, classes) => {
      render(<Button variant={variant}>Go</Button>);
      expect(screen.getByRole("button")).toHaveClass(...classes);
    },
  );

  it("keeps the fill and the sheen together", () => {
    render(<Button variant="primary">Go</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-brand", "sheen");
  });

  it("drops the sheen on hover in dark, which keeps the label at 4.5:1", () => {
    render(<Button variant="primary">Go</Button>);
    expect(screen.getByRole("button")).toHaveClass("dark:hover:bg-none");
  });

  it("grows small sizes on touch screens", () => {
    render(<Button size="xs">Go</Button>);
    expect(screen.getByRole("button")).toHaveClass(
      "h-control-xs",
      "pointer-coarse:h-control-md",
      "touch-area",
    );
  });

  it("is square when it holds only an icon", () => {
    render(
      <Button iconOnly aria-label="Settings">
        <Icon icon={Settings} />
      </Button>,
    );
    const b = screen.getByRole("button", { name: "Settings" });
    expect(b).toHaveClass("aspect-square", "px-0");
    expect(b).not.toHaveClass("px-button-padding-md");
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
    expect(a).toHaveClass("bg-brand");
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
    expect(node).toHaveClass("px-4");
    expect(node).not.toHaveClass("px-button-padding-md");
  });
});

describe("ButtonGroup", () => {
  it("is a named group that sizes its buttons and drops their rings", () => {
    render(
      <ButtonGroup aria-label="Period" size="sm">
        <Button>Day</Button>
        <Button aria-pressed>Week</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole("group", { name: "Period" })).toHaveClass(
      "shadow-button-secondary",
    );
    const week = screen.getByRole("button", { name: "Week", pressed: true });
    expect(week).toHaveClass("h-control-sm", "shadow-none");
    expect(week).not.toHaveClass("shadow-button-secondary");
  });
});
