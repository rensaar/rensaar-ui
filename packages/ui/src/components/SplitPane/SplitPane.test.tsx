import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SplitPane, type SplitPaneProps } from "./SplitPane.tsx";

const show = (props: Partial<SplitPaneProps> = {}) =>
  render(
    <SplitPane
      label="Resize layers"
      panel={<p>Layers</p>}
      defaultSize={280}
      min={200}
      max={400}
      {...props}
    >
      <p>Plan</p>
    </SplitPane>,
  );
const divider = () =>
  screen.getByRole("separator", { name: "Resize layers", hidden: true });

describe("SplitPane", () => {
  it("comes back at its last size after being dragged shut", () => {
    show();
    const at = (clientX: number) => ({ clientX, button: 0, pointerId: 1 });
    divider().setPointerCapture = vi.fn();
    fireEvent.pointerDown(divider(), at(280));
    fireEvent.pointerMove(divider(), at(150));
    fireEvent.pointerMove(divider(), at(20));
    fireEvent.pointerUp(divider(), at(20));
    expect(divider()).toHaveAttribute("aria-valuenow", "0");
    fireEvent.doubleClick(divider());
    expect(divider()).toHaveAttribute("aria-valuenow", "280");
  });

  it("keeps to limits that change, and tells the app what it restored", () => {
    localStorage.setItem("layers", '{"size":380,"shut":false}');
    const onSizeChange = vi.fn();
    show({ storageKey: "layers", max: 300, onSizeChange });
    expect(divider()).toHaveAttribute("aria-valuenow", "300");
    expect(onSizeChange).toHaveBeenLastCalledWith(300);
  });

  beforeEach(() => {
    localStorage.clear();
  });

  it("remembers the size and whether the panel is shut", async () => {
    const user = userEvent.setup();
    const onSizeChange = vi.fn();
    const { unmount } = show({ storageKey: "layers", onSizeChange });
    divider().focus();
    await user.keyboard("{ArrowRight}{Enter}");
    expect(onSizeChange.mock.calls).toEqual([[296], [0]]);
    unmount();
    show({ storageKey: "layers" });
    expect(divider()).toHaveAttribute("aria-valuenow", "0");
    divider().focus();
    await user.keyboard("{Enter}");
    expect(divider()).toHaveAttribute("aria-valuenow", "296");
  });

  it("grows a panel at the end towards the start", async () => {
    const user = userEvent.setup();
    show({ side: "end", orientation: "rows" });
    expect(divider()).toHaveAttribute("aria-orientation", "horizontal");
    divider().focus();
    await user.keyboard("{ArrowUp}");
    expect(divider()).toHaveAttribute("aria-valuenow", "296");
  });

  it("ignores a stored value it can't read", () => {
    localStorage.setItem("layers", "{oops");
    show({ storageKey: "layers" });
    expect(divider()).toHaveAttribute("aria-valuenow", "280");
  });
});
