import { component, layout } from "@rensaar/tokens";
import referencePhoto from "@rensaar/tokens/photography/reference-photo.jpg";
import { Avatar } from "@rensaar/ui";
import { expect, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Avatar",
  component: Avatar,
  args: { name: "Asha Rao" },
});

function circle(canvasElement: HTMLElement): HTMLElement {
  const el = canvasElement.querySelector<HTMLElement>("[data-status]");
  if (!el) throw new Error("No avatar");
  return el;
}

/** A circle the size of an icon button, holding the person's initials. */
async function initialsIn(canvasElement: HTMLElement, letters: string) {
  const el = circle(canvasElement);
  await expect(el).toHaveAttribute("data-status", "error");
  await expect(el).toHaveTextContent(letters);
  const s = getComputedStyle(el);
  await expect(s.width).toBe(layout["target-min"]);
  await expect(s.height).toBe(layout["target-min"]);
  await expect(px(s.borderTopLeftRadius)).toBeGreaterThan(0);
  const inner = el.firstElementChild;
  if (!inner) throw new Error("No initials");
  const face = getComputedStyle(inner);
  // A solid steel fill with light text; reversed in dark.
  await expect(face.backgroundColor).toBe(rgb("color-accent-700"));
  await expect(face.color).toBe(rgb("color-bg"));
}

export const Initials = meta.story({
  play: async ({ canvasElement }) => initialsIn(canvasElement, "AR"),
});

export const InitialsDark = meta.story({
  globals: { theme: "dark" },
  play: async ({ canvasElement }) => initialsIn(canvasElement, "AR"),
});

export const OneName = meta.story({
  args: { name: "Asha" },
  play: async ({ canvasElement }) => initialsIn(canvasElement, "A"),
});

export const Devanagari = meta.story({
  args: { name: "क्षितिज शर्मा" },
  play: async ({ canvasElement }) => initialsIn(canvasElement, "क्षिश"),
});

export const NoName = meta.story({
  args: { name: undefined },
  play: async ({ canvasElement }) => {
    await expect(circle(canvasElement).querySelector("svg")).not.toBeNull();
  },
});

export const Picture = meta.story({
  args: { src: referencePhoto },
  play: async ({ canvasElement }) => {
    const el = circle(canvasElement);
    await waitFor(() => expect(el).toHaveAttribute("data-status", "loaded"));
    await expect(el.querySelector("img")).not.toBeNull();
    await expect(el).not.toHaveTextContent("AR");
  },
});

export const PictureFails = meta.story({
  args: { src: "/no-such-picture.png" },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(circle(canvasElement)).toHaveAttribute("data-status", "error"),
    );
    await initialsIn(canvasElement, "AR");
  },
});

const sizes = ["sm", "md", "lg", "xl"] as const;

/** Each state at each size, a row a size. */
const All = () => (
  <div className="grid gap-4">
    {sizes.map((size) => (
      <div key={size} className="flex flex-wrap items-center gap-3">
        <Avatar size={size} name="Asha Rao" src={referencePhoto} />
        <Avatar size={size} name="Asha Rao" />
        <Avatar size={size} name="Asha" />
        <Avatar size={size} name="क्षितिज शर्मा" />
        <Avatar size={size} />
      </div>
    ))}
  </div>
);

/**
 * Each size is its token, `md` is the icon button's, and the initials grow
 * with the circle (`avatar-text-*`) and fit inside it.
 */
export const Sizes = meta.story({
  render: All,
  play: async ({ canvasElement }) => {
    const circles = [
      ...canvasElement.querySelectorAll<HTMLElement>("[data-status=error]"),
    ].filter((_, i) => i % 4 === 0);
    const widths = circles.map((c) => px(getComputedStyle(c).width));
    await expect(widths).toHaveLength(4);
    await expect(widths).toEqual([...widths].sort((a, b) => a - b));
    await expect(new Set(widths).size).toBe(4);
    await expect(`${String(widths[1])}px`).toBe(layout["target-min"]);
    const sizes = ["sm", "md", "lg", "xl"] as const;
    await expect(widths.map((w) => `${String(w)}px`)).toEqual(
      sizes.map((s) => component[`avatar-size-${s}`]),
    );
    await expect(circles.map((c) => getComputedStyle(c).fontSize)).toEqual(
      sizes.map((s) => component[`avatar-text-${s}`]),
    );
    for (const c of circles)
      await expect(c.scrollWidth).toBeLessThanOrEqual(c.clientWidth);
  },
});

export const Mobile = meta.story({ render: All, globals: atMobile });
export const Tablet = meta.story({ render: All, globals: atTablet });
export const Desktop = meta.story({ render: All, globals: atDesktop });
export const DesktopDark = meta.story({
  render: All,
  globals: { ...atDesktop, theme: "dark" },
});
