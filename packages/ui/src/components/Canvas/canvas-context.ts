"use client";

import { createContext, useContext } from "react";

/** Whether the canvas is narrower than a tablet, so its tools take less room. */
export const CompactContext = createContext(false);

/** True inside a `Canvas` narrower than the tablet breakpoint. */
export function useCanvasCompact(): boolean {
  return useContext(CompactContext);
}
