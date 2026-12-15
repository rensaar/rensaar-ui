import { vi } from "vitest";

/** Makes exactly these media queries match, as `useMedia` asks them. */
export function setMedia(...matching: string[]) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matching.includes(query),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}
