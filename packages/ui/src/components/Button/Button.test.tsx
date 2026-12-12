import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Download } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { Icon } from "../Icon/Icon.tsx";
import { Button } from "./Button.tsx";

const corners = (el: HTMLElement) =>
  el.querySelectorAll(":scope > [data-blueprint-corner]").length;

describe("Button", () => {
  it("is a secondary, framed type=button by default", () => {
    render(<Button>Cancel</Button>);
    const b = screen.getByRole("button", { name: "Cancel" });
    expect(b).toHaveAttribute("type", "button");
    expect(b).toHaveClass(
      "border-control",
      "font-heading",
      "text-button-label",
    );
    expect(corners(b)).toBe(4);
  });

  it.each([
    [
      "primary",
      ["bg-accent", "text-bg", "hover:bg-accent-700", "active:bg-accent-800"],
      4,
    ],
    ["secondary", ["border-control", "hover:bg-ink/7", "active:bg-ink/14"], 4],
    ["ghost", ["text-accent", "border-transparent", "hover:bg-accent-100"], 0],
    [
      "danger",
      ["bg-error", "text-bg", "hover:bg-error-700", "active:bg-error-800"],
      4,
    ],
  ] as const)(
    "%s has its colours and %i corner marks",
    (variant, classes, marks) => {
      render(<Button variant={variant}>Go</Button>);
      const b = screen.getByRole("button", { name: "Go" });
      expect(b).toHaveClass(...classes);
      expect(corners(b)).toBe(marks);
    },
  );

  it("keeps a submit type", () => {
    render(<Button type="submit">Save</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("is a 36px square for icons, 44px on touch", () => {
    render(
      <Button size="icon" aria-label="Download">
        <Icon icon={Download} size="iconButton" />
      </Button>,
    );
    const b = screen.getByRole("button", { name: "Download" });
    expect(b).toHaveClass("size-min", "p-0", "pointer-coarse:size-touch");
    expect(b).not.toHaveClass("px-4");
  });

  it("can span the row", () => {
    render(<Button block>Continue</Button>);
    expect(screen.getByRole("button")).toHaveClass("w-full");
  });

  it("calls onClick, and not when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Go</Button>);
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(
      <Button onClick={onClick} disabled>
        Go
      </Button>,
    );
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders a link with asChild, keeping its text and the frame", () => {
    render(
      <Button asChild variant="primary">
        <a href="/start">Start</a>
      </Button>,
    );
    const a = screen.getByRole("link", { name: "Start" });
    expect(a).toHaveAttribute("href", "/start");
    expect(a).not.toHaveAttribute("type");
    expect(a).toHaveClass("bg-accent");
    expect(corners(a)).toBe(4);
  });

  it("forwards its ref", () => {
    let node: HTMLButtonElement | null = null;
    render(
      <Button
        ref={(el) => {
          node = el;
        }}
      >
        Go
      </Button>,
    );
    expect(node).toBeInstanceOf(HTMLButtonElement);
  });

  it("lets a caller's class win", () => {
    render(
      <Button className="mt-0" block>
        Go
      </Button>,
    );
    const b = screen.getByRole("button");
    expect(b).toHaveClass("mt-0");
    expect(b).not.toHaveClass("mt-2");
  });
});
