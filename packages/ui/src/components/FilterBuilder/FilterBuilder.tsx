"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { ListFilter, Plus, X } from "lucide-react";
import { Dialog, Popover } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import {
  floatingMotion,
  floatingOffset,
  sheetClasses,
} from "../../lib/floating.ts";
import { phoneQuery } from "../../lib/media.ts";
import { RemoveButton } from "../RemoveButton/RemoveButton.tsx";
import { SheetContent, SheetFooter, SheetHeader } from "../../lib/sheet.tsx";
import { useMedia } from "../../lib/use-media.ts";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Input } from "../Input/Input.tsx";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../Menu/Menu.tsx";
import { MultiSelect } from "../MultiSelect/MultiSelect.tsx";
import { NumberInput } from "../NumberInput/NumberInput.tsx";
import { Select } from "../Select/Select.tsx";
import {
  type Filter,
  type FilterField,
  type FilterOperator,
  isComplete,
  operatorsOf,
  sameFilters,
} from "./filters.ts";

export interface FilterBuilderProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "onChange"
> {
  /** What can be filtered by. */
  fields: FilterField[];
  /** The filters on the table now. */
  filters: Filter[];
  /** Called when people press Show, or remove a chip. Filter the table. */
  onFiltersChange: (filters: Filter[]) => void;
  /** The current view's own filters, which Reset goes back to. Default: none. */
  savedFilters?: Filter[];
  /** Called with the filters as people edit them, to count what they would show. */
  onDraftChange?: (filters: Filter[]) => void;
  /** How many the edited filters would show. */
  count?: number;
  /** How many there are without filters. */
  total?: number;
  /** Keeps the filters in the current view. */
  onSave?: () => void;
  /** Keeps them as another view. With `onSave`, Save view becomes a menu of both. */
  onSaveAs?: () => void;
  /** Default "Show <count> results". Name what they are: "Show 24 projects". */
  showLabel?: (count: number | undefined) => string;
  /** Default "<count> of <total>". */
  countLabel?: (count: number, total: number) => string;
  /** The words for each condition. */
  operatorLabels?: Partial<Record<FilterOperator, string>>;
  labels?: Partial<typeof defaultLabels>;
}

const defaultLabels = {
  filters: "Filters",
  add: "Add filter",
  addCondition: "Add condition",
  reset: "Reset",
  save: "Save view",
  saveAs: "Save as new view",
  clear: "Clear all",
  where: "Where",
  and: "and",
  field: "Field",
  condition: "Condition",
  value: "Value",
  from: "From",
  to: "To",
  choose: "Choose",
  remove: "Remove condition",
  edit: "Edit filter",
  removeFilter: "Remove filter",
};

const defaultOperators: Record<FilterOperator, string> = {
  is: "is",
  "is-not": "is not",
  "any-of": "is any of",
  "at-least": "is at least",
  "at-most": "is at most",
  between: "is between",
  contains: "contains",
  empty: "is empty",
};

/** Shorter, where a chip has little room. */
const symbols: Partial<Record<FilterOperator, string>> = {
  "at-least": "≥",
  "at-most": "≤",
};

/** A row being edited. The key keeps its fields when one above it goes. */
type Draft = Filter & { key: number };

/**
 * Narrows a table with conditions that all apply. Each condition is a chip:
 * press one to edit it, or its × to drop it. The table changes when people
 * press Show. Put `SavedViews` above it to keep combinations. On a phone the
 * chips become one button that opens the conditions in a sheet.
 */
export function FilterBuilder({
  fields,
  filters,
  onFiltersChange,
  savedFilters = [],
  onDraftChange,
  count,
  total,
  onSave,
  onSaveAs,
  showLabel = (n) =>
    n === undefined
      ? "Show results"
      : n === 1
        ? "Show 1 result"
        : `Show ${String(n)} results`,
  countLabel = (n, of) => `${String(n)} of ${String(of)}`,
  operatorLabels,
  labels,
  className,
  ...props
}: FilterBuilderProps) {
  const phone = useMedia(phoneQuery);
  const words = { ...defaultLabels, ...labels };
  const operators = { ...defaultOperators, ...operatorLabels };
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft[]>([]);
  const nextKey = useRef(0);
  const rows = useRef<HTMLDivElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement>(null);
  /** The row to put the focus in once it is there. */
  const target = useRef<number>(undefined);
  const changed = !sameFilters(filters, savedFilters);

  const keyed = (filter: Filter): Draft => {
    nextKey.current += 1;
    return { ...filter, key: nextKey.current };
  };
  const plain = (list: Draft[]): Filter[] =>
    list
      .filter(isComplete)
      .map(({ field, operator, values }) => ({ field, operator, values }));
  const edit = (next: Draft[]) => {
    setDraft(next);
    onDraftChange?.(plain(next));
  };
  const blank = (list: Filter[]): Filter[] => {
    const field =
      fields.find((f) => !list.some((d) => d.field === f.key)) ?? fields[0];
    const [operator] = field ? operatorsOf(field) : [];
    return field && operator
      ? [{ field: field.key, operator, values: [] }]
      : [];
  };
  /** Opens on one condition, or on a new one. */
  const start = (from: HTMLElement, at?: number) => {
    const list =
      at === undefined || filters.length === 0
        ? [...filters, ...blank(filters)]
        : filters;
    opener.current = from;
    target.current = at ?? list.length - 1;
    edit(list.map(keyed));
    setOpen(true);
  };
  const focusTarget = () => {
    const at = target.current;
    // The list may still be on its way in.
    if (at === undefined || !rows.current) return;
    target.current = undefined;
    const row = rows.current.children[at];
    (row?.querySelector<HTMLElement>("select") ?? add.current)?.focus();
  };
  useEffect(focusTarget, [draft]);

  const apply = () => {
    onFiltersChange(plain(draft));
    setOpen(false);
  };
  const addRow = () => {
    target.current = draft.length;
    edit([...draft, ...blank(draft).map(keyed)]);
  };
  const focusOnOpen = {
    onOpenAutoFocus: (event: Event) => {
      event.preventDefault();
      focusTarget();
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      // A click on another field has already moved the focus there.
      if (document.activeElement !== document.body) return;
      // Its chip may be gone.
      const back = opener.current?.isConnected
        ? opener.current
        : box.current?.querySelector<HTMLElement>("[data-add]");
      back?.focus();
    },
  };
  const box = useRef<HTMLDivElement>(null);

  const conditions = (
    <div className="@container min-h-0 flex-1 overflow-y-auto">
      <div ref={rows} className="grid gap-2 px-4 pt-4">
        {draft.map((row, index) => (
          <ConditionRow
            key={row.key}
            row={row}
            fields={fields}
            words={words}
            operators={operators}
            joint={index === 0 ? words.where : words.and}
            onChange={(next) => {
              edit(
                draft.map((d) => (d.key === row.key ? { ...d, ...next } : d)),
              );
            }}
            onRemove={() => {
              target.current = draft.length > 1 ? Math.max(index - 1, 0) : -1;
              edit(draft.filter((d) => d.key !== row.key));
            }}
          />
        ))}
      </div>
      <div className="px-4 pt-2 pb-4">
        <Button ref={add} variant="ghost" size="sm" onClick={addRow}>
          <Icon icon={Plus} />
          {words.addCondition}
        </Button>
      </div>
    </div>
  );
  const tally = (
    <span role="status" className="text-sm whitespace-nowrap text-muted">
      {count === undefined || total === undefined
        ? null
        : countLabel(count, total)}
    </span>
  );
  const clear = (
    <Button
      variant="ghost"
      size="sm"
      disabled={draft.length === 0}
      onClick={() => {
        target.current = -1;
        edit([]);
      }}
    >
      {words.clear}
    </Button>
  );
  const save = onSave ?? onSaveAs;
  const saving =
    !changed || !save ? null : onSave && onSaveAs ? (
      <Menu>
        <MenuTrigger asChild>
          <Button size="sm">{words.save}</Button>
        </MenuTrigger>
        <MenuContent align="end">
          <MenuItem onSelect={onSave}>{words.save}</MenuItem>
          <MenuItem onSelect={onSaveAs}>{words.saveAs}</MenuItem>
        </MenuContent>
      </Menu>
    ) : (
      <Button size="sm" onClick={save}>
        {onSave ? words.save : words.saveAs}
      </Button>
    );
  const reset = changed ? (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        onFiltersChange(savedFilters);
      }}
    >
      {words.reset}
    </Button>
  ) : null;
  const shell = cn(
    "flex flex-wrap items-center gap-2 font-sans pointer-coarse:gap-3",
    className,
  );

  if (phone)
    return (
      <div ref={box} className={shell} {...props}>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Button
            size="sm"
            data-add=""
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={(event) => {
              start(event.currentTarget, 0);
            }}
          >
            <Icon icon={ListFilter} />
            {filters.length > 0
              ? `${words.filters} · ${String(filters.length)}`
              : words.filters}
          </Button>
          <SheetContent {...focusOnOpen}>
            <SheetHeader title={words.filters}>{clear}</SheetHeader>
            <div className="flex min-h-0 flex-1 flex-col border-t border-default">
              {conditions}
            </div>
            <SheetFooter className="items-center gap-3">
              {tally}
              <Button
                variant="primary"
                size="lg"
                className="flex-1"
                onClick={apply}
              >
                {showLabel(count)}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Dialog.Root>
        <span className="flex-1" />
        {reset}
        {saving}
      </div>
    );

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <div ref={box} className={shell} {...props}>
          {filters.map((filter, index) => {
            const field = fields.find((f) => f.key === filter.field);
            if (!field) return null;
            const verb = symbols[filter.operator] ?? operators[filter.operator];
            const value = valueText(filter, field);
            return (
              <span
                key={`${filter.field}-${String(index)}`}
                className="inline-flex h-control-sm max-w-full items-center overflow-clip rounded-full bg-surface-raised text-sm text-default shadow-button-secondary"
              >
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    start(event.currentTarget, index);
                  }}
                  className="inline-flex h-full min-w-0 cursor-pointer items-center gap-1 rounded-l-full pr-1 pl-3 hover:bg-state-hover focus-visible:focus-inside"
                >
                  <span className="sr-only">{words.edit}:</span>{" "}
                  <span className="truncate">
                    {field.label} {verb}
                    {value ? (
                      <>
                        {" "}
                        <span className="font-medium text-strong">{value}</span>
                      </>
                    ) : null}
                  </span>
                </button>
                <RemoveButton
                  aria-label={`${words.removeFilter} ${field.label}`}
                  onClick={() => {
                    onFiltersChange(filters.filter((f) => f !== filter));
                    box.current
                      ?.querySelector<HTMLElement>("[data-add]")
                      ?.focus();
                  }}
                  className="mr-1 focus-visible:focus-inside pointer-coarse:ml-2"
                />
              </span>
            );
          })}
          <button
            type="button"
            data-add=""
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={(event) => {
              start(event.currentTarget);
            }}
            className="inline-flex h-control-sm cursor-pointer items-center gap-1 rounded-full border border-dashed border-strong px-3 text-sm leading-none font-medium text-muted transition-control touch-area-y hover:border-control hover:text-strong"
          >
            <Icon icon={Plus} size="sm" />
            {words.add}
          </button>
          <span className="flex-1" />
          {reset}
          {saving}
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={floatingOffset}
          aria-label={words.filters}
          {...focusOnOpen}
          className={cn(
            sheetClasses,
            floatingMotion,
            "flex w-filter-builder-width max-w-full flex-col overflow-hidden rounded-lg",
          )}
        >
          {conditions}
          <div className="flex items-center gap-2 border-t border-default bg-subtle px-4 py-3">
            {tally}
            <span className="flex-1" />
            {clear}
            <Button variant="primary" size="sm" onClick={apply}>
              {showLabel(count)}
            </Button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** The value as a chip says it: "50 MWp", "3 regions". */
function valueText({ operator, values }: Filter, field: FilterField): string {
  if (operator === "empty") return "";
  const named = values.map((v) =>
    field.type === "choice"
      ? (field.options?.find((o) => o.value === v)?.label ?? v)
      : field.type === "number"
        ? Number(v).toLocaleString("en-IN", { maximumFractionDigits: 20 })
        : v,
  );
  const unit = field.unit ? ` ${field.unit}` : "";
  if (operator === "between") return `${named.join(" – ")}${unit}`;
  if (named.length > 1)
    return `${String(named.length)} ${field.plural ?? "values"}`;
  return `${named[0] ?? ""}${unit}`;
}

function ConditionRow({
  row,
  fields,
  words,
  operators,
  joint,
  onChange,
  onRemove,
}: {
  row: Draft;
  fields: FilterField[];
  words: typeof defaultLabels;
  operators: Record<FilterOperator, string>;
  joint: string;
  onChange: (next: Partial<Filter>) => void;
  onRemove: () => void;
}) {
  const field = fields.find((f) => f.key === row.field);
  if (!field) return null;
  return (
    <div
      role="group"
      aria-label={`${joint} ${field.label}`}
      className="grid grid-cols-filter-stacked items-center gap-2 @tablet:grid-cols-filter"
    >
      <span
        aria-hidden="true"
        className="col-span-full text-sm text-muted @tablet:col-span-1 @tablet:text-right"
      >
        {joint}
      </span>
      <Select
        size="sm"
        aria-label={words.field}
        value={row.field}
        onChange={(event) => {
          const next = fields.find((f) => f.key === event.target.value);
          const [operator] = next ? operatorsOf(next) : [];
          if (next && operator)
            onChange({ field: next.key, operator, values: [] });
        }}
      >
        {fields.map((f) => (
          <option key={f.key} value={f.key}>
            {f.label}
          </option>
        ))}
      </Select>
      <Select
        size="sm"
        aria-label={words.condition}
        value={row.operator}
        className="col-start-1 @tablet:col-start-auto"
        onChange={(event) => {
          const operator = event.target.value as FilterOperator;
          // One value still fits another condition on one value.
          const keep = operator === "any-of" ? row.values : [];
          const one = operator !== "any-of" && operator !== "empty";
          onChange({
            operator,
            values: one ? row.values.slice(0, 1) : keep,
          });
        }}
      >
        {operatorsOf(field).map((operator) => (
          <option key={operator} value={operator}>
            {operators[operator]}
          </option>
        ))}
      </Select>
      <div className="col-start-1 flex min-w-0 gap-1 empty:hidden @tablet:col-start-auto">
        <Value row={row} field={field} words={words} onChange={onChange} />
      </div>
      <Button
        variant="ghost"
        size="sm"
        iconOnly
        aria-label={`${words.remove}: ${field.label}`}
        onClick={onRemove}
        className="col-start-2 row-start-2 @tablet:col-start-5 @tablet:row-start-1"
      >
        <Icon icon={X} />
      </Button>
    </div>
  );
}

function Value({
  row,
  field,
  words,
  onChange,
}: {
  row: Draft;
  field: FilterField;
  words: typeof defaultLabels;
  onChange: (next: Partial<Filter>) => void;
}): ReactNode {
  const { operator, values } = row;
  if (operator === "empty") return null;
  if (field.type === "choice") {
    const options = field.options ?? [];
    if (operator === "any-of")
      return (
        <MultiSelect
          display="summary"
          size="sm"
          aria-label={words.value}
          options={options}
          values={values}
          placeholder={words.choose}
          countLabel={(n) =>
            n === 1
              ? (options.find((o) => o.value === values[0])?.label ?? "1")
              : `${String(n)} ${field.plural ?? "values"}`
          }
          onValuesChange={(next) => {
            onChange({ values: next });
          }}
          className="min-w-0 flex-1"
        />
      );
    return (
      <Select
        size="sm"
        aria-label={words.value}
        value={values[0] ?? ""}
        className="min-w-0 flex-1"
        onChange={(event) => {
          onChange({ values: [event.target.value] });
        }}
      >
        <option value="" disabled>
          {words.choose}
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </Select>
    );
  }
  if (field.type === "number") {
    const ends =
      operator === "between" ? [words.from, words.to] : [words.value];
    return ends.map((label, index) => (
      <NumberInput
        key={label}
        size="sm"
        aria-label={label}
        // Two fields leave no room for it twice.
        unit={index === ends.length - 1 ? field.unit : undefined}
        value={values[index] ? Number(values[index]) : null}
        onValueChange={(next) => {
          const all = ends.map((_, i) => values[i] ?? "");
          all[index] = next === null ? "" : String(next);
          onChange({ values: all });
        }}
        className="min-w-0 flex-1"
      />
    ));
  }
  return (
    <Input
      size="sm"
      aria-label={words.value}
      value={values[0] ?? ""}
      onChange={(event) => {
        onChange({ values: [event.target.value] });
      }}
      className="min-w-0 flex-1"
    />
  );
}
