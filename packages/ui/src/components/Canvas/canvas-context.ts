"use client";

import { createContext, useContext } from "react";

/** Whether the canvas is narrower than a tablet, so its tools take less room. */
export const CompactContext = createContext(false);

/** True inside a `Canvas` narrower than the tablet breakpoint. */
export function useCanvasCompact(): boolean {
  return useContext(CompactContext);
}

/** Whether a column of tools is too tall for the canvas: a phone on its side. */
export const ShortContext = createContext(false);

/** True inside a `Canvas` too short for a column of tools. */
export function useCanvasShort(): boolean {
  return useContext(ShortContext);
}
