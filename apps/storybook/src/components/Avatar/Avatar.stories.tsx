import { layout } from "@rensaar/tokens";
import referencePhoto from "@rensaar/tokens/photography/reference-photo.jpg";
import { Avatar } from "@rensaar/ui";
import { expect, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Avatar",
  component: Avatar,
  args: { name: "Asha Rao" },
  tags: ["extension"],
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
  await expect(hasCoarseRule("pointer-coarse:size-touch", "width")).toBe(true);
  const inner = el.firstElementChild;
  if (!inner) throw new Error("No initials");
  const face = getComputedStyle(inner);
  await expect(face.backgroundColor).toBe(rgb("color-accent-100"));
  await expect(face.color).toBe(rgb("color-accent-800"));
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

const All = () => (
  <div className="flex flex-wrap items-center gap-3">
    <Avatar name="Asha Rao" src={referencePhoto} />
    <Avatar name="Asha Rao" />
    <Avatar name="Asha" />
    <Avatar name="क्षितिज शर्मा" />
    <Avatar />
  </div>
);

export const Mobile = meta.story({ render: All, globals: atMobile });
export const Tablet = meta.story({ render: All, globals: atTablet });
export const Desktop = meta.story({ render: All, globals: atDesktop });
export const DesktopDark = meta.story({
  render: All,
  globals: { ...atDesktop, theme: "dark" },
});
