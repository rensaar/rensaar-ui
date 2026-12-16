import { useState } from "react";
import {
  Button,
  type CommandGroup,
  CommandPalette,
  type CommandPaletteProps,
} from "@rensaar/ui";
import {
  Copy,
  CreditCard,
  Download,
  Folder,
  FolderInput,
  Pencil,
  Plus,
  Settings,
} from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, settled, token } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const projects = [
  ["Pavagada Phase 2", "Tumakuru, Karnataka · 50.04 MWp · edited 2 min ago"],
  ["Pavagada Phase 3", "Tumakuru, Karnataka · draft"],
  ["Bhadla Block C", "Jodhpur, Rajasthan · 120 MWp · edited yesterday"],
  ["Charanka BESS", "Patan, Gujarat · 40 MWh · edited 3 Dec"],
  ["Rewa Unit 4", "Rewa, Madhya Pradesh · 62.5 MWp · edited 1 Dec"],
  ["Kurnool North", "Kurnool, Andhra Pradesh · 75 MWp · edited 28 Nov"],
  ["Kamuthi South", "Ramanathapuram, Tamil Nadu · 36 MWp · edited 20 Nov"],
].map(([label = "", meta], i) => ({
  id: String(i),
  label,
  meta,
  icon: Folder,
  onSelect: fn(),
}));

const actions: CommandGroup = {
  label: "Actions",
  items: [
    {
      id: "export",
      label: "Export Pavagada Phase 2 as PDF",
      icon: Download,
      shortcut: "⌘E",
      onSelect: fn(),
    },
    {
      id: "duplicate",
      label: "Duplicate Pavagada Phase 2",
      icon: Copy,
      onSelect: fn(),
    },
    {
      id: "rename",
      label: "Rename Pavagada Phase 2",
      icon: Pencil,
      step: {
        label: "Rename",
        placeholder: "New name",
        defaultValue: "Pavagada Phase 2",
        submitLabel: (name) => `Rename to “${name}”`,
        onSubmit: fn(),
      },
    },
    {
      id: "move",
      label: "Move Pavagada Phase 2 to a folder",
      icon: FolderInput,
      step: {
        label: "Move to",
        placeholder: "Find a folder",
        items: ["Karnataka", "Rajasthan", "Archive"].map((name) => ({
          id: name,
          label: name,
          icon: Folder,
          onSelect: fn(),
        })),
      },
    },
  ],
};

const groups: CommandGroup[] = [
  {
    label: "Projects",
    items: projects,
    showAllLabel: (n) => `Show all ${String(n)} projects`,
  },
  actions,
  {
    label: "Go to",
    items: [
      {
        id: "billing",
        label: "Settings → Billing",
        keywords: "pavagada invoice",
        icon: CreditCard,
        shortcut: "G B",
        href: "#billing",
      },
      { id: "settings", label: "Settings", icon: Settings, href: "#settings" },
    ],
  },
];

function Demo({
  initial = true,
  ...props
}: Partial<CommandPaletteProps> & { initial?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="p-4">
      <Button
        onClick={() => {
          setOpen(true);
        }}
      >
        Search
      </Button>
      <CommandPalette
        groups={groups}
        suggestions={[
          { label: "Recent", items: projects.slice(0, 5) },
          { ...actions, items: actions.items.slice(0, 2) },
        ]}
        onSearchHelp={fn()}
        {...props}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  );
}

const meta = preview.meta({
  title: "Components/Navigation/Command palette",
  component: CommandPalette,
  parameters: { bleed: true },
  args: { open: true, onOpenChange: fn(), groups, onSearchHelp: fn() },
  render: ({ onSearchHelp }) => <Demo onSearchHelp={onSearchHelp} />,
});

const page = (canvasElement: HTMLElement) =>
  within(canvasElement.ownerDocument.body);

const search =
  (text: string) =>
  async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const input = await page(canvasElement).findByRole("combobox");
    await userEvent.type(input, text);
    await settled();
  };

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  render: () => (
    <Demo
      groups={[
        { label: "Projects", items: projects.slice(0, 2) },
        { label: "Actions", items: actions.items.slice(0, 2) },
        {
          label: "Go to",
          items: (groups[2]?.items ?? [])
            .slice(0, 1)
            .map((i) => ({ ...i, icon: Settings })),
        },
      ]}
    />
  ),
  play: async (context) => {
    await search("pav")(context);
    const body = page(context.canvasElement);
    await expect(
      body.getByRole("dialog", { name: "Command palette" }),
    ).toBeVisible();
    const [first] = body.getAllByRole("option");
    if (!first) throw new Error("no row");
    await expect(getComputedStyle(first).backgroundColor).toBe(
      rgb("color-brand-subtle"),
    );
    const box = body.getByRole("dialog");
    await expect(box.getBoundingClientRect().width).toBeLessThanOrEqual(
      token("command-palette-width"),
    );
  },
});

/** Before anything is typed: the last five opened, then actions for this screen. */
export const Suggestions = meta.story({
  play: async ({ canvasElement }) => {
    const body = page(canvasElement);
    await body.findByRole("group", { name: "Recent" });
    await settled();
    await expect(body.getByRole("group", { name: "Recent" })).toBeVisible();
    await userEvent.keyboard("{ArrowUp}");
    const options = body.getAllByRole("option");
    await expect(options.at(-1)).toHaveAttribute("aria-selected", "true");
  },
});

/** Five of a group, then a row that shows the rest. */
export const ShowAll = meta.story({
  play: async (context) => {
    await search("a")(context);
    const body = page(context.canvasElement);
    await userEvent.click(
      body.getByRole("option", { name: "Show all 7 projects" }),
    );
    await expect(
      within(body.getByRole("group", { name: "Projects" })).getAllByRole(
        "option",
      ),
    ).toHaveLength(7);
  },
});

/** An action that needs an answer asks in the same field. Escape goes back. */
export const SecondStep = meta.story({
  play: async (context) => {
    await search("move{Enter}")(context);
    const body = page(context.canvasElement);
    await expect(
      body.getByRole("combobox", { name: "Find a folder" }),
    ).toHaveFocus();
    await expect(body.getAllByRole("option")).toHaveLength(3);
  },
});

export const NoMatches = meta.story({
  play: async (context) => {
    await search("substation")(context);
    await expect(
      page(context.canvasElement).getByRole("option", {
        name: "Search help for “substation”",
      }),
    ).toBeVisible();
  },
});

const server = (state: Partial<CommandGroup>): CommandGroup[] => [
  { label: "Projects", items: [], ...state },
  {
    label: "Actions",
    items: [
      { id: "new", label: "New project", icon: Plus, keywords: "bhadla" },
    ],
  },
];

/**
 * The approved CommandPaletteStates card. The projects come from a server: the
 * last ones stay, dimmed, and the actions are never dimmed.
 */
export const Searching = meta.story({
  render: () => (
    <Demo groups={server({ loading: true, items: projects.slice(2, 4) })} />
  ),
  play: async (context) => {
    await search("bhad")(context);
    const body = page(context.canvasElement);
    await body.findByText("Searching…", { selector: "[aria-hidden]" });
    const colour = (name: string) =>
      getComputedStyle(body.getByText(name)).color;
    await expect(colour("Charanka BESS")).toBe(rgb("color-text-muted"));
    await expect(colour("New project")).toBe(rgb("color-text-strong"));
  },
});

/** The search failed: its first row tries again, and the rest still works. */
export const SearchFailed = meta.story({
  render: () => (
    <Demo
      groups={server({ error: "Couldn't search projects", onRetry: fn() })}
    />
  ),
  play: async (context) => {
    await search("bhad")(context);
    await expect(
      page(context.canvasElement).getByRole("option", {
        name: "Couldn't search projects Try again",
      }),
    ).toBeVisible();
  },
});

/** ⌘K or Ctrl K opens it from anywhere. */
export const Shortcut = meta.story({
  render: () => <Demo initial={false} />,
  play: async ({ canvasElement }) => {
    const body = page(canvasElement);
    await userEvent.keyboard("{Control>}k{/Control}");
    await expect(await body.findByRole("combobox")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
  },
});

export const Dark = meta.story({
  tags: ["!test"],
  globals: { theme: "dark" },
  play: search("pav"),
});
export const Mobile = meta.story({ globals: atMobile, play: search("pav") });
export const Tablet = meta.story({
  tags: ["!test"],
  globals: atTablet,
  play: search("pav"),
});
export const Desktop = meta.story({
  tags: ["!test"],
  globals: atDesktop,
  play: search("pav"),
});
