import { duration } from "@rensaar/tokens";
import {
  Card as Surface,
  CardBody,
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
import { rgb, styleWhen, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Skeleton",
  component: Skeleton,
  parameters: { ground: "subtle" },
  argTypes: {
    variant: { control: "inline-radio", options: ["block", "text", "circle"] },
  },
});

/** Seconds, as the browser reports a duration: "1.4s" → 1.4. */
const seconds = (value: string) =>
  value.endsWith("ms")
    ? Number.parseFloat(value) / 1000
    : Number.parseFloat(value);

const Loading = () => (
  <section
    aria-busy="true"
    aria-label="Loading comments"
    className="max-w-dialog-width-md"
  >
    <Surface>
      <CardBody className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Skeleton variant="circle" className="size-avatar-lg" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3 w-2/5" />
            <Skeleton className="h-2.5 w-1/4" />
          </div>
        </div>
        <Skeleton className="h-2.5" />
        <Skeleton className="h-2.5 w-5/6" />
        <Skeleton className="h-2.5 w-3/5" />
      </CardBody>
    </Surface>
  </section>
);

/** The approved Skeleton card, rebuilt from the component. */
export const Card = meta.story({ render: Loading });

export const Block = meta.story({
  args: { className: "h-24" },
  play: async ({ canvasElement }) => {
    const block = canvasElement.querySelector<HTMLElement>(".bg-skeleton");
    if (!block) throw new Error("no block");
    await expect(block).toHaveAttribute("aria-hidden", "true");
    const s = getComputedStyle(block);
    await expect(s.backgroundColor).toBe(rgb("color-skeleton"));
    await expect(px(s.borderTopLeftRadius)).toBeGreaterThan(0);
    const light = getComputedStyle(block, "::after");
    await expect(light.animationName).toBe("rw-shimmer");
    await expect(seconds(light.animationDuration)).toBe(
      seconds(duration["duration-skeleton"]),
    );
    await expect(light.animationIterationCount).toBe("infinite");
    // Slower for people who ask for less motion.
    await expect(
      styleWhen(
        block,
        "prefers-reduced-motion",
        "animation-duration",
        "::after",
      ),
    ).toBeDefined();
  },
});

export const TextLines = meta.story({
  render: () => (
    <div className="max-w-dialog-width-sm">
      <Skeleton variant="text" />
      <Skeleton variant="text" className="w-11/12" />
      <Skeleton variant="text" className="w-2/5" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    // A line and its margins take the height of a line of body text.
    const line = canvasElement.querySelector(".bg-skeleton");
    if (!line) throw new Error("no line");
    const s = getComputedStyle(line);
    await expect(px(s.height) + px(s.marginTop) + px(s.marginBottom)).toBe(20);
  },
});

export const Circle = meta.story({
  args: { variant: "circle", className: "size-avatar-lg" },
  play: async ({ canvasElement }) => {
    const circle = canvasElement.querySelector(".bg-skeleton");
    if (!circle) throw new Error("no circle");
    const s = getComputedStyle(circle);
    await expect(px(s.width)).toBe(token("avatar-lg"));
    await expect(px(s.borderTopLeftRadius)).toBeGreaterThanOrEqual(
      token("avatar-lg") / 2,
    );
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

export const Mobile = meta.story({
  tags: ["!test"],
  render: Loading,
  globals: atMobile,
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: Loading,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Loading,
  globals: atDesktop,
});
