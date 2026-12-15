import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  RecordLink,
  RecordList,
  RecordListItem,
  RecordSelect,
} from "./RecordList.tsx";

function List({
  selected = false,
  onCheckedChange = () => undefined,
}: {
  selected?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}) {
  return (
    <RecordList aria-label="Invoices">
      <RecordListItem
        selected={selected}
        select={
          <RecordSelect
            label="Select INV-0142"
            checked={selected}
            onCheckedChange={onCheckedChange}
          />
        }
        title={
          <RecordLink href="/invoices/INV-0142">
            <code>INV-0142</code>
          </RecordLink>
        }
        meta={["Bhadla 50 MW", "₹ 4,82,500", "Due 12 Dec"]}
        status={<span>Overdue</span>}
      />
    </RecordList>
  );
}

describe("RecordList", () => {
  it("is a named list of records divided by hairlines", () => {
    render(<List />);
    const list = screen.getByRole("list", { name: "Invoices" });
    expect(list).toHaveClass("rounded-md", "border", "border-default");
    const item = within(list).getByRole("listitem");
    expect(item).toHaveClass("relative", "not-last:border-b", "py-3");
    expect(item).not.toHaveClass("bg-brand-subtle");
  });

  it("puts the status beside the name and the meta under it", () => {
    render(<List />);
    expect(
      screen.getByText("Overdue").previousElementSibling,
    ).toHaveTextContent("INV-0142");
    const figure = screen.getByText("₹ 4,82,500");
    expect(figure.parentElement).toHaveClass("text-muted", "tabular-nums");
    expect(figure.parentElement?.children).toHaveLength(3);
  });

  it("links the record's name, covering the row", () => {
    render(<List />);
    const link = screen.getByRole("link", { name: "INV-0142" });
    expect(link).toHaveAttribute("href", "/invoices/INV-0142");
    expect(link).toHaveClass("after:absolute", "after:inset-0");
  });

  it("renders a router link as the child", () => {
    render(
      <RecordLink asChild>
        <a href="/x" data-router="">
          X
        </a>
      </RecordLink>,
    );
    const link = screen.getByRole("link", { name: "X" });
    expect(link).toHaveAttribute("data-router");
    expect(link).toHaveClass("after:inset-0");
  });

  it("fills a chosen record and keeps its checkbox above the link", async () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(<List onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole("checkbox", { name: "Select INV-0142" });
    expect(box).not.toBeChecked();
    expect(box.closest("span.z-1")).toHaveClass("relative", "flex-none");
    await userEvent.click(box);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    rerender(<List selected />);
    expect(screen.getByRole("listitem")).toHaveClass("bg-brand-subtle");
    expect(
      screen.getByRole("checkbox", { name: "Select INV-0142" }),
    ).toBeChecked();
  });

  it("leaves out the second line when there is nothing for it", () => {
    render(
      <RecordList aria-label="Layouts">
        <RecordListItem title={<RecordLink href="/a">Layout A</RecordLink>} />
      </RecordList>,
    );
    const item = screen.getByRole("listitem");
    expect(item.querySelectorAll(".text-muted")).toHaveLength(0);
  });
});
