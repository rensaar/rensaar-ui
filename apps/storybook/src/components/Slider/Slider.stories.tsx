import { useState } from "react";
import { NumberInput, RangeSlider, Slider } from "@rensaar/ui";
import { expect, fireEvent, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const degrees = (v: number) => `${String(v)}°`;
const fixed = (v: number) => v.toFixed(2);

const meta = preview.meta({
  title: "Components/Forms/Slider",
  component: Slider,
  subcomponents: { RangeSlider },
  args: {
    label: "Ground coverage ratio",
    min: 0.2,
    max: 0.7,
    step: 0.01,
    defaultValue: 0.42,
    format: fixed,
    marks: [
      { value: 0.2, label: "0.2" },
      { value: 0.45, label: "0.45" },
      { value: 0.7, label: "0.7" },
    ],
  },
  render: (args) => (
    <div className="max-w-popover-width">
      <Slider {...args} />
    </div>
  ),
});

const tiltMarks = [0, 20, 40].map((value) => ({
  value,
  label: degrees(value),
}));

function WithNumber() {
  const [pitch, setPitch] = useState(5.8);
  return (
    <div className="flex items-start gap-4">
      <Slider
        label="Row pitch"
        className="flex-1"
        min={3}
        max={10}
        step={0.1}
        value={pitch}
        onValueChange={setPitch}
        valueText={(v) => `${String(v)} metres`}
        hideValue
        marks={[
          { value: 3, label: "3 m" },
          { value: 10, label: "10 m" },
        ]}
      />
      <NumberInput
        size="sm"
        aria-label="Row pitch in metres"
        unit="m"
        min={3}
        max={10}
        step={0.1}
        value={pitch}
        onValueChange={(v) => {
          if (v !== null && v >= 3 && v <= 10) setPitch(v);
        }}
        className="mt-5 w-24"
      />
    </div>
  );
}

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  render: (args) => (
    <div className="grid items-start gap-10 tablet:grid-cols-2">
      <div className="grid gap-6">
        <Slider {...args} />
        <RangeSlider
          label="Tilt range"
          max={40}
          defaultValue={[10, 25]}
          format={degrees}
          valueText={(v) => `${String(v)} degrees`}
          marks={tiltMarks}
        />
        <Slider
          label="Albedo"
          max={1}
          step={0.01}
          defaultValue={0.2}
          format={fixed}
          disabled
        />
      </div>
      <WithNumber />
    </div>
  ),
  play: async ({ canvas }) => {
    const to = canvas.getByRole("slider", { name: "Tilt range to" });
    to.focus();
    await expect(to).toHaveAttribute("aria-valuetext", "25 degrees");
    await expect(px(getComputedStyle(to).width)).toBe(token("slider-thumb"));
  },
});

export const Keyboard = meta.story({
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider");
    await userEvent.tab();
    await expect(thumb).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{ArrowUp}{ArrowLeft}");
    await expect(thumb).toHaveAttribute("aria-valuenow", "0.43");
    await userEvent.keyboard("{PageUp}");
    await expect(thumb).toHaveAttribute("aria-valuenow", "0.53");
    await userEvent.keyboard("{Home}");
    await expect(thumb).toHaveAttribute("aria-valuenow", "0.2");
  },
});

/** Pressing the track brings the thumb there, and it can be dragged on. */
export const Dragging = meta.story({
  args: { min: 0, max: 100, step: 1, defaultValue: 20, marks: undefined },
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider");
    const track = thumb.parentElement;
    if (!track) throw new Error("no track");
    const box = track.getBoundingClientRect();
    track.setPointerCapture = () => undefined;
    const at = (part: number) => ({
      clientX: box.left + box.width * part,
      pointerId: 1,
      button: 0,
    });
    await fireEvent.pointerDown(track, at(0.5));
    await expect(thumb).toHaveAttribute("aria-valuenow", "50");
    await expect(thumb).toHaveFocus();
    await fireEvent.pointerMove(track, at(0.8));
    await fireEvent.pointerUp(track, at(0.8));
    await expect(thumb).toHaveAttribute("aria-valuenow", "80");
  },
});

export const Range = meta.story({
  render: () => (
    <div className="max-w-popover-width">
      <RangeSlider
        label="Tilt range"
        max={40}
        defaultValue={[10, 25]}
        format={degrees}
        marks={tiltMarks}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const from = canvas.getByRole("slider", { name: "Tilt range from" });
    from.focus();
    await userEvent.keyboard("{End}");
    // It stops at the other thumb.
    await expect(from).toHaveAttribute("aria-valuenow", "25");
  },
});

export const WithNumberInput = meta.story({
  render: () => (
    <div className="max-w-popover-width">
      <WithNumber />
    </div>
  ),
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider");
    await expect(thumb).toHaveAttribute("aria-disabled", "true");
    const fill = thumb.previousElementSibling;
    if (!fill) throw new Error("no fill");
    await expect(getComputedStyle(fill).backgroundColor).toBe(
      rgb("color-border-control"),
    );
  },
});

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
