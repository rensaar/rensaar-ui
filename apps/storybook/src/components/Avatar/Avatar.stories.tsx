import { size as sizeTokens } from "@rensaar/tokens";
import picture from "@rensaar/tokens/brand-mark/sun-mark-steel.svg";
import { Avatar, AvatarStack } from "@rensaar/ui";
import { Building2 } from "lucide-react";
import { expect, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const sizes = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const;

const meta = preview.meta({
  title: "Components/Avatar",
  component: Avatar,
  args: { name: "Asha Rao" },
  argTypes: {
    size: { control: "inline-radio", options: sizes },
    shape: { control: "inline-radio", options: ["circle", "square"] },
    icon: { control: false },
  },
});

// IDs that give the tints the card shows: 5 → blue, 1 → green, 2 → amber, 3 → violet.
const ARUN = { id: "user_5", name: "Arun Patra" };
const KIRAN = { id: "user_1", name: "Kiran Shah" };
const ROHAN = { id: "user_2", name: "Rohan Nair" };
const RIYA = { id: "user_3", name: "Riya Nair" };

/** The approved Avatar card, rebuilt from the components. */
export const Card = meta.story({
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar {...ARUN} size="xs" />
      <Avatar {...ARUN} size="sm" />
      <Avatar {...ARUN} />
      <Avatar {...KIRAN} size="lg" />
      <Avatar {...RIYA} size="xl" />
      <Avatar size="lg" shape="square" icon={Building2} />
      <AvatarStack aria-label="Arun Patra, Kiran Shah, Rohan Nair and 4 more">
        <Avatar {...ARUN} />
        <Avatar {...KIRAN} />
        <Avatar {...ROHAN} />
        <Avatar name="Asha Rao" />
        <Avatar name="Dev Patel" />
        <Avatar name="Meera Iyer" />
        <Avatar name="Nisha Gupta" />
      </AvatarStack>
    </div>
  ),
});

function avatarIn(canvasElement: HTMLElement): HTMLElement {
  const el = canvasElement.querySelector<HTMLElement>("[data-status]");
  if (!el) throw new Error("No avatar");
  return el;
}

/** A circle at the default size, holding the person's initials on a tint. */
async function initialsIn(canvasElement: HTMLElement, letters: string) {
  const el = avatarIn(canvasElement);
  await expect(el).toHaveAttribute("data-status", "error");
  await expect(el).toHaveTextContent(letters);
  const s = getComputedStyle(el);
  await expect(px(s.width)).toBe(token("avatar-md"));
  await expect(px(s.height)).toBe(token("avatar-md"));
  await expect(px(s.borderTopLeftRadius)).toBeGreaterThanOrEqual(
    token("avatar-md") / 2,
  );
}

async function tintIs(canvasElement: HTMLElement, n: "1" | "4") {
  const face = avatarIn(canvasElement).firstElementChild;
  if (!face) throw new Error("No initials");
  const s = getComputedStyle(face);
  await expect(s.backgroundColor).toBe(rgb(`color-avatar-${n}`));
  await expect(s.color).toBe(rgb(`color-avatar-${n}-text`));
}

export const Initials = meta.story({
  play: async ({ canvasElement }) => {
    await initialsIn(canvasElement, "AR");
    await tintIs(canvasElement, "4");
  },
});

export const InitialsDark = meta.story({
  tags: ["!test"],
  globals: { theme: "dark" },
  play: async ({ canvasElement }) => {
    await initialsIn(canvasElement, "AR");
    await tintIs(canvasElement, "4");
  },
});

/** The tint comes from the ID, so one person keeps it when a name changes. */
export const TintFromId = meta.story({
  args: { id: "user_5" },
  play: async ({ canvasElement }) => tintIs(canvasElement, "1"),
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
    const icon = avatarIn(canvasElement).querySelector("svg");
    if (!icon) throw new Error("no icon");
    // As big as initials would be: 40% of the avatar.
    await expect(px(getComputedStyle(icon).width)).toBeCloseTo(
      token("avatar-md") * 0.4,
      1,
    );
  },
});

export const Organisation = meta.story({
  args: { name: undefined, shape: "square", icon: Building2, size: "lg" },
  play: async ({ canvasElement }) => {
    const radius = px(
      getComputedStyle(avatarIn(canvasElement)).borderTopLeftRadius,
    );
    await expect(radius).toBeGreaterThan(0);
    await expect(radius).toBeLessThan(token("avatar-lg") / 2);
  },
});

export const Picture = meta.story({
  args: { src: picture },
  play: async ({ canvasElement }) => {
    const el = avatarIn(canvasElement);
    await waitFor(() => expect(el).toHaveAttribute("data-status", "loaded"));
    await expect(el.querySelector("img")).not.toBeNull();
    // The skeleton's shimmer stops once the picture is in.
    await expect(getComputedStyle(el, "::after").animationName).toBe("none");
    await expect(el).not.toHaveTextContent("AR");
  },
});

export const PictureFails = meta.story({
  args: { src: "/no-such-picture.png" },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(avatarIn(canvasElement)).toHaveAttribute("data-status", "error"),
    );
    await initialsIn(canvasElement, "AR");
  },
});

/** Each state at each size, a row a size. */
const All = () => (
  <div className="grid gap-4">
    {sizes.map((size) => (
      <div key={size} className="flex flex-wrap items-center gap-3">
        <Avatar size={size} name="Asha Rao" />
        <Avatar size={size} name="Asha" />
        <Avatar size={size} name="क्षितिज शर्मा" />
        <Avatar size={size} />
        <Avatar size={size} shape="square" name="Rensaar Solar" />
        <Avatar size={size} name="Asha Rao" src={picture} />
      </div>
    ))}
  </div>
);

/** Each size is its token, and the initials grow with it and fit inside. */
export const Sizes = meta.story({
  render: All,
  play: async ({ canvasElement }) => {
    const first = [
      ...canvasElement.querySelectorAll<HTMLElement>(
        "[data-status]:first-child",
      ),
    ];
    await expect(first.map((a) => getComputedStyle(a).width)).toEqual(
      sizes.map((s) => sizeTokens[`avatar-${s}`]),
    );
    for (const a of first) {
      await expect(px(getComputedStyle(a).fontSize)).toBeCloseTo(
        Math.max(11, a.clientWidth * 0.4),
        1,
      );
      await expect(a.scrollWidth).toBeLessThanOrEqual(a.clientWidth);
    }
  },
});

export const Stack = meta.story({
  render: () => (
    <AvatarStack
      aria-label="Arun Patra, Kiran Shah and 2 more"
      max={2}
      size="md"
    >
      <Avatar {...ARUN} />
      <Avatar {...KIRAN} />
      <Avatar {...ROHAN} />
      <Avatar {...RIYA} />
    </AvatarStack>
  ),
  play: async ({ canvas }) => {
    const stack = canvas.getByRole("img", {
      name: "Arun Patra, Kiran Shah and 2 more",
    });
    await expect(stack).toHaveTextContent("APKS+2");
    const [a, b] = [...stack.children].map((c) => c.getBoundingClientRect());
    if (!a || !b) throw new Error("no avatars");
    await expect(b.left).toBeLessThan(a.right);
  },
});

export const Mobile = meta.story({
  tags: ["!test"],
  render: All,
  globals: atMobile,
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: All,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: All,
  globals: atDesktop,
});
export const DesktopDark = meta.story({
  tags: ["!test"],
  render: All,
  globals: { ...atDesktop, theme: "dark" },
});
