import { describe, expect, it } from "vitest";
import { cn } from "./cn.ts";

describe("cn", () => {
  it("joins and drops falsy values", () => {
    expect(cn("a", false, undefined, "b", { c: true, d: false })).toBe("a b c");
  });

  it("keeps a text style and a text colour together", () => {
    expect(cn("text-body text-ink")).toBe("text-body text-ink");
    expect(cn("text-caption", "text-muted")).toBe("text-caption text-muted");
  });

  it("lets a later utility of the same kind win", () => {
    expect(cn("text-body", "text-caption")).toBe("text-caption");
    expect(cn("text-ink", "text-accent")).toBe("text-accent");
    expect(cn("bg-bg", "bg-accent-100")).toBe("bg-accent-100");
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("gap-gutter-mobile", "gap-gutter-desktop")).toBe(
      "gap-gutter-desktop",
    );
    expect(cn("shadow-sm", "shadow-lg")).toBe("shadow-lg");
  });

  it("treats the custom spacing names as spacing", () => {
    expect(cn("size-touch", "size-mark")).toBe("size-mark");
    expect(cn("min-h-min", "min-h-touch")).toBe("min-h-touch");
  });

  it("keeps different variants apart", () => {
    expect(cn("text-heading-1-mobile tablet:text-heading-1-tablet")).toBe(
      "text-heading-1-mobile tablet:text-heading-1-tablet",
    );
  });
});

describe("cn with the 1.4 component names", () => {
  it("treats border-choice as a border width, not a colour", () => {
    expect(cn("border border-control", "border-choice")).toBe(
      "border-control border-choice",
    );
  });
  it("merges component spacing names like any spacing step", () => {
    expect(cn("gap-2", "gap-button-gap")).toBe("gap-button-gap");
    expect(cn("min-h-min", "min-h-textarea-min-height")).toBe(
      "min-h-textarea-min-height",
    );
  });
  it("keeps a tracking name beside a text style", () => {
    expect(cn("text-caption", "tracking-tag")).toBe(
      "text-caption tracking-tag",
    );
  });
});

describe("cn with the 1.5 motion names", () => {
  it("lets motion-reduce:transition-none sit beside transition-state", () => {
    expect(cn("transition-state", "motion-reduce:transition-none")).toBe(
      "transition-state motion-reduce:transition-none",
    );
    expect(cn("transition", "transition-state")).toBe("transition-state");
  });
});
