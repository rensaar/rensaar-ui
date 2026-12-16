import { Button, Icon, JobProgress } from "@rensaar/ui";
import { Download, ExternalLink, RefreshCw } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const none = () => undefined;

const Running = () => (
  <JobProgress
    status="running"
    title="Exporting layout PDF"
    description="Step 2 of 3 · about 40 s left"
    value={42}
    steps={[
      { label: "Prepare geometry", state: "done", detail: "3 s" },
      { label: "Render sheets", state: "active", detail: "3 of 8" },
      { label: "Package and upload", state: "waiting" },
    ]}
    onMinimise={none}
    actions={<Button size="sm">Cancel export</Button>}
  />
);
const Done = () => (
  <JobProgress
    status="done"
    title="Layout PDF is ready"
    description="8 sheets · 14.2 MB · 1 min 12 s"
    onDismiss={none}
    actions={
      <>
        <Button size="sm">
          <Icon icon={ExternalLink} />
          Open
        </Button>
        <Button size="sm" variant="primary">
          <Icon icon={Download} />
          Download
        </Button>
      </>
    }
  />
);
const Failed = () => (
  <JobProgress
    status="failed"
    title="Export failed"
    description="Sheet 4 has cables outside the site boundary. Nothing was charged."
    onDismiss={none}
    actions={
      <>
        <Button size="sm">Show on canvas</Button>
        <Button size="sm" variant="primary">
          <Icon icon={RefreshCw} />
          Try again
        </Button>
      </>
    }
  />
);

const meta = preview.meta({
  title: "Components/JobProgress",
  component: JobProgress,
  args: { status: "running", title: "Exporting layout PDF" },
  render: Running,
});

/** The approved JobProgress card, rebuilt from the components. */
export const Card = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-4 tablet:flex-row">
      <div className="w-full min-w-0 flex-1">
        <Running />
      </div>
      <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
        <Done />
        <Failed />
      </div>
    </div>
  ),
});

export const InProgress = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Exporting layout PDF",
    );
    await expect(canvas.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "42",
    );
    await expect(
      canvas.getByText("Render sheets").closest("li"),
    ).toHaveAttribute("aria-current", "step");
    const done = canvas.getByRole("img", { name: "Done" });
    await expect(getComputedStyle(done).color).toBe(rgb("color-success"));
    await expect(
      canvas.getByRole("button", { name: "Minimise" }),
    ).toBeVisible();
  },
});

export const Finished = meta.story({ render: Done });

/** A failure is announced at once, with its reason. */
export const ExportFailed = meta.story({
  render: Failed,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Sheet 4 has cables outside the site boundary",
    );
  },
});

export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
