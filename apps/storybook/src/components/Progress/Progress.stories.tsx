import { Progress, Spinner, Text } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Progress",
  component: Progress,
  args: { "aria-label": "Uploading 12 survey files", value: 40 },
  argTypes: {
    tone: {
      control: "inline-radio",
      options: ["brand", "success", "warning", "danger"],
    },
  },
});

function Meter({
  label,
  amount,
  value,
  tone,
}: {
  label: string;
  amount: string;
  value: number;
  tone?: "brand" | "success" | "warning" | "danger";
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-field-label text-strong">{label}</span>
        <span className="text-muted tabular-nums">{amount}</span>
      </div>
      <Progress
        value={value}
        tone={tone}
        aria-label={label}
        aria-valuetext={amount}
      />
    </div>
  );
}

const All = () => (
  <div className="flex max-w-dialog-width-sm flex-col gap-4">
    <Meter label="Generating layout" amount="72%" value={72} />
    <Meter label="Storage" amount="9.2 of 10 GB" value={92} tone="warning" />
    <div className="flex items-center gap-4">
      <Spinner />
      <Spinner size="lg" />
      <Text as="span" tone="muted">
        Loading projects…
      </Text>
    </div>
  </div>
);

/** The approved Progress card, rebuilt from the components. */
export const Card = meta.story({ render: All });

const barOf = (track: HTMLElement) => {
  const bar = track.firstElementChild;
  if (!(bar instanceof HTMLElement)) throw new Error("no bar");
  return bar;
};

export const Default = meta.story({
  play: async ({ canvas }) => {
    const track = canvas.getByRole("progressbar", { name: /Uploading/ });
    await expect(track).toHaveAttribute("aria-valuenow", "40");
    const t = getComputedStyle(track);
    await expect(px(t.height)).toBe(token("space-1-5"));
    await expect(t.backgroundColor).toBe(rgb("color-bg-muted"));
    await expect(px(t.borderTopLeftRadius)).toBeGreaterThan(0);
    const bar = barOf(track);
    await expect(getComputedStyle(bar).backgroundColor).toBe(
      rgb("color-brand"),
    );
    await expect(bar.getBoundingClientRect().width).toBeCloseTo(
      track.getBoundingClientRect().width * 0.4,
    );
  },
});

export const Complete = meta.story({
  args: { value: 100, tone: "success", "aria-label": "Upload complete" },
});

/** A usage meter: amber past 80%, red past 95%. */
export const UsageMeter = meta.story({
  render: () => (
    <div className="flex max-w-dialog-width-sm flex-col gap-4">
      <Meter label="Seats" amount="4 of 10" value={40} />
      <Meter label="Storage" amount="9.2 of 10 GB" value={92} tone="warning" />
      <Meter label="Exports" amount="49 of 50" value={98} tone="danger" />
    </div>
  ),
  play: async ({ canvas }) => {
    const bar = (name: string) =>
      getComputedStyle(barOf(canvas.getByRole("progressbar", { name })));
    await expect(bar("Storage").backgroundColor).toBe(
      rgb("color-warning-solid"),
    );
    await expect(bar("Exports").backgroundColor).toBe(rgb("color-danger"));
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
