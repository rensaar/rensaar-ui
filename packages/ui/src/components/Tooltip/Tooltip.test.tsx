import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tooltip, TooltipProvider } from "./Tooltip.tsx";

describe("Tooltip", () => {
  it("shows on keyboard focus and describes its trigger", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Tooltip content="Download CSV">
          <button type="button" aria-label="Download" />
        </Tooltip>
      </TooltipProvider>,
    );
    await user.tab();
    const tip = await screen.findByRole("tooltip");
    expect(tip).toHaveTextContent("Download CSV");
    const button = screen.getByRole("button", { name: "Download" });
    expect(button).toHaveAccessibleDescription("Download CSV");
    const sheet = screen.getAllByText("Download CSV")[0];
    expect(sheet).toHaveClass(
      "bg-surface-inverse",
      "text-on-inverse",
      "text-xs",
      "max-w-tooltip-max-width",
    );
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
