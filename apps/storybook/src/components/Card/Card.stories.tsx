import { textStyle } from "@rensaar/tokens";
import {
  Button,
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTitle,
  Icon,
} from "@rensaar/ui";
import { ArrowUpRight, Ellipsis, Sun } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { expectElevatedEdge, rgb, styleWhen, transparent } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Card",
  component: Card,
  parameters: { ground: "subtle" },
  argTypes: {
    variant: { control: "inline-radio", options: ["raised", "flat"] },
  },
});

const FACTS = [
  ["DC capacity", "50.04 MWp"],
  ["Modules", "91,816"],
  ["Inverters", "14"],
] as const;

const Summary = () => (
  <>
    <CardHeader>
      <CardHeading>
        <CardTitle>Plant summary</CardTitle>
        <CardDescription>Pavagada Phase 2</CardDescription>
      </CardHeading>
      <Button variant="ghost" size="sm" iconOnly aria-label="More">
        <Icon icon={Ellipsis} />
      </Button>
    </CardHeader>
    <CardBody>
      <dl className="divide-y divide-default">
        {FACTS.map(([term, value]) => (
          <div key={term} className="flex gap-4 py-2.5">
            <dt className="w-32 shrink-0 text-muted">{term}</dt>
            <dd className="text-strong tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </CardBody>
    <CardFooter>
      <Button size="sm">Open layout</Button>
    </CardFooter>
  </>
);

const Product = () => (
  <Card interactive asChild>
    <a href="#solarlayout">
      <CardBody className="flex flex-col gap-2">
        <span className="flex size-avatar-md items-center justify-center rounded-sm bg-brand-subtle text-brand-text inset-ring inset-ring-brand-border">
          <Icon icon={Sun} />
        </span>
        <CardTitle>SolarLayout</CardTitle>
        <span className="text-muted">
          Ground-mount PV layouts from a site boundary to a bill of quantities.
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-brand-text">
          Open app <Icon icon={ArrowUpRight} size="sm" />
        </span>
      </CardBody>
    </a>
  </Card>
);

const Pair = () => (
  <div className="@container">
    <div className="grid gap-gutter-mobile @tablet:grid-cols-2 @tablet:gap-gutter-tablet @desktop:gap-gutter-desktop">
      <Card>
        <Summary />
      </Card>
      <Product />
    </div>
  </div>
);

/** The approved Card card, rebuilt from the components. */
export const Reference = meta.story({ render: Pair });

export const Default = meta.story({
  args: {
    "aria-label": "Summary",
    role: "region",
    className: "max-w-dialog-width-md",
    children: <Summary />,
  },
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByRole("region"));
    await expect(s.backgroundColor).toBe(rgb("color-surface"));
    // One edge: the border in light, the shadow's ring in dark.
    await expectElevatedEdge(
      canvas.getByRole("region"),
      ["Top", "Right", "Bottom", "Left"],
      "shadow-xs",
    );
    await expect(px(s.borderTopLeftRadius)).toBe(8);
    const title = canvas.getByRole("heading", {
      level: 3,
      name: "Plant summary",
    });
    await expect(getComputedStyle(title).color).toBe(rgb("color-text-strong"));
    await expect(getComputedStyle(title).fontSize).toBe(
      textStyle["heading-4"].fontSize,
    );
    await expect(
      getComputedStyle(canvas.getByText("Pavagada Phase 2")).color,
    ).toBe(rgb("color-text-muted"));
    const footer = canvas.getByRole("button", {
      name: "Open layout",
    }).parentElement;
    if (!footer) throw new Error("no footer");
    await expect(getComputedStyle(footer).backgroundColor).toBe(
      rgb("color-bg-subtle"),
    );
  },
});

/** No shadow, so it keeps its border in both themes. */
export const Flat = meta.story({
  args: {
    variant: "flat",
    "aria-label": "Summary",
    role: "region",
    className: "max-w-dialog-width-md",
    children: <Summary />,
  },
  play: async ({ canvas }) => {
    const s = getComputedStyle(canvas.getByRole("region"));
    await expect(s.borderTopColor).toBe(rgb("color-border"));
    for (const layer of s.boxShadow.match(/rgba?\([^)]*\)/g) ?? [])
      await expect(layer).toBe(transparent());
  },
});

export const Interactive = meta.story({
  render: () => (
    <div className="max-w-dialog-width-md">
      <Product />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const link = canvas.getByRole("link");
    await expect(link).toHaveFocus();
    // It lifts off the page under the pointer.
    const lifted = styleWhen(link, ":hover", "box-shadow");
    await expect(lifted).toBeDefined();
    await expect(lifted).not.toBe(getComputedStyle(link).boxShadow);
    await expect(getComputedStyle(link).outlineColor).toBe(
      rgb("color-focus-ring"),
    );
  },
});

export const Mobile = meta.story({
  tags: ["!test"],
  render: Pair,
  globals: atMobile,
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: Pair,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Pair,
  globals: atDesktop,
});
