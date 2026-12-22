import { flushSync } from "react-dom";

/**
 * For a story's `beforeEach`: the page believes its pointer is a finger, so
 * components that choose their layout by pointer show the touch one.
 */
export function withTouch(): () => void {
  const original = window.matchMedia.bind(window);
  const unbound = Object.getOwnPropertyDescriptor(window, "matchMedia");
  window.matchMedia = (query) =>
    query === "(pointer: coarse)"
      ? // Always true, whatever the machine has.
        original("all")
      : original(query);
  return () => {
    if (unbound) Object.defineProperty(window, "matchMedia", unbound);
  };
}

/**
 * The next click runs as a real mouse's does: React shows what it opens before
 * the page hears the click. A simulated click does both in one go.
 */
export function nextClickAsAMouse(): void {
  document.body.addEventListener(
    "pointerdown",
    () => {
      flushSync(() => undefined);
    },
    { once: true },
  );
}
