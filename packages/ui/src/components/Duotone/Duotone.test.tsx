import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Duotone, Figure } from "./Duotone.tsx";

describe("Duotone and Figure", () => {
  it("frames the photo and washes it in accent", () => {
    render(
      <Figure caption="A substation at dusk.">
        <Duotone data-testid="d">
          <img src="data:," alt="A substation" />
        </Duotone>
      </Figure>,
    );
    const frame = screen.getByTestId("d");
    expect(
      frame.querySelectorAll(":scope > [data-blueprint-corner]"),
    ).toHaveLength(4);
    const overlay = frame.querySelector(".mix-blend-color");
    expect(overlay).toHaveClass("bg-accent");
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    // jsdom doesn't name a figure from its caption; the browser story does.
    const caption = screen.getByText("A substation at dusk.");
    expect(caption.tagName).toBe("FIGCAPTION");
    expect(caption.closest("figure")).toContainElement(frame);
    expect(
      screen.getByRole("img", { name: "A substation" }),
    ).toBeInTheDocument();
  });

  it("leaves the caption out when there is none", () => {
    const { container } = render(<Figure>chart</Figure>);
    expect(container.querySelector("figcaption")).toBeNull();
  });
});
