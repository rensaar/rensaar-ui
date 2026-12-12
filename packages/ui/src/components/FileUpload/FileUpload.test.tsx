import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button.tsx";
import { DropZone, FileItem, FileList } from "./FileUpload.tsx";

function drop(zone: HTMLElement, files: File[]) {
  const dataTransfer = { files, types: ["Files"], dropEffect: "none" };
  fireEvent.dragEnter(zone, { dataTransfer });
  fireEvent.dragOver(zone, { dataTransfer });
  return {
    leave: () => fireEvent.dragLeave(zone, { dataTransfer }),
    drop: () => fireEvent.drop(zone, { dataTransfer }),
  };
}

const kmz = new File(["x"], "bhadla-boundary.kmz");
const dxf = new File(["y"], "bhadla-roads.dxf");

describe("DropZone", () => {
  it("is a blueprint object with a title, a hint and a button tied to the hint", () => {
    const { container } = render(
      <DropZone
        onFiles={() => undefined}
        title="Drag the site boundary here"
        hint="KMZ or DXF, up to 50 MB"
      />,
    );
    const zone = container.firstElementChild;
    expect(zone).toHaveClass("border", "border-divider", "text-center");
    expect(container.querySelectorAll("[data-blueprint-corner]")).toHaveLength(
      // Four on the zone, four on the secondary button.
      8,
    );
    const button = screen.getByRole("button", { name: "Choose files" });
    expect(button).toHaveAccessibleDescription("KMZ or DXF, up to 50 MB");
  });

  it("opens the native picker from the button and passes on what was chosen", async () => {
    const onFiles = vi.fn();
    const { container } = render(
      <DropZone
        onFiles={onFiles}
        title="Drag files here"
        hint="KMZ"
        accept=".kmz,.dxf"
        multiple
      />,
    );
    const input = container.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) throw new Error("no input");
    expect(input).toHaveAttribute("accept", ".kmz,.dxf");
    expect(input.multiple).toBe(true);
    const click = vi.spyOn(input, "click");
    await userEvent.click(screen.getByRole("button", { name: "Choose files" }));
    expect(click).toHaveBeenCalled();
    await userEvent.upload(input, [kmz, dxf]);
    expect(onFiles).toHaveBeenCalledWith([kmz, dxf]);
  });

  it("turns accent while files are dragged over and takes the drop", () => {
    const onFiles = vi.fn();
    const { container } = render(
      <DropZone onFiles={onFiles} title="Drag here" hint="Any" />,
    );
    const zone = container.firstElementChild;
    if (!(zone instanceof HTMLElement)) throw new Error("no zone");
    expect(zone).toHaveClass(
      "data-dragover:border-accent",
      "data-dragover:bg-accent-100",
    );
    const drag = drop(zone, [kmz, dxf]);
    expect(zone).toHaveAttribute("data-dragover");
    drag.leave();
    expect(zone).not.toHaveAttribute("data-dragover");
    drop(zone, [kmz, dxf]).drop();
    expect(zone).not.toHaveAttribute("data-dragover");
    // One file unless `multiple`.
    expect(onFiles).toHaveBeenCalledWith([kmz]);
  });

  it("ignores drags and drops when disabled", () => {
    const onFiles = vi.fn();
    const { container } = render(
      <DropZone onFiles={onFiles} title="Drag here" hint="Any" disabled />,
    );
    const zone = container.firstElementChild;
    if (!(zone instanceof HTMLElement)) throw new Error("no zone");
    expect(zone).toHaveAttribute("aria-disabled", "true");
    drop(zone, [kmz]).drop();
    expect(zone).not.toHaveAttribute("data-dragover");
    expect(onFiles).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Choose files" })).toBeDisabled();
  });
});

describe("FileItem", () => {
  it("lists files with their size, progress, done tick and error", () => {
    render(
      <FileList>
        <FileItem
          name="bhadla-boundary.kmz"
          size={4_200_000}
          status="uploading"
          progress={40}
          action={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Cancel bhadla-boundary.kmz"
            >
              ×
            </Button>
          }
        />
        <FileItem name="roads.dxf" size={820_000} status="done" />
        <FileItem
          name="survey.pdf"
          status="error"
          error="Too large: the limit is 50 MB."
        />
      </FileList>,
    );
    const list = screen.getByRole("list", { name: "Files" });
    expect(list).toHaveClass("list-none");
    expect(screen.getByText("4.2 MB")).toHaveClass(
      "hidden",
      "tablet:inline",
      "font-dense",
      "tabular-nums",
    );
    const bar = screen.getByRole("progressbar", {
      name: "Uploading bhadla-boundary.kmz",
    });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveClass("border-ink/8");
    expect(items[1]?.querySelector("svg")).toHaveClass("text-success");
    expect(items[2]?.querySelector("svg")).toHaveClass("text-error");
    expect(screen.getByText("Too large: the limit is 50 MB.")).toHaveClass(
      "text-error",
    );
    expect(screen.getByText("bhadla-boundary.kmz")).toHaveClass("truncate");
  });
});
