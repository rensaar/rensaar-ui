import { component } from "@rensaar/tokens";
import { useState } from "react";
import {
  Button,
  ConnectionBanner,
  ToastProvider,
  ToastViewport,
} from "@rensaar/ui";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Connection banner",
  component: ConnectionBanner,
  args: {
    offline: true,
    onRetry: fn(),
    children:
      "You can keep looking, but changes won't save until you're back online.",
  },
  render: (args) => (
    <ToastProvider>
      <ConnectionBanner {...args} />
      <ToastViewport />
    </ToastProvider>
  ),
  parameters: {
    docs: { story: { inline: false, height: component["popover-width"] } },
  },
});

const shown = () =>
  screen.findByText(/You're offline|aren't saved/, {}, { timeout: 4000 });

/** The approved card, rebuilt from the component: offline, then with changes that didn't save. */
export const Card = meta.story({
  render: (args) => (
    <ToastProvider>
      <div className="flex flex-col gap-4">
        <ConnectionBanner {...args} />
        <ConnectionBanner {...args} unsaved={2} />
      </div>
      <ToastViewport />
    </ToastProvider>
  ),
  play: async ({ canvas, args }) => {
    await canvas.findByText("You're offline", {}, { timeout: 4000 });
    const alert = canvas.getByRole("alert");
    await expect(alert).toHaveTextContent("2 changes aren't saved");
    await expect(
      getComputedStyle(alert.firstElementChild ?? alert).backgroundColor,
    ).toBe(rgb("color-danger-subtle"));
    await userEvent.click(canvas.getByRole("button", { name: "Retry now" }));
    await expect(args.onRetry).toHaveBeenCalled();
  },
});

/** The connection goes and comes back. A gap under 2 seconds shows nothing. */
export const ComingBack = meta.story({
  render: function Demo(args) {
    const [offline, setOffline] = useState(false);
    return (
      <ToastProvider>
        <ConnectionBanner
          {...args}
          offline={offline}
          backLabel="Back online. Your changes are saved."
          className="mb-4"
        />
        <Button
          onClick={() => {
            setOffline(!offline);
          }}
        >
          {offline ? "Connect again" : "Lose the connection"}
        </Button>
        <ToastViewport />
      </ToastProvider>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Lose the connection" }),
    );
    await expect(screen.queryByText("You're offline")).toBeNull();
    await shown();
    await userEvent.click(
      canvas.getByRole("button", { name: "Connect again" }),
    );
    await waitFor(() =>
      expect(
        screen.getAllByText("Back online. Your changes are saved.")[0],
      ).toBeVisible(),
    );
    await expect(screen.queryByText("You're offline")).toBeNull();
  },
});

export const Dark = meta.story({
  globals: { theme: "dark" },
  args: { unsaved: 2 },
});
/** Without the countdown. */
export const Mobile = meta.story({
  globals: atMobile,
  play: async () => {
    await shown();
    await expect(screen.getByText(/^Retrying in/)).not.toBeVisible();
  },
});
export const Tablet = meta.story({
  globals: atTablet,
  play: async () => {
    await shown();
    await expect(screen.getByText(/^Retrying in/)).toBeVisible();
  },
});
export const Desktop = meta.story({
  globals: atDesktop,
  play: async () => {
    await shown();
  },
});
