import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Accordion, AccordionItem } from "./Accordion.tsx";

const setup = () => {
  render(
    <Accordion defaultValue={["site"]}>
      <AccordionItem value="site" title="Site" summary="212.4 acres">
        Boundary
      </AccordionItem>
      <AccordionItem value="electrical" title="Electrical" headingLevel={4}>
        Inverters
      </AccordionItem>
      <AccordionItem
        value="cables"
        title="Cables"
        summary="Available after the layout run"
        disabled
      >
        Routes
      </AccordionItem>
    </Accordion>,
  );
  return userEvent.setup();
};

describe("Accordion", () => {
  it("keeps several open, each tied to its button in a heading", async () => {
    const user = setup();
    const site = screen.getByRole("button", { name: "Site 212.4 acres" });
    expect(site).toHaveAttribute("aria-expanded", "true");
    expect(site).toHaveAttribute("aria-controls");
    expect(
      screen.getByRole("heading", { level: 4, name: "Electrical" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Electrical" }));
    expect(screen.getByText("Boundary")).toBeVisible();
    expect(screen.getByText("Inverters")).toBeVisible();
  });

  it("lets a disabled one be reached but not opened", async () => {
    const user = setup();
    await user.tab();
    await user.keyboard("{End}");
    const cables = screen.getByRole("button", { name: /Cables/ });
    expect(cables).toHaveFocus();
    expect(cables).toHaveAttribute("aria-disabled", "true");
    await user.keyboard("{Enter}");
    expect(cables).toHaveAttribute("aria-expanded", "false");
  });
});
