import { space } from "@rensaar/tokens";

const px = (value: string): number => Number.parseFloat(value);
const CLEARANCE = px(space["space-3"]);
const INSET = px(space["space-4"]);
const EDGE = px(space["space-1"]);

interface Point {
  /** The middle of the point, from the left of the hint's container. */
  x: number;
  /** The top of what is drawn there. */
  y: number;
  /** Half the width of what is drawn there, such as a bar. */
  half: number;
  /** The plot's own top and bottom. */
  top: number;
  bottom: number;
}

/**
 * Puts the hint beside the point: to the right, or to the left near the right
 * edge. Where neither side has room, as on a phone, it goes above or below the
 * plot, whichever is further from the point, and stays inside the card.
 */
export function placeHint(
  hint: HTMLElement,
  container: HTMLElement,
  point: Point,
): void {
  const width = hint.offsetWidth;
  const height = hint.offsetHeight;
  const room = container.clientWidth;
  const right = point.x + point.half + CLEARANCE;
  const left = point.x - point.half - CLEARANCE - width;
  let x = right;
  let y = point.top + INSET;
  if (right + width > room) {
    if (left >= 0) x = left;
    else {
      x = Math.max(0, Math.min(point.x - width / 2, room - width));
      const origin = container.getBoundingClientRect();
      const card = (
        container.closest("[data-card]") ?? container
      ).getBoundingClientRect();
      y =
        point.y < (point.top + point.bottom) / 2
          ? Math.min(
              point.bottom + CLEARANCE,
              card.bottom - origin.top - height - EDGE,
            )
          : Math.max(
              point.top - CLEARANCE - height,
              card.top - origin.top + EDGE,
            );
    }
  }
  hint.style.left = `${String((x / room) * 100)}%`;
  hint.style.top = `${String((y / container.clientHeight) * 100)}%`;
}
