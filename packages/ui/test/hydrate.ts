import { act } from "@testing-library/react";
import type { ReactNode } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { onTestFinished } from "vitest";

/**
 * Opens a page as a browser does: the server's HTML first, which a person can
 * already type into (`before`), and then React takes it over.
 */
export async function hydrate(page: ReactNode, before: () => void) {
  const box = document.body.appendChild(document.createElement("div"));
  let root: Root | undefined;
  onTestFinished(() => {
    act(() => root?.unmount());
    box.remove();
  });
  box.innerHTML = renderToString(page);
  before();
  await act(async () => {
    root = hydrateRoot(box, page);
    await Promise.resolve();
  });
}

/** What a person does before React runs: go to a field and type. */
export function typeEarly(field: HTMLElement, text: string) {
  field.focus();
  (field as HTMLInputElement).value = text;
}
