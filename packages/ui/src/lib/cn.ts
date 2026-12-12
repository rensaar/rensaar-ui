import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { themeNames } from "./theme-names.generated.ts";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [...themeNames.color],
      text: [...themeNames.text],
      spacing: [...themeNames.spacing],
      radius: [...themeNames.radius],
      shadow: [...themeNames.shadow],
      font: [...themeNames.font],
      "font-weight": [...themeNames["font-weight"]],
      breakpoint: [...themeNames.breakpoint],
      container: [...themeNames.container],
      tracking: [...themeNames.tracking],
      ease: [...themeNames.ease],
      animate: [...themeNames.animate],
    },
    classGroups: {
      // theme.css's @utility border-choice and border-tick: the 1.5px stroke of
      // choice controls, all round or on the tick's two sides.
      "border-w": ["border-choice", "border-tick"],
      // theme.css's @utility transition-state: fill, edge and thumb only.
      transition: ["transition-state"],
    },
  },
});

/**
 * Join class names and let later Tailwind utilities win over earlier ones
 * (`cn("p-2", "p-4")` → `"p-4"`). It knows the Rensaar theme's names, so a
 * text style (`text-body`) and a text colour (`text-ink`) both survive.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
