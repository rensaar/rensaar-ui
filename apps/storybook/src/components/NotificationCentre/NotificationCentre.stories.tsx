import { useState } from "react";
import {
  NotificationCentre,
  type NotificationCentreProps,
  type NotificationItem,
} from "@rensaar/ui";
import { CircleCheck, Download, FileText, TriangleAlert } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, settled, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const items: NotificationItem[] = [
  {
    id: "pdf",
    content: (
      <>
        <strong>Pavagada Phase 2</strong> layout PDF is ready. 8 sheets, 14.2
        MB.
      </>
    ),
    time: "2 min ago",
    day: "Today",
    kind: "jobs",
    unread: true,
    icon: CircleCheck,
    tone: "success",
    onOpen: fn(),
    action: { label: "Download", icon: Download, onClick: fn() },
  },
  {
    id: "mention",
    content: (
      <>
        <strong>Kavya S.</strong> mentioned you on{" "}
        <strong>Bhadla Block C</strong>: “Can you check the string lengths on
        row 14?”
      </>
    ),
    time: "48 min ago",
    day: "Today",
    kind: "mentions",
    unread: true,
    person: { name: "Kavya S.", id: "kavya" },
    onOpen: fn(),
    action: { label: "Reply", onClick: fn() },
  },
  {
    id: "failed",
    content: (
      <>
        <strong>Charanka BESS</strong> export failed: sheet 4 has cables outside
        the site boundary.
      </>
    ),
    time: "3 hr ago",
    day: "Today",
    kind: "jobs",
    unread: true,
    icon: TriangleAlert,
    tone: "danger",
    onOpen: fn(),
    action: { label: "Show on canvas", onClick: fn() },
  },
  {
    id: "joined",
    content: (
      <>
        <strong>Rahul N.</strong> joined <strong>Rensaar Projects</strong>.
      </>
    ),
    time: "Yesterday",
    day: "Earlier",
    person: { name: "Rahul N.", id: "rahul" },
    onOpen: fn(),
  },
  {
    id: "invoice",
    content: "Your invoice for December, ₹ 48,250, is ready.",
    time: "1 Dec 2026",
    dateTime: "2026-12-01",
    day: "Earlier",
    icon: FileText,
    href: "#invoice",
  },
];

function Demo({
  start = items,
  ...props
}: Partial<NotificationCentreProps> & { start?: NotificationItem[] }) {
  const [list, setList] = useState(start);
  const read = (id?: string) => {
    setList(
      list.map((i) =>
        id === undefined || i.id === id ? { ...i, unread: false } : i,
      ),
    );
  };
  return (
    <div className="flex justify-end p-4">
      <NotificationCentre
        onSettings={fn()}
        footer={
          <a href="#all" className="text-brand-text touch-area">
            View all notifications
          </a>
        }
        {...props}
        items={list}
        onRead={read}
        onReadAll={() => {
          read();
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: "Components/Feedback/Notification centre",
  component: NotificationCentre,
  parameters: { bleed: true },
  args: { items, onRead: fn(), onReadAll: fn() },
  render: () => <Demo />,
});

const page = (canvasElement: HTMLElement) =>
  within(canvasElement.ownerDocument.body);
const open = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  await userEvent.click(
    within(canvasElement).getByRole("button", { name: /^Notifications/ }),
  );
  await settled();
};

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  play: async (context) => {
    await open(context);
    const panel = page(context.canvasElement).getByRole("dialog", {
      name: "Notifications",
    });
    await expect(within(panel).getAllByRole("listitem")).toHaveLength(5);
    const ready = within(panel).getByRole("button", {
      name: /Pavagada Phase 2 layout PDF is ready/,
    });
    const dot = ready.closest("li")?.querySelector(".bg-brand");
    if (!dot) throw new Error("no dot");
    await expect(getComputedStyle(dot).backgroundColor).toBe(
      rgb("color-brand"),
    );
    await expect(px(getComputedStyle(dot).width)).toBe(token("status-dot"));
  },
});

/** Acting on one marks it read; the panel stays. */
export const Acting = meta.story({
  play: async (context) => {
    await open(context);
    const body = page(context.canvasElement);
    await userEvent.click(body.getByRole("button", { name: "Download" }));
    await expect(
      context.canvas.getByRole("button", { name: "Notifications, 2 unread" }),
    ).toBeVisible();
    await userEvent.click(body.getByRole("tab", { name: "Mentions" }));
    await expect(body.getAllByRole("listitem")).toHaveLength(1);
    const readAll = body.getByRole("button", { name: "Mark all as read" });
    await userEvent.click(readAll);
    await expect(readAll).toBeDisabled();
    await expect(
      context.canvas.getByRole("button", { name: "Notifications" }),
    ).toBeVisible();
  },
});

export const Empty = meta.story({
  render: () => <Demo start={[]} footer={undefined} />,
  play: async (context) => {
    await open(context);
    await expect(
      page(context.canvasElement).getByText("You’re all caught up"),
    ).toBeVisible();
  },
});

/** The bell never counts past nine. */
export const ManyUnread = meta.story({
  render: () => (
    <Demo
      start={Array.from({ length: 12 }, (_, i) => ({
        id: String(i),
        content: `Block ${String(i + 1)} was exported.`,
        time: "Today",
        day: "Today",
        unread: true,
        onOpen: fn(),
      }))}
    />
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Notifications, 9+ unread" }),
    ).toHaveTextContent("9+");
  },
});

export const Opened = meta.story({ play: open });
export const Mobile = meta.story({
  globals: atMobile,
  play: async (context) => {
    await open(context);
    const sheet = page(context.canvasElement).getByRole("dialog");
    await expect(sheet.getBoundingClientRect().width).toBe(window.innerWidth);
    await expect(
      within(sheet).getByRole("button", { name: "Close" }),
    ).toBeVisible();
  },
});
export const Tablet = meta.story({
  tags: ["!test"],
  globals: atTablet,
  play: open,
});
export const Desktop = meta.story({
  tags: ["!test"],
  globals: atDesktop,
  play: open,
});
