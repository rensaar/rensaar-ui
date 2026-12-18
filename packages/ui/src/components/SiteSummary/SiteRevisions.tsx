import type { ComponentPropsWithRef } from "react";
import { Download, File, History } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { formatFileSize } from "../../lib/format.ts";
import { Badge } from "../Badge/Badge.tsx";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { type SiteLabels, siteWords } from "../Map/site-words.ts";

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
  /** The app's words, in place of the defaults: the `revisions.*` keys. */
  labels?: SiteLabels;
}

const META = "flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted tabular-nums";
const SOURCE = "inline-flex min-w-0 items-center gap-1 wrap-anywhere";

/** How a site came to be: its revisions, newest first, with their files. */
export function SiteRevisions({
  revisions,
  onDownload,
  labels,
  className,
  ...props
}: SiteRevisionsProps) {
  const words = siteWords(labels);
  const newest = [...revisions].sort((a, b) => b.number - a.number);
  return (
    <div
      className={cn("bg-surface font-sans text-md text-default", className)}
      {...props}
    >
      <ul aria-label={words["revisions.label"]}>
        {newest.map((revision, i) => {
          const { number, file, editedFrom } = revision;
          const source =
            file?.accuracy && file.surveyed
              ? words["revisions.accuracySurveyed"]({
                  accuracy: file.accuracy,
                  date: file.surveyed,
                })
              : file?.accuracy
                ? words["revisions.accuracy"]({ accuracy: file.accuracy })
                : file?.surveyed
                  ? words["revisions.surveyed"]({ date: file.surveyed })
                  : "";
          return (
            <li
              key={number}
              className="grid gap-0.5 px-4 py-3 not-last:border-b not-last:border-default"
            >
              <div className="flex min-h-control-sm items-center gap-2 font-medium text-strong">
                {words["revisions.title"]({ number })}
                {i === 0 ? (
                  <Badge tone="brand">{words["revisions.current"]}</Badge>
                ) : null}
                {file ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    title={words["revisions.downloadTip"]}
                    aria-label={words["revisions.download"]({
                      file: file.name,
                      number,
                    })}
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
                  {source ? <span>{source}</span> : null}
                </p>
              ) : (
                <p className={META}>
                  {editedFrom === undefined ? null : (
                    <span className={SOURCE}>
                      <Icon icon={History} size="sm" className="shrink-0" />
                      {words["revisions.edited"]({ number: editedFrom })}
                    </span>
                  )}
                  <span>{words["revisions.noFile"]}</span>
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="px-4 py-3 text-sm text-muted">{words["revisions.note"]}</p>
    </div>
  );
}
