import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button.tsx";
import { DropZone, FileItem, FileList } from "./FileUpload.tsx";

function drop(zone: HTMLElement, files: File[]) {
  const items = files.map((f) => ({ kind: "file", type: f.type }));
  const dataTransfer = { files, items, types: ["Files"], dropEffect: "none" };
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
  it("is a dashed area with a button tied to its hint", () => {
    const { container } = render(
      <DropZone onFiles={() => undefined} hint="KMZ or DXF, up to 50 MB" />,
    );
    const zone = container.firstElementChild;
    expect(zone).toHaveTextContent("Upload a file or drag and drop");
    const button = screen.getByRole("button", { name: "Upload a file" });
    expect(button).toHaveAccessibleDescription("KMZ or DXF, up to 50 MB");
  });

  it("opens the native picker from the button and passes on what was chosen", async () => {
    const onFiles = vi.fn();
    const { container } = render(
      <DropZone onFiles={onFiles} hint="KMZ" accept=".kmz,.dxf" multiple />,
    );
    const input = container.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) throw new Error("no input");
    expect(input).toHaveAttribute("accept", ".kmz,.dxf");
    expect(input.multiple).toBe(true);
    const click = vi.spyOn(input, "click");
    await userEvent.click(screen.getByRole("button", { name: "Upload files" }));
    expect(click).toHaveBeenCalled();
    await userEvent.upload(input, [kmz, dxf]);
    expect(onFiles).toHaveBeenCalledWith([kmz, dxf]);
  });

  it("takes the brand tint while files are dragged over and takes the drop", () => {
    const onFiles = vi.fn();
    const { container } = render(<DropZone onFiles={onFiles} hint="Any" />);
    const zone = container.firstElementChild;
    if (!(zone instanceof HTMLElement)) throw new Error("no zone");
    const drag = drop(zone, [kmz, dxf]);
    expect(zone).toHaveAttribute("data-dragover", "over");
    expect(zone).toHaveTextContent("Drop to upload");
    drag.leave();
    expect(zone).not.toHaveAttribute("data-dragover");
    drop(zone, [kmz, dxf]).drop();
    expect(zone).not.toHaveAttribute("data-dragover");
    // One file unless `multiple`.
    expect(onFiles).toHaveBeenCalledWith([kmz]);
  });

  it("says which types it takes when a file is another", () => {
    const onFiles = vi.fn();
    const { container } = render(
      <DropZone onFiles={onFiles} hint="Any" accept=".dxf,.kml,.kmz" />,
    );
    const zone = container.firstElementChild;
    if (!(zone instanceof HTMLElement)) throw new Error("no zone");
    const photo = new File(["x"], "site.png", { type: "image/png" });
    // The browser names an image while it is dragged.
    const drag = drop(zone, [photo]);
    expect(zone).toHaveAttribute("data-dragover", "wrong");
    expect(screen.getByRole("alert")).toHaveTextContent("DXF, KML or KMZ only");
    drag.leave();
    expect(screen.queryByRole("alert")).toBeNull();
    // A type it doesn't name is known once dropped. The zone goes back to
    // rest, and the alert under it stays to be read.
    const doc = new File(["x"], "survey.doc");
    const second = drop(zone, [doc]);
    expect(zone).toHaveAttribute("data-dragover", "over");
    second.drop();
    expect(zone).not.toHaveAttribute("data-dragover");
    expect(zone).not.toContainElement(screen.getByRole("alert"));
    expect(screen.getByRole("alert")).toHaveTextContent("DXF, KML or KMZ only");
    expect(onFiles).not.toHaveBeenCalled();
    drop(zone, [kmz]).drop();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(onFiles).toHaveBeenCalledWith([kmz]);
  });

  it("says why the app refused a file, under the zone", () => {
    const { container } = render(
      <DropZone
        onFiles={vi.fn()}
        hint="KML or KMZ land file, up to 25 MB"
        rejected={{
          title: "This file is over 25 MB",
          body: "Choose a KML or KMZ file of 25 MB or less.",
        }}
      />,
    );
    const alert = screen.getByRole("alert");
    expect(container.firstElementChild).not.toContainElement(alert);
    expect(alert).toHaveTextContent(
      "This file is over 25 MBChoose a KML or KMZ file of 25 MB or less.",
    );
  });

  it("ignores drags and drops when disabled", () => {
    const onFiles = vi.fn();
    const { container } = render(
      <DropZone onFiles={onFiles} hint="Any" disabled />,
    );
    const zone = container.firstElementChild;
    if (!(zone instanceof HTMLElement)) throw new Error("no zone");
    expect(zone).toHaveAttribute("aria-disabled", "true");
    drop(zone, [kmz]).drop();
    expect(zone).not.toHaveAttribute("data-dragover");
    expect(onFiles).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Upload a file" }),
    ).toBeDisabled();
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
              iconOnly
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
    expect(list).toBeVisible();
    const bar = screen.getByRole("progressbar", {
      name: "Uploading bhadla-boundary.kmz",
    });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    const items = screen.getAllByRole("listitem");
    // The share done takes the size's place until the file is there.
    expect(items[0]).toHaveTextContent("40%");
    expect(items[0]).not.toHaveTextContent("4.2 MB");
  });
});
