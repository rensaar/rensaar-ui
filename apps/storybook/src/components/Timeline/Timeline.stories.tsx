import { Button, Text, Timeline, TimelineItem } from "@rensaar/ui";
import { Check, Pencil, Upload, X } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const Activity = () => (
  <div className="max-w-dialog-width-md">
    <Timeline aria-label="Activity">
      <TimelineItem
        icon={Check}
        tone="success"
        time="Today, 11:20"
        dateTime="2026-12-15T11:20:00+05:30"
      >
        <strong>Layout exported</strong> as DXF and PDF
      </TimelineItem>
      <TimelineItem
        icon={Pencil}
        time="Today, 10:52"
        dateTime="2026-12-15T10:52:00+05:30"
      >
        <strong>Arun Patra</strong> changed row pitch to 5.8 m
      </TimelineItem>
      <TimelineItem
        icon={Upload}
        time="14 Dec, 17:03"
        dateTime="2026-12-14T17:03:00+05:30"
      >
        Site boundary{" "}
        <Text as="code" variant="code" tone="strong">
          pavagada-boundary.kmz
        </Text>{" "}
        uploaded
      </TimelineItem>
    </Timeline>
  </div>
);

const meta = preview.meta({
  title: "Components/Timeline",
  component: Timeline,
  subcomponents: { TimelineItem },
  render: Activity,
});

/** The approved Timeline card, rebuilt from the components. */
export const Card = meta.story({});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole("listitem");
    await expect(items).toHaveLength(3);
    const dot = items[0]?.querySelector("svg")?.parentElement;
    const last = items[2]?.querySelector("svg")?.parentElement;
    if (!dot || !last) throw new Error("no dot");
    await expect(px(getComputedStyle(dot).width)).toBe(token("timeline-dot"));
    await expect(getComputedStyle(dot).color).toBe(rgb("color-success"));
    // The line joins events, so the last has none.
    await expect(dot.nextElementSibling).toBeVisible();
    await expect(last.nextElementSibling).not.toBeVisible();
  },
});

export const Failed = meta.story({
  render: () => (
    <Timeline aria-label="Activity">
      <TimelineItem icon={X} tone="danger" time="Today, 11:24">
        <strong>Export failed</strong>: the boundary crosses itself near the
        north gate
      </TimelineItem>
      <TimelineItem icon={Pencil} time="Today, 11:20">
        <strong>Arun Patra</strong> moved the north gate
      </TimelineItem>
    </Timeline>
  ),
});

export const WithMore = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-2">
      <Activity />
      <Button variant="ghost" size="sm">
        Show older activity
      </Button>
    </div>
  ),
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
