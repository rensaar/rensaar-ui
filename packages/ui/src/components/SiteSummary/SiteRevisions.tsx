import type { ComponentPropsWithRef } from "react";
import { Download, File, History } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { formatFileSize } from "../../lib/format.ts";
import { Badge } from "../Badge/Badge.tsx";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";

/** One version of a site. It never changes. */
export interface SiteRevision {
  number: number;
  /** When it was made, as your app writes times: "17 Dec 2026, 14:32". */
  time: string;
  /** Who made it. */
  by: string;
  /** The file it came from. */
  file?: {
    name: string;
    /** "KMZ". */
    type: string;
    /** In bytes. */
    size: number;
    /** "WGS 84". */
    coordinateSystem: string;
    /** "±0.5 m". */
    accuracy?: string;
    /** "2 Dec 2026". */
    surveyed?: string;
  };
  /** The revision whose names and facts were edited, when there is no file. */
  editedFrom?: number;
}

export interface SiteRevisionsProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** In any order. The highest number is the current one. */
  revisions: readonly SiteRevision[];
  /** Give the person the file exactly as it was uploaded, under its own name. */
  onDownload: (revision: SiteRevision) => void;
}

const META = "flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted tabular-nums";
const SOURCE = "inline-flex min-w-0 items-center gap-1 wrap-anywhere";

/** How a site came to be: its revisions, newest first, with their files. */
export function SiteRevisions({
  revisions,
  onDownload,
  className,
  ...props
}: SiteRevisionsProps) {
  const newest = [...revisions].sort((a, b) => b.number - a.number);
  return (
    <div
      className={cn("bg-surface font-sans text-md text-default", className)}
      {...props}
    >
      <ul aria-label="Site revisions">
        {newest.map((revision, i) => {
          const { number, file, editedFrom } = revision;
          const facts = file
            ? [
                file.accuracy ? `Accuracy ${file.accuracy}` : "",
                file.surveyed
                  ? `${file.accuracy ? "surveyed" : "Surveyed"} ${file.surveyed}`
                  : "",
              ].filter(Boolean)
            : [];
          return (
            <li
              key={number}
              className="grid gap-0.5 px-4 py-3 not-last:border-b not-last:border-default"
            >
              <div className="flex min-h-control-sm items-center gap-2 font-medium text-strong">
                Revision {number}
                {i === 0 ? <Badge tone="brand">Current</Badge> : null}
                {file ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    title="Download the original file"
                    aria-label={`Download ${file.name}, the original file of revision ${String(number)}`}
                    className="ml-auto"
                    onClick={() => {
                      onDownload(revision);
                    }}
                  >
                    <Icon icon={Download} />
                  </Button>
                ) : null}
              </div>
              <p className={META}>
                <span>{revision.time}</span>
                <span>{revision.by}</span>
              </p>
              {file ? (
                <p className={META}>
                  <span className={SOURCE}>
                    <Icon icon={File} size="sm" className="shrink-0" />
                    {file.name}
                  </span>
                  <span>
                    {file.type} · {formatFileSize(file.size)} ·{" "}
                    {file.coordinateSystem}
                  </span>
                  {facts.length > 0 ? <span>{facts.join(" · ")}</span> : null}
                </p>
              ) : (
                <p className={META}>
                  {editedFrom === undefined ? null : (
                    <span className={SOURCE}>
                      <Icon icon={History} size="sm" className="shrink-0" />
                      Edited from revision {editedFrom}
                    </span>
                  )}
                  <span>No file</span>
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="px-4 py-3 text-sm text-muted">
        A revision never changes. Importing a file, or editing names and facts,
        makes the next one. Designs keep the revision they were made from.
      </p>
    </div>
  );
}
