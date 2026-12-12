/** Story globals that pin one of the three checked widths (ARCHITECTURE §7). */
export const atMobile = { viewport: { value: "mobile", isRotated: false } };
export const atTablet = { viewport: { value: "tablet", isRotated: false } };
export const atDesktop = { viewport: { value: "desktop", isRotated: false } };

/** A computed CSS length in px, e.g. "20.4px" → 20.4. */
export const px = (value: string): number => Number.parseFloat(value);
