import {
  Button,
  Card as Surface,
  Text,
  Timeline,
  TimelineDay,
  TimelineItem,
} from "@rensaar/ui";
import { Check, MessageSquare, Pencil, Upload, X } from "lucide-react";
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
  subcomponents: { TimelineDay, TimelineItem },
  render: Activity,
});

/** The approved Timeline card, rebuilt from the components. */
export const Card = meta.story({ tags: ["!test"] });

export const Default = meta.story({
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole("listitem");
    await expect(items).toHaveLength(3);
    const dot = items[0]?.querySelector("svg")?.parentElement;
    const last = items[2]?.querySelector("svg")?.parentElement;
    if (!dot || !last) throw new Error("no dot");
    await expect(px(getComputedStyle(dot).width)).toBe(token("timeline-dot"));
    await expect(getComputedStyle(dot).color).toBe(rgb("color-success"));
    await expect(getComputedStyle(dot).backgroundColor).toBe(
      rgb("color-success-subtle"),
    );
    await expect(getComputedStyle(last).color).toBe(rgb("color-text-muted"));
    await expect(getComputedStyle(last).backgroundColor).toBe(
      rgb("color-surface-raised"),
    );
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

const Days = () => (
  <Timeline aria-label="Activity">
    <TimelineDay label="Today">
      <TimelineItem icon={Check} tone="success" time="11:20">
        <strong>Layout exported</strong> as DXF and PDF
      </TimelineItem>
      <TimelineItem icon={Pencil} time="10:52">
        <strong>Arun Patra</strong> changed row pitch to 5.8 m
      </TimelineItem>
    </TimelineDay>
    <TimelineDay label="Yesterday">
      <TimelineItem icon={MessageSquare} time="18:40">
        <strong>Kavya Shetty</strong> commented on Block B
      </TimelineItem>
    </TimelineDay>
    <TimelineDay label="12 Dec 2026">
      <TimelineItem icon={Upload} time="17:03">
        Site boundary{" "}
        <Text as="code" variant="code" tone="strong">
          pavagada-boundary.kmz
        </Text>{" "}
        uploaded
      </TimelineItem>
    </TimelineDay>
  </Timeline>
);

/** The approved TimelineGrouped card. The line between events breaks at each day. */
export const Grouped = meta.story({
  render: () => (
    <div className="max-w-dialog-width-md">
      <Days />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual(["Today", "Yesterday", "12 Dec 2026"]);
    const line = (time: string) =>
      canvas.getByText(time).closest("li")?.querySelector("svg")?.parentElement
        ?.nextElementSibling;
    await expect(line("11:20")).toBeVisible();
    await expect(line("10:52")).not.toBeVisible();
    // Events scroll under it, so it needs the page's own background.
    await expect(
      getComputedStyle(canvas.getByRole("heading", { name: "Today" }))
        .backgroundColor,
    ).toBe(rgb("color-bg"));
  },
});

/** In a scrolling feed the day stays at the top, on the card's own background. */
export const GroupedScrolling = meta.story({
  render: () => (
    <Surface className="max-w-dialog-width-md">
      <div
        role="region"
        aria-label="Feed"
        tabIndex={0}
        className="max-h-32 overflow-y-auto px-5"
      >
        <Days />
      </div>
    </Surface>
  ),
  play: async ({ canvas }) => {
    const feed = canvas.getByRole("region", { name: "Feed" });
    const today = canvas.getByRole("heading", { name: "Today" });
    feed.scrollTop = 40;
    await expect(today.getBoundingClientRect().top).toBeCloseTo(
      feed.getBoundingClientRect().top,
    );
    await expect(getComputedStyle(today).backgroundColor).toBe(
      rgb("color-surface"),
    );
  },
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
