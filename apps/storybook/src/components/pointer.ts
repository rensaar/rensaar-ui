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
