"use client";

import {
  type ComponentPropsWithRef,
  type DragEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { Check, File as FileIcon, TriangleAlert, Upload } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { formatFileSize } from "../../lib/format.ts";
import { BlueprintCorners } from "../Blueprint/Blueprint.tsx";
import { Button } from "../Button/Button.tsx";
import { FieldError } from "../Field/FieldMessage.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Progress } from "../Progress/Progress.tsx";

export interface DropZoneProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "title" | "onDrop"
> {
  /** Called with the files someone dropped or chose. Check their type and size here. */
  onFiles: (files: File[]) => void;
  /** What to drop: "Drag the site boundary here". */
  title: ReactNode;
  /** The accepted types and the size limit: "KMZ or DXF, up to 50 MB". */
  hint: ReactNode;
  /** The native input's `accept` list, e.g. ".kmz,.dxf". */
  accept?: string;
  /** Allow several files at once. */
  multiple?: boolean;
  /** The button's label. Default "Choose files". */
  buttonLabel?: string;
  disabled?: boolean;
}

/**
 * `.dropzone.blueprint`: a blueprint object, a `divider` hairline with its
 * four registration marks, holding a muted upload icon, a title, a hint and
 * a "Choose files" button that opens the native file picker. While a file is
 * dragged over it the frame, marks and icon turn `accent` on an
 * `accent-100` tint. The button always works, from the keyboard too; on a
 * phone, which has nothing to drag, it carries the zone.
 */
export function DropZone({
  onFiles,
  title,
  hint,
  accept,
  multiple = false,
  buttonLabel = "Choose files",
  disabled = false,
  className,
  ...props
}: DropZoneProps) {
  const input = useRef<HTMLInputElement>(null);
  const hintId = useId();
  // dragenter and dragleave fire for every child, so count them.
  const depth = useRef(0);
  const [over, setOver] = useState(false);

  const hasFiles = (event: DragEvent) =>
    event.dataTransfer.types.includes("Files");

  return (
    <div
      {...props}
      data-dragover={over ? "" : undefined}
      aria-disabled={disabled ? true : undefined}
      onDragEnter={(event) => {
        if (disabled || !hasFiles(event)) return;
        event.preventDefault();
        depth.current += 1;
        setOver(true);
      }}
      onDragOver={(event) => {
        if (disabled || !hasFiles(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }}
      onDragLeave={() => {
        if (disabled) return;
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setOver(false);
      }}
      onDrop={(event) => {
        if (disabled) return;
        event.preventDefault();
        depth.current = 0;
        setOver(false);
        const files = Array.from(event.dataTransfer.files);
        if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1));
      }}
      className={cn(
        "group/drop relative grid justify-items-center gap-2 border border-divider px-4 py-6 text-center tablet:py-8",
        "data-dragover:border-accent data-dragover:bg-accent-100",
        "data-dragover:[&_[data-blueprint-corner]>span]:bg-accent",
        className,
      )}
    >
      <Icon
        icon={Upload}
        size="standalone"
        className="text-muted group-data-dragover/drop:text-accent"
      />
      <p className="m-0 font-body text-input-text text-ink">{title}</p>
      <p id={hintId} className="m-0 font-body text-hint text-muted">
        {hint}
      </p>
      <Button
        className="mt-1"
        disabled={disabled}
        aria-describedby={hintId}
        onClick={() => input.current?.click()}
      >
        {buttonLabel}
      </Button>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          // Clear it so choosing the same file again still fires.
          event.currentTarget.value = "";
          if (files.length > 0) onFiles(files);
        }}
      />
      <BlueprintCorners />
    </div>
  );
}

export interface FileListProps extends ComponentPropsWithRef<"ul"> {
  /** Names the list for screen readers. Default "Files". */
  "aria-label"?: string;
}

/** `.file-list`: the files someone added, one row each. */
export function FileList({
  className,
  "aria-label": label = "Files",
  ...props
}: FileListProps) {
  return (
    <ul
      aria-label={label}
      className={cn("m-0 mt-3 list-none p-0", className)}
      {...props}
    />
  );
}

export type FileStatus = "uploading" | "done" | "error";

export interface FileItemProps extends Omit<
  ComponentPropsWithRef<"li">,
  "children"
> {
  /** The file's name, as chosen. */
  name: string;
  /** Its size in bytes, shown as "4.2 MB". Leave it out if unknown. */
  size?: number;
  status: FileStatus;
  /** While uploading: 0 to 100. Leave it out when the amount is unknown. */
  progress?: number;
  /** When it failed: what went wrong, said plainly ("Too large: the limit is 50 MB."). */
  error?: ReactNode;
  /**
   * A ghost icon button named for the file: cancel while uploading, remove
   * when done, retry when it failed.
   */
  action?: ReactNode;
  /** Read before the name in the progress bar's label. Default "Uploading". */
  uploadingLabel?: string;
}

const STATUS_ICON = {
  uploading: { icon: FileIcon, className: "text-muted" },
  done: { icon: Check, className: "text-success" },
  error: { icon: TriangleAlert, className: "text-error" },
} as const;

/**
 * `.file`: one file on the table's 8% ink rule. A muted file icon, the name
 * (truncated), its size in the dense face and an action. Uploading carries a
 * progress bar under the name; done, a `success` tick; failed, an `error`
 * icon and the reason. Below 600px the size hides to keep names readable.
 */
export function FileItem({
  name,
  size,
  status,
  progress,
  error,
  action,
  uploadingLabel = "Uploading",
  className,
  ...props
}: FileItemProps) {
  const glyph = STATUS_ICON[status];
  return (
    <li
      data-status={status}
      className={cn("flex gap-3 border-b border-ink/8 py-2", className)}
      {...props}
    >
      <span className="flex min-h-min items-center pointer-coarse:min-h-touch">
        <Icon icon={glyph.icon} size="iconButton" className={glyph.className} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex min-h-min items-center gap-3 pointer-coarse:min-h-touch">
          <span className="min-w-0 flex-1 truncate font-body text-input-text text-ink">
            {name}
          </span>
          {size === undefined ? null : (
            <span className="hidden font-dense text-body-sm text-muted tabular-nums tablet:inline">
              {formatFileSize(size)}
            </span>
          )}
          {action}
        </div>
        {status === "uploading" ? (
          <Progress
            className="mt-1"
            value={progress}
            aria-label={`${uploadingLabel} ${name}`}
          />
        ) : null}
        {status === "error" && error ? (
          <FieldError className="mt-0">{error}</FieldError>
        ) : null}
      </div>
    </li>
  );
}
