import { iconSize, textStyle } from "@rensaar/tokens";
import {
  Button,
  Toast,
  ToastProvider,
  ToastViewport,
  type StatusTone,
} from "@rensaar/ui";
import { useState } from "react";
import { expect, screen, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const messages: Record<StatusTone, string> = {
  info: "Layout saved as a draft.",
  success: "Invoice sent to Suryodaya Renewables.",
  warning: "Yield report is using last year’s weather file.",
  error: "Couldn’t reach the server. Your changes are kept on this device.",
};

const Stack = ({ tones }: { tones: StatusTone[] }) => (
  <ToastProvider duration={Infinity}>
    {tones.map((tone) => (
      <Toast key={tone} tone={tone}>
        {messages[tone]}
      </Toast>
    ))}
    <ToastViewport />
  </ToastProvider>
);

const meta = preview.meta({
  title: "Components/Feedback/Toast",
  component: Stack,
  args: { tones: ["success"] },
  parameters: { layout: "fullscreen" },
});

const toastOf = (text: RegExp) => {
  const li = screen.getByText(text).closest("li");
  if (!li) throw new Error("no toast");
  return li;
};

export const Default = meta.story({
  play: async () => {
    const toast = toastOf(/Invoice sent/);
    const s = getComputedStyle(toast);
    await expect(s.backgroundColor).toBe(rgb("color-bg"));
    await expect(s.borderTopColor).toBe(rgb("color-divider"));
    await expect(s.boxShadow).not.toBe("none");
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    await expect(s.fontSize).toBe(textStyle["input-text"].fontSize);
    await expect(s.color).toBe(rgb("color-text"));
    const icon = toast.querySelector("svg");
    if (!icon) throw new Error("no icon");
    await expect(getComputedStyle(icon).color).toBe(rgb("color-success"));
    await expect(px(getComputedStyle(icon).width)).toBe(iconSize.status);
    const dismiss = within(toast).getByRole("button", { name: "Dismiss" });
    await expect(getComputedStyle(dismiss).color).toBe(rgb("color-text"));
  },
});

export const Stacked = meta.story({
  args: { tones: ["info", "success", "warning", "error"] },
  play: async () => {
    const expected = [
      [/draft/, "color-accent"],
      [/Invoice sent/, "color-success"],
      [/weather/, "color-warning"],
      [/server/, "color-error"],
    ] as const;
    const boxes: DOMRect[] = [];
    for (const [text, colour] of expected) {
      const toast = toastOf(text);
      const icon = toast.querySelector("svg");
      if (!icon) throw new Error("no icon");
      await expect(getComputedStyle(icon).color).toBe(rgb(colour));
      boxes.push(toast.getBoundingClientRect());
    }
    // Stacked in order, newest at the bottom, apart.
    for (let i = 1; i < boxes.length; i++) {
      const [above, below] = [boxes[i - 1], boxes[i]];
      if (!above || !below) throw new Error("missing toast");
      await expect(below.top).toBeGreaterThan(above.bottom);
    }
  },
});

export const Dismiss = meta.story({
  play: async ({ userEvent }) => {
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    await expect(screen.queryByText(/Invoice sent/)).toBeNull();
  },
});

const Trigger = () => {
  const [open, setOpen] = useState(false);
  return (
    <ToastProvider>
      <Button
        variant="primary"
        onClick={() => {
          setOpen(true);
        }}
      >
        Send invoice
      </Button>
      <Toast tone="success" open={open} onOpenChange={setOpen}>
        Invoice sent.
      </Toast>
      <ToastViewport />
    </ToastProvider>
  );
};

export const FromAnAction = meta.story({
  render: () => <Trigger />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Send invoice" }));
    await expect(await screen.findByText("Invoice sent.")).toBeVisible();
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async () => {
    // Across the bottom of the screen, space-3 from each edge.
    const r = toastOf(/Invoice sent/).getBoundingClientRect();
    await expect(r.left).toBeCloseTo(window.innerWidth - r.right);
  },
});

export const Tablet = meta.story({
  globals: atTablet,
  play: async () => {
    const r = toastOf(/Invoice sent/).getBoundingClientRect();
    await expect(r.width).toBeCloseTo(token("toast-width"));
    await expect(r.right).toBeLessThan(window.innerWidth);
  },
});
export const Desktop = meta.story({ globals: atDesktop });
