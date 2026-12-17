import { expect, fireEvent, waitFor, within } from "storybook/test";

/**
 * MapLibre is fetched the first time a map is shown, and the browser then
 * builds its drawing programs during the first frames.
 */
export const LOADING = { timeout: 5_000 };

/** What a play function reads off a map, once it can be worked. */
export async function readMap(root: HTMLElement) {
  const c = within(root);
  const map = await c.findByRole("application");
  await c.findByRole("button", { name: /^Zoom in/ }, LOADING);
  const voices = () =>
    [...root.querySelectorAll('[role="status"]')].map((el) => el.textContent);
  return {
    c,
    map,
    /** "1 : 2,500". Phones don't show it. */
    scale: () => c.getByRole("button", { name: /^Scale 1/ }).textContent,
    says: (text: string) =>
      waitFor(() => expect(voices().join(" ")).toContain(text)),
    isNamed: (name: string) =>
      waitFor(() => expect(map).toHaveAccessibleName(name)),
  };
}

/** Press, move and let go on a map, at places given in parts of its size. */
export async function drag(
  map: HTMLElement,
  from: readonly [number, number],
  to: readonly [number, number],
  rest: PointerEventInit = {},
) {
  const box = map.getBoundingClientRect();
  const at = ([x, y]: readonly [number, number]) => ({
    clientX: box.x + box.width * x,
    clientY: box.y + box.height * y,
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
    ...rest,
  });
  await fireEvent.pointerDown(map, at(from));
  await fireEvent.pointerMove(map, at(to));
  await fireEvent.pointerUp(map, at(to));
}
