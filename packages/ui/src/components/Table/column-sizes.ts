import { layout, space } from "@rensaar/tokens";

/** No column gets narrower than this. */
export const MIN = Number.parseFloat(layout["table-col-min-width"]);
/** The name column holds the words people look for, so it keeps twice that. */
export const NAME_MIN = MIN * 2;
/** How far an arrow key moves a column's edge, and with Shift. */
export const STEP = Number.parseFloat(space["space-4"]);
export const BIG_STEP = STEP * 4;
