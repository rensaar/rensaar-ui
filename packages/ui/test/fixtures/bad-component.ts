// Deliberately off-brand: the lint guards must flag every line marked "bad".
// This file is excluded from normal linting; lint-guards.test.ts lints it.
export const arbitraryValue = "p-[13px]"; // bad: arbitrary, px
export const arbitraryColour = "bg-[#ff0000] text-ink"; // bad: arbitrary, colour
export const arbitraryProperty = "[mask-type:luminance]"; // bad: arbitrary
export const hexColour = "#496b8c"; // bad: colour
export const rgbColour = "rgb(0, 0, 0)"; // bad: colour
export const pxLiteral = "12px"; // bad: px
export const offScale = "p-5 tablet:gap-7"; // bad: offScale ×2
export const offScaleSize = "w-12"; // bad: offScale
export const templated = `mt-5 ${arbitraryValue}`; // bad: offScale
export const styled = { style: { padding: 12, margin: 0 } }; // bad: styleNumber (12 only)
