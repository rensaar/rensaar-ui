import { useState } from "react";
import { Upload } from "lucide-react";
import {
  Button,
  Icon,
  OnboardingChecklist,
  type OnboardingTask,
  SetupPill,
} from "@rensaar/ui";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const tasks: OnboardingTask[] = [
  { id: "workspace", title: "Create your workspace", done: true },
  { id: "team", title: "Invite your team", done: true },
  {
    id: "boundary",
    title: "Upload a site boundary",
    estimate: "2 min",
    description:
      "Upload a KML, KMZ or DXF of the site. SolarLayout checks the boundary and works out the usable area.",
    actions: (
      <>
        <Button variant="primary" size="sm">
          <Icon icon={Upload} />
          Upload boundary
        </Button>
        <Button variant="ghost" size="sm">
          Use a sample site
        </Button>
      </>
    ),
  },
  { id: "layout", title: "Run your first layout", estimate: "1 min" },
  { id: "export", title: "Export a PDF for review", estimate: "1 min" },
];

const meta = preview.meta({
  title: "Components/Feedback/Onboarding checklist",
  component: OnboardingChecklist,
  subcomponents: { SetupPill },
  args: { title: "Get started with SolarLayout", tasks, onHide: fn() },
});

/** The approved card, rebuilt from the component: the checklist, and the pill in its place. */
export const Card = meta.story({
  render: (args) => (
    <div className="flex flex-col items-start gap-8 tablet:flex-row">
      <OnboardingChecklist {...args} />
      <SetupPill done={2} total={5} />
    </div>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByRole("region");
    await expect(card.getBoundingClientRect().width).toBeLessThanOrEqual(
      token("checklist-width"),
    );
    const ring = card.querySelector('[aria-current="step"] circle');
    if (!ring) throw new Error("no mark on the current task");
    await expect(getComputedStyle(ring).stroke).toBe(rgb("color-brand"));
  },
});

/** Hidden, it waits in the top bar. */
export const Hiding = meta.story({
  render: function Demo(args) {
    const [hidden, setHidden] = useState(false);
    return hidden ? (
      <SetupPill
        done={2}
        total={5}
        onClick={() => {
          setHidden(false);
        }}
      />
    ) : (
      <OnboardingChecklist
        {...args}
        onHide={() => {
          setHidden(true);
        }}
      />
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Hide checklist" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: /^Setup/ }));
    await expect(canvas.getByRole("region")).toBeVisible();
  },
});

/** Rows with an address are links. The current task has its buttons. */
export const WithLinks = meta.story({
  args: {
    tasks: tasks.map((task) => ({ ...task, link: <a href={`#${task.id}`} /> })),
  },
});

/** Shown once. The app leaves the card out from the next visit. */
export const Finished = meta.story({
  args: { tasks: tasks.map((task) => ({ ...task, done: true })) },
});

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
