import { ToolButton, ToolHint, TooltipProvider } from "@rensaar/ui";
import {
  Hand,
  Layers,
  LocateFixed,
  Plus,
  Scan,
  Shapes,
  SquareDashedMousePointer,
} from "lucide-react";
import type { ReactNode } from "react";
import { expect, screen, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { settled } from "../checks";
import { PlanCanvas } from "../plan-drawing";

const meta = preview.meta({
  title: "Components/ToolButton",
  component: ToolButton,
  subcomponents: { ToolHint },
  args: { icon: Hand, label: "Pan", shortcut: "H" },
});

/** The floating chrome a ToolButton sits on. */
const Chrome = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div
    role="group"
    aria-label={label}
    className="inline-flex gap-0.5 rounded-md p-1 glass-chrome"
  >
    {children}
  </div>
);

/** The approved ToolButton card, rebuilt from the components. */
export const Card = meta.story({
  render: () => (
    <PlanCanvas dots={24}>
      <div className="flex flex-wrap gap-10 p-8">
        <Chrome label="States">
          <ToolButton icon={Hand} label="Pan" shortcut="H" aria-pressed />
          <ToolButton
            icon={SquareDashedMousePointer}
            label="Select area"
            shortcut="S"
          />
          <ToolButton icon={Shapes} label="Shapes" flyout />
          <ToolButton
            icon={LocateFixed}
            label="Zoom to selection"
            shortcut="Z"
            disabled
          />
          <ToolButton icon={Scan} label="Fit the site" shortcut="F" />
        </Chrome>
        <Chrome label="Map layers">
          <ToolButton
            icon={Layers}
            label="Map layers"
            aria-haspopup="menu"
            aria-expanded={false}
          />
        </Chrome>
      </div>
    </PlanCanvas>
  ),
});

const tools = [
  // On the left edge, the default: it opens to the right, into the canvas.
  { icon: Hand, label: "Pan", shortcut: "H", side: undefined },
  { icon: Plus, label: "Zoom in", shortcut: "+", side: "left" },
  { icon: Scan, label: "Fit the site", shortcut: "F", side: "top" },
  { icon: Layers, label: "Map layers", shortcut: undefined, side: "bottom" },
] as const;

/** One for each edge of a canvas. */
export const Hint = meta.story({
  render: () => (
    <TooltipProvider>
      <div className="flex flex-wrap gap-10 p-16">
        {tools.map(({ side, ...tool }) => (
          <Chrome key={tool.label} label={`${tool.label} group`}>
            <ToolHint label={tool.label} shortcut={tool.shortcut} side={side}>
              <ToolButton {...tool} />
            </ToolHint>
          </Chrome>
        ))}
      </div>
    </TooltipProvider>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    const button = canvas.getByRole("button", { name: "Pan (H)" });
    await screen.findByRole("tooltip");
    await settled();
    const hint = document.querySelector('[data-side][data-state$="open"]');
    if (!hint) throw new Error("no hint");
    await expect(hint.getBoundingClientRect().left).toBeGreaterThan(
      button.getBoundingClientRect().right,
    );
  },
});
