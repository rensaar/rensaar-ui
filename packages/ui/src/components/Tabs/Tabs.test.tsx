import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tab, TabList, TabPanel, Tabs } from "./Tabs.tsx";

function Invoice({ onValueChange }: { onValueChange?: (v: string) => void }) {
  return (
    <Tabs defaultValue="details" onValueChange={onValueChange}>
      <TabList aria-label="Invoice">
        <Tab value="details">Details</Tab>
        <Tab value="items">Line items</Tab>
        <Tab value="history">History</Tab>
      </TabList>
      <TabPanel value="details">Bill to and dates.</TabPanel>
      <TabPanel value="items">The lines.</TabPanel>
      <TabPanel value="history">Who changed what.</TabPanel>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("is a labelled tablist whose open tab shows its panel", () => {
    render(<Invoice />);
    expect(screen.getByRole("tablist", { name: "Invoice" })).toBeVisible();
    const details = screen.getByRole("tab", { name: "Details" });
    expect(details).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "Details" })).toHaveTextContent(
      "Bill to and dates.",
    );
    expect(screen.queryByText("The lines.")).toBeNull();
  });

  it("opens a tab on click and on the arrow keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Invoice onValueChange={onValueChange} />);
    await user.click(screen.getByRole("tab", { name: "Line items" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("The lines.");
    expect(onValueChange).toHaveBeenCalledWith("items");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "History" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Who changed what.");
  });

  it("styles the row and the tabs from the tokens", () => {
    render(<Invoice />);
    expect(screen.getByRole("tablist")).toHaveClass(
      "border-default",
      "scrollbar-none",
      "overflow-x-auto",
    );
    expect(screen.getByRole("tab", { name: "Details" })).toHaveClass(
      "text-muted",
      "aria-selected:text-strong",
      "aria-selected:after:h-tab-indicator",
      "aria-selected:after:bg-brand",
      "pointer-coarse:min-h-touch",
    );
  });
});
