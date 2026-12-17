import { useRef, useState } from "react";
import { Button, ImportSummary } from "@rensaar/ui";
import { expect, fn, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { HIDDEN, REVIEW, WHOLE_FILE } from "../Map/review-demo";

const meta = preview.meta({
  title: "Components/ImportSummary",
  component: ImportSummary,
  args: { shapes: WHOLE_FILE, hiddenItems: HIDDEN, onFilter: fn() },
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
          aria-label="Ready to confirm"
          {...args}
          shapes={RESOLVED}
          defaultHiddenOpen={false}
        />,
        <ImportSummary
          aria-label="Not ready"
          key="3"
          {...args}
          hiddenItems={[]}
          blocked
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
  args: { shapes: REVIEW },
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
      "Resolve 2 things before you confirm1 match to answer and 1 obstacle without a height. 8 shapes not marked will be left out.",
    );
    await expect(
      c.getByRole("region", { name: "Import summary" }),
    ).toHaveFocus();
  },
});
