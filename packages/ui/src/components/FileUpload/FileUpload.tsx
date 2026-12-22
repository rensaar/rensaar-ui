"use client";

import {
  type ComponentPropsWithRef,
  type DragEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import {
  CircleCheck,
  FileText,
  FileX,
  TriangleAlert,
  Upload,
} from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { formatFileSize } from "../../lib/format.ts";
import { acceptedTypes, matchesAccept, surelyRefused } from "./accept.ts";
import { Alert } from "../Alert/Alert.tsx";
import { FieldError } from "../Field/FieldMessage.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Progress } from "../Progress/Progress.tsx";
import { Spinner } from "../Spinner/Spinner.tsx";

export interface DropZoneProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "title" | "onDrop"
> {
  /** Called with the files someone dropped or chose, without those `accept` refuses. Check their size and contents here. */
  onFiles: (files: File[]) => void;
  /** The words that open the file picker. Default "Upload a file", or "Upload files" for several. */
  buttonLabel?: string;
  /** What follows them, except on a touch screen with no mouse. Default "or drag and drop". */
  dropLabel?: ReactNode;
  /** What the area says while a file is over it. Default "Drop to upload". */
  overLabel?: ReactNode;
  /** What it says of a file that `accept` refuses. Default "DXF, KML or KMZ only", from `accept`. */
  wrongTypeLabel?: ReactNode;
  /** The accepted types and the size limit: "KML, KMZ or DXF, up to 25 MB". */
  hint: ReactNode;
  /** The native input's `accept` list, e.g. ".kmz,.dxf". */
  accept?: string;
  /** Allow several files at once. */
  multiple?: boolean;
  disabled?: boolean;
  /**
   * A file your app refused (too large, unreadable, nothing in it): the title
   * says what happened and the body what to do. It shows in a danger alert
   * under the zone. Clear it when the next file is chosen, in `onFiles`.
   */
  rejected?: { title: ReactNode; body?: ReactNode };
}

/**
 * A place to add files: a button that opens the native file picker, and a
 * dashed area around it to drop them on. The button always works, from the
 * keyboard and on a phone too. While files are dragged over it, the area
 * takes the brand tint, or the danger one for a type `accept` refuses. A
 * refused file leaves the area at rest, with a danger alert under it.
 */
export function DropZone({
  onFiles,
  hint,
  accept,
  multiple = false,
  buttonLabel = multiple ? "Upload files" : "Upload a file",
  dropLabel = "or drag and drop",
  overLabel = "Drop to upload",
  wrongTypeLabel,
  disabled = false,
  rejected,
  onDragEnter,
  onDragOver,
  onDragLeave,
  className,
  ...props
}: DropZoneProps) {
  const input = useRef<HTMLInputElement>(null);
  const hintId = useId();
  // dragenter and dragleave fire for every child, so count them.
  const depth = useRef(0);
  const [over, setOver] = useState(false);
  // A type `accept` surely refuses, while it is dragged over.
  const [wrong, setWrong] = useState(false);
  // The last file dropped or chosen was of another type.
  const [refused, setRefused] = useState(false);
  const state = over ? (wrong ? "wrong" : "over") : undefined;
  const take = (files: File[]) => {
    const right = files.filter((file) => matchesAccept(file, accept));
    setRefused(right.length < files.length);
    if (right.length > 0) onFiles(multiple ? right : right.slice(0, 1));
  };
  const wrongWords = wrongTypeLabel ?? `${acceptedTypes(accept)} only`;

  const hasFiles = (event: DragEvent) =>
    event.dataTransfer.types.includes("Files");

  return (
    <>
      <div
        {...props}
        data-dragover={state}
        aria-disabled={disabled ? true : undefined}
        onDragEnter={(event) => {
          onDragEnter?.(event);
          if (disabled || !hasFiles(event)) return;
          event.preventDefault();
          depth.current += 1;
          setOver(true);
          setWrong(surelyRefused(event.dataTransfer.items, accept));
        }}
        onDragOver={(event) => {
          onDragOver?.(event);
          if (!hasFiles(event)) return;
          // Disabled too: otherwise the browser opens the file in place of the app.
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? "none" : "copy";
        }}
        onDragLeave={(event) => {
          onDragLeave?.(event);
          if (disabled) return;
          depth.current = Math.max(0, depth.current - 1);
          if (depth.current > 0) return;
          setOver(false);
          setWrong(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          if (disabled) return;
          depth.current = 0;
          setOver(false);
          setWrong(false);
          take(Array.from(event.dataTransfer.files));
        }}
        className={cn(
          "group/drop flex flex-col items-center gap-2 rounded-md border border-dashed border-control bg-subtle px-6 py-8 text-center font-sans text-md text-muted transition-control",
          "data-dragover:border-solid data-[dragover=over]:border-brand data-[dragover=over]:bg-brand-subtle",
          "data-[dragover=wrong]:border-danger data-[dragover=wrong]:bg-danger-subtle",
          className,
        )}
      >
        <Icon
          icon={state === "wrong" ? FileX : Upload}
          size="lg"
          className={
            state === "wrong"
              ? "text-danger"
              : state === "over"
                ? "text-brand"
                : undefined
          }
        />
        {state ? (
          <p
            role={state === "wrong" ? "alert" : undefined}
            className="font-medium text-strong"
          >
            {state === "wrong" ? wrongWords : overLabel}
          </p>
        ) : null}
        {/* A dropped file of the wrong type leaves the button to try another. */}
        <p hidden={over}>
          <button
            type="button"
            disabled={disabled}
            aria-describedby={hintId}
            onClick={() => input.current?.click()}
            className="cursor-pointer rounded-xs text-brand-text underline-offset-link hover:underline disabled:cursor-not-allowed disabled:text-disabled disabled:no-underline touch-area"
          >
            {buttonLabel}
          </button>{" "}
          <span className="pointer-coarse:not-any-pointer-fine:hidden">
            {dropLabel}
          </span>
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
            if (files.length > 0) take(files);
          }}
        />
      </div>
      {refused && !over ? (
        <Alert tone="danger" role="alert" className="mt-3">
          {wrongWords}
        </Alert>
      ) : rejected && !over ? (
        <Alert
          tone="danger"
          role="alert"
          title={rejected.body ? rejected.title : undefined}
          className="mt-3"
        >
          {rejected.body ?? rejected.title}
        </Alert>
      ) : null}
    </>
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
      className={cn("mt-4 flex flex-col gap-2", className)}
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
  /** Its size in bytes, shown as "4.2 MB" except beside a progress bar. Leave it out if unknown. */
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

const amountClasses = "shrink-0 text-sm text-muted tabular-nums";

/**
 * One file: its name, its size and an action. While uploading it shows a
 * progress bar and how much is done in place of the size; when done, a check; when it failed, the reason.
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
  const sent = status === "uploading" ? progress : undefined;
  return (
    <li
      data-status={status}
      className={cn(
        "flex items-center gap-3 rounded-md border border-elevated bg-surface p-3 font-sans shadow-xs",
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
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="truncate text-md font-medium text-strong">{name}</span>
        {sent === undefined ? null : (
          <Progress value={sent} aria-label={`${uploadingLabel} ${name}`} />
        )}
        {status === "error" && error ? <FieldError>{error}</FieldError> : null}
      </div>
      {sent !== undefined ? (
        // The bar says this to screen readers.
        <span aria-hidden="true" className={amountClasses}>
          {Math.round(sent)}%
        </span>
      ) : size !== undefined ? (
        <span className={amountClasses}>{formatFileSize(size)}</span>
      ) : null}
      {status === "uploading" && progress === undefined ? (
        <Spinner label={`${uploadingLabel} ${name}`} />
      ) : null}
      {action}
    </li>
  );
}
