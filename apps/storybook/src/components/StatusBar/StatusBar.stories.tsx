import { useState } from "react";
import {
  StatusBar,
  StatusItem,
  StatusJob,
  StatusSave,
  StatusSeparator,
  StatusToggle,
} from "@rensaar/ui";
import { Crosshair, Grid3x3, Magnet, Ruler } from "lucide-react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

export const DemoStatusBar = ({
  job = true,
  saving = false,
  label,
}: {
  job?: boolean;
  saving?: boolean;
  label?: string;
}) => {
  const [grid, setGrid] = useState(true);
  const [snap, setSnap] = useState(true);
  const [dimensions, setDimensions] = useState(false);
  return (
    <StatusBar
      aria-label={label}
      end={
        <>
          {job ? (
            <>
              <StatusJob
                label="Exporting PDF"
                value={42}
                onClick={() => undefined}
              />
              <StatusSeparator />
            </>
          ) : null}
          <StatusSave saving={saving} />
        </>
      }
    >
      <StatusItem icon={Crosshair} optional>
        X <b>412.6 m</b> Y <b>188.2 m</b>
      </StatusItem>
      <StatusSeparator />
      <StatusItem>
        <b>1</b> selected
      </StatusItem>
      <StatusSeparator />
      <StatusToggle
        icon={Grid3x3}
        label="Grid"
        pressed={grid}
        onPressedChange={setGrid}
      />
      <StatusToggle
        icon={Magnet}
        label="Snap"
        pressed={snap}
        onPressedChange={setSnap}
      />
      <StatusToggle
        icon={Ruler}
        label="Dimensions"
        optional
        pressed={dimensions}
        onPressedChange={setDimensions}
      />
    </StatusBar>
  );
};

const frame = "overflow-hidden rounded-md border border-default";

const meta = preview.meta({
  title: "Components/StatusBar",
  component: StatusBar,
  subcomponents: {
    StatusItem,
    StatusToggle,
    StatusSeparator,
    StatusJob,
    StatusSave,
  },
  excludeStories: ["DemoStatusBar"],
  render: () => (
    <div className={frame}>
      <DemoStatusBar />
    </div>
  ),
});

/** The approved StatusBar card: with a job running, and without. */
export const Card = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      <div className={frame}>
        <DemoStatusBar />
      </div>
      <div className={frame}>
        <DemoStatusBar job={false} label="Status, no job" />
      </div>
    </div>
  ),
});

export const Default = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("region", { name: "Status" });
    await expect(bar.getBoundingClientRect().height).toBe(
      token("canvas-statusbar-height"),
    );
    const snap = canvas.getByRole("button", { name: "Snap" });
    await expect(getComputedStyle(snap).color).toBe(rgb("color-brand-text"));
    await userEvent.click(snap);
    await expect(snap).toHaveAttribute("aria-pressed", "false");
    await expect(canvas.getByText("Dimensions")).toBeVisible();
  },
});

/** Narrower than a desktop: no text on the toggles, though their names stay. */
export const Tablet = meta.story({
  globals: atTablet,
  play: async ({ canvas }) => {
    const grid = canvas.getByRole("button", { name: "Grid" });
    await expect(grid.getBoundingClientRect().width).toBeLessThan(
      token("control-md"),
    );
    await expect(
      canvas.getByRole("button", { name: "Exporting PDF 42%" }),
    ).toBeVisible();
  },
});

/** A narrow bar in a wide window: the toggles still say what they are. */
export const BesideAPanel = meta.story({
  globals: atDesktop,
  render: () => (
    <div className={`max-w-prose ${frame}`}>
      <DemoStatusBar />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Grid" })).toHaveFocus();
    await waitFor(async () => {
      const hint = await screen.findByRole("tooltip");
      await expect(hint.parentElement).toBeVisible();
      await expect(hint.parentElement).not.toHaveClass("hidden");
    });
  },
});

/** Narrower than a tablet: the selection, Grid, Snap and the save state. */
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(2);
    await expect(canvas.getByText("412.6 m")).not.toBeVisible();
    await expect(canvas.getByText("Saved")).toBeVisible();
  },
});

export const Saving = meta.story({
  render: () => (
    <div className={frame}>
      <DemoStatusBar job={false} saving />
    </div>
  ),
});

export const Dark = meta.story({ globals: { theme: "dark" } });
