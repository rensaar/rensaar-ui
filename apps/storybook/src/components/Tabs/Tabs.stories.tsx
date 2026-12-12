import { Tab, TabList, TabPanel, Tabs } from "@rensaar/ui";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const sections = [
  ["details", "Details", "Bill to, dates and the place of supply."],
  ["items", "Line items", "Each module, inverter and structure line."],
  ["taxes", "Taxes", "IGST, or CGST and SGST, per line."],
  ["payments", "Payments", "Advances and the balance due."],
  ["documents", "Documents", "The purchase order and delivery challans."],
  ["notes", "Notes", "Anything the accounts team should know."],
  ["history", "History", "Who changed what, and when."],
] as const;

const meta = preview.meta({
  title: "Components/Tabs",
  component: Tabs,
  args: { defaultValue: "details", onValueChange: fn() },
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label="Invoice">
        {sections.map(([value, label]) => (
          <Tab key={value} value={value}>
            {label}
          </Tab>
        ))}
      </TabList>
      {sections.map(([value, , body]) => (
        <TabPanel key={value} value={value} className="py-4 text-body">
          {body}
        </TabPanel>
      ))}
    </Tabs>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const list = canvas.getByRole("tablist", { name: "Invoice" });
    await expect(getComputedStyle(list).borderBottomColor).toBe(
      rgb("color-divider"),
    );
    const open = canvas.getByRole("tab", { name: "Details" });
    const other = canvas.getByRole("tab", { name: "Taxes" });
    await expect(getComputedStyle(open).color).toBe(rgb("color-text"));
    await expect(getComputedStyle(other).color).toBe(rgb("color-text-muted"));
    const rule = getComputedStyle(open, "::after");
    await expect(rule.backgroundColor).toBe(rgb("color-accent"));
    await expect(px(rule.height)).toBe(token("tab-indicator"));
    await expect(getComputedStyle(other, "::after").content).toBe("none");
    await userEvent.click(other);
    await expect(args.onValueChange).toHaveBeenCalledWith("taxes");
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("IGST");
  },
});

export const Keyboard = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const details = canvas.getByRole("tab", { name: "Details" });
    await expect(details).toHaveFocus();
    const ring = getComputedStyle(details);
    await expect(ring.outlineColor).toBe(rgb("color-accent"));
    await expect(px(ring.outlineOffset)).toBe(-2);
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Line items" })).toHaveFocus();
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("inverter");
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("tab", { name: "History" })).toHaveFocus();
  },
});

export const Touch = meta.story({
  play: async () => {
    await expect(
      hasCoarseRule("pointer-coarse:min-h-touch", "min-height"),
    ).toBe(true);
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    // Wider than a phone: the row scrolls sideways with no scrollbar.
    const list = canvas.getByRole("tablist");
    await expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
    await expect(getComputedStyle(list).scrollbarWidth).toBe("none");
  },
});
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
