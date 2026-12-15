import { useState } from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { phoneQuery } from "../../lib/media.ts";
import { setMedia } from "../../../test/media.ts";
import {
  NotificationCentre,
  type NotificationItem,
} from "./NotificationCentre.tsx";

const download = vi.fn();
const first: NotificationItem[] = [
  {
    id: "1",
    content: "Your export is ready",
    time: "2 min ago",
    day: "Today",
    kind: "jobs",
    unread: true,
    onOpen: vi.fn(),
    action: { label: "Download", onClick: download },
  },
  {
    id: "2",
    content: "Kavya mentioned you",
    time: "Yesterday",
    day: "Earlier",
    kind: "mentions",
    unread: true,
    person: { name: "Kavya S." },
    onOpen: vi.fn(),
  },
  { id: "3", content: "Invoice paid", time: "12 Jun", day: "Earlier" },
];
let push: (item: NotificationItem) => void;

function Demo() {
  const [items, setItems] = useState(first);
  push = (item) => {
    setItems([item, ...items]);
  };
  const read = (id?: string) => {
    setItems(
      items.map((i) =>
        id === undefined || i.id === id ? { ...i, unread: false } : i,
      ),
    );
  };
  return (
    <NotificationCentre
      items={items}
      onRead={read}
      onReadAll={() => {
        read();
      }}
    />
  );
}

describe("NotificationCentre", () => {
  it("doesn't announce the first load", () => {
    const shared = { onRead: vi.fn(), onReadAll: vi.fn() };
    const { rerender } = render(
      <NotificationCentre {...shared} items={[]} loading />,
    );
    rerender(<NotificationCentre {...shared} items={first} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    const more = { ...first[0], id: "4" } as NotificationItem;
    rerender(<NotificationCentre {...shared} items={[more, ...first]} />);
    expect(screen.getByRole("status")).toHaveTextContent("1 new notification");
  });

  it("says how many are unread, and groups by day", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(
      screen.getByRole("button", { name: "Notifications, 2 unread" }),
    );
    expect(screen.getByRole("region", { name: "Today" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Unread: Your export is ready" }),
    ).toBeInTheDocument();
  });

  it("marks one read when it is acted on, and stays open", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    const bell = screen.getByRole("button");
    await user.click(bell);
    await user.click(screen.getByRole("button", { name: "Download" }));
    expect(download).toHaveBeenCalledOnce();
    expect(bell).toHaveAccessibleName("Notifications, 1 unread");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("opens an item, marks it read and closes", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button"));
    await user.click(
      screen.getByRole("button", { name: "Unread: Kavya mentioned you" }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button")).toHaveAccessibleName(
      "Notifications, 1 unread",
    );
  });

  it("filters by tab, says when there is none, and marks all read", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("button"));
    await user.click(screen.getByRole("tab", { name: "Mentions" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Mark all as read" }));
    expect(
      screen.getByRole("button", { name: "Mark all as read" }),
    ).toBeDisabled();
  });

  it("announces one that arrives", () => {
    render(<Demo />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    act(() => {
      push({
        id: "9",
        content: "New",
        time: "Now",
        day: "Today",
        unread: true,
      });
    });
    expect(screen.getByRole("status")).toHaveTextContent("1 new notification");
  });

  it("is empty when all is read, and a sheet with Close on a phone", async () => {
    setMedia(phoneQuery);
    const user = userEvent.setup();
    render(
      <NotificationCentre items={[]} onRead={vi.fn()} onReadAll={vi.fn()} />,
    );
    await user.click(screen.getByRole("button", { name: "Notifications" }));
    expect(screen.getByText("You’re all caught up")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
