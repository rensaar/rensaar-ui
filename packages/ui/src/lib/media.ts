import { breakpoint } from "@rensaar/tokens";

/** Matches where the `desktop:` utilities apply. */
export const desktopQuery = `(min-width: ${breakpoint["bp-desktop"]})`;

/** Matches where the `tablet:` utilities don't apply: phones. */
export const phoneQuery = `not all and (min-width: ${breakpoint["bp-tablet"]})`;

/** Matches where the `pointer-coarse:` utilities apply: the main pointer is a finger. */
export const touchQuery = "(pointer: coarse)";
