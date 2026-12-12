import {
  Button,
  DropZone,
  FileItem,
  FileList,
  Icon,
  type FileStatus,
} from "@rensaar/ui";
import { RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/File upload",
  component: DropZone,
  args: {
    title: "Drag the site boundary here",
    hint: "KMZ or DXF, up to 50 MB",
    accept: ".kmz,.dxf",
    multiple: true,
    onFiles: fn(),
  },
});

/** The zone: the frame around the Choose files button. */
const zoneOf = (el: HTMLElement): HTMLElement => {
  const zone = el.querySelector("button")?.parentElement;
  if (!zone) throw new Error("no zone");
  return zone;
};

export const Default = meta.story({
  globals: atDesktop,
  play: async ({ canvas, canvasElement }) => {
    const zone = zoneOf(canvasElement);
    const s = getComputedStyle(zone);
    await expect(s.borderTopColor).toBe(rgb("color-divider"));
    await expect(px(s.borderTopWidth)).toBe(1);
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    await expect(s.textAlign).toBe("center");
    await expect(
      zone.querySelectorAll(":scope > [data-blueprint-corner]"),
    ).toHaveLength(4);
    const icon = zone.querySelector(":scope > svg");
    if (!icon) throw new Error("no icon");
    await expect(getComputedStyle(icon).color).toBe(rgb("color-text-muted"));
    await expect(icon.getBoundingClientRect().width).toBe(20);
    const hint = canvas.getByText("KMZ or DXF, up to 50 MB");
    await expect(getComputedStyle(hint).color).toBe(rgb("color-text-muted"));
    await expect(px(getComputedStyle(hint).fontSize)).toBe(12);
    const button = canvas.getByRole("button", { name: "Choose files" });
    await expect(button).toHaveAccessibleDescription("KMZ or DXF, up to 50 MB");
  },
});

export const DragOver = meta.story({
  play: async ({ canvasElement, args }) => {
    const zone = zoneOf(canvasElement);
    const data = new DataTransfer();
    data.items.add(new File(["x"], "bhadla-boundary.kmz"));
    zone.dispatchEvent(
      new DragEvent("dragenter", { bubbles: true, dataTransfer: data }),
    );
    await waitFor(() => expect(zone).toHaveAttribute("data-dragover"));
    const s = getComputedStyle(zone);
    await expect(s.borderTopColor).toBe(rgb("color-accent"));
    await expect(s.backgroundColor).toBe(rgb("color-accent-100"));
    const mark = zone.querySelector("[data-blueprint-corner] > span");
    if (!mark) throw new Error("no mark");
    await expect(getComputedStyle(mark).backgroundColor).toBe(
      rgb("color-accent"),
    );
    const icon = zone.querySelector(":scope > svg");
    if (!icon) throw new Error("no icon");
    await expect(getComputedStyle(icon).color).toBe(rgb("color-accent"));
    zone.dispatchEvent(
      new DragEvent("drop", {
        bubbles: true,
        cancelable: true,
        dataTransfer: data,
      }),
    );
    await waitFor(() => expect(zone).not.toHaveAttribute("data-dragover"));
    await expect(args.onFiles).toHaveBeenCalledOnce();
  },
});

export const Disabled = meta.story({ args: { disabled: true } });

interface Upload {
  name: string;
  size: number;
  status: FileStatus;
  progress?: number;
  error?: string;
}

const uploads: Upload[] = [
  {
    name: "bhadla-boundary-east-field-revision-3.kmz",
    size: 4_200_000,
    status: "uploading",
    progress: 40,
  },
  { name: "bhadla-roads.dxf", size: 820_000, status: "done" },
  {
    name: "site-survey.pdf",
    size: 62_000_000,
    status: "error",
    error: "Too large: the limit is 50 MB.",
  },
];

function Uploader() {
  const [files, setFiles] = useState(uploads);
  const remove = (name: string) => {
    setFiles((all) => all.filter((f) => f.name !== name));
  };
  return (
    <div>
      <DropZone
        title="Drag the site boundary here"
        hint="KMZ or DXF, up to 50 MB"
        accept=".kmz,.dxf"
        multiple
        onFiles={(added) => {
          setFiles((all) => [
            ...all,
            ...added.map((f) => ({
              name: f.name,
              size: f.size,
              status: "uploading" as const,
            })),
          ]);
        }}
      />
      <FileList>
        {files.map((f) => (
          <FileItem
            key={f.name}
            {...f}
            action={
              f.status === "error" ? (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Retry ${f.name}`}
                >
                  <Icon icon={RotateCcw} size="iconButton" />
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${f.status === "uploading" ? "Cancel" : "Remove"} ${f.name}`}
                  onClick={() => {
                    remove(f.name);
                  }}
                >
                  <Icon icon={X} size="iconButton" />
                </Button>
              )
            }
          />
        ))}
      </FileList>
    </div>
  );
}

export const WithFiles = meta.story({
  render: () => <Uploader />,
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    const list = canvas.getByRole("list", { name: "Files" });
    const rows = [...list.querySelectorAll("li")];
    await expect(rows).toHaveLength(3);
    // The name truncates rather than pushing the size and action out.
    const name = canvas.getByText(uploads[0]?.name ?? "");
    await expect(getComputedStyle(name).textOverflow).toBe("ellipsis");
    const size = canvas.getByText("4.2 MB");
    await expect(getComputedStyle(size).fontVariantNumeric).toBe(
      "tabular-nums",
    );
    await expect(getComputedStyle(size).color).toBe(rgb("color-text-muted"));
    await expect(
      canvas.getByRole("progressbar", { name: /Uploading bhadla-boundary/ }),
    ).toHaveAttribute("aria-valuenow", "40");
    const done = rows[1]?.querySelector("svg");
    if (!done) throw new Error("no tick");
    await expect(getComputedStyle(done).color).toBe(rgb("color-success"));
    const failed = rows[2]?.querySelector("svg");
    if (!failed) throw new Error("no error icon");
    await expect(getComputedStyle(failed).color).toBe(rgb("color-error"));
    await expect(
      getComputedStyle(canvas.getByText("Too large: the limit is 50 MB."))
        .color,
    ).toBe(rgb("color-error"));
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove bhadla-roads.dxf" }),
    );
    await expect(list.querySelectorAll("li")).toHaveLength(2);
  },
});

export const Tablet = meta.story({
  render: () => <Uploader />,
  globals: atTablet,
});

export const Mobile = meta.story({
  render: () => <Uploader />,
  globals: atMobile,
  play: async ({ canvas, canvasElement }) => {
    // The size hides to keep names readable; the button carries the zone.
    await expect(canvas.getByText("4.2 MB")).not.toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Choose files" }),
    ).toBeVisible();
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth,
    );
  },
});
