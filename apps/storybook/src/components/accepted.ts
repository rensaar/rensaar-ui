import { spyOn } from "storybook/test";

/** How long the accepted mark shows, in milliseconds. */
const SHOWN = 2000;

/**
 * Keeps the accepted mark on the page from now on, so that a slow machine sees
 * it too. A unit test checks that it goes.
 */
export function holdTheMark(): void {
  const real = window.setTimeout.bind(window);
  spyOn(window, "setTimeout").mockImplementation(((
    run: TimerHandler,
    wait?: number,
    ...rest: unknown[]
  ) => (wait === SHOWN ? 0 : real(run, wait, ...rest))) as typeof setTimeout);
}
