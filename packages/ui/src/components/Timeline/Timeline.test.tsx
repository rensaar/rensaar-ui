import { render, screen } from "@testing-library/react";
import { Check, Pencil } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Timeline, TimelineItem } from "./Timeline.tsx";

describe("Timeline", () => {
  it("is an ordered list of events, each with its time", () => {
    render(
      <Timeline aria-label="Activity">
        <TimelineItem
          icon={Check}
          tone="success"
          time="Today, 11:20"
          dateTime="2026-12-15T11:20:00+05:30"
        >
          <strong>Layout exported</strong> as DXF
        </TimelineItem>
        <TimelineItem icon={Pencil} time="Today, 10:52">
          <strong>Arun Patra</strong> changed row pitch
        </TimelineItem>
      </Timeline>,
    );
    expect(screen.getByRole("list", { name: "Activity" }).tagName).toBe("OL");
    const [first, second] = screen.getAllByRole("listitem");
    expect(first).toHaveTextContent("Layout exported as DXFToday, 11:20");
    expect(screen.getByText("Today, 11:20")).toHaveAttribute(
      "datetime",
      "2026-12-15T11:20:00+05:30",
    );
    const dot = (li?: HTMLElement) => li?.querySelector("svg")?.parentElement;
    expect(dot(first)).toHaveClass("bg-success-subtle", "text-success");
    expect(dot(second)).toHaveClass("bg-surface-raised", "text-muted");
  });
});
