"use client";

import { type ReactNode, useMemo } from "react";
import { Button } from "../Button/Button.tsx";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../Dialog/Dialog.tsx";
import { type SiteLabels, siteWords } from "../Map/site-words.ts";
import type { NoticeKind, Readiness } from "../Map/types.ts";

export interface ConfirmImportDialogProps {
  /** Whether it is open. Pass it with `onOpenChange` to control it. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The revision that confirming makes. */
  revision: number;
  /** The imported file's name. */
  file: string;
  /**
   * From the app's API, as for `ImportSummary`: the counts of shapes not
   * marked and of plots and obstacles removed come from its notices.
   */
  readiness: Readiness;
  /** Confirm import was pressed. The dialog closes. */
  onConfirm: () => void;
  /** The app's words, in place of the defaults in the SiteWords card. */
  labels?: SiteLabels;
  /** A `DialogTrigger`, when the dialog isn't controlled. */
  children?: ReactNode;
}

/**
 * Asks to confirm an import, once nothing stops it: the revision it makes,
 * what is left out and removed, each a sentence of its own, and that a
 * revision never changes. Open it only when `readiness` has no blockers; when
 * it has some, `ImportSummary` says what is left instead.
 */
export function ConfirmImportDialog({
  open,
  defaultOpen,
  onOpenChange,
  revision,
  file,
  readiness,
  onConfirm,
  labels,
  children,
}: ConfirmImportDialogProps) {
  const words = useMemo(() => siteWords(labels), [labels]);
  const count = (of: NoticeKind) =>
    readiness.notices.find(({ kind }) => kind === of)?.count ?? 0;
  const leftOut = count("unmarked");
  const removed = count("removed");
  return (
    <Dialog open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
      <DialogContent size="sm">
        <DialogHeader closeLabel={words["confirmImport.close"]}>
          <DialogTitle>{words["confirmImport.title"]}</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <DialogDescription asChild>
            <div className="grid gap-2">
              <p>{words["confirmImport.body"]({ revision, file })}</p>
              {leftOut > 0 ? (
                <p>{words["confirm.leftOut"]({ n: leftOut })}</p>
              ) : null}
              {removed > 0 ? (
                <p>{words["confirm.removed"]({ n: removed })}</p>
              ) : null}
              <p className="mt-1 text-sm">
                {words["confirmImport.revisionNote"]}
              </p>
            </div>
          </DialogDescription>
        </DialogBody>
        <DialogActions>
          <DialogClose asChild>
            <Button>{words["confirmImport.cancel"]}</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="primary" onClick={onConfirm}>
              {words["confirmImport.confirm"]}
            </Button>
          </DialogClose>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
}
