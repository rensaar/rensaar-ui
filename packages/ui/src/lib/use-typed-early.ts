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

type TextElement = HTMLInputElement | HTMLTextAreaElement;

interface Typed {
  el: TextElement;
  text: string;
}

/**
 * What was found in each element. React may start hydrating again, when
 * something beside the element has to wait. By then the first try has made the
 * typed text a textarea's default too, and nothing else tells them apart.
 */
const found = new WeakMap<TextElement, string>();

/** Inputs with a value of their own from the start, so nothing says it was typed. */
const notTyped = /^(color|file|range)$/;

function isText(el: HTMLElement | null): el is TextElement {
  return (
    el instanceof HTMLTextAreaElement ||
    (el instanceof HTMLInputElement && !notTyped.test(el.type))
  );
}

function readTyped(id: string): Typed | undefined {
  if (typeof document === "undefined") return undefined;
  const el = document.getElementById(id);
  if (!isText(el)) return undefined;
  const text = el.value;
  if (text === el.defaultValue && text !== found.get(el)) return undefined;
  found.set(el, text);
  return { el, text };
}

/** Lets React see the text as something typed just now, so it calls `onChange`. */
export function announce(el: TextElement) {
  const text = el.value;
  const { selectionStart, selectionEnd, selectionDirection } = el;
  // React compares the text with the last it saw set on the element. Setting
  // it through the prototype is what it doesn't see, as when a person types.
  el.value = text === "" ? "0" : "";
  Reflect.set(Object.getPrototypeOf(el) as object, "value", text, el);
  // Without the focus it has no caret to keep, and Safari would focus it. An
  // email or number field doesn't tell where its caret is.
  if (el === document.activeElement && selectionStart !== null)
    el.setSelectionRange(
      selectionStart,
      selectionEnd,
      selectionDirection ?? undefined,
    );
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * Keeps what a person typed into the server's field before React ran the page.
 * React doesn't know of that text: an input would lose it at its next render.
 *
 * `onTyped` is called once, right after hydration, with the element that holds
 * the text. It tells the component, by default as if it was typed just then. A
 * component that keeps its own text may take it from the element instead, and
 * finish the change if the person has already left.
 *
 * `id` finds the element, so it must have it.
 *
 * `typed` is for a component that passes on the caller's `value`, and for every
 * textarea: hand it to React as the element's own text. React sets a textarea's
 * text again as it hydrates, before any ref or effect runs, and puts the value
 * it knows back after an event. It is `undefined` when nothing was typed, and
 * again after hydration.
 */
export function useTypedEarly(
  ownId: string | undefined,
  onTyped: (el: TextElement) => void = announce,
): {
  id: string;
  typed: string | undefined;
} {
  const generated = useId();
  const id = ownId ?? generated;
  const hydrating = useHydrating();
  // Only then: a new textarea may have the id of the one it replaces.
  const [typed] = useState(() => (hydrating ? readTyped(id) : undefined));
  const told = useRef(false);
  // The one from the render that found the text.
  const tell = useRef(onTyped);
  useLayoutEffect(() => {
    if (!typed || told.current) return;
    told.current = true;
    tell.current(typed.el);
  }, [typed]);
  return { id, typed: hydrating ? typed?.text : undefined };
}
