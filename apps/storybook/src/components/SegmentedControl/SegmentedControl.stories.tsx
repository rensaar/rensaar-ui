import { Icon, Pill, PillGroup, Segment, SegmentedControl } from "@rensaar/ui";
import { Layers, Map as MapIcon, Table2 } from "lucide-react";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Segmented control",
  component: SegmentedControl,
  args: {
    label: "View",
    defaultValue: "layout",
    onValueChange: fn(),
    children: (
      <>
        <Segment value="map">
          <Icon icon={MapIcon} />
          Map
        </Segment>
        <Segment value="layout">
          <Icon icon={Layers} />
          Layout
        </Segment>
      </>
    ),
  },
  argTypes: { children: { control: false } },
});

const option = (radio: HTMLElement) => radio.closest("label") as HTMLElement;
const settled = (el: Element) =>
  Promise.all(el.getAnimations().map((a) => a.finished));

const filters = ["All", "Active", "Draft", "Archived"];

function StatusFilter() {
  const [chosen, setChosen] = useState("All");
  return (
    <PillGroup aria-label="Status">
      {filters.map((f) => (
        <Pill
          key={f}
          pressed={chosen === f}
          onPressedChange={() => {
            setChosen(f);
          }}
        >
          {f}
        </Pill>
      ))}
    </PillGroup>
  );
}

const Both = () => (
  <div className="flex flex-col items-start gap-4">
    <SegmentedControl label="Report" hideLabel defaultValue="overview">
      <Segment value="overview">Overview</Segment>
      <Segment value="strings">Strings</Segment>
      <Segment value="cables">Cables</Segment>
      <Segment value="boq">BOQ</Segment>
    </SegmentedControl>
    <div className="flex flex-wrap items-center gap-2">
      <SegmentedControl label="View" hideLabel defaultValue="layout">
        <Segment value="map">
          <Icon icon={MapIcon} />
          Map
        </Segment>
        <Segment value="layout">
          <Icon icon={Layers} />
          Layout
        </Segment>
      </SegmentedControl>
      <StatusFilter />
    </div>
  </div>
);

/** The approved SegmentedControl card, rebuilt from the components. */
export const Card = meta.story({ render: Both });

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const layout = option(canvas.getByRole("radio", { name: "Layout" }));
    const s = getComputedStyle(layout);
    await expect(s.backgroundColor).toBe(rgb("color-surface-thumb"));
    await expect(s.color).toBe(rgb("color-text-strong"));
    await expect(px(s.height)).toBe(token("control-sm"));
    const map = canvas.getByRole("radio", { name: "Map" });
    const m = getComputedStyle(option(map));
    await expect(m.color).toBe(rgb("color-text-muted"));
    const track = layout.parentElement;
    if (!track) throw new Error("no track");
    await expect(getComputedStyle(track).backgroundColor).toBe(
      rgb("color-bg-muted"),
    );
    await userEvent.click(canvas.getByText("Map"));
    await expect(map).toBeChecked();
    await settled(option(map));
    await expect(m.backgroundColor).toBe(rgb("color-surface-thumb"));
    await expect(args.onValueChange).toHaveBeenCalledWith("map");
  },
});

export const TextOnly = meta.story({
  args: {
    label: "Period",
    defaultValue: "month",
    children: (
      <>
        <Segment value="week">Week</Segment>
        <Segment value="month">Month</Segment>
        <Segment value="year">Year</Segment>
      </>
    ),
  },
});

export const IconsOnly = meta.story({
  args: {
    hideLabel: true,
    children: (
      <>
        <Segment value="map" iconOnly>
          <Icon icon={MapIcon} />
          <span className="sr-only">Map</span>
        </Segment>
        <Segment value="layout" iconOnly>
          <Icon icon={Layers} />
          <span className="sr-only">Layout</span>
        </Segment>
        <Segment value="table" iconOnly>
          <Icon icon={Table2} />
          <span className="sr-only">Table</span>
        </Segment>
      </>
    ),
  },
  play: async ({ canvas }) => {
    // The label and words stay for screen readers only.
    await expect(
      canvas.getByRole("radiogroup", { name: "View" }),
    ).toBeVisible();
    await expect(
      canvas.getByText("View").getBoundingClientRect().width,
    ).toBeLessThanOrEqual(1);
    const box = option(
      canvas.getByRole("radio", { name: "Layout" }),
    ).getBoundingClientRect();
    await expect(box.width).toBe(token("icon-sm") + 2 * token("space-3"));
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const layout = canvas.getByRole("radio", { name: "Layout" });
    await expect(layout).toHaveFocus();
    await settled(option(layout));
    const s = getComputedStyle(option(layout));
    await expect(s.outlineStyle).toBe("solid");
    await expect(s.outlineColor).toBe(rgb("color-focus-ring"));
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("radio", { name: "Map" })).toBeChecked();
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    for (const r of canvas.getAllByRole("radio")) {
      await expect(r).toBeDisabled();
      await expect(getComputedStyle(option(r)).color).toBe(
        rgb("color-text-disabled"),
      );
    }
  },
});

export const WithError = meta.story({
  args: { defaultValue: undefined, error: "Pick a view to continue." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radiogroup")).toHaveAccessibleDescription(
      "Pick a view to continue.",
    );
  },
});

/** Quick filters above a list or table. */
export const Pills = meta.story({
  render: () => <StatusFilter />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("group", { name: "Status" })).toBeVisible();
    const all = canvas.getByRole("button", { name: "All" });
    await expect(all).toHaveAttribute("aria-pressed", "true");
    const s = getComputedStyle(all);
    await expect(s.backgroundColor).toBe(rgb("color-brand-subtle"));
    await expect(s.color).toBe(rgb("color-brand-text"));
    await expect(px(s.height)).toBe(token("pill-height"));
    const draft = canvas.getByRole("button", { name: "Draft" });
    await expect(getComputedStyle(draft).backgroundColor).toBe(
      rgb("color-surface-raised"),
    );
    await userEvent.click(draft);
    await expect(draft).toHaveAttribute("aria-pressed", "true");
    await expect(all).toHaveAttribute("aria-pressed", "false");
  },
});

export const PillDisabled = meta.story({
  render: () => (
    <PillGroup aria-label="Status">
      <Pill pressed>All</Pill>
      <Pill pressed={false} disabled>
        Archived
      </Pill>
    </PillGroup>
  ),
  play: async ({ canvas }) => {
    const b = canvas.getByRole("button", { name: "Archived" });
    await expect(b).toBeDisabled();
    await expect(getComputedStyle(b).color).toBe(rgb("color-text-disabled"));
  },
});

export const Touch = meta.story({
  play: async () => {
    // An unseen 44px area round each segment and pill.
    await expect(hasCoarseRule("touch-area-y", "height")).toBe(true);
  },
});

export const Mobile = meta.story({
  render: Both,
  globals: atMobile,
  play: async () => {
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth,
    );
  },
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: Both,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Both,
  globals: atDesktop,
});
