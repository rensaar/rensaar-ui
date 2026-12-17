import { useState } from "react";
import { ReviewBar, ReviewLayout } from "@rensaar/ui";
import { expect, fn, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atDesktop, atMobile } from "../viewports";

const Filler = ({ children }: { children: string }) => (
  <p className="p-4 text-sm text-muted">{children}</p>
);

const meta = preview.meta({
  title: "Components/ReviewLayout",
  component: ReviewLayout,
  subcomponents: { ReviewBar },
  parameters: { bleed: true },
  args: {
    bar: (
      <ReviewBar
        title="Review import"
        description="pavagada-site-2026.kmz · 1,284 shapes"
        backLabel="Back to the project. The draft is kept"
        onBack={fn()}
        toResolve={3}
        onToResolve={fn()}
        secondary={{
          label: "Discard",
          menuLabel: "Discard import…",
          onClick: fn(),
        }}
        primary={{
          label: "Confirm import",
          shortLabel: "Confirm",
          onClick: fn(),
        }}
      />
    ),
    map: (
      <div
        role="img"
        aria-label="The map"
        className="flex h-full items-center justify-center bg-subtle"
      >
        <Filler>The map</Filler>
      </div>
    ),
    panels: [
      {
        id: "shapes",
        label: "Shapes",
        count: 1284,
        content: <Filler>The list of shapes</Filler>,
      },
    ],
    details: <Filler>The details of the selection</Filler>,
  },
  render: function Page(args) {
    const [open, setOpen] = useState(false);
    return (
      <ReviewLayout
        {...args}
        className="h-dvh"
        detailsOpen={open}
        onDetailsClose={() => {
          setOpen(false);
        }}
      />
    );
  },
});

/** Three columns, two, or a map over a sheet, by the page's own width. */
export const Card = meta.story({
  parameters: { controls: { disable: true } },
});

/** Beside an open sidebar the page is narrow, however wide the window is. */
export const InANarrowColumn = meta.story({
  globals: atDesktop,
  render: (args) => (
    <div className="h-dvh max-w-dialog-width-sm">
      <ReviewLayout {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(await c.findByRole("tab", { name: "Details" })).toBeVisible();
    await expect(c.getByRole("button", { name: "More" })).toBeVisible();
    await expect(
      c.queryByRole("button", { name: "Discard" }),
    ).not.toBeInTheDocument();
  },
});

/** Dragged, the sheet stops at the nearest of its three heights. A press steps. */
export const DraggingTheSheet = meta.story({
  globals: atMobile,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const map = c.getByRole("img", { name: "The map" });
    const height = () => map.getBoundingClientRect().height;
    const half = height();
    const grabber = await c.findByRole("button", { name: /^Make the panel/ });
    const { bottom } = canvasElement.ownerDocument.body.getBoundingClientRect();
    const dragTo = async (y: number) => {
      const from = grabber.getBoundingClientRect();
      await userEvent.pointer([
        {
          keys: "[MouseLeft>]",
          target: grabber,
          coords: { clientX: from.x, clientY: from.y },
        },
        { target: grabber, coords: { clientX: from.x, clientY: y } },
        { keys: "[/MouseLeft]", target: grabber },
      ]);
    };
    await dragTo(bottom);
    const most = height();
    await expect(most).toBeGreaterThan(half);
    await dragTo(0);
    await expect(height()).toBeLessThan(half);
    await expect(height()).toBeGreaterThan(0);
    await dragTo(bottom / 2);
    await expect(height()).toBe(half);
    // Pressed, it goes up, and from the top back to half.
    await userEvent.click(grabber);
    await expect(height()).toBeLessThan(half);
    await expect(grabber).toHaveAccessibleName("Make the panel shorter");
    await userEvent.click(grabber);
    await expect(height()).toBe(half);
  },
});
