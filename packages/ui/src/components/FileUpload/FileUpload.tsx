"use client";

import {
  type ComponentPropsWithRef,
  type DragEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { CircleCheck, FileText, TriangleAlert, Upload } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { formatFileSize } from "../../lib/format.ts";
import { FieldError } from "../Field/FieldMessage.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Progress } from "../Progress/Progress.tsx";
import { Spinner } from "../Spinner/Spinner.tsx";

export interface DropZoneProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "title" | "onDrop"
> {
  /** Called with the files someone dropped or chose. Check their type and size here. */
  onFiles: (files: File[]) => void;
  /** The words that open the file picker. Default "Upload a file", or "Upload files" for several. */
  buttonLabel?: string;
  /** What follows them. Default "or drag and drop". */
  dropLabel?: ReactNode;
  /** The accepted types and the size limit: "KML, KMZ or DXF, up to 25 MB". */
  hint: ReactNode;
  /** The native input's `accept` list, e.g. ".kmz,.dxf". */
  accept?: string;
  /** Allow several files at once. */
  multiple?: boolean;
  disabled?: boolean;
}

/**
 * A place to add files: a button that opens the native file picker, and a
 * dashed area around it to drop them on. The button always works, from the
 * keyboard and on a phone too. While files are dragged over it, the area
 * takes the brand tint.
 */
export function DropZone({
  onFiles,
  hint,
  accept,
  multiple = false,
  buttonLabel = multiple ? "Upload files" : "Upload a file",
  dropLabel = "or drag and drop",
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
        "group/drop flex flex-col items-center gap-2 rounded-md border border-dashed border-control bg-subtle px-6 py-8 text-center font-sans text-md text-muted transition-control",
        "data-dragover:border-brand data-dragover:bg-brand-subtle",
        className,
      )}
    >
      <Icon
        icon={Upload}
        size="lg"
        className="group-data-dragover/drop:text-brand-text"
      />
      <p>
        <button
          type="button"
          disabled={disabled}
          aria-describedby={hintId}
          onClick={() => input.current?.click()}
          className="cursor-pointer rounded-xs font-medium text-brand-text underline-offset-link hover:underline disabled:cursor-not-allowed disabled:text-disabled disabled:no-underline touch-area"
        >
          {buttonLabel}
        </button>{" "}
        {dropLabel}
      </p>
      <p id={hintId} className="text-sm">
        {hint}
      </p>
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
    </div>
  );
}

export interface FileListProps extends ComponentPropsWithRef<"ul"> {
  /** Names the list for screen readers. Default "Files". */
  "aria-label"?: string;
}

/** The files someone added, one row each. */
export function FileList({
  className,
  "aria-label": label = "Files",
  ...props
}: FileListProps) {
  return (
    <ul
      aria-label={label}
      className={cn("mt-3 flex flex-col gap-2", className)}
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
  uploading: {
    icon: FileText,
    className: "bg-brand-subtle text-brand-text inset-ring-brand-border",
  },
  done: {
    icon: CircleCheck,
    className: "bg-success-subtle text-success inset-ring-success-border",
  },
  error: {
    icon: TriangleAlert,
    className: "bg-danger-subtle text-danger inset-ring-danger-border",
  },
} as const;

/**
 * One file: its name, its size and an action. While uploading it shows a
 * progress bar; when done, a check; when it failed, the reason.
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
      className={cn(
        "flex items-center gap-3 rounded-md border border-default bg-surface p-3 font-sans shadow-xs",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "flex size-file-icon-tile shrink-0 items-center justify-center rounded-sm inset-ring",
          glyph.className,
        )}
      >
        <Icon icon={glyph.icon} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline gap-3">
          <span className="min-w-0 flex-1 truncate text-md font-medium text-strong">
            {name}
          </span>
          {size === undefined ? null : (
            <span className="shrink-0 text-xs text-muted tabular-nums">
              {formatFileSize(size)}
            </span>
          )}
          {status === "uploading" && progress !== undefined ? (
            // The bar says this to screen readers.
            <span
              aria-hidden="true"
              className="shrink-0 text-xs text-muted tabular-nums"
            >
              {Math.round(progress)}%
            </span>
          ) : null}
        </div>
        {status === "uploading" && progress !== undefined ? (
          <Progress value={progress} aria-label={`${uploadingLabel} ${name}`} />
        ) : null}
        {status === "error" && error ? <FieldError>{error}</FieldError> : null}
      </div>
      {status === "uploading" && progress === undefined ? (
        <Spinner label={`${uploadingLabel} ${name}`} />
      ) : null}
      {action}
    </li>
  );
}
