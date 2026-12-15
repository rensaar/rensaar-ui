import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { setMedia } from "../test/media.ts";

// jsdom has no media queries. Nothing matches (a wide window, a mouse, the
// light theme) until a test says otherwise with setMedia.
beforeEach(() => {
  if (typeof window === "undefined") return;
  setMedia();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
