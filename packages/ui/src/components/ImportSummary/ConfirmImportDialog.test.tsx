import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Readiness } from "../Map/types.ts";
import type { SiteLabels } from "../Map/site-words.ts";
import { ConfirmImportDialog } from "./ConfirmImportDialog.tsx";

const BODY = "Confirming makes revision 4 of the site from Solapur.kmz.";
const NOTE =
  "A revision never changes. Importing a file, or editing names and facts, makes the next one.";

function setup(notices: Readiness["notices"], labels?: SiteLabels) {
  const onConfirm = vi.fn<() => void>();
  render(
    <ConfirmImportDialog
      defaultOpen
      revision={4}
      file="Solapur.kmz"
      readiness={{ blockers: [], notices }}
      onConfirm={onConfirm}
      labels={labels}
    />,
  );
  const sentences = () =>
    Array.from(
      screen
        .getByRole("dialog", { name: "Confirm this import?" })
        .querySelectorAll("p"),
      (p) => p.textContent,
    );
  return { onConfirm, sentences };
}

describe("ConfirmImportDialog", () => {
  it("says what confirming leaves out and removes, each a sentence of its own, then confirms", async () => {
    const { onConfirm, sentences } = setup([
      { kind: "unmarked", count: 1180 },
      { kind: "removed", count: 2 },
    ]);
    expect(sentences()).toEqual([
      BODY,
      "1,180 shapes not marked will be left out.",
      "2 plots or obstacles of the current site will be removed.",
      NOTE,
    ]);
    await userEvent.click(
      screen.getByRole("button", { name: "Confirm import" }),
    );
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("says nothing about removing when nothing is removed", () => {
    const { sentences } = setup([
      { kind: "unmarked", count: 1 },
      { kind: "removed", count: 0 },
    ]);
    expect(sentences()).toEqual([
      BODY,
      "1 shape not marked will be left out.",
      NOTE,
    ]);
  });

  it("says nothing about leaving out when every shape is marked", () => {
    const { sentences } = setup([{ kind: "removed", count: 1 }]);
    expect(sentences()).toEqual([
      BODY,
      "1 plot or obstacle of the current site will be removed.",
      NOTE,
    ]);
  });

  it.each([
    ["the app's word", { "confirmImport.close": "Fermer" }, "Fermer"],
    ["Close without one", undefined, "Close"],
  ])("names its close button with %s", (_, labels, name) => {
    setup([], labels);
    expect(screen.getByRole("button", { name })).toBeInTheDocument();
  });
});
