import { Radio, RadioGroup } from "@rensaar/ui";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Radio group",
  component: RadioGroup,
  args: {
    label: "Apply to",
    defaultValue: "all",
    onValueChange: fn(),
    children: (
      <>
        <Radio value="all">Every page</Radio>
        <Radio value="new">Only new pages</Radio>
        <Radio value="ask">Ask each time</Radio>
      </>
    ),
  },
  argTypes: { children: { control: false } },
});

const dot = (radio: HTMLElement) => radio.nextElementSibling as HTMLElement;

export const Default = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    await expect(
      canvas.getByRole("radiogroup", { name: "Apply to" }),
    ).toBeVisible();
    const every = canvas.getByRole("radio", { name: "Every page" });
    await expect(every).toBeChecked();
    await expect(getComputedStyle(dot(every)).backgroundColor).toBe(
      rgb("color-accent"),
    );
    const ask = canvas.getByRole("radio", { name: "Ask each time" });
    await expect(getComputedStyle(dot(ask)).borderTopColor).toBe(
      rgb("color-border-control"),
    );
    await userEvent.click(canvas.getByText("Ask each time"));
    await expect(ask).toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalledWith("ask");
  },
});

export const Horizontal = meta.story({ args: { orientation: "horizontal" } });

export const WithHelp = meta.story({
  args: { help: "You can change this for each page later." },
});

export const WithError = meta.story({
  args: {
    defaultValue: undefined,
    error: "Choose where to apply the template.",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radiogroup")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    for (const r of canvas.getAllByRole("radio"))
      await expect(r).toBeDisabled();
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const every = canvas.getByRole("radio", { name: "Every page" });
    await expect(every).toHaveFocus();
    const ring = getComputedStyle(dot(every));
    await expect(ring.outlineStyle).toBe("solid");
    await expect(ring.outlineColor).toBe(rgb("color-accent"));
  },
});

export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
