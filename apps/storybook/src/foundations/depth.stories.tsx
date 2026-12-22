import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { computedRing, computedShadow, styleWhen } from "../components/checks";
import { Controls, Levels, RingSamples, ShadowTokens } from "./depth";

const meta = preview.meta({ title: "Foundations/Depth" });

export const ElevationLevels = meta.story({ render: () => <Levels /> });
export const PhysicalControls = meta.story({ render: () => <Controls /> });
export const AllShadows = meta.story({ render: () => <ShadowTokens /> });

export const Rings = meta.story({
  render: () => <RingSamples />,
  play: async ({ canvas }) => {
    const edge = computedRing("color-map-casing", "ring-step-edge");
    const depth = computedShadow("shadow-lg");
    const danger = getComputedStyle(canvas.getByText("Something is wrong"));
    await expect(danger.boxShadow).toBe(
      `${edge}, ${computedRing("color-danger", "ring-halo")}, ${depth}`,
    );

    const changed = canvas.getByText("Something changed");
    const pulse = getComputedStyle(changed, "::after");
    await expect(pulse.boxShadow).toBe(
      `${edge}, ${computedRing("color-brand", "ring-halo")}`,
    );
    await expect(pulse.animationName).toBe("rw-pulse");
    await expect(pulse.animationIterationCount).toBe("2");
    // The surface keeps its own edge, place and entrance.
    const own = getComputedStyle(changed);
    await expect(own.boxShadow).toBe(`${edge}, ${depth}`);
    await expect(own.position).toBe("absolute");
    await expect(own.animationName).toBe("rw-enter-up");
    // With reduced motion the ring is there, and still.
    const still = (property: string) =>
      styleWhen(changed, "prefers-reduced-motion", property, "::after");
    await expect(still("animation-name")).toBe("none");
    await expect(still("opacity")).toBe("1");
  },
});
