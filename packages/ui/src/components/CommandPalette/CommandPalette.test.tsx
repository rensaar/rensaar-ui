import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileText, Folder, Pencil } from "lucide-react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import {
  type CommandGroup,
  CommandPalette,
  type CommandPaletteProps,
} from "./CommandPalette.tsx";

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

const open = vi.fn();
const rename = vi.fn();
const projects = Array.from({ length: 7 }, (_, i) => ({
  id: `p${String(i + 1)}`,
  label: `Pavagada Phase ${String(i + 1)}`,
  meta: "Karnataka",
  icon: Folder,
  onSelect: () => {
    open(i + 1);
  },
}));
const groups = [
  { label: "Projects", items: projects },
  {
    label: "Actions",
    items: [
      { id: "pdf", label: "Export as PDF", icon: FileText, keywords: "print" },
      {
        id: "rename",
        label: "Rename this project",
        icon: Pencil,
        step: {
          label: "Rename",
          placeholder: "New name",
          defaultValue: "Pavagada",
          onSubmit: rename,
        },
      },
    ],
  },
];

function Demo(props: Partial<CommandPaletteProps>) {
  const [shown, setShown] = useState(false);
  return (
    <CommandPalette
      open={shown}
      onOpenChange={setShown}
      groups={groups}
      suggestions={[{ label: "Recent", items: projects.slice(0, 2) }]}
      {...props}
    />
  );
}

describe("CommandPalette", () => {
  it("names its groups, and tells the app when the search is gone", async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    render(
      <Demo
        groups={[{ label: "Go to", items: projects }]}
        onQueryChange={onQueryChange}
      />,
    );
    await user.keyboard("{Meta>}k{/Meta}pa");
    expect(screen.getByRole("group", { name: "Go to" })).toBeInTheDocument();
    expect(onQueryChange).toHaveBeenLastCalledWith("pa");
    await user.keyboard("{Escape}");
    expect(onQueryChange).toHaveBeenLastCalledWith("");
  });

  it("opens with ⌘K and Ctrl K, and closes with Escape", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.keyboard("{Meta>}k{/Meta}");
    expect(
      screen.getByRole("dialog", { name: "Command palette" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("shows ⌘K only while it listens for it", () => {
    const { rerender } = render(<Demo open />);
    expect(screen.getByText(/anywhere/)).toBeInTheDocument();
    rerender(<Demo open shortcut={false} />);
    expect(screen.queryByText(/anywhere/)).toBeNull();
  });

  it("starts with the suggestions, then searches every group", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.keyboard("{Meta>}k{/Meta}");
    expect(screen.getByRole("group", { name: "Recent" })).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(2);
    await user.keyboard("print");
    expect(
      screen.getByRole("option", { name: /Export as PDF/ }),
    ).toHaveAttribute("aria-selected", "true");
  });

  it("moves with the arrows and runs the row on Enter", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.keyboard("{Meta>}k{/Meta}pava{ArrowDown}{ArrowDown}{Enter}");
    expect(open).toHaveBeenLastCalledWith(3);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens web addresses in a new tab, and nothing else", async () => {
    const opened = vi.spyOn(window, "open").mockReturnValue(null);
    const user = userEvent.setup();
    const items = ["/billing", "javascript:alert(1)"].map((href, i) => ({
      id: href,
      label: `Page ${String(i)}`,
      icon: Folder,
      href,
    }));
    render(<Demo groups={[{ label: "Go to", items }]} />);
    const go = async (name: string) => {
      await user.keyboard(`{Meta>}k{/Meta}${name}{Meta>}{Enter}{/Meta}`);
    };
    await go("page 1");
    expect(opened).not.toHaveBeenCalled();
    await go("page 0");
    expect(opened).toHaveBeenCalledWith(
      new URL("/billing", window.location.href).href,
      "_blank",
      "noopener",
    );
    opened.mockRestore();
  });

  it("shows five of a group, then all of it", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.keyboard("{Meta>}k{/Meta}pava");
    expect(screen.getAllByRole("option")).toHaveLength(6);
    await user.click(screen.getByRole("option", { name: "Show all 7" }));
    expect(screen.getAllByRole("option")).toHaveLength(7);
  });

  it("asks what an action still needs, and goes back with Escape", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.keyboard("{Meta>}k{/Meta}rename{Enter}");
    const field = screen.getByRole("combobox", { name: "New name" });
    expect(field).toHaveValue("Pavagada");
    await user.keyboard("{Escape}");
    expect(
      screen.getByRole("combobox", { name: /Search projects/ }),
    ).toBeInTheDocument();
    await user.keyboard("rename{Enter}Rewa{Enter}");
    expect(rename).toHaveBeenLastCalledWith("Rewa");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("offers the help centre when nothing matches", async () => {
    const user = userEvent.setup();
    const onSearchHelp = vi.fn();
    render(<Demo onSearchHelp={onSearchHelp} />);
    await user.keyboard("{Meta>}k{/Meta}zzz");
    expect(screen.getByRole("status")).toHaveTextContent(
      "No matches for “zzz”",
    );
    await user.keyboard("{Enter}");
    expect(onSearchHelp).toHaveBeenCalledWith("zzz");
  });

  describe("with results from a server", () => {
    const actions = {
      label: "Actions",
      items: [{ id: "new", label: "New project bhadla", icon: FileText }],
    };
    const server = (state: Partial<CommandGroup>) => (
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        groups={[
          { label: "Projects", items: projects.slice(0, 1), ...state },
          actions,
        ]}
      />
    );

    it("keeps the last results, and says it is searching only when that takes time", () => {
      vi.useFakeTimers();
      try {
        render(server({ loading: true }));
        fireEvent.change(screen.getByRole("combobox"), {
          target: { value: "bhadla" },
        });
        // Found for an earlier search, so it doesn't match this one.
        expect(screen.getByRole("option", { name: /Pavagada/ })).toBeVisible();
        act(() => {
          vi.advanceTimersByTime(149);
        });
        expect(screen.getByRole("status")).toBeEmptyDOMElement();
        act(() => {
          vi.advanceTimersByTime(1);
        });
        expect(screen.getByRole("status")).toHaveTextContent("Searching…");
        expect(screen.getByRole("combobox")).toHaveAttribute(
          "aria-busy",
          "true",
        );
      } finally {
        vi.useRealTimers();
      }
    });

    it("doesn't say that nothing matches before the answer", async () => {
      const user = userEvent.setup();
      const { rerender } = render(server({ items: [], loading: true }));
      await user.type(screen.getByRole("combobox"), "xyz");
      expect(screen.queryByText(/No matches/)).toBeNull();
      rerender(server({ items: [] }));
      expect(screen.getByRole("status")).toHaveTextContent(/No matches/);
    });

    it("says a search failed, and tries again from the keyboard", async () => {
      const user = userEvent.setup();
      const onRetry = vi.fn();
      render(server({ items: [], error: "Couldn't search projects", onRetry }));
      await user.type(screen.getByRole("combobox"), "bhadla{Enter}");
      expect(onRetry).toHaveBeenCalledOnce();
      expect(screen.getByRole("dialog")).toBeVisible();
      expect(screen.getByRole("option", { name: /New project/ })).toBeVisible();
    });
  });
});
