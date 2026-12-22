"use client";

import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

/** How many times the menu or popover around this has opened. */
const OpeningContext = createContext(0);

interface OpenProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Radix keeps a closed menu or popover while it fades out, still listening for
 * clicks outside it. A click on the button then opened it and closed it again,
 * or opened it without the focus. Each opening is a new one instead: `Openings`
 * goes around the root and gives it its open state, and `useOpening` is for the
 * part that floats.
 */
export function Openings({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
}: OpenProps & {
  children: (root: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
  }) => ReactNode;
}) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = openProp ?? ownOpen;
  const [last, setLast] = useState({ open, opening: 0 });
  if (open !== last.open)
    setLast({ open, opening: last.opening + (open ? 1 : 0) });
  return (
    <OpeningContext value={last.opening}>
      {children({
        open,
        onOpenChange: (next) => {
          setOwnOpen(next);
          onOpenChange?.(next);
        },
      })}
    </OpeningContext>
  );
}

/** The `key` for the portal, and the `onCloseAutoFocus` for its content. */
export function useOpening(onCloseAutoFocus?: (event: Event) => void) {
  const opening = useContext(OpeningContext);
  const latest = useRef(opening);
  useEffect(() => {
    latest.current = opening;
  }, [opening]);
  return {
    key: opening,
    onCloseAutoFocus: (event: Event) => {
      // Open again already: the focus stays in the new one.
      if (latest.current === opening) onCloseAutoFocus?.(event);
      else event.preventDefault();
    },
  };
}
