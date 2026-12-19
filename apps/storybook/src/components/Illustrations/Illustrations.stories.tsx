import {
  BatteryArt,
  CableRouteArt,
  ExportDoneArt,
  InverterArt,
  NoResultsArt,
  SolarFieldArt,
  Card as Surface,
} from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";

const SET = {
  SolarFieldArt,
  InverterArt,
  BatteryArt,
  CableRouteArt,
  NoResultsArt,
  ExportDoneArt,
};

const meta = preview.meta({
  title: "Components/Illustrations",
  component: SolarFieldArt,
});

/** The approved Illustrations card, without its site boundary: that drawing is the app's own (ADR 0026). */
export const Card = meta.story({
  render: () => (
    <div className="grid grid-cols-2 gap-3 tablet:grid-cols-3">
      {Object.entries(SET).map(([name, Art]) => (
        <Surface key={name} variant="flat" className="gap-2 p-3">
          <div className="rounded-sm bg-subtle">
            <Art />
          </div>
          <code className="truncate font-mono text-xs">{name}</code>
        </Surface>
      ))}
    </div>
  ),
});

/** Hidden from screen readers unless you name it. */
export const Named = meta.story({
  render: () => (
    <div className="w-empty-art-width">
      <SolarFieldArt aria-label="Solar field" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("img", { name: "Solar field" }),
    ).toBeVisible();
  },
});

export const Dark = meta.story({
  tags: ["!test"],
  globals: { theme: "dark" },
  render: Card.input.render,
});
