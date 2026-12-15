import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { themeNames } from "./theme-names.generated.ts";

const twMerge = extendTailwindMerge<"hit-area">({
  extend: {
    theme: {
      color: [...themeNames.color],
      text: [...themeNames.text],
      spacing: [...themeNames.spacing],
      radius: [...themeNames.radius],
      shadow: [...themeNames.shadow],
      blur: [...themeNames.blur],
      font: [...themeNames.font],
      "font-weight": [...themeNames["font-weight"]],
      leading: [...themeNames.leading],
      tracking: [...themeNames.tracking],
      breakpoint: [...themeNames.breakpoint],
      container: [...themeNames.container],
      ease: [...themeNames.ease],
      animate: [...themeNames.animate],
    },
    classGroups: {
      duration: [{ duration: [...themeNames.duration] }],
      z: [{ z: [...themeNames.zIndex] }],
      "bg-image": ["sheen", "sheen-hover"],
      transition: ["transition-control", "transition-lift", "transition-thumb"],
      pb: ["pb-safe"],
      "hit-area": ["hit-area", "touch-area", "touch-area-y"],
    },
  },
});

/**
 * Join class names and let later Tailwind utilities win over earlier ones
 * (`cn("p-2", "p-4")` → `"p-4"`). It knows the Rensaar theme's names, so a
 * text style (`text-md`) and a text colour (`text-muted`) both survive.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
