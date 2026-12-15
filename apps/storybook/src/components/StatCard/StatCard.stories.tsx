import { Amount, Delta, Progress, StatCard, StatGrid } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Stat card",
  component: StatCard,
  args: {
    label: "Layouts exported",
    value: "318",
    delta: <Delta direction="up">3.1%</Delta>,
    period: "vs November",
  },
  render: (args) => (
    <div className="max-w-popover-width">
      <StatCard {...args} />
    </div>
  ),
});

const Revenue = () => (
  <StatCard
    label="Revenue this month"
    value={<Amount value={482500} />}
    delta={<Delta direction="up">12.4%</Delta>}
    period="vs November"
  />
);
const Exported = () => (
  <StatCard
    label="Layouts exported"
    value="318"
    delta={<Delta direction="down">3.1%</Delta>}
    period="vs November"
  />
);
const Seats = () => (
  <StatCard label="Seats used" value="42" suffix="/ 50">
    <Progress value={42} max={50} aria-label="Seats used" />
  </StatCard>
);

/** The approved StatCard card, rebuilt from the components. */
export const Card = meta.story({
  render: () => (
    <StatGrid columns={3}>
      <Revenue />
      <Exported />
      <Seats />
    </StatGrid>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const value = canvas.getByText("318");
    await expect(getComputedStyle(value).color).toBe(rgb("color-text-strong"));
    await expect(getComputedStyle(value).fontVariantNumeric).toBe(
      "tabular-nums",
    );
    const delta = canvas.getByText(/3\.1%/);
    await expect(delta).toHaveTextContent("Up 3.1%");
    await expect(getComputedStyle(delta).color).toBe(rgb("color-success"));
  },
});

/** A cost that rose is bad news, and one that fell is good. */
export const Costs = meta.story({
  render: () => (
    <StatGrid columns={3}>
      <StatCard
        label="Compute cost"
        value={<Amount value={18250} />}
        delta={
          <Delta direction="up" good={false}>
            8%
          </Delta>
        }
        period="vs November"
      />
      <StatCard
        label="Cost per layout"
        value={<Amount value={57} />}
        delta={
          <Delta direction="down" good>
            4%
          </Delta>
        }
        period="vs November"
      />
    </StatGrid>
  ),
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByText(/8%/)).color).toBe(
      rgb("color-danger"),
    );
    await expect(getComputedStyle(canvas.getByText(/4%/)).color).toBe(
      rgb("color-success"),
    );
  },
});

export const WithProgress = meta.story({ render: () => <Seats /> });

const Four = () => (
  <StatGrid>
    <Revenue />
    <Exported />
    <Seats />
    <StatCard label="Active projects" value="27" period="3 new this week" />
  </StatGrid>
);
const columnsOf = (el: Element | null | undefined) => {
  if (!el) throw new Error("no grid");
  return getComputedStyle(el).gridTemplateColumns.split(" ").length;
};

export const Mobile = meta.story({
  render: () => <Four />,
  globals: atMobile,
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector(".grid");
    await expect(columnsOf(grid)).toBe(2);
    const card = grid?.firstElementChild;
    if (!card) throw new Error("no card");
    await expect(px(getComputedStyle(card).paddingLeft)).toBe(token("space-4"));
  },
});
export const Tablet = meta.story({
  render: () => <Four />,
  globals: atTablet,
  play: async ({ canvasElement }) => {
    await expect(columnsOf(canvasElement.querySelector(".grid"))).toBe(2);
  },
});
export const Desktop = meta.story({
  render: () => <Four />,
  globals: atDesktop,
  play: async ({ canvasElement }) => {
    await expect(columnsOf(canvasElement.querySelector(".grid"))).toBe(4);
  },
});

const Three = () => (
  <StatGrid columns={3}>
    <Revenue />
    <Exported />
    <Seats />
  </StatGrid>
);
export const ThreeOnMobile = meta.story({
  render: () => <Three />,
  globals: atMobile,
  play: async ({ canvasElement }) => {
    await expect(columnsOf(canvasElement.querySelector(".grid"))).toBe(1);
  },
});
export const ThreeOnTablet = meta.story({
  render: () => <Three />,
  globals: atTablet,
  play: async ({ canvasElement }) => {
    await expect(columnsOf(canvasElement.querySelector(".grid"))).toBe(3);
  },
});

/** The approved Sparkline card: the last 12 months under each number. */
export const WithTrend = meta.story({
  render: () => (
    <StatGrid columns={3}>
      <StatCard
        label="Capacity designed"
        value="1.84 GWp"
        delta={<Delta direction="up">12.4%</Delta>}
        period="vs November"
        trend={[30, 34, 32, 38, 37, 42, 44, 43, 48, 51, 50, 54]}
      />
      <StatCard
        label="Layouts exported"
        value="318"
        delta={<Delta direction="down">3.1%</Delta>}
        period="vs November"
        trend={[50, 48, 51, 46, 47, 44, 45, 42, 44, 41, 42, 40]}
      />
      <StatCard
        label="Active seats"
        value="42 / 50"
        delta={<Delta direction="up">4 new</Delta>}
        period="this month"
        trend={[32, 32, 34, 35, 35, 38, 40, 40, 42, 44, 45, 48]}
      />
    </StatGrid>
  ),
  play: async ({ canvasElement }) => {
    const lines = [...canvasElement.querySelectorAll("polyline")];
    await expect(lines).toHaveLength(3);
    for (const line of lines) {
      // The same blue, whichever way it goes.
      await expect(getComputedStyle(line).stroke).toBe(rgb("color-chart-1"));
      const svg = line.ownerSVGElement;
      await expect(svg).toHaveAttribute("aria-hidden", "true");
      await expect(svg?.getBoundingClientRect().height).toBe(
        token("sparkline-height"),
      );
    }
  },
});
