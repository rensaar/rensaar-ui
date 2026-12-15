import {
  PageFirst,
  PageGap,
  PageLink,
  PageNext,
  PagePrevious,
  PageSummary,
  Pagination,
  pageRange,
} from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token, transparent } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const SIZE = 20;
const TOTAL = 128;

/** The range, then previous and next. */
const Pages = ({ page }: { page: number }) => (
  <Pagination>
    <PageSummary>
      Showing {(page - 1) * SIZE + 1}–{Math.min(page * SIZE, TOTAL)} of {TOTAL}
    </PageSummary>
    <PagePrevious href={`#${String(page - 1)}`} disabled={page === 1} />
    <PageNext href={`#${String(page + 1)}`} disabled={page * SIZE >= TOTAL} />
  </Pagination>
);

const meta = preview.meta({
  title: "Components/Pagination",
  component: Pages,
  args: { page: 2 },
});

/** The approved Pagination card, rebuilt from the component. */
export const Card = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Showing 21–40 of 128")).toBeVisible();
    const next = canvas.getByRole("link", { name: "Next" });
    const s = getComputedStyle(next);
    await expect(px(s.height)).toBe(token("control-sm"));
    await expect(s.backgroundColor).toBe(rgb("color-surface-raised"));
    await expect(s.textDecorationLine).toBe("none");
    await expect(next).toHaveAttribute("href", "#3");
  },
});

export const FirstPage = meta.story({
  args: { page: 1 },
  play: async ({ canvas }) => {
    const prev = canvas.getByRole("link", { name: "Previous" });
    await expect(prev).toHaveAttribute("aria-disabled", "true");
    await expect(prev).not.toHaveAttribute("href");
    const s = getComputedStyle(prev);
    await expect(s.color).toBe(rgb("color-text-disabled"));
    await expect(s.pointerEvents).toBe("none");
  },
});

export const LastPage = meta.story({
  args: { page: 7 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Next" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  },
});

const Numbers = () => (
  <Pagination>
    <PagePrevious href="#6" />
    {pageRange(7, 20).map((p, i) =>
      p === "gap" ? (
        <PageGap key={`gap-${String(i)}`} />
      ) : (
        <PageLink key={p} href={`#${String(p)}`} current={p === 7}>
          {p}
        </PageLink>
      ),
    )}
    <PageNext href="#8" />
  </Pagination>
);

export const Numbered = meta.story({
  render: Numbers,
  play: async ({ canvas }) => {
    const current = canvas.getByRole("link", { name: "7" });
    await expect(current).toHaveAttribute("aria-current", "page");
    const c = getComputedStyle(current);
    await expect(c.backgroundColor).toBe(rgb("color-brand-subtle"));
    await expect(c.color).toBe(rgb("color-brand-text"));
    await expect(px(c.height)).toBe(token("control-sm"));
    await expect(c.fontVariantNumeric).toBe("tabular-nums");
    const other = canvas.getByRole("link", { name: "8" });
    await expect(getComputedStyle(other).backgroundColor).toBe(transparent());
    const gaps = canvas.getAllByText("…");
    await expect(gaps).toHaveLength(2);
    for (const gap of gaps)
      await expect(getComputedStyle(gap).color).toBe(rgb("color-text-muted"));
  },
});

export const NumberedMobile = meta.story({
  render: Numbers,
  globals: atMobile,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Pages" });
    await expect(getComputedStyle(nav).flexWrap).toBe("wrap");
    await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
  },
});

/** A list paged by cursor: first page and next page, no numbers or total. */
const Cursor = ({ first, last }: { first: boolean; last: boolean }) => (
  <Pagination>
    <PageFirst href="#first" disabled={first} />
    <PageNext href="#next" disabled={last} />
  </Pagination>
);

export const CursorFirstPage = meta.story({
  name: "Cursor: first page",
  render: () => <Cursor first last={false} />,
  play: async ({ canvas }) => {
    const first = canvas.getByRole("link", { name: "First page" });
    await expect(first).toHaveAttribute("aria-disabled", "true");
    await expect(canvas.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "#next",
    );
    await expect(canvas.queryByRole("link", { name: /^\d+$/ })).toBeNull();
  },
});

export const CursorLaterPage = meta.story({
  name: "Cursor: later page",
  render: () => <Cursor first={false} last={false} />,
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole("link", { name: "First page" });
    await expect(first).toHaveAttribute("href", "#first");
    await userEvent.tab();
    await expect(first).toHaveFocus();
  },
});

export const CursorLastPage = meta.story({
  name: "Cursor: last page",
  render: () => <Cursor first={false} last />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Next" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const prev = canvas.getByRole("link", { name: "Previous" });
    await expect(prev).toHaveFocus();
    await expect(getComputedStyle(prev).outlineColor).toBe(
      rgb("color-focus-ring"),
    );
  },
});

export const Touch = meta.story({
  render: Numbers,
  play: async () => {
    await expect(hasCoarseRule("pointer-coarse:h-control-md", "height")).toBe(
      true,
    );
    await expect(
      hasCoarseRule("pointer-coarse:min-w-control-md", "min-width"),
    ).toBe(true);
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Pages" });
    await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
  },
});
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
