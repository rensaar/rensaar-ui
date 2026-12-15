import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrap,
  type TableWrapProps,
} from "./Table.tsx";

const columns = [
  { id: "name", label: "Project" },
  { id: "status", label: "Status" },
  { id: "modules", label: "Modules" },
  { id: "ratio", label: "DC/AC ratio", defaultHidden: true },
];

const Projects = (props: Partial<TableWrapProps>) => (
  <TableWrap label="Projects" columns={columns} columnChooser {...props}>
    <Table>
      <TableHead>
        <TableRow>
          {columns.map((c) => (
            <TableHeaderCell key={c.id} column={c.id}>
              {c.label}
            </TableHeaderCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          {columns.map((c) => (
            <TableCell key={c.id} column={c.id}>
              {`${c.id} cell`}
            </TableCell>
          ))}
        </TableRow>
      </TableBody>
    </Table>
  </TableWrap>
);

const heads = () =>
  screen.getAllByRole("columnheader").map((th) => th.textContent);
const cells = () => screen.getAllByRole("cell").map((td) => td.textContent);

describe("choosing columns", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("turns a whole column on or off at once, and Reset puts them back", async () => {
    const user = userEvent.setup();
    const onLayoutChange = vi.fn();
    render(<Projects onLayoutChange={onLayoutChange} />);
    expect(heads()).toEqual(["Project", "Status", "Modules"]);
    await user.click(screen.getByRole("button", { name: "Columns 3 of 4" }));
    const panel = within(screen.getByRole("dialog", { name: "Columns" }));
    await user.click(panel.getByRole("checkbox", { name: "DC/AC ratio" }));
    await user.click(panel.getByRole("checkbox", { name: "Status" }));
    expect(onLayoutChange).toHaveBeenLastCalledWith({
      widths: {},
      shown: { ratio: true, status: false },
    });
    expect(cells()).toEqual(["name cell", "modules cell", "ratio cell"]);
    await user.click(panel.getByRole("button", { name: "Reset" }));
    expect(cells()).toEqual(["name cell", "status cell", "modules cell"]);
  });

  it("keeps the name and one more column on", async () => {
    const user = userEvent.setup();
    render(<Projects />);
    await user.click(screen.getByRole("button", { name: /Columns/ }));
    expect(
      screen.getByRole("checkbox", { name: "Project Always shown" }),
    ).toBeDisabled();
    await user.click(screen.getByRole("checkbox", { name: "Status" }));
    expect(screen.getByRole("checkbox", { name: "Modules" })).toBeDisabled();
    await user.click(screen.getByRole("checkbox", { name: "Status" }));
    expect(screen.getByRole("checkbox", { name: "Modules" })).toBeEnabled();
  });

  it("remembers choices under the storage key, and survives a broken one", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Projects storageKey="projects" />);
    await user.click(screen.getByRole("button", { name: /Columns/ }));
    await user.click(screen.getByRole("checkbox", { name: "Status" }));
    unmount();
    const again = render(<Projects storageKey="projects" />);
    expect(heads()).toEqual(["Project", "Modules"]);
    again.unmount();
    localStorage.setItem("projects", "{not json");
    render(<Projects storageKey="projects" />);
    expect(heads()).toEqual(["Project", "Status", "Modules"]);
  });
});

describe("resizing columns", () => {
  it("names the column without its handle, and gives a saved width back", () => {
    render(
      <Projects
        resizable
        defaultLayout={{
          widths: { name: 200, status: 90, modules: 120 },
          shown: {},
        }}
      />,
    );
    const status = screen.getByRole("columnheader", { name: "Status" });
    expect(status).toHaveStyle({ width: "90px" });
    expect(
      within(status).getByRole("separator", { name: "Resize Status column" }),
    ).toHaveAttribute("aria-valuemin", "80");
  });
});
