import {
  Card as CardBox,
  CardBody,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
  DonutChart,
} from "@rensaar/ui";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Donut chart",
  component: DonutChart,
  args: {
    "aria-label": "Capital cost by category",
    totalLabel: "Total capex",
    data: [
      { label: "Modules", value: 112.4 },
      { label: "Inverters", value: 27.1 },
      { label: "Mounting", value: 23.3 },
      { label: "Cables", value: 17.4 },
      { label: "Other", value: 13.6, other: true },
    ],
    format: (value) => `₹ ${value.toFixed(1)} Cr`,
  },
  render: (args) => (
    <CardBox>
      <CardHeader>
        <CardHeading>
          <CardTitle>Capital cost</CardTitle>
          <CardDescription>
            Pavagada Phase 2 · from the bill of quantities
          </CardDescription>
        </CardHeading>
      </CardHeader>
      <CardBody>
        <DonutChart {...args} />
      </CardBody>
    </CardBox>
  ),
});

/** The approved card. */
export const Card = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const parts = canvasElement.querySelectorAll("[data-chart-part]");
    await expect(parts).toHaveLength(5);
    await expect(
      [...parts].map((part) => getComputedStyle(part).stroke),
    ).toEqual([
      rgb("color-chart-1"),
      rgb("color-chart-2"),
      rgb("color-chart-3"),
      rgb("color-chart-4"),
      rgb("color-chart-5"),
    ]);
    await expect(canvas.getAllByRole("listitem")[0]).toHaveTextContent(
      "Modules ₹ 112.4 Cr 58%",
    );
  },
});

/** Over a part or its row, or with the arrow keys, the others fade. */
export const Hint = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const status = canvas.getByRole("status");
    const [modules, inverters] =
      canvasElement.querySelectorAll("[data-chart-part]");
    if (!modules || !inverters) throw new Error("no parts");
    const row = within(
      canvas.getAllByRole("list")[0] ?? canvasElement,
    ).getByText("Inverters");
    await userEvent.hover(row);
    await expect(status).toHaveTextContent("₹ 27.1 Cr");
    await waitFor(() => expect(getComputedStyle(modules).opacity).toBe("0.4"));
    await expect(getComputedStyle(inverters).opacity).toBe("1");
    await userEvent.unhover(row);
    await expect(status).toBeEmptyDOMElement();
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    await expect(status).toHaveTextContent("Inverters");
    const card = canvasElement.querySelector("[data-card]");
    const box = status.getBoundingClientRect();
    const around = card?.getBoundingClientRect();
    await expect(box.right).toBeLessThanOrEqual(around?.right ?? 0);
    await expect(box.bottom).toBeLessThanOrEqual(around?.bottom ?? 0);
  },
});

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    // The list goes under the ring.
    const ring = canvas.getByRole("application").getBoundingClientRect();
    const list = canvas.getByRole("list").getBoundingClientRect();
    await expect(list.top).toBeGreaterThan(ring.bottom);
  },
});
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
