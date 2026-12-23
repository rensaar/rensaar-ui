"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Icon } from "../components/Icon/Icon.tsx";

/** How long the mark shows, in milliseconds: the TextField card's 2 s. */
const SHOWN = 2000;

export interface AcceptedProps {
  /**
   * For a value that is used as it is typed, with no Save button. A number that
   * changes each time the app accepts a value, such as a count that starts at
   * 0. Each change shows a check mark in the field for 2 seconds. The app
   * decides when a value is accepted: `duration-accept` is the pause in typing
   * to wait for.
   */
  accepted?: number;
  /** What a screen reader says with the mark. Default "Accepted". */
  acceptedLabel?: string;
}

/**
 * Whether to show the mark, and a way to take it away when the person types on:
 * what is in the field is then no longer the accepted value.
 */
export function useAccepted(
  accepted: number | undefined,
): [shown: boolean, hide: () => void] {
  const [seen, setSeen] = useState(accepted);
  const [shown, setShown] = useState(false);
  if (accepted !== seen) {
    setSeen(accepted);
    setShown(accepted !== undefined);
  }
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => {
      setShown(false);
    }, SHOWN);
    return () => {
      clearTimeout(timer);
    };
  }, [shown, accepted]);
  return [
    shown,
    () => {
      setShown(false);
    },
  ];
}

/** The mark, at the right end of the `relative` box around the input. */
export function AcceptedMark({
  shown,
  label = "Accepted",
}: {
  shown: boolean;
  label?: string | undefined;
}) {
  return (
    <>
      {shown ? (
        <Icon
          icon={Check}
          className="pointer-events-none absolute right-2.5 animate-mark text-success motion-reduce:animate-none"
        />
      ) : null}
      {/* Always there, so that what appears in it is read out. */}
      <span role="status" className="sr-only">
        {shown ? label : null}
      </span>
    </>
  );
}
