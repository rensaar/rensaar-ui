import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { Icon } from "../Icon/Icon.tsx";
import { Spinner } from "../Spinner/Spinner.tsx";

/** What the list has to say about itself, above its options. */
export interface ListNews {
  /** The limit is reached: what it is, and what to do. */
  note?: ReactNode;
  /** A search is on its way: "Searching…". */
  searching?: ReactNode;
  /** It failed. The list shows this with its button; here it is only read out. */
  error?: ReactNode;
}

/** Stays in the page while the list is open, so that screen readers hear each change. */
export function ListStatus({ note, searching, error }: ListNews) {
  return (
    <div role="status">
      {note ? (
        <p className="mx-1 mt-1 flex items-start gap-2 rounded-xs bg-subtle p-2 text-sm text-muted">
          <Icon icon={Info} size="sm" className="mt-0.5 shrink-0" />
          {note}
        </p>
      ) : null}
      {searching ? (
        <p className="mx-1 mt-1 flex min-h-option-height items-center gap-2 px-2 text-sm text-muted">
          <Spinner size="sm" aria-hidden="true" />
          {searching}
        </p>
      ) : null}
      {error ? <span className="sr-only">{error}</span> : null}
    </div>
  );
}
