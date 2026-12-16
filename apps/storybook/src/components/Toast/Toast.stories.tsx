import { component } from "@rensaar/tokens";
import {
  Button,
  type StatusTone,
  Toast,
  ToastProvider,
  ToastViewport,
} from "@rensaar/ui";
import { useState } from "react";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const messages: Record<StatusTone, [title: string, description: string]> = {
  info: ["Layout saved as a draft", "Pavagada Phase 2, revision C"],
  success: ["Layout exported", "Pavagada Phase 2 · DXF, PDF"],
  warning: ["Exported without cable routing", "Pavagada Phase 2 · DXF"],
  danger: ["Export failed", "Pavagada Phase 2 · DXF. The layout is unchanged."],
};

const Stack = ({ tones }: { tones: StatusTone[] }) => (
  <ToastProvider duration={Infinity}>
    {tones.map((tone) => (
      <Toast key={tone} tone={tone} description={messages[tone][1]}>
        {messages[tone][0]}
      </Toast>
    ))}
    <ToastViewport />
  </ToastProvider>
);

const meta = preview.meta({
  title: "Components/Feedback/Toast",
  component: Stack,
  args: { tones: ["success"] },
  // Each in its own frame on the docs page: toasts sit in the page's corner.
  parameters: {
    docs: { story: { inline: false, height: component["toast-width"] } },
  },
});

const toastOf = (text: RegExp) => {
  const li = screen
    .getAllByText(text)
    .map((el) => el.closest("li"))
    .find((el) => el !== null);
  if (!li) throw new Error("no toast");
  return li;
};
const settled = (el: Element) =>
  Promise.all(el.getAnimations().map((a) => a.finished));

/** The approved Toast card, rebuilt from the component. */
export const Card = meta.story({
  render: () => (
    <ToastProvider duration={Infinity}>
      <Toast tone="success" description="Pavagada Phase 2 · DXF, PDF">
        Layout exported
      </Toast>
      <Toast
        inverse
        action={<Button variant="link">Undo</Button>}
        actionAltText="Undo archiving the project"
      >
        Project archived
      </Toast>
      <Toast
        tone="danger"
        description="Pavagada Phase 2 · DXF. The layout is unchanged."
        action={<Button variant="link">Try again</Button>}
        actionAltText="Try again from the project's Exports tab"
      >
        Export failed
      </Toast>
      <ToastViewport />
    </ToastProvider>
  ),
});

export const Default = meta.story({
  play: async () => {
    const toast = toastOf(/Layout exported/);
    const s = getComputedStyle(toast);
    await expect(s.backgroundColor).toBe(rgb("color-surface-overlay"));
    await expect(s.color).toBe(rgb("color-text"));
    await expect(s.boxShadow).not.toBe("none");
    await expect(px(s.borderTopLeftRadius)).toBe(token("space-2"));
    const icon = toast.querySelector("svg");
    if (!icon) throw new Error("no icon");
    await expect(getComputedStyle(icon).color).toBe(rgb("color-success"));
    await expect(px(getComputedStyle(icon).width)).toBe(token("icon-lg"));
    await settled(toast);
    await expect(
      within(toast).getByRole("button", { name: "Dismiss" }),
    ).toBeVisible();
  },
});

/** At most three show; the oldest make room. */
export const Stacked = meta.story({
  args: { tones: ["info", "success", "warning", "danger"] },
  play: async () => {
    const expected = [
      [/draft/, "color-brand-text"],
      [/Layout exported/, "color-success"],
      [/without cable/, "color-warning"],
      [/Export failed/, "color-danger"],
    ] as const;
    const boxes: DOMRect[] = [];
    for (const [text, colour] of expected) {
      const toast = toastOf(text);
      const icon = toast.querySelector("svg");
      if (!icon) throw new Error("no icon");
      await expect(getComputedStyle(icon).color).toBe(rgb(colour));
      await settled(toast);
      boxes.push(toast.getBoundingClientRect());
    }
    await expect(toastOf(/draft/)).not.toBeVisible();
    // The three newest, newest at the bottom, apart.
    const shown = boxes.slice(1);
    for (let i = 1; i < shown.length; i++) {
      const [above, below] = [shown[i - 1], shown[i]];
      if (!above || !below) throw new Error("missing toast");
      await expect(below.top).toBeGreaterThan(above.bottom);
    }
  },
});

export const OneLine = meta.story({
  render: () => (
    <ToastProvider duration={Infinity}>
      <Toast tone="success">Project renamed</Toast>
      <ToastViewport />
    </ToastProvider>
  ),
});

export const Dismiss = meta.story({
  play: async ({ userEvent }) => {
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    await waitFor(() =>
      expect(screen.queryByText(/Layout exported/)).toBeNull(),
    );
  },
});

const onUndo = fn();

/** Inverted, for undoing something. */
export const WithUndo = meta.story({
  render: () => (
    <ToastProvider duration={Infinity}>
      <Toast
        inverse
        action={
          <Button variant="link" onClick={onUndo}>
            Undo
          </Button>
        }
        actionAltText="Undo archiving the project"
      >
        Project archived
      </Toast>
      <Toast
        tone="danger"
        description="Pavagada Phase 2 · DXF. The layout is unchanged."
        action={<Button variant="link">Try again</Button>}
        actionAltText="Try again from the project's Exports tab"
      >
        Export failed
      </Toast>
      <ToastViewport />
    </ToastProvider>
  ),
  play: async ({ userEvent }) => {
    const toast = toastOf(/Project archived/);
    await expect(getComputedStyle(toast).backgroundColor).toBe(
      rgb("color-surface-inverse"),
    );
    const undo = within(toast).getByRole("button", { name: "Undo" });
    await expect(getComputedStyle(undo).color).toBe(
      rgb("color-brand-text-on-inverse"),
    );
    const dismiss = within(toast).getByRole("button", { name: "Dismiss" });
    await expect(getComputedStyle(dismiss).color).toBe(
      rgb("color-text-on-inverse"),
    );
    // Inside the inverse surface the ring changes; the toast's own ring is drawn
    // on the page, so it doesn't.
    await userEvent.tab();
    undo.focus();
    await expect(getComputedStyle(undo).outlineColor).toBe(
      rgb("color-focus-ring-on-inverse"),
    );
    toast.focus();
    await expect(getComputedStyle(toast).outlineColor).toBe(
      rgb("color-focus-ring"),
    );
    await userEvent.click(undo);
    await expect(onUndo).toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.queryByText("Project archived")).toBeNull(),
    );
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
        Export layout
      </Button>
      <Toast tone="success" open={open} onOpenChange={setOpen}>
        Layout exported
      </Toast>
      <ToastViewport />
    </ToastProvider>
  );
};

export const FromAnAction = meta.story({
  render: () => <Trigger />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Export layout" }),
    );
    await waitFor(() => expect(toastOf(/Layout exported/)).toBeVisible());
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async () => {
    const toast = toastOf(/Layout exported/);
    await settled(toast);
    // Across the bottom of the screen, 16px from each edge.
    const r = toast.getBoundingClientRect();
    await expect(r.left).toBeCloseTo(token("space-4"));
    await expect(window.innerWidth - r.right).toBeCloseTo(token("space-4"));
  },
});

export const Tablet = meta.story({
  globals: atTablet,
  play: async () => {
    const toast = toastOf(/Layout exported/);
    await settled(toast);
    const r = toast.getBoundingClientRect();
    await expect(r.width).toBeCloseTo(token("toast-width"));
    await expect(window.innerWidth - r.right).toBeCloseTo(token("space-4"));
  },
});
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
