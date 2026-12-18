import { useRef, useState } from "react";
import {
  Button,
  ConfirmImportDialog,
  DialogTrigger,
  ImportSummary,
  type Readiness,
} from "@rensaar/ui";
import { typography } from "@rensaar/tokens";
import { expect, fn, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { readinessOf } from "../Map/review-api";
import { rgb, settled, token } from "../checks";
import { HIDDEN, REVIEW, WHOLE_FILE } from "../Map/review-demo";

const meta = preview.meta({
  title: "Components/ImportSummary",
  component: ImportSummary,
  args: {
    shapes: WHOLE_FILE,
    readiness: readinessOf(WHOLE_FILE, { removed: 2 }),
    hiddenItems: HIDDEN,
    onFilter: fn(),
    onShowRemoved: fn(),
  },
  render: (args) => (
    <ImportSummary {...args} className="w-canvas-panel-width" />
  ),
});

const RESOLVED = WHOLE_FILE.map((shape) => ({
  ...shape,
  change: undefined,
  height: shape.height ?? 4,
  voltage: 132,
  statuses: shape.statuses?.filter((status) => status === "repair"),
}));

/** The approved ImportSummary card, rebuilt from the component. */
export const Card = meta.story({
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="flex flex-wrap items-start gap-5">
      {[
        <ImportSummary key="1" {...args} />,
        <ImportSummary
          key="2"
          aria-label="Out of date"
          {...args}
          readiness={readinessOf(WHOLE_FILE, { outOfDate: true, removed: 2 })}
        />,
        <ImportSummary
          key="3"
          aria-label="Ready to confirm"
          {...args}
          shapes={RESOLVED}
          readiness={readinessOf(RESOLVED)}
        />,
        <ImportSummary
          key="4"
          aria-label="Not ready"
          {...args}
          hiddenItems={[]}
          blocked
        />,
        <ImportSummary
          key="5"
          aria-label="Can't be confirmed"
          {...args}
          readiness={readinessOf(WHOLE_FILE, { outOfDate: true })}
          hiddenItems={[]}
          blocked
          onImportAgain={fn()}
        />,
      ].map((summary) => (
        <div
          key={summary.key}
          className="w-canvas-panel-width overflow-hidden rounded-lg border border-strong"
        >
          {summary}
        </div>
      ))}
    </div>
  ),
});

/** Confirm pressed too soon: the focus comes here and the alert says what is left. */
export const Blocked = meta.story({
  args: { shapes: REVIEW, readiness: readinessOf(REVIEW, { removed: 2 }) },
  render: (args) => {
    const Example = () => {
      const summary = useRef<HTMLElement>(null);
      const [blocked, setBlocked] = useState(false);
      return (
        <div className="flex w-canvas-panel-width flex-col items-start gap-4">
          <ImportSummary
            {...args}
            ref={summary}
            blocked={blocked}
            className="w-full"
          />
          <Button
            variant="primary"
            onClick={() => {
              setBlocked(true);
              summary.current?.focus();
            }}
          >
            Confirm import
          </Button>
        </div>
      );
    };
    return <Example />;
  },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "Confirm import" }));
    await expect(await c.findByRole("alert")).toHaveTextContent(
      "Resolve 2 things before you confirm",
    );
    await expect(
      c.getByRole("region", { name: "Import summary" }),
    ).toHaveFocus();
  },
});

/** In the shapes panel, Good to know and Not shown fold into one line each. */
export const InThePanel = meta.story({
  args: { compact: true },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const notices = c.getByText("Good to know · 3");
    const removed = () => c.getByRole("button", { name: "Show on the map" });
    await expect(removed()).not.toBeVisible();
    await expect(c.getByText("1 transmission line to check")).not.toBeVisible();
    await userEvent.click(notices);
    await expect(removed()).toBeVisible();
    await expect(c.getByText("1 transmission line to check")).toBeVisible();
    await expect(c.getByText("Satellite 2019, Drone survey")).not.toBeVisible();
  },
});

/**
 * Plots and obstacles of the current site that confirming removes: plain text,
 * since the draft has no shape for them, and Show on the map below it.
 */
export const Removed = meta.story({
  render: (args) => (
    <div className="flex flex-wrap items-start gap-5">
      {[1, 12].map((count) => (
        <ImportSummary
          key={count}
          {...args}
          aria-label={`${String(count)} removed`}
          shapes={[]}
          readiness={{
            blockers: [],
            notices: [{ kind: "removed", count }],
          }}
          hiddenItems={[]}
          className="w-canvas-panel-width rounded-lg border border-strong"
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const one = within(c.getByRole("region", { name: "1 removed" }));
    const text = one.getByText(
      "1 plot or obstacle will be removed from the site",
    );
    const link = one.getByRole("button", { name: "Show on the map" });
    // The link starts where the words do, past the icon, as the card has it.
    const words = document.createRange();
    words.selectNodeContents(text.lastChild ?? text);
    await expect(link.getBoundingClientRect().left).toBeCloseTo(
      words.getBoundingClientRect().left,
      0,
    );
    await expect(getComputedStyle(link).color).toBe(rgb("color-brand-text"));
  },
});

/** The confirm dialog, which opens once nothing stops the confirmation. */
const Confirm = ({ notices }: { notices: Readiness["notices"] }) => (
  <ConfirmImportDialog
    defaultOpen
    revision={4}
    file="Solapur.kmz"
    readiness={{ blockers: [], notices }}
    onConfirm={fn()}
  >
    <DialogTrigger asChild>
      <Button variant="primary">Confirm</Button>
    </DialogTrigger>
  </ConfirmImportDialog>
);

/**
 * Confirm, with nothing left to resolve: the revision it makes, then what is
 * left out and what is removed, each a sentence of its own, then the note.
 */
export const ConfirmDialog = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <Confirm
      notices={[
        { kind: "unmarked", count: 1180 },
        { kind: "removed", count: 2 },
      ]}
    />
  ),
  play: async () => {
    await settled();
    const dialog = within(document.body).getByRole("dialog", {
      name: "Confirm this import?",
    });
    const [removed, note] = [...dialog.querySelectorAll("p")].slice(-2);
    if (!removed || !note) throw new Error("No sentences");
    // The note is smaller and set apart, as the card has it; all are muted.
    await expect(getComputedStyle(note).fontSize).toBe(
      typography["font-size-sm"],
    );
    await expect(getComputedStyle(removed).color).toBe(rgb("color-text-muted"));
    await expect(getComputedStyle(note).color).toBe(rgb("color-text-muted"));
    await expect(
      note.getBoundingClientRect().top - removed.getBoundingClientRect().bottom,
    ).toBeCloseTo(token("space-3"), 0);
  },
});

/** Every plot and obstacle stays: only what is not marked is named. */
export const ConfirmDialogLeftOut = meta.story({
  parameters: { controls: { disable: true } },
  render: () => <Confirm notices={[{ kind: "unmarked", count: 1180 }]} />,
});

/** Every shape is marked and nothing is removed: no sentence for either. */
export const ConfirmDialogNothingLost = meta.story({
  parameters: { controls: { disable: true } },
  render: () => <Confirm notices={[]} />,
});
