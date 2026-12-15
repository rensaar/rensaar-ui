import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Plus } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { phoneQuery } from "../../lib/media.ts";
import { setMedia } from "../../../test/media.ts";
import { type Workspace, WorkspaceSwitcher } from "./WorkspaceSwitcher.tsx";

const three: Workspace[] = [
  { id: "r", name: "Rensaar Projects", plan: "Business", seats: "42 seats" },
  { id: "s", name: "Suryodaya EPC", plan: "Team", role: "Designer" },
  { id: "g", name: "Green Ridge", plan: "Trial", trialDaysLeft: 2 },
];
const many = [
  ...three,
  ...["Alpha", "Beta", "Gamma"].map((name) => ({
    id: name,
    name,
    plan: "Team",
  })),
];

describe("WorkspaceSwitcher", () => {
  it("keeps the focus in the search under the mouse, and goes back to it", async () => {
    const user = userEvent.setup();
    render(
      <WorkspaceSwitcher workspaces={many} currentId="r" onSwitch={vi.fn()} />,
    );
    await user.click(screen.getByRole("button"));
    const search = screen.getByRole("searchbox");
    await vi.waitFor(() => {
      expect(search).toHaveFocus();
    });
    await user.hover(screen.getByRole("menuitemradio", { name: /Alpha/ }));
    await user.hover(screen.getByRole("menuitemradio", { name: /Beta/ }));
    expect(search).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(search).not.toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(search).toHaveFocus();
    await user.tab();
    expect(search).not.toHaveFocus();
    await user.tab({ shift: true });
    expect(search).toHaveFocus();
  });

  it("names the current one and switches", async () => {
    const user = userEvent.setup();
    const onSwitch = vi.fn();
    render(
      <WorkspaceSwitcher
        workspaces={three}
        currentId="r"
        onSwitch={onSwitch}
      />,
    );
    await user.click(
      screen.getByRole("button", {
        name: "Switch workspace: Rensaar Projects Business · 42 seats",
      }),
    );
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(
      screen.getByRole("menuitemradio", { name: /Rensaar Projects/ }),
    ).toBeChecked();
    expect(screen.getByText("2 days left")).toHaveClass("text-warning-text");
    await user.click(screen.getByRole("menuitemradio", { name: /Suryodaya/ }));
    expect(onSwitch).toHaveBeenCalledWith("s");
  });

  it("searches from six, and Arrow Down goes to the list", async () => {
    const user = userEvent.setup();
    render(
      <WorkspaceSwitcher workspaces={many} currentId="r" onSwitch={vi.fn()} />,
    );
    await user.click(screen.getByRole("button"));
    const search = screen.getByRole("searchbox", { name: "Find a workspace" });
    await vi.waitFor(() => {
      expect(search).toHaveFocus();
    });
    await user.keyboard("gre");
    expect(search).toHaveValue("gre");
    expect(screen.getAllByRole("menuitemradio")).toHaveLength(1);
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitemradio")).toHaveFocus();
  });

  it("is a sheet on a phone, with the actions", async () => {
    setMedia(phoneQuery);
    const user = userEvent.setup();
    const create = vi.fn();
    render(
      <WorkspaceSwitcher
        compact
        workspaces={three}
        currentId="r"
        onSwitch={vi.fn()}
        actions={[
          [{ label: "Create workspace", icon: Plus, onSelect: create }],
        ]}
      />,
    );
    await user.click(screen.getByRole("button"));
    expect(
      screen.getByRole("dialog", { name: "Workspaces" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Create workspace" }));
    expect(create).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
