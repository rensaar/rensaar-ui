import type { MultiSelectOption } from "../MultiSelect/MultiSelect.tsx";

export type FilterOperator =
  | "is"
  | "is-not"
  | "any-of"
  | "at-least"
  | "at-most"
  | "between"
  | "contains"
  | "empty";

export interface FilterField {
  /** The column's key in your data. */
  key: string;
  /** Its name on the table: "Capacity". */
  label: string;
  /** What its values are: one of a list, a number, or text. */
  type: "choice" | "number" | "text";
  /** For a `choice`, its values. */
  options?: MultiSelectOption[];
  /** For a `number`, its unit. */
  unit?: string;
  /** What several values are called in a chip: "regions". Default "values". */
  plural?: string;
  /** Default: every condition that fits the type. */
  operators?: FilterOperator[];
}

/** One condition. All of them apply: they join with "and". */
export interface Filter {
  field: string;
  operator: FilterOperator;
  /** Two for `between`, none for `empty`. Numbers are plain: "48.5". */
  values: string[];
}

const BY_TYPE: Record<FilterField["type"], FilterOperator[]> = {
  choice: ["is", "is-not", "any-of", "empty"],
  number: ["at-least", "at-most", "between", "is", "empty"],
  text: ["contains", "is", "is-not", "empty"],
};

export const operatorsOf = (field: FilterField): FilterOperator[] =>
  field.operators ?? BY_TYPE[field.type];

/** Whether it says enough to filter with. */
export function isComplete({ operator, values }: Filter): boolean {
  if (operator === "empty") return true;
  if (operator === "between") return values.filter(Boolean).length === 2;
  return values.some(Boolean);
}

export const sameFilters = (a: Filter[], b: Filter[]): boolean =>
  serializeFilters(a).join() === serializeFilters(b).join();

/**
 * Filters as short texts for the page's address, one per condition, so that a
 * filtered table can be shared:
 * `for (const f of serializeFilters(filters)) params.append("filter", f)`.
 */
export function serializeFilters(filters: Filter[]): string[] {
  return filters.map(({ field, operator, values }) =>
    [
      encodeURIComponent(field),
      operator,
      values.map(encodeURIComponent).join(","),
    ].join(":"),
  );
}

/**
 * Reads them back: `parseFilters(params.getAll("filter"), fields)`. Anything
 * that isn't one of your fields and its conditions is left out.
 */
export function parseFilters(texts: string[], fields: FilterField[]): Filter[] {
  return texts.flatMap((text) => {
    const [key = "", operator = "", list = ""] = text.split(":");
    try {
      const field = fields.find((f) => f.key === decodeURIComponent(key));
      const known = field && operatorsOf(field).find((o) => o === operator);
      if (!known) return [];
      const filter: Filter = {
        field: field.key,
        operator: known,
        values: list ? list.split(",").map(decodeURIComponent) : [],
      };
      return isComplete(filter) ? [filter] : [];
    } catch {
      // A mangled address.
      return [];
    }
  });
}
