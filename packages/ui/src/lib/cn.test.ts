import { describe, expect, it } from "vitest";
import { cn } from "./cn.ts";

describe("cn", () => {
  it("joins and drops falsy values", () => {
    expect(cn("a", false, undefined, "b", { c: true, d: false })).toBe("a b c");
  });

  it("keeps a text style and a text colour together", () => {
    expect(cn("text-md text-strong")).toBe("text-md text-strong");
    expect(cn("text-heading-4", "text-muted")).toBe(
      "text-heading-4 text-muted",
    );
  });

  it("lets a later utility of the same kind win", () => {
    expect(cn("text-md", "text-sm")).toBe("text-sm");
    expect(cn("text-strong", "text-brand-text")).toBe("text-brand-text");
    expect(cn("bg-default", "bg-brand-subtle")).toBe("bg-brand-subtle");
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("shadow-sm", "shadow-lg")).toBe("shadow-lg");
    expect(cn("rounded-sm", "rounded-md")).toBe("rounded-md");
    expect(cn("z-dropdown", "z-modal")).toBe("z-modal");
  });

  it("treats named lengths as spacing", () => {
    expect(cn("size-icon-sm", "size-icon-lg")).toBe("size-icon-lg");
    expect(cn("h-control-md", "h-control-lg")).toBe("h-control-lg");
    expect(cn("gap-2", "gap-button-gap")).toBe("gap-button-gap");
    expect(cn("gap-gutter-mobile", "gap-gutter-desktop")).toBe(
      "gap-gutter-desktop",
    );
    expect(cn("min-h-target-min", "min-h-textarea-min-height")).toBe(
      "min-h-textarea-min-height",
    );
  });

  it("keeps a border's width beside its colour", () => {
    expect(cn("border border-control", "border-danger")).toBe(
      "border border-danger",
    );
  });

  it("keeps a tracking name beside a text style", () => {
    expect(cn("text-xs", "tracking-heading")).toBe("text-xs tracking-heading");
  });

  it("keeps the sheen beside the fill, until bg-none removes it", () => {
    expect(cn("bg-brand sheen")).toBe("bg-brand sheen");
    expect(cn("bg-brand sheen", "bg-none")).toBe("bg-brand bg-none");
    expect(cn("hover:sheen-hover", "hover:bg-none")).toBe("hover:bg-none");
  });

  it("keeps one hit area, the last", () => {
    expect(cn("hit-area", "touch-area")).toBe("touch-area");
  });

  it("treats our transitions as transitions", () => {
    expect(cn("transition", "transition-control")).toBe("transition-control");
    expect(cn("transition-control", "motion-reduce:transition-none")).toBe(
      "transition-control motion-reduce:transition-none",
    );
  });

  it("keeps different variants apart", () => {
    expect(cn("text-md tablet:text-lg")).toBe("text-md tablet:text-lg");
  });
});
