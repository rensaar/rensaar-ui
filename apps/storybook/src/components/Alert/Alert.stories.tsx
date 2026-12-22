import { Alert, Amount, Button } from "@rensaar/ui";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Alert",
  component: Alert,
  args: {
    tone: "info",
    title: "New: cable routing for central inverters",
    children: "Routes are drawn automatically when you export.",
    role: "status",
  },
  argTypes: {
    tone: {
      control: "inline-radio",
      options: ["info", "success", "warning", "danger"],
    },
  },
});

const All = () => (
  <div className="flex flex-col gap-3">
    <Alert title="New: cable routing for central inverters">
      Routes are drawn automatically when you export.
    </Alert>
    <Alert tone="success">
      Payment of <Amount value={118000} className="font-semibold" /> received.
      Your plan renews on 15 Jan 2027.
    </Alert>
    <Alert
      tone="warning"
      title="3 strings exceed the inverter's maximum voltage"
      actions={<a href="#strings">Review strings</a>}
    >
      At the site&apos;s minimum temperature, Voc reaches 1,512 V.
    </Alert>
    <Alert tone="danger" onDismiss={fn()}>
      Export failed: the boundary polygon intersects itself.
    </Alert>
    <Alert
      tone="danger"
      title="This import can’t be confirmed"
      actions={
        <Button asChild size="sm">
          <a href="#import">Import again</a>
        </Button>
      }
    >
      The site changed after it began. <a href="#changes">See what changed</a>,
      then import the file again.
    </Alert>
  </div>
);

/** The approved Alert card, rebuilt from the component. */
export const Card = meta.story({ render: All });

const tones = {
  info: ["color-brand-subtle", "color-brand-border", "color-brand-text"],
  success: ["color-success-subtle", "color-success-border", "color-success"],
  warning: ["color-warning-subtle", "color-warning-border", "color-warning"],
  danger: ["color-danger-subtle", "color-danger-border", "color-danger"],
} as const;

const checkTone = async (el: HTMLElement, tone: keyof typeof tones) => {
  const [tint, edge, ink] = tones[tone];
  const s = getComputedStyle(el);
  await expect(s.backgroundColor).toBe(rgb(tint));
  await expect(s.borderTopColor).toBe(rgb(edge));
  await expect(px(s.borderTopLeftRadius)).toBeGreaterThan(0);
  await expect(s.color).toBe(rgb("color-text"));
  const icon = el.querySelector("svg");
  if (!icon) throw new Error("no icon");
  await expect(getComputedStyle(icon).color).toBe(rgb(ink));
  await expect(px(getComputedStyle(icon).width)).toBe(token("icon-md"));
};

export const Info = meta.story({
  play: async ({ canvas }) => {
    await checkTone(canvas.getByRole("status"), "info");
    const title = getComputedStyle(canvas.getByText(/cable routing/));
    await expect(title.color).toBe(rgb("color-text-strong"));
    await expect(title.fontWeight).toBe("600");
  },
});

export const Success = meta.story({
  args: {
    tone: "success",
    title: "Layout approved",
    children: "Send it to the EPC team when you’re ready.",
  },
  play: async ({ canvas }) => checkTone(canvas.getByRole("status"), "success"),
});

export const Warning = meta.story({
  args: {
    tone: "warning",
    title: "2 strings exceed the inverter’s input voltage",
    children: "Shorten strings 14 and 15 or choose a higher-rated inverter.",
  },
  play: async ({ canvas }) => checkTone(canvas.getByRole("status"), "warning"),
});

export const Danger = meta.story({
  args: {
    tone: "danger",
    role: "alert",
    title: "2 fields need attention",
    children: "Fix the amount and the place of supply to create the invoice.",
  },
  play: async ({ canvas }) => checkTone(canvas.getByRole("alert"), "danger"),
});

export const WithoutTitle = meta.story({
  args: { title: undefined },
});

export const WithActions = meta.story({
  args: {
    tone: "warning",
    title: "3 strings exceed the inverter’s maximum voltage",
    children: "At the site’s minimum temperature, Voc reaches 1,512 V.",
    actions: (
      <>
        <Button asChild size="sm">
          <a href="#inverter">Change the inverter</a>
        </Button>
        <a href="#strings">Review strings</a>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Review strings" });
    await expect(getComputedStyle(link).color).toBe(rgb("color-brand-text"));
    await expect(getComputedStyle(link).fontWeight).toBe("500");
    // A link is underlined. A Button that is a link still looks like a Button.
    await expect(getComputedStyle(link).textDecorationLine).toBe("underline");
    const button = canvas.getByRole("link", { name: "Change the inverter" });
    await expect(getComputedStyle(button).textDecorationLine).toBe("none");
  },
});

export const Dismissible = meta.story({
  args: {
    tone: "danger",
    role: "alert",
    title: undefined,
    children: "Export failed: the boundary polygon intersects itself.",
    onDismiss: fn(),
  },
  play: async ({ canvas, args, userEvent }) => {
    const dismiss = canvas.getByRole("button", { name: "Dismiss" });
    await userEvent.tab();
    await expect(dismiss).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onDismiss).toHaveBeenCalledOnce();
    await expect(hasCoarseRule("pointer-coarse:h-control-md", "height")).toBe(
      true,
    );
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas, canvasElement }) => {
    // Full width of its container at every size.
    const alert = canvas.getByRole("status");
    const parent = alert.parentElement ?? canvasElement;
    const p = getComputedStyle(parent);
    await expect(alert.getBoundingClientRect().width).toBeCloseTo(
      parent.clientWidth - px(p.paddingLeft) - px(p.paddingRight),
      1,
    );
  },
});
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
