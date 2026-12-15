import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button.tsx";
import {
  OnboardingChecklist,
  type OnboardingTask,
  SetupPill,
} from "./OnboardingChecklist.tsx";

const tasks: OnboardingTask[] = [
  { id: "a", title: "Create your workspace", done: true },
  {
    id: "b",
    title: "Upload a site boundary",
    estimate: "2 min",
    link: <a href="/upload" />,
    description: "Upload a KML.",
    actions: <Button size="sm">Upload boundary</Button>,
  },
  {
    id: "c",
    title: "Run your first layout",
    estimate: "1 min",
    link: <a href="/run" />,
  },
];

describe("OnboardingChecklist", () => {
  it("has one current task: the first that isn't done", () => {
    render(
      <OnboardingChecklist
        title="Get started"
        tasks={tasks}
        onHide={vi.fn()}
      />,
    );
    const items = screen.getAllByRole("listitem");
    expect(items.map((i) => i.getAttribute("aria-current"))).toEqual([
      null,
      "step",
      null,
    ]);
    expect(items[0]).toHaveTextContent("Done: Create your workspace");
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    expect(screen.getByRole("status")).toHaveTextContent("1 of 3 done");
  });

  it("links only the rows with an address, and never the current one", () => {
    render(
      <OnboardingChecklist
        title="Get started"
        tasks={tasks}
        onHide={vi.fn()}
      />,
    );
    expect(
      screen.getAllByRole("link").map((a) => a.getAttribute("href")),
    ).toEqual(["/run"]);
  });

  it("says so once everything is done, and can be hidden", async () => {
    const onHide = vi.fn();
    render(
      <OnboardingChecklist
        title="Get started"
        tasks={tasks.map((t) => ({ ...t, done: true }))}
        onHide={onHide}
      />,
    );
    expect(screen.getByRole("heading")).toHaveTextContent("Setup is done");
    await userEvent.click(
      screen.getByRole("button", { name: "Hide checklist" }),
    );
    expect(onHide).toHaveBeenCalledOnce();
  });
});

describe("SetupPill", () => {
  it("says how far setup is", () => {
    render(<SetupPill done={2} total={5} />);
    expect(
      screen.getByRole("button", {
        name: "Setup, 2 of 5 done. Show checklist",
      }),
    ).toHaveTextContent("Setup · 2 of 5");
  });
});
