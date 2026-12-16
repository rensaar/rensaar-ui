import { useState } from "react";
import {
  type Workspace,
  type WorkspaceAction,
  WorkspaceSwitcher,
} from "@rensaar/ui";
import { Mail, Plus, Settings } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, settled, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const workspaces: Workspace[] = [
  {
    id: "rensaar",
    name: "Rensaar Projects",
    plan: "Business",
    role: "Owner",
    seats: "42 seats",
  },
  { id: "surya", name: "Surya EPC", plan: "Team", role: "Designer" },
  {
    id: "kaveri",
    name: "Kaveri Green Energy",
    plan: "Trial",
    trialDaysLeft: 9,
  },
];
const many: Workspace[] = [
  ...workspaces,
  { id: "aravalli", name: "Aravalli Power", plan: "Team", role: "Viewer" },
  { id: "konkan", name: "Konkan Renewables", plan: "Trial", trialDaysLeft: 2 },
  { id: "deccan", name: "Deccan Solar", plan: "Business", role: "Designer" },
];
const actions: WorkspaceAction[][] = [
  [
    { label: "Create a workspace", icon: Plus, onSelect: fn() },
    { label: "Invitations", icon: Mail, count: 1, onSelect: fn() },
  ],
  [
    {
      label: "Workspace settings",
      icon: Settings,
      shortcut: "G S",
      onSelect: fn(),
    },
  ],
];

const meta = preview.meta({
  title: "Components/Navigation/Workspace switcher",
  component: WorkspaceSwitcher,
  args: { workspaces, currentId: "rensaar", onSwitch: fn(), actions },
  render: function Demo(args) {
    const [id, setId] = useState(args.currentId);
    return (
      <div
        className={
          args.compact
            ? undefined
            : "w-sidebar-width max-w-full rounded-md border border-default bg-subtle p-2"
        }
      >
        <WorkspaceSwitcher
          {...args}
          currentId={id}
          onSwitch={(next) => {
            args.onSwitch(next);
            setId(next);
          }}
        />
      </div>
    );
  },
});

const page = (canvasElement: HTMLElement) =>
  within(canvasElement.ownerDocument.body);
const open = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  await userEvent.click(within(canvasElement).getByRole("button"));
  await settled();
};

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  play: async (context) => {
    await open(context);
    const menu = page(context.canvasElement).getByRole("menu", {
      name: "Switch workspace",
    });
    const current = within(menu).getByRole("menuitemradio", { checked: true });
    await expect(current).toHaveTextContent("Rensaar Projects");
    const check = current.querySelector(".lucide-check");
    if (!check) throw new Error("no check");
    await expect(getComputedStyle(check).color).toBe(rgb("color-brand-text"));
    await expect(px(getComputedStyle(menu).width)).toBe(
      token("workspace-menu-width"),
    );
  },
});

export const Switching = meta.story({
  play: async (context) => {
    await open(context);
    await userEvent.click(
      page(context.canvasElement).getByRole("menuitemradio", {
        name: /Surya EPC/,
      }),
    );
    await expect(context.args.onSwitch).toHaveBeenCalledWith("surya");
    await expect(
      context.canvas.getByRole("button", { name: /Surya EPC/ }),
    ).toBeVisible();
  },
});

/** From six workspaces, the menu starts with a search. */
export const Search = meta.story({
  args: { workspaces: many },
  play: async (context) => {
    await open(context);
    const body = page(context.canvasElement);
    const search = body.getByRole("searchbox", { name: "Find a workspace" });
    await expect(search).toBeVisible();
    await userEvent.type(search, "kon");
    await expect(body.getAllByRole("menuitemradio")).toHaveLength(1);
    // The last three days of a trial are in amber.
    await expect(getComputedStyle(body.getByText("2 days left")).color).toBe(
      rgb("color-warning-text"),
    );
    await userEvent.keyboard("{ArrowDown}");
    await expect(body.getByRole("menuitemradio")).toHaveFocus();
  },
});

/** Only the avatar, in a collapsed sidebar or a phone's top bar. */
export const Compact = meta.story({
  args: { compact: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", {
        name: "Switch workspace: Rensaar Projects",
      }),
    ).toBeVisible();
  },
});

export const Opened = meta.story({ play: open });
export const Mobile = meta.story({
  globals: atMobile,
  play: async (context) => {
    await open(context);
    await expect(
      page(context.canvasElement).getByRole("dialog", { name: "Workspaces" }),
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
