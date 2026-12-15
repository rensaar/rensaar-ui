import type { ComponentPropsWithRef, ReactNode } from "react";
import { type LucideIcon, Plus } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

export interface SavedView {
  id: string;
  label: string;
  /** How many it shows. Only for "All". */
  count?: ReactNode;
  icon?: LucideIcon;
}

export interface SavedViewsProps extends Omit<
  ComponentPropsWithRef<"nav">,
  "children" | "onSelect"
> {
  views: SavedView[];
  currentId: string;
  onSelect: (id: string) => void;
  /** The current view's filters differ from the saved ones: an amber dot. */
  changed?: boolean;
  onNew?: () => void;
  /** Names the row. Default "Saved views". */
  "aria-label"?: string;
  newLabel?: string;
  changedLabel?: string;
}

const viewClasses =
  "relative inline-flex h-control-sm shrink-0 cursor-pointer items-center gap-1.5 rounded-sm px-2.5 text-md leading-none font-medium whitespace-nowrap transition-control touch-area-y [&_svg]:size-icon-sm";

/** Combinations of filters people have kept, in one row above a table. */
export function SavedViews({
  views,
  currentId,
  onSelect,
  changed = false,
  onNew,
  "aria-label": label = "Saved views",
  newLabel = "New view",
  changedLabel = "Unsaved changes",
  className,
  ...props
}: SavedViewsProps) {
  const plain = "text-muted hover:bg-state-hover hover:text-strong";
  return (
    <nav
      aria-label={label}
      className={cn(
        // Room for the raised view's shadow and the focus ring.
        "-m-1 flex items-center gap-1 overflow-x-auto scrollbar-none p-1 font-sans",
        className,
      )}
      {...props}
    >
      {views.map((view) => {
        const current = view.id === currentId;
        return (
          <button
            key={view.id}
            type="button"
            aria-current={current ? "true" : undefined}
            onClick={() => {
              onSelect(view.id);
            }}
            className={cn(
              viewClasses,
              current
                ? "bg-surface-raised text-strong shadow-button-secondary"
                : plain,
            )}
          >
            {view.icon ? <Icon icon={view.icon} /> : null}
            {view.label}
            {view.count === undefined ? null : (
              <>
                {" "}
                <span className="font-regular text-muted tabular-nums">
                  {view.count}
                </span>
              </>
            )}
            {current && changed ? (
              <>
                {" "}
                <span
                  title={changedLabel}
                  className="size-1.5 rounded-full bg-warning-solid"
                >
                  <span className="sr-only">{changedLabel}</span>
                </span>
              </>
            ) : null}
          </button>
        );
      })}
      {onNew ? (
        <button
          type="button"
          onClick={onNew}
          className={cn(viewClasses, plain)}
        >
          <Icon icon={Plus} />
          {newLabel}
        </button>
      ) : null}
    </nav>
  );
}
