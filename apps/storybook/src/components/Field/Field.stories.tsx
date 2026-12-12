import { layout, textStyle } from "@rensaar/tokens";
import { Button, Field, Grid, GridCell, Input, Textarea } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Field and input",
  component: Field,
  args: { label: "Company name", children: <Input name="company" /> },
  argTypes: { children: { control: false } },
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText("Company name");
    const s = getComputedStyle(input);
    await expect(s.backgroundColor).toBe(rgb("color-surface"));
    await expect(s.borderTopColor).toBe(rgb("color-border-control"));
    await expect(s.fontSize).toBe(textStyle["input-text"].fontSize);
    await expect(Number.parseFloat(s.height)).toBeGreaterThanOrEqual(
      Number.parseFloat(layout["target-min"]),
    );
    await userEvent.click(input);
    await expect(getComputedStyle(input).borderTopColor).toBe(
      rgb("color-accent"),
    );
    await userEvent.type(input, "Rensaar Private Limited");
    await expect(input).toHaveValue("Rensaar Private Limited");
    await expect(
      hasCoarseRule("pointer-coarse:text-input-text-touch", "font-size"),
    ).toBe(true);
  },
});

export const WithHelp = meta.story({
  args: {
    label: "GSTIN",
    help: "15 characters, as on your GST certificate.",
    children: <Input name="gstin" autoComplete="off" />,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("GSTIN")).toHaveAccessibleDescription(
      "15 characters, as on your GST certificate.",
    );
  },
});

export const WithError = meta.story({
  args: {
    label: "Email",
    error: "Enter an email like name@company.in.",
    children: <Input type="email" name="email" defaultValue="arun@" />,
  },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Email");
    await expect(input).toBeInvalid();
    await expect(getComputedStyle(input).borderTopColor).toBe(
      rgb("color-error"),
    );
    await expect(
      getComputedStyle(canvas.getByText(/Enter an email/)).color,
    ).toBe(rgb("color-error"));
  },
});

export const Disabled = meta.story({
  args: {
    label: "Account number",
    disabled: true,
    children: <Input name="account" defaultValue="Locked after verification" />,
  },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Account number");
    await expect(input).toBeDisabled();
    await expect(getComputedStyle(input).opacity).toBe("0.45");
  },
});

export const Multiline = meta.story({
  args: {
    label: "Site notes",
    help: "Access roads, shading, anything the survey should know.",
    children: <Textarea name="notes" />,
  },
  play: async ({ canvas }) => {
    const ta = canvas.getByLabelText("Site notes");
    await expect(px(getComputedStyle(ta).minHeight)).toBe(
      token("textarea-min-height"),
    );
    const label = getComputedStyle(canvas.getByText("Site notes"));
    await expect(px(label.marginBottom)).toBe(token("field-gap"));
  },
});

export const Placeholder = meta.story({
  args: {
    label: "Search projects",
    children: <Input type="search" name="q" placeholder="Name or city" />,
  },
});

/** A sign-up form as it stacks: one column on mobile, two on tablet up. */
const Form = () => (
  <form
    className="max-w-page"
    onSubmit={(e) => {
      e.preventDefault();
    }}
  >
    <Grid>
      <GridCell>
        <Field label="Full name" required>
          <Input name="name" autoComplete="name" />
        </Field>
      </GridCell>
      <GridCell>
        <Field label="Work email" required help="Invoices go here.">
          <Input type="email" name="email" autoComplete="email" />
        </Field>
      </GridCell>
      <GridCell span={12}>
        <Field label="What are you planning?">
          <Textarea name="plan" />
        </Field>
      </GridCell>
    </Grid>
    <Button type="submit" variant="primary" block>
      Request a demo
    </Button>
  </form>
);

export const Mobile = meta.story({ render: Form, globals: atMobile });
export const Tablet = meta.story({ render: Form, globals: atTablet });
export const Desktop = meta.story({ render: Form, globals: atDesktop });
