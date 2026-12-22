"use client";

import { useFocusBack } from "../../lib/use-focus-back.ts";
import { Button } from "../Button/Button.tsx";
import { CardFooter } from "../Card/Card.tsx";

interface SaveFooterBase {
  /** Whether the section has unsaved changes. The footer shows only while it has. */
  unsaved: boolean;
  /** It is being saved: Save shows a spinner, and Discard waits. */
  saving?: boolean;
  /** Says there is something to save: "Unsaved changes". Also read out when the footer enters. */
  message: string;
  /** "Discard". */
  discardLabel: string;
  /** "Save changes". */
  saveLabel: string;
  /** Put the section back as it was last saved. */
  onDiscard: () => void;
}

/** What a card that saves on its own needs: its words, and what the buttons do. */
export type FormSectionSave = SaveFooterBase &
  (
    | {
        /** Save the section. */
        onSave: () => void;
        form?: undefined;
      }
    | {
        /** The `id` of the section's `form`: Save submits it, and so does Enter in a field. */
        form: string;
        onSave?: undefined;
      }
  );

/** The footer of a card that saves on its own, there only while it has something to save. */
export function SaveFooter({
  unsaved,
  saving = false,
  message,
  discardLabel,
  saveLabel,
  onDiscard,
  onSave,
  form,
}: FormSectionSave) {
  const focusBack = useFocusBack(unsaved);
  return (
    <>
      {/* Here before the footer is, so that its message is read out. */}
      <span role="status" className="sr-only">
        {unsaved ? message : null}
      </span>
      {unsaved ? (
        <CardFooter
          className="animate-footer flex-wrap motion-reduce:animate-none"
          {...focusBack}
        >
          <span className="mr-auto font-sans text-sm text-muted">
            {message}
          </span>
          <Button
            variant="ghost"
            size="sm"
            disabled={saving}
            onClick={onDiscard}
          >
            {discardLabel}
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={saving}
            type={form === undefined ? "button" : "submit"}
            form={form}
            onClick={onSave}
          >
            {saveLabel}
          </Button>
        </CardFooter>
      ) : null}
    </>
  );
}
