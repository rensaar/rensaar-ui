import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Avatar, AvatarStack } from "./Avatar.tsx";
import { initials } from "./initials.ts";

describe("initials", () => {
  it.each([
    ["Asha Rao", "AR"],
    ["asha rao", "AR"],
    ["Asha Kiran Rao", "AR"],
    ["  Asha   Rao  ", "AR"],
    ["Asha", "A"],
    ["Émile Zola", "ÉZ"],
    ["क्षितिज शर्मा", "क्षिश"],
    ["", ""],
    ["   ", ""],
    [null, ""],
  ])("%j gives %j", (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});

// jsdom never loads an image: a stand-in reports load or error on demand.
type Outcome = "load" | "error";
let images: { src: string; fire: (o: Outcome) => void }[] = [];

beforeEach(() => {
  images = [];
  vi.stubGlobal(
    "Image",
    class {
      onload: ((e: { currentTarget: unknown }) => void) | null = null;
      onerror: ((e: { currentTarget: unknown }) => void) | null = null;
      referrerPolicy = "";
      crossOrigin: string | null = null;
      complete = false;
      naturalWidth = 0;
      private value = "";
      get src() {
        return this.value;
      }
      set src(value: string) {
        this.value = value;
        images.push({
          src: value,
          fire: (o) => {
            this.complete = true;
            this.naturalWidth = o === "load" ? 1 : 0;
            (o === "load" ? this.onload : this.onerror)?.({
              currentTarget: this,
            });
          },
        });
      }
      addEventListener(
        type: string,
        handler: (e: { currentTarget: unknown }) => void,
      ) {
        if (type === "load") this.onload = handler;
        if (type === "error") this.onerror = handler;
      }
      removeEventListener() {
        // Nothing to undo: each stand-in serves 1 render.
      }
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

/** Settles the picture requested last. */
function fire(outcome: Outcome) {
  const image = images.at(-1);
  if (!image) throw new Error("No picture was requested");
  image.fire(outcome);
}

const box = (container: HTMLElement) =>
  container.firstElementChild as HTMLElement;

describe("Avatar", () => {
  it("shows initials when there is no picture", () => {
    const { container } = render(<Avatar name="Asha Rao" />);
    expect(box(container)).toHaveAttribute("data-status", "error");
    expect(box(container)).toHaveTextContent("AR");
  });

  it("shows a person icon when there is no name either", () => {
    const { container } = render(<Avatar />);
    expect(box(container).querySelector("svg")).toHaveClass("size-2/5");
    expect(box(container)).toHaveTextContent("");
  });

  it("holds a skeleton, not initials, while the picture loads", () => {
    const { container } = render(<Avatar name="Asha Rao" src="/asha.png" />);
    expect(box(container)).toHaveAttribute("data-status", "loading");
    expect(box(container)).toHaveClass("after:animate-skeleton");
    expect(box(container)).toHaveTextContent("");
  });

  it("shows the picture once it loads", () => {
    const { container } = render(<Avatar name="Asha Rao" src="/asha.png" />);
    act(() => {
      fire("load");
    });
    expect(box(container)).toHaveAttribute("data-status", "loaded");
    expect(container.querySelector("img")).toHaveAttribute("src", "/asha.png");
    expect(box(container)).not.toHaveClass("after:animate-skeleton");
  });

  it("falls back to initials when the picture fails", () => {
    const { container } = render(<Avatar name="Asha Rao" src="/gone.png" />);
    act(() => {
      fire("error");
    });
    expect(box(container)).toHaveAttribute("data-status", "error");
    expect(box(container)).toHaveTextContent("AR");
    expect(container.querySelector("img")).toBeNull();
  });

  it("loads a new picture again when the source changes", () => {
    const { container, rerender } = render(
      <Avatar name="Asha Rao" src="/one.png" />,
    );
    act(() => {
      fire("load");
    });
    rerender(<Avatar name="Asha Rao" src="/two.png" />);
    expect(box(container)).toHaveAttribute("data-status", "loading");
  });

  it("is hidden from assistive technology", () => {
    const { container } = render(<Avatar name="Asha Rao" />);
    expect(box(container)).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("gives one person the same tint everywhere, by ID before name", () => {
    const tint = (ui: React.ReactElement) =>
      /bg-avatar-\d/.exec(render(ui).container.innerHTML)?.[0];
    const first = tint(<Avatar name="Asha Rao" id="user_1" />);
    expect(first).toBeDefined();
    expect(tint(<Avatar name="Asha R." id="user_1" />)).toBe(first);
    const tints = new Set(
      ["a", "b", "c", "d", "e"].map((id) => tint(<Avatar name="A" id={id} />)),
    );
    expect(tints.size).toBe(5);
  });
});

describe("AvatarStack", () => {
  it("shows a few people and counts the rest, named as one picture", () => {
    render(
      <AvatarStack aria-label="Asha Rao, Kiran Shah and 2 more" max={2}>
        <Avatar name="Asha Rao" />
        <Avatar name="Kiran Shah" />
        <Avatar name="Meera Iyer" />
        <Avatar name="Dev Patel" />
      </AvatarStack>,
    );
    const stack = screen.getByRole("img", { name: /Asha Rao/ });
    expect(stack).toHaveTextContent("ARKS+2");
    expect(stack.firstElementChild).toHaveClass("size-avatar-sm");
  });
});
