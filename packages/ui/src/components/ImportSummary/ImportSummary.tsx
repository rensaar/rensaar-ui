"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";
import {
  CircleCheck,
  CircleDashed,
  CircleMinus,
  EyeOff,
  FileUp,
  History,
  Info,
  Link2,
  type LucideIcon,
  OctagonAlert,
  Ruler,
  Shapes,
  Split,
  Tag,
  TriangleAlert,
  UtilityPole,
} from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Alert } from "../Alert/Alert.tsx";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { formatCount } from "../Map/describe.ts";
import {
  type SiteLabels,
  type SiteWords,
  siteWords,
} from "../Map/site-words.ts";
import type {
  BlockerKind,
  NoticeKind,
  Readiness,
  SiteShape,
} from "../Map/types.ts";
import type { NarrowFilter, ShapeFilter } from "../ShapeList/shape-filter.ts";
import { countsOf } from "./summary-of.ts";

/** Something the file holds that the map can't draw. */
export interface HiddenItem {
  kind: "overlay" | "model" | "link";
  /** Its name, or the address of a link, which is never followed. */
  name: string;
}

export interface ImportSummaryProps extends Omit<
  ComponentPropsWithRef<"section">,
  "children"
> {
  /** The draft's shapes, for the counts. */
  shapes: readonly SiteShape[];
  /** What stops the confirmation and what is good to know, from the app's API. */
  readiness: Readiness;
  /** Show the shapes a line is about in the list. */
  onFilter: (filter: ShapeFilter) => void;
  /** What the file holds that the map doesn't draw. */
  hiddenItems?: readonly HiddenItem[];
  /**
   * In the shapes panel: Good to know and Not shown fold into one closed line
   * each, so the list keeps its room. Default false, all open.
   */
  compact?: boolean;
  /** Whether Not shown is open at first. Default open, or closed when `compact`. */
  defaultHiddenOpen?: boolean;
  onHiddenOpenChange?: (open: boolean) => void;
  /**
   * Confirm was pressed with something left: says what. Move the focus here
   * too, with the `ref`.
   */
  blocked?: boolean;
  /**
   * Show on the map, for the plots and obstacles that confirming removes:
   * switch the map to Changes and fit it to them, taking which ones from the
   * changes list (`kind=removed`). Without it, the notice has no link.
   */
  onShowRemoved?: () => void;
  /** Import the file again, when the site changed after this import began. */
  onImportAgain?: () => void;
  /** The app's words, in place of the defaults in the SiteWords card. */
  labels?: SiteLabels;
}

interface Line<K> {
  kind: K;
  icon: LucideIcon;
  ink: string;
  words: (words: SiteWords, n: number) => string;
}

/** In the order they are listed. */
const BLOCKERS: readonly Line<BlockerKind>[] = [
  {
    kind: "out-of-date",
    icon: History,
    ink: "text-danger",
    words: (w) => w["summary.blocker.outOfDate"],
  },
  {
    kind: "no-plot",
    icon: Shapes,
    ink: "text-danger",
    words: (w) => w["summary.blocker.noPlot"],
  },
  {
    kind: "open-defect",
    icon: OctagonAlert,
    ink: "text-danger",
    words: (w, n) => w["summary.blocker.openDefect"]({ n }),
  },
  {
    kind: "unanswered-match",
    icon: Link2,
    ink: "text-warning",
    words: (w, n) => w["summary.blocker.unansweredMatch"]({ n }),
  },
  {
    kind: "no-type",
    icon: Tag,
    ink: "text-warning",
    words: (w, n) => w["summary.blocker.noType"]({ n }),
  },
  {
    kind: "no-height",
    icon: Ruler,
    ink: "text-warning",
    words: (w, n) => w["summary.blocker.noHeight"]({ n }),
  },
];

const NOTICES: readonly Line<NoticeKind>[] = [
  {
    kind: "removed",
    icon: CircleMinus,
    ink: "text-muted",
    words: (w, n) => w["summary.notice.removed"]({ n }),
  },
  {
    kind: "split-plot",
    icon: Split,
    ink: "text-muted",
    words: (w, n) => w["summary.notice.splitPlot"]({ n }),
  },
  {
    kind: "line-to-check",
    icon: UtilityPole,
    ink: "text-muted",
    words: (w, n) => w["summary.notice.lineToCheck"]({ n }),
  },
  {
    kind: "joined-plot",
    icon: TriangleAlert,
    ink: "text-muted",
    words: (w, n) => w["summary.notice.joinedPlot"]({ n }),
  },
  {
    kind: "unmarked",
    icon: CircleDashed,
    ink: "text-muted",
    words: (w, n) => w["summary.notice.unmarked"]({ n }),
  },
];

const HIDDEN: { kind: HiddenItem["kind"]; one: string; many: string }[] = [
  { kind: "overlay", one: "image overlay", many: "image overlays" },
  { kind: "model", one: "3D model", many: "3D models" },
  { kind: "link", one: "link to another file", many: "links to other files" },
];

/** What a line opens in the list: its kind, or Not marked for the unmarked. */
const filterOf = (kind: NarrowFilter | "unmarked"): ShapeFilter => kind;

/** The lines that `readiness` has, in the card's order, with their counts. */
function linesOf<K extends string>(
  lines: readonly Line<K>[],
  given: readonly { kind: K; count: number }[],
) {
  return lines.flatMap((line) => {
    const count = given.find(({ kind }) => kind === line.kind)?.count ?? 0;
    return count > 0 ? [{ ...line, count }] : [];
  });
}

/**
 * The top of the shapes panel: what the draft holds, what stops the
 * confirmation and what is good to know, each line a way to the shapes it is
 * about. The app's API decides what is in it; the summary works none of it out.
 */
export function ImportSummary({
  shapes,
  readiness,
  onFilter,
  hiddenItems = [],
  compact = false,
  defaultHiddenOpen = !compact,
  onHiddenOpenChange,
  blocked = false,
  onShowRemoved,
  onImportAgain,
  labels,
  className,
  ...props
}: ImportSummaryProps) {
  const words = useMemo(() => siteWords(labels), [labels]);
  const counts = useMemo(() => countsOf(shapes), [shapes]);
  const all = linesOf(BLOCKERS, readiness.blockers);
  const outOfDate = all.find(({ kind }) => kind === "out-of-date");
  // Nothing else can be fixed until the file is imported again.
  const blockers = outOfDate ? [outOfDate] : all;
  const notices = linesOf(NOTICES, readiness.notices);
  const noticeCount = (of: NoticeKind) =>
    readiness.notices.find(({ kind }) => kind === of)?.count ?? 0;
  const unmarked = noticeCount("unmarked");
  const removed = noticeCount("removed");
  const [hiddenOpen, setHiddenOpen] = useState(defaultHiddenOpen);

  const noticeList = (
    <ul className="grid gap-1">
      {notices.map(({ kind, count, icon, ink, words: text }) =>
        kind === "removed" ? (
          // A removed one has no shape in the draft to list: the map shows it.
          <li key={kind} className="flex flex-col items-start">
            <span className="flex min-h-target-compact items-center gap-2">
              <Icon icon={icon} className={cn("shrink-0", ink)} />
              {text(words, count)}
            </span>
            {onShowRemoved ? (
              <button
                type="button"
                className="ml-6 inline-flex min-h-target-compact cursor-pointer items-center rounded-xs text-brand-text hover:underline pointer-coarse:min-h-touch"
                onClick={onShowRemoved}
              >
                {words["summary.notice.removed.action"]}
              </button>
            ) : null}
          </li>
        ) : (
          <Item
            key={kind}
            icon={icon}
            ink={ink}
            strong={false}
            onClick={() => {
              onFilter(filterOf(kind));
            }}
          >
            {text(words, count)}
          </Item>
        ),
      )}
    </ul>
  );

  return (
    <section
      aria-label={words["summary.label"]}
      tabIndex={-1}
      className={cn(
        "grid gap-2 border-b border-default px-4 py-3 font-sans text-sm text-default focus-visible:focus-inside",
        className,
      )}
      {...props}
    >
      {blocked && outOfDate ? (
        <Alert
          tone="danger"
          role="alert"
          title={words["confirm.outOfDate.title"]}
          actions={
            onImportAgain ? (
              <Button variant="secondary" size="sm" onClick={onImportAgain}>
                <Icon icon={FileUp} />
                {words["confirm.outOfDate.action"]}
              </Button>
            ) : undefined
          }
        >
          {words["confirm.outOfDate.body"]}
        </Alert>
      ) : blocked && blockers.length > 0 ? (
        <Alert
          tone="warning"
          role="alert"
          title={words["confirm.blocked.title"]({
            n: blockers.reduce((sum, { count }) => sum + count, 0),
          })}
        >
          {words["confirm.blocked.body"]({
            list: blockers.map(({ count, ...line }) =>
              line.words(words, count),
            ),
            unmarked,
          })}
          {removed > 0 ? ` ${words["confirm.removed"]({ n: removed })}` : null}
        </Alert>
      ) : null}
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-muted">
        {counts.map(({ count, label }) => (
          <li key={label}>
            <b className="font-semibold text-strong tabular-nums">{count}</b>{" "}
            {label}
          </li>
        ))}
      </ul>
      <Group title={words["summary.head.blockers"]}>
        <ul className="grid gap-1">
          {blockers.length === 0 ? (
            <li className="flex min-h-target-compact items-center gap-2 text-strong">
              <Icon icon={CircleCheck} className="text-success" />
              {words["summary.blockers.none"]}
            </li>
          ) : (
            blockers.map(({ kind, count, ...line }) =>
              kind === "out-of-date" || kind === "no-plot" ? (
                // These have no shapes to show.
                <li
                  key={kind}
                  className="flex min-h-target-compact items-center gap-2 text-strong"
                >
                  <Icon icon={line.icon} className={cn("shrink-0", line.ink)} />
                  {line.words(words, count)}
                </li>
              ) : (
                <Item
                  key={kind}
                  icon={line.icon}
                  ink={line.ink}
                  onClick={() => {
                    onFilter(filterOf(kind));
                  }}
                >
                  {line.words(words, count)}
                </Item>
              ),
            )
          )}
        </ul>
      </Group>
      {notices.length === 0 ? null : compact ? (
        <details className="border-t border-default pt-2">
          <Summary icon={Info}>
            {words["summary.head.notices"]} · {formatCount(notices.length)}
          </Summary>
          <div className="mt-1">{noticeList}</div>
        </details>
      ) : (
        <Group title={words["summary.head.notices"]}>{noticeList}</Group>
      )}
      {hiddenItems.length > 0 ? (
        <details
          open={hiddenOpen}
          onToggle={(event) => {
            const { open } = event.currentTarget;
            if (open === hiddenOpen) return;
            setHiddenOpen(open);
            onHiddenOpenChange?.(open);
          }}
          className="border-t border-default pt-2"
        >
          <Summary icon={EyeOff}>
            {words["summary.hidden"]({ n: hiddenItems.length })}
          </Summary>
          <ul className="mt-1 grid gap-1 pl-6">
            {HIDDEN.map(({ kind, one, many }) => {
              const names = hiddenItems
                .filter((item) => item.kind === kind)
                .map((item) => item.name);
              if (names.length === 0) return null;
              return (
                <li key={kind}>
                  <b className="font-semibold text-strong tabular-nums">
                    {formatCount(names.length)}
                  </b>{" "}
                  {names.length === 1 ? one : many}
                  <span className="block text-xs wrap-anywhere text-muted">
                    {names.join(", ")}
                    {kind === "link" ? " · never followed" : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </details>
      ) : null}
    </section>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="grid gap-1">
      <h3 id={id} className="text-xs font-semibold text-muted">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Summary({
  icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <summary className="flex min-h-target-compact cursor-pointer list-none items-center gap-2 rounded-xs text-strong pointer-coarse:min-h-touch [&::-webkit-details-marker]:hidden">
      <Icon icon={icon} className="text-muted" />
      {children}
    </summary>
  );
}

function Item({
  icon,
  ink,
  strong = true,
  children,
  ...props
}: ComponentPropsWithRef<"button"> & {
  icon: LucideIcon;
  ink: string;
  strong?: boolean;
}) {
  return (
    <li>
      <button
        type="button"
        className={cn(
          "flex min-h-target-compact w-full cursor-pointer items-center gap-2 rounded-xs text-left hover:underline pointer-coarse:min-h-touch",
          strong ? "text-strong" : "text-default",
        )}
        {...props}
      >
        <Icon icon={icon} className={cn("shrink-0", ink)} />
        {children}
      </button>
    </li>
  );
}
