"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

const never = () => () => undefined;

/** Whether React is taking over the server's markup, in this first render. */
const useHydrating = () =>
  useSyncExternalStore(
    never,
    () => false,
    () => true,
  );

interface Typed {
  el: HTMLTextAreaElement;
  text: string;
}

/**
 * What was found in each textarea. React may start hydrating again, when
 * something beside the textarea has to wait. By then the first try has made the
 * typed text the element's default too, and nothing else tells them apart.
 */
const found = new WeakMap<HTMLTextAreaElement, string>();

function readTyped(id: string): Typed | undefined {
  if (typeof document === "undefined") return undefined;
  const el = document.getElementById(id);
  if (!(el instanceof HTMLTextAreaElement)) return undefined;
  const text = el.value;
  if (text === el.defaultValue && text !== found.get(el)) return undefined;
  found.set(el, text);
  return { el, text };
}

/** Lets React see the text as something typed just now, so it calls `onChange`. */
function announce(el: HTMLTextAreaElement) {
  const text = el.value;
  const selection = [
    el.selectionStart,
    el.selectionEnd,
    el.selectionDirection,
  ] as const;
  // React compares the text with the last it saw set on the element. Setting
  // it through the prototype is what it doesn't see, as when a person types.
  el.value = `${text} `;
  Object.getOwnPropertyDescriptor(
    HTMLTextAreaElement.prototype,
    "value",
  )?.set?.call(el, text);
  // Without the focus it has no caret to keep, and Safari would focus it.
  if (el === document.activeElement) el.setSelectionRange(...selection);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * What a person typed into the server's textarea before React ran the page.
 * React sets a textarea's text again as it hydrates, before any ref or effect
 * runs, so the text is read while rendering and handed to React as the
 * textarea's own. It is `undefined` when nothing was typed, and again after
 * hydration. `id` finds the element, so the textarea must have it.
 */
export function useTypedEarly(ownId: string | undefined): {
  id: string;
  typed: string | undefined;
} {
  const generated = useId();
  const id = ownId ?? generated;
  const hydrating = useHydrating();
  // Only then: a new textarea may have the id of the one it replaces.
  const [typed] = useState(() => (hydrating ? readTyped(id) : undefined));
  const told = useRef(false);
  useLayoutEffect(() => {
    if (!typed || told.current) return;
    told.current = true;
    announce(typed.el);
  }, [typed]);
  return { id, typed: hydrating ? typed?.text : undefined };
}
