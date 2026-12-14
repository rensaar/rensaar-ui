import { layout, textStyle } from "@rensaar/tokens";
import {
  PageFirst,
  PageGap,
  PageLink,
  PageNext,
  PagePrevious,
  Pagination,
  pageRange,
} from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token, transparent } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const Pages = ({ current, count }: { current: number; count: number }) => (
  <Pagination>
    <PagePrevious href={`#${String(current - 1)}`} disabled={current === 1} />
    {pageRange(current, count).map((p, i) =>
      p === "gap" ? (
        <PageGap key={`gap-${String(i)}`} />
      ) : (
        <PageLink key={p} href={`#${String(p)}`} current={p === current}>
          {p}
        </PageLink>
      ),
    )}
    <PageNext href={`#${String(current + 1)}`} disabled={current === count} />
  </Pagination>
);

const meta = preview.meta({
  title: "Components/Pagination",
  component: Pages,
  args: { current: 7, count: 20 },
});

export const Default = meta.story({
  // The hover fill is unit-tested as classes: a play function's events
  // don't set :hover.
  play: async ({ canvas }) => {
    const current = canvas.getByRole("link", { name: "7" });
    await expect(current).toHaveAttribute("aria-current", "page");
    const c = getComputedStyle(current);
    await expect(c.backgroundColor).toBe(rgb("color-accent"));
    await expect(c.color).toBe(rgb("color-bg"));
    await expect(c.height).toBe(layout["target-min"]);
    await expect(c.minWidth).toBe(layout["target-min"]);
    await expect(c.fontSize).toBe(textStyle.data.fontSize);
    await expect(c.fontFamily).toContain("Barlow Semi Condensed");
    await expect(c.fontVariantNumeric).toBe("tabular-nums");
    await expect(px(c.borderTopLeftRadius)).toBe(0);
    const other = canvas.getByRole("link", { name: "8" });
    await expect(getComputedStyle(other).backgroundColor).toBe(transparent());
    await expect(getComputedStyle(other).color).toBe(rgb("color-text"));
    const gaps = canvas.getAllByText("…");
    await expect(gaps).toHaveLength(2);
    for (const gap of gaps) {
      await expect(px(getComputedStyle(gap).minWidth)).toBe(
        token("page-gap-width"),
      );
      await expect(getComputedStyle(gap).color).toBe(rgb("color-text-muted"));
    }
  },
});

export const FirstPage = meta.story({
  args: { current: 1 },
  play: async ({ canvas }) => {
    const prev = canvas.getByLabelText("Previous page");
    await expect(prev).toHaveAttribute("aria-disabled", "true");
    await expect(getComputedStyle(prev).opacity).toBe("0.45");
    await expect(getComputedStyle(prev).pointerEvents).toBe("none");
  },
});

export const LastPage = meta.story({
  args: { current: 20 },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Next page")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const prev = canvas.getByRole("link", { name: "Previous page" });
    await expect(prev).toHaveFocus();
    await expect(getComputedStyle(prev).outlineColor).toBe(rgb("color-accent"));
  },
});

export const Touch = meta.story({
  play: async () => {
    await expect(hasCoarseRule("pointer-coarse:min-w-touch", "min-width")).toBe(
      true,
    );
    await expect(hasCoarseRule("pointer-coarse:h-touch", "height")).toBe(true);
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Pages" });
    await expect(getComputedStyle(nav).flexWrap).toBe("wrap");
    await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
  },
});
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });

/** A list paged by cursor: first page and next page, no numbers. */
const Cursor = ({ first, last }: { first: boolean; last: boolean }) => (
  <Pagination>
    <PageFirst href="#first" disabled={first} />
    <PageNext href="#next" disabled={last} />
  </Pagination>
);

export const CursorFirstPage = meta.story({
  name: "Cursor: first page",
  tags: ["extension"],
  render: () => <Cursor first last={false} />,
  play: async ({ canvas }) => {
    const first = canvas.getByRole("link", { name: "First page" });
    await expect(first).toHaveAttribute("aria-disabled", "true");
    await expect(getComputedStyle(first).opacity).toBe("0.45");
    const next = canvas.getByRole("link", { name: "Next page" });
    await expect(next).toHaveAttribute("href", "#next");
    await expect(canvas.queryByRole("link", { name: /^\d+$/ })).toBeNull();
  },
});

export const CursorLaterPage = meta.story({
  name: "Cursor: later page",
  tags: ["extension"],
  render: () => <Cursor first={false} last={false} />,
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole("link", { name: "First page" });
    await expect(first).toHaveAttribute("href", "#first");
    const c = getComputedStyle(first);
    await expect(c.height).toBe(layout["target-min"]);
    await expect(c.minWidth).toBe(layout["target-min"]);
    await expect(c.color).toBe(rgb("color-text"));
    await expect(px(c.borderTopLeftRadius)).toBe(0);
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await expect(getComputedStyle(first).outlineColor).toBe(
      rgb("color-accent"),
    );
  },
});

export const CursorLastPage = meta.story({
  name: "Cursor: last page",
  tags: ["extension"],
  render: () => <Cursor first={false} last />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "Next page" }),
    ).toHaveAttribute("aria-disabled", "true");
  },
});

export const CursorMobile = meta.story({
  name: "Cursor: mobile",
  tags: ["extension"],
  globals: atMobile,
  render: () => <Cursor first={false} last={false} />,
});
export const CursorTablet = meta.story({
  name: "Cursor: tablet",
  tags: ["extension"],
  globals: atTablet,
  render: () => <Cursor first={false} last={false} />,
});
export const CursorDesktop = meta.story({
  name: "Cursor: desktop",
  tags: ["extension"],
  globals: atDesktop,
  render: () => <Cursor first={false} last={false} />,
});
