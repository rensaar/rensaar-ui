import { render, screen } from "@testing-library/react";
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
