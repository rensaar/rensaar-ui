import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LeavePageDialog, StickySaveBar } from "./StickySaveBar.tsx";

describe("StickySaveBar", () => {
  it("shows only while there are changes, and says which", () => {
    const { rerender } = render(
      <StickySaveBar changes={[]} onSave={vi.fn()} onDiscard={vi.fn()} />,
    );
    expect(screen.queryByRole("region")).toBeNull();
    rerender(
      <StickySaveBar
        changes={["Workspace name", "Default units"]}
        onSave={vi.fn()}
        onDiscard={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("region", { name: "Unsaved changes" }),
    ).toHaveTextContent(
      "You have 2 unsaved changes · Workspace name, Default units",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "You have 2 unsaved changes",
    );
  });

  it("saves with ⌘S, once at a time", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const { rerender } = render(
      <StickySaveBar changes={["Name"]} onSave={onSave} onDiscard={vi.fn()} />,
    );
    await user.keyboard("{Meta>}s{/Meta}");
    expect(onSave).toHaveBeenCalledOnce();
    rerender(
      <StickySaveBar
        changes={["Name"]}
        saving
        onSave={onSave}
        onDiscard={vi.fn()}
      />,
    );
    await user.keyboard("{Control>}s{/Control}");
    expect(onSave).toHaveBeenCalledOnce();
    expect(
      screen.getByRole("button", { name: "Save changes" }),
    ).toHaveAttribute("aria-busy", "true");
  });

  it("asks before the tab closes", () => {
    render(
      <StickySaveBar changes={["Name"]} onSave={vi.fn()} onDiscard={vi.fn()} />,
    );
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it("turns its message into the error", () => {
    render(
      <StickySaveBar
        changes={["Name"]}
        error="2 fields need fixing."
        onSave={vi.fn()}
        onDiscard={vi.fn()}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "2 fields need fixing.",
    );
  });
});

it("LeavePageDialog keeps people on the page with Escape", async () => {
  const user = userEvent.setup();
  const onKeep = vi.fn();
  render(
    <LeavePageDialog open count={3} onKeep={onKeep} onDiscard={vi.fn()} />,
  );
  expect(
    screen.getByRole("alertdialog", { name: "Discard 3 unsaved changes?" }),
  ).toBeInTheDocument();
  await user.keyboard("{Escape}");
  expect(onKeep).toHaveBeenCalledOnce();
});
