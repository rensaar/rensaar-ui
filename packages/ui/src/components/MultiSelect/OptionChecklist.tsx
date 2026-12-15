"use client";

import { type ReactNode, useState } from "react";
import { cn } from "../../lib/cn.ts";
import { Checkbox } from "../Checkbox/Checkbox.tsx";
import { SearchInput } from "../Input/SearchInput.tsx";
import { emptyClasses } from "../Combobox/parts.ts";
import type { MultiSelectOption } from "./MultiSelect.tsx";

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
  touch = false,
}: OptionChecklistProps) {
  const [query, setQuery] = useState("");
  const shown = query ? options.filter((o) => filter(o, query)) : options;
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
              setQuery(event.target.value);
            }}
          />
        </div>
      ) : null}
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
        {shown.length === 0 ? (
          <p role="status" className={cn(emptyClasses, touch && "px-4")}>
            {emptyText}
          </p>
        ) : null}
      </div>
    </>
  );
}
