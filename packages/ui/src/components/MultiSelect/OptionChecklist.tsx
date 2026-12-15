"use client";

import type { ReactNode } from "react";
import { CircleAlert, Plus } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Button } from "../Button/Button.tsx";
import { Checkbox } from "../Checkbox/Checkbox.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { SearchInput } from "../Input/SearchInput.tsx";
import { emptyClasses } from "../Combobox/parts.ts";
import type { MultiSelectOption } from "./MultiSelect.tsx";
import { type ListNews, ListStatus } from "./parts.tsx";

export interface OptionChecklistProps {
  /** Names the list. */
  label: string;
  options: MultiSelectOption[];
  values: string[];
  onToggle: (option: MultiSelectOption) => void;
  filter: (option: MultiSelectOption, query: string) => boolean;
  /** The search field's name. Leave it out for no search. */
  searchLabel?: string;
  emptyText: ReactNode;
  query: string;
  onQueryChange: (query: string) => void;
  /** What the list says about itself. Leave it out when it never says anything. */
  news?: ListNews | undefined;
  onRetry: () => void;
  retryLabel: string;
  /** The row that adds what is typed, while it can be. */
  createLabel?: ReactNode;
  onCreate: () => void;
  /** Full-width 44px rows with hairlines, for a sheet. */
  touch?: boolean;
}

/**
 * The options as a list of checkboxes, under a search field: what a
 * `MultiSelect` opens from its summary.
 */
export function OptionChecklist({
  label,
  options,
  values,
  onToggle,
  filter,
  searchLabel,
  emptyText,
  query,
  onQueryChange,
  news,
  onRetry,
  retryLabel,
  createLabel,
  onCreate,
  touch = false,
}: OptionChecklistProps) {
  const failed = news?.error !== undefined;
  const shown = failed
    ? []
    : query
      ? options.filter((o) => filter(o, query))
      : options;
  return (
    <>
      {searchLabel ? (
        <div className={touch ? "px-3 pb-2" : "p-1"}>
          <SearchInput
            size={touch ? "md" : "sm"}
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={query}
            onChange={(event) => {
              onQueryChange(event.target.value);
            }}
            aria-busy={news?.searching !== undefined || undefined}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing)
                return;
              // The choices are made here; the form is sent from the page.
              if (createLabel === undefined) return;
              event.preventDefault();
              onCreate();
            }}
          />
        </div>
      ) : null}
      {news ? <ListStatus {...news} /> : null}
      {failed ? (
        <div className="flex items-center gap-2 px-3 py-1 text-sm text-danger">
          <Icon icon={CircleAlert} size="sm" className="shrink-0" />
          {/* Read out by the status above. */}
          <span aria-hidden="true" className="min-w-0 flex-1">
            {news.error}
          </span>
          <Button variant="ghost" size="sm" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      ) : null}
      {createLabel === undefined ? null : (
        <button
          type="button"
          onClick={onCreate}
          className={cn(
            "flex shrink-0 cursor-pointer items-center gap-2 text-left text-md text-brand-text hover:bg-brand-subtle focus-visible:focus-inside",
            touch
              ? "min-h-touch border-b border-default px-4"
              : "mx-1 min-h-option-height rounded-xs px-2 pointer-coarse:min-h-touch",
          )}
        >
          <Icon icon={Plus} className="shrink-0" />
          <span className="min-w-0 flex-1 truncate">{createLabel}</span>
        </button>
      )}
      <div
        role="group"
        aria-label={label}
        className={cn(
          "overflow-y-auto",
          touch ? "min-h-0 flex-1" : "max-h-listbox-max-height p-1",
        )}
      >
        {shown.map((option) => (
          <Checkbox
            key={option.value}
            checked={values.includes(option.value)}
            disabled={option.disabled}
            onCheckedChange={() => {
              onToggle(option);
            }}
            className={cn(
              "flex items-center gap-3 *:first:mt-0 has-disabled:text-disabled",
              touch
                ? "min-h-touch border-b border-default px-4 py-0"
                : "min-h-option-height rounded-xs px-2 hover:bg-state-hover pointer-coarse:min-h-touch pointer-coarse:py-0",
            )}
          >
            <span className="min-w-0 flex-1 truncate">{option.label}</span>{" "}
            {option.meta === undefined ? null : (
              <span className="text-sm text-muted tabular-nums">
                {option.meta}
              </span>
            )}
          </Checkbox>
        ))}
        {shown.length === 0 &&
        !failed &&
        createLabel === undefined &&
        news?.searching === undefined ? (
          <p role="status" className={cn(emptyClasses, touch && "px-4")}>
            {emptyText}
          </p>
        ) : null}
      </div>
    </>
  );
}
