import {
  Button,
  DropZone,
  FileItem,
  FileList,
  type FileStatus,
  Icon,
} from "@rensaar/ui";
import { RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, styleWhen, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/File upload",
  component: DropZone,
  args: {
    hint: "KML, KMZ or DXF site boundary, up to 25 MB",
    accept: ".kml,.kmz,.dxf",
    onFiles: fn(),
  },
});

const settled = (el: Element) =>
  Promise.all(el.getAnimations().map((a) => a.finished));

/** The zone: the dashed area around the button. */
const zoneOf = (button: HTMLElement): HTMLElement => {
  const zone = button.closest("div");
  if (!zone) throw new Error("no zone");
  return zone;
};

const RowAction = ({
  name,
  status,
  onRemove,
}: {
  name: string;
  status: FileStatus;
  onRemove?: () => void;
}) =>
  status === "error" ? (
    <Button variant="ghost" size="sm" iconOnly aria-label={`Retry ${name}`}>
      <Icon icon={RotateCcw} />
    </Button>
  ) : (
    <Button
      variant="ghost"
      size="sm"
      iconOnly
      aria-label={`${status === "uploading" ? "Cancel" : "Remove"} ${name}`}
      onClick={onRemove}
    >
      <Icon icon={X} />
    </Button>
  );

/** The approved FileUpload card, rebuilt from the components. */
export const Card = meta.story({
  render: (args) => (
    <div className="max-w-dialog-width-md">
      <DropZone {...args} />
      <FileList>
        <FileItem
          name="pavagada-boundary.kmz"
          size={4_200_000}
          status="uploading"
          progress={64}
          action={<RowAction name="pavagada-boundary.kmz" status="uploading" />}
        />
      </FileList>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Upload a file" });
    await expect(button).toHaveAccessibleDescription(
      "KML, KMZ or DXF site boundary, up to 25 MB",
    );
    await expect(getComputedStyle(button).color).toBe(rgb("color-brand-text"));
    const zone = zoneOf(button);
    const s = getComputedStyle(zone);
    await expect(s.borderTopStyle).toBe("dashed");
    await expect(s.textAlign).toBe("center");
    await expect(s.borderTopColor).toBe(rgb("color-border-control"));
    await expect(s.backgroundColor).toBe(rgb("color-bg-subtle"));
    await expect(px(s.borderTopLeftRadius)).toBe(token("space-2"));
    const icon = zone.querySelector("svg");
    if (!icon) throw new Error("no icon");
    await expect(icon.getBoundingClientRect().width).toBe(token("icon-lg"));
  },
});

export const DragOver = meta.story({
  play: async ({ canvas, args }) => {
    const zone = zoneOf(canvas.getByRole("button"));
    const data = new DataTransfer();
    data.items.add(new File(["x"], "pavagada-boundary.kmz"));
    zone.dispatchEvent(
      new DragEvent("dragenter", { bubbles: true, dataTransfer: data }),
    );
    await waitFor(() => expect(zone).toHaveAttribute("data-dragover", "over"));
    await settled(zone);
    await expect(canvas.getByText("Drop to upload")).toBeVisible();
    const s = getComputedStyle(zone);
    await expect(s.borderTopColor).toBe(rgb("color-brand"));
    await expect(s.borderTopStyle).toBe("solid");
    await expect(s.backgroundColor).toBe(rgb("color-brand-subtle"));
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

/** A file of another type: the area says what it takes, then goes back to rest with an alert under it. */
export const WrongType = meta.story({
  play: async ({ canvas, args }) => {
    const zone = zoneOf(canvas.getByRole("button"));
    const data = new DataTransfer();
    data.items.add(new File(["x"], "site.png", { type: "image/png" }));
    const send = (type: string) =>
      zone.dispatchEvent(
        new DragEvent(type, {
          bubbles: true,
          cancelable: true,
          dataTransfer: data,
        }),
      );
    send("dragenter");
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "KML, KMZ or DXF only",
    );
    await settled(zone);
    const s = getComputedStyle(zone);
    await expect(s.borderTopStyle).toBe("solid");
    await expect(s.borderTopColor).toBe(rgb("color-danger"));
    await expect(s.backgroundColor).toBe(rgb("color-danger-subtle"));
    const icon = zone.querySelector("svg");
    if (!icon) throw new Error("no icon");
    await expect(getComputedStyle(icon).color).toBe(rgb("color-danger"));
    send("drop");
    await waitFor(() => expect(zone).not.toHaveAttribute("data-dragover"));
    await settled(zone);
    const rest = getComputedStyle(zone);
    await expect(rest.borderTopStyle).toBe("dashed");
    await expect(rest.backgroundColor).toBe(rgb("color-bg-subtle"));
    const alert = canvas.getByRole("alert");
    await expect(alert).toHaveTextContent("KML, KMZ or DXF only");
    await expect(
      alert.getBoundingClientRect().top - zone.getBoundingClientRect().bottom,
    ).toBe(token("space-3"));
    await expect(args.onFiles).not.toHaveBeenCalled();
  },
});

/** A file the app refused: the zone at rest, and why under it. */
export const Rejected = meta.story({
  args: {
    hint: "KML or KMZ land file, up to 25 MB",
    accept: ".kml,.kmz",
    rejected: {
      title: "This file is over 25 MB",
      body: "Choose a KML or KMZ file of 25 MB or less.",
    },
  },
  play: async ({ canvas }) => {
    const zone = zoneOf(canvas.getByRole("button"));
    const alert = canvas.getByRole("alert");
    await expect(alert).toHaveTextContent("This file is over 25 MB");
    await expect(
      alert.getBoundingClientRect().top - zone.getBoundingClientRect().bottom,
    ).toBe(token("space-3"));
  },
});

export const SeveralFiles = meta.story({
  args: { multiple: true, hint: "PDF or DWG drawings, up to 25 MB each" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Upload files" }),
    ).toBeVisible();
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button");
    await expect(button).toBeDisabled();
    await expect(getComputedStyle(button).color).toBe(
      rgb("color-text-disabled"),
    );
  },
});

interface Upload {
  name: string;
  size: number;
  status: FileStatus;
  progress?: number;
  error?: string;
}

const uploads: Upload[] = [
  {
    name: "pavagada-boundary-east-field-revision-c-final-survey.kmz",
    size: 4_200_000,
    status: "uploading",
    progress: 64,
  },
  { name: "pavagada-contours.dxf", size: 1_600_000, status: "uploading" },
  { name: "pavagada-roads.dxf", size: 820_000, status: "done" },
  {
    name: "site-survey.pdf",
    size: 62_000_000,
    status: "error",
    error: "This file is over 25 MB. Export a smaller one.",
  },
];

function Uploader() {
  const [files, setFiles] = useState(uploads);
  return (
    <div className="max-w-dialog-width-md">
      <DropZone
        hint="KML, KMZ or DXF site boundary, up to 25 MB"
        accept=".kml,.kmz,.dxf"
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
              <RowAction
                name={f.name}
                status={f.status}
                onRemove={() => {
                  setFiles((all) => all.filter((x) => x.name !== f.name));
                }}
              />
            }
          />
        ))}
      </FileList>
    </div>
  );
}

/** Uploading with and without a known share, done, and failed. */
export const WithFiles = meta.story({
  render: () => <Uploader />,
  play: async ({ canvas, userEvent }) => {
    const list = canvas.getByRole("list", { name: "Files" });
    const rows = [...list.querySelectorAll("li")];
    await expect(rows).toHaveLength(4);
    // A long name is cut short rather than pushing the action out.
    const name = canvas.getByText(uploads[0]?.name ?? "");
    await expect(getComputedStyle(name).textOverflow).toBe("ellipsis");
    await expect(rows[0]).toHaveTextContent("64%");
    await expect(
      canvas.getByRole("progressbar", { name: /Uploading pavagada-boundary/ }),
    ).toHaveAttribute("aria-valuenow", "64");
    const size = getComputedStyle(canvas.getByText("820 KB"));
    await expect(size.fontVariantNumeric).toBe("tabular-nums");
    await expect(size.color).toBe(rgb("color-text-muted"));
    const done = rows[2]?.querySelector("svg");
    if (!done) throw new Error("no check");
    await expect(getComputedStyle(done).color).toBe(rgb("color-success"));
    const problem = canvas.getByText(/over 25 MB/);
    await expect(getComputedStyle(problem).color).toBe(rgb("color-danger"));
    const failed = problem.closest("li")?.querySelector("svg");
    if (!failed) throw new Error("no error icon");
    await expect(getComputedStyle(failed).color).toBe(rgb("color-danger"));
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove pavagada-roads.dxf" }),
    );
    await expect(list.querySelectorAll("li")).toHaveLength(3);
  },
});

export const Touch = meta.story({
  play: async ({ canvas }) => {
    await expect(hasCoarseRule("touch-area", "height")).toBe(true);
    // Nobody can drag a file with a finger, so the words go. They stay when a
    // mouse is there, also one attached to a tablet.
    const drop = canvas.getByText("or drag and drop");
    await expect(drop).toBeVisible();
    await expect(styleWhen(drop, "pointer: coarse", "display")).toBe("none");
    await expect(styleWhen(drop, "not (any-pointer: fine)", "display")).toBe(
      "none",
    );
  },
});

export const Mobile = meta.story({
  render: () => <Uploader />,
  globals: atMobile,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth,
    );
  },
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: () => <Uploader />,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: () => <Uploader />,
  globals: atDesktop,
});
