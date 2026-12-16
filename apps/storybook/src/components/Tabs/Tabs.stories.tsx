import { Count, Tab, TabList, TabPanel, Tabs } from "@rensaar/ui";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, styleWhen, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const sections = [
  ["overview", "Overview", "Capacity, site and owner."],
  ["layouts", "Layouts", "Twelve layouts, the newest first."],
  ["exports", "Exports", "Drawings and bills of quantities."],
  ["members", "Members", "Who can open and edit this project."],
  ["settings", "Settings", "Name, units and region."],
] as const;

const meta = preview.meta({
  title: "Components/Tabs",
  component: Tabs,
  args: { defaultValue: "overview", onValueChange: fn() },
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label="Project">
        {sections.map(([value, label]) => (
          <Tab key={value} value={value}>
            {label}
            {value === "layouts" ? <Count>12</Count> : null}
          </Tab>
        ))}
      </TabList>
      {sections.map(([value, , body]) => (
        <TabPanel key={value} value={value} className="py-4">
          {body}
        </TabPanel>
      ))}
    </Tabs>
  ),
});

/** The approved Tabs card, rebuilt from the component, with its panel. */
export const Card = meta.story({ tags: ["!test"] });

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const list = canvas.getByRole("tablist", { name: "Project" });
    await expect(getComputedStyle(list).borderBottomColor).toBe(
      rgb("color-border"),
    );
    const open = canvas.getByRole("tab", { name: "Overview" });
    const other = canvas.getByRole("tab", { name: "Exports" });
    await expect(getComputedStyle(open).color).toBe(rgb("color-text-strong"));
    await expect(getComputedStyle(other).color).toBe(rgb("color-text-muted"));
    const rule = getComputedStyle(open, "::after");
    await expect(rule.backgroundColor).toBe(rgb("color-brand"));
    await expect(px(rule.height)).toBe(token("tab-indicator"));
    await expect(getComputedStyle(other, "::after").content).toBe("none");
    await userEvent.click(other);
    await expect(args.onValueChange).toHaveBeenCalledWith("exports");
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Drawings");
  },
});

export const Disabled = meta.story({
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label="Project">
        <Tab value="overview">Overview</Tab>
        <Tab value="exports" disabled>
          Exports
        </Tab>
      </TabList>
      <TabPanel value="overview" className="py-4">
        Capacity, site and owner.
      </TabPanel>
    </Tabs>
  ),
  play: async ({ canvas }) => {
    const tab = canvas.getByRole("tab", { name: "Exports" });
    await expect(tab).toBeDisabled();
    await expect(getComputedStyle(tab).color).toBe(rgb("color-text-disabled"));
  },
});

export const Keyboard = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const overview = canvas.getByRole("tab", { name: "Overview" });
    await expect(overview).toHaveFocus();
    await expect(getComputedStyle(overview).outlineColor).toBe(
      rgb("color-focus-ring"),
    );
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: /^Layouts/ })).toHaveFocus();
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Twelve");
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("tab", { name: "Settings" })).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(overview).toHaveFocus();
  },
});

export const Touch = meta.story({
  play: async ({ canvas }) => {
    const [tab] = canvas.getAllByRole("tab");
    if (!tab) throw new Error("no tab");
    await expect(
      px(styleWhen(tab, "pointer: coarse", "min-height") ?? ""),
    ).toBe(token("target-touch"));
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    // Wider than a phone: the row scrolls sideways with no scrollbar.
    const list = canvas.getByRole("tablist");
    await expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
    await expect(getComputedStyle(list).overflowX).toBe("auto");
    await expect(getComputedStyle(list).scrollbarWidth).toBe("none");
  },
});
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
