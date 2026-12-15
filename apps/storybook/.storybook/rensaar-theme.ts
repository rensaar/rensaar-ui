// Storybook's own chrome (manager and docs pages), themed from the Rensaar
// tokens: no values typed in here. The chrome stays light; the stories
// switch with the theme toolbar and paint their own ground.
import { color, fontFamily, radius } from "@rensaar/tokens";
import { create } from "storybook/theming";

const c = color.light;

export const rensaarTheme = create({
  base: "light",
  brandTitle: "Rensaar UI",
  colorPrimary: c["color-brand"],
  colorSecondary: c["color-brand"],
  appBg: c["color-bg"],
  appContentBg: c["color-bg"],
  appPreviewBg: c["color-bg"],
  appBorderColor: c["color-border"],
  appBorderRadius: Number.parseFloat(radius["radius-md"]),
  fontBase: fontFamily["font-sans"],
  fontCode: fontFamily["font-mono"],
  textColor: c["color-text"],
  textInverseColor: c["color-text-inverse"],
  textMutedColor: c["color-text-muted"],
  barTextColor: c["color-text-muted"],
  barHoverColor: c["color-brand"],
  barSelectedColor: c["color-brand"],
  barBg: c["color-bg"],
  buttonBg: c["color-bg"],
  buttonBorder: c["color-border-control"],
  booleanBg: c["color-surface"],
  booleanSelectedBg: c["color-bg"],
  inputBg: c["color-surface"],
  inputBorder: c["color-border-control"],
  inputTextColor: c["color-text"],
  inputBorderRadius: Number.parseFloat(radius["radius-sm"]),
});
