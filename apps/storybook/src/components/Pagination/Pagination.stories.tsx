import {
  PageFirst,
  PageNext,
  PagePrevious,
  PageSummary,
  Pagination,
} from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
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
  render: (args) => (
    <div className="grid gap-5">
      <Pages {...args} />
      <Cursor first={false} last={false} label="Cursor pages" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Showing 21–40 of 128")).toBeVisible();
    const [next] = canvas.getAllByRole("link", { name: "Next" });
    if (!next) throw new Error("no next");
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

/** A list paged by cursor: the range without a total, then First and Next. */
const Cursor = ({
  first,
  last,
  label,
}: {
  first: boolean;
  last: boolean;
  label?: string;
}) => (
  <Pagination label={label}>
    <PageSummary>Showing {first ? "1–20" : "41–60"}</PageSummary>
    <PageFirst href="#first" disabled={first} />
    <PageNext href="#next" disabled={last} />
  </Pagination>
);

export const CursorFirstPage = meta.story({
  name: "Cursor: first page",
  render: () => <Cursor first last={false} />,
  play: async ({ canvas }) => {
    const first = canvas.getByRole("link", { name: "First" });
    await expect(first).toHaveAttribute("aria-disabled", "true");
    await expect(canvas.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "#next",
    );
  },
});

export const CursorLaterPage = meta.story({
  name: "Cursor: later page",
  render: () => <Cursor first={false} last={false} />,
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole("link", { name: "First" });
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
  play: async () => {
    await expect(hasCoarseRule("pointer-coarse:h-control-md", "height")).toBe(
      true,
    );
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Pages" });
    await expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
  },
});
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
