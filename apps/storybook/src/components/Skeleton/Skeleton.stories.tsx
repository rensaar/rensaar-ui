import { motion } from "@rensaar/tokens";
import {
  Card,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasMediaRule, rgb } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Skeleton",
  component: Skeleton,
});

/** Seconds, as the browser reports a duration: "1.6s" → 1.6. */
const seconds = (value: string) =>
  value.endsWith("ms")
    ? Number.parseFloat(value) / 1000
    : Number.parseFloat(value);

const LoadingCard = () => (
  <section aria-busy="true" aria-label="Loading projects" className="max-w-sm">
    <Card>
      <Skeleton className="aspect-video" />
      <Skeleton variant="text" className="mt-3 w-3/5" />
      <Skeleton variant="text" className="w-11/12" />
      <Skeleton variant="text" className="w-2/5" />
    </Card>
  </section>
);

export const InACard = meta.story({
  render: LoadingCard,
  play: async ({ canvasElement }) => {
    const blocks = canvasElement.querySelectorAll(
      "[aria-hidden='true'].bg-neutral-200",
    );
    await expect(blocks).toHaveLength(4);
    const first = blocks[0];
    if (!(first instanceof HTMLElement)) throw new Error("no block");
    const s = getComputedStyle(first);
    await expect(s.backgroundColor).toBe(rgb("color-neutral-200"));
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    await expect(s.animationName).toBe("rs-pulse");
    await expect(seconds(s.animationDuration)).toBe(
      seconds(motion["duration-skeleton"]),
    );
    await expect(s.animationTimingFunction).toBe(motion["easing-skeleton"]);
    await expect(s.animationIterationCount).toBe("infinite");
    // Under reduced motion the placeholders hold still.
    await expect(
      hasMediaRule(
        "motion-reduce:animate-none",
        "prefers-reduced-motion",
        "animation",
      ),
    ).toBe(true);
  },
});

const rows = [0, 1, 2, 3];

export const TableRows = meta.story({
  render: () => (
    <Table aria-busy="true" aria-label="Loading blocks">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Block</TableHeaderCell>
          <TableHeaderCell numeric>Capacity</TableHeaderCell>
          <TableHeaderCell numeric>Strings</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row}>
            <TableCell>
              <Skeleton variant="text" />
            </TableCell>
            <TableCell>
              <Skeleton variant="text" />
            </TableCell>
            <TableCell>
              <Skeleton variant="text" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
});

export const Mobile = meta.story({ render: LoadingCard, globals: atMobile });
export const Tablet = meta.story({ render: LoadingCard, globals: atTablet });
export const Desktop = meta.story({ render: LoadingCard, globals: atDesktop });
