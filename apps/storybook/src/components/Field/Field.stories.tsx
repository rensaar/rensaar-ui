import { useState } from "react";
import {
  Button,
  Field,
  Input,
  InputAddon,
  InputGroup,
  SearchInput,
  Textarea,
} from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { holdTheMark } from "../accepted";
import { hasCoarseRule, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Forms/Field and input",
  component: Field,
  args: {
    label: "Project name",
    children: <Input name="project" defaultValue="Pavagada Phase 2" />,
  },
  argTypes: { children: { control: false } },
});

const Form = () => (
  <div className="flex max-w-dialog-width-md flex-col gap-5">
    <Field label="Project name">
      <Input defaultValue="Pavagada Phase 2" />
    </Field>
    <div className="grid gap-4 tablet:grid-cols-2">
      <Field label="Plant capacity">
        <InputGroup>
          <Input defaultValue="50.0" inputMode="decimal" />
          <InputAddon>MWp</InputAddon>
        </InputGroup>
      </Field>
      <Field label="GST number" error="Enter all 15 characters.">
        <Input defaultValue="29AAQCR0838" />
      </Field>
    </div>
    <Field label="Notes" optional help="Shown on the layout report.">
      <Textarea placeholder="Anything the design team should know" />
    </Field>
  </div>
);

/** The approved TextField card, rebuilt from the components. */
export const Card = meta.story({ render: Form });

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText("Project name");
    const s = getComputedStyle(input);
    await expect(s.backgroundColor).toBe(rgb("color-surface"));
    await expect(s.borderTopColor).toBe(rgb("color-border-field"));
    await expect(px(s.height)).toBe(token("control-md"));
    await userEvent.clear(input);
    await userEvent.type(input, "Bhadla");
    await expect(input).toHaveValue("Bhadla");
    await expect(
      hasCoarseRule("pointer-coarse:text-input-text-touch", "font-size"),
    ).toBe(true);
  },
});

export const Focused = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText("Project name");
    const before = getComputedStyle(input).boxShadow;
    await userEvent.click(input);
    await Promise.all(input.getAnimations().map((a) => a.finished));
    const s = getComputedStyle(input);
    await expect(s.borderTopColor).toBe(rgb("color-focus-ring"));
    await expect(s.boxShadow).not.toBe(before);
  },
});

export const WithHelp = meta.story({
  args: { help: "Shown on the layout report." },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByLabelText("Project name"),
    ).toHaveAccessibleDescription("Shown on the layout report.");
  },
});

export const WithError = meta.story({
  args: {
    label: "GST number",
    error: "Enter all 15 characters.",
    children: <Input defaultValue="29AAQCR0838" />,
  },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("GST number");
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription("Enter all 15 characters.");
    await expect(
      getComputedStyle(canvas.getByText("Enter all 15 characters.")).color,
    ).toBe(rgb("color-danger"));
    await expect(getComputedStyle(input).borderTopColor).toBe(
      rgb("color-danger"),
    );
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Project name");
    await expect(input).toBeDisabled();
    const s = getComputedStyle(input);
    await expect(s.backgroundColor).toBe(rgb("color-bg-subtle"));
    await expect(s.color).toBe(rgb("color-text-disabled"));
  },
});

export const Placeholder = meta.story({
  args: { children: <Input placeholder="Pavagada Phase 2" /> },
});

export const WithUnit = meta.story({
  args: {
    label: "Plant capacity",
    children: (
      <InputGroup>
        <Input defaultValue="50.0" inputMode="decimal" />
        <InputAddon>MWp</InputAddon>
      </InputGroup>
    ),
  },
});

const Used = () => {
  const [accepted, setAccepted] = useState(0);
  return (
    <div className="max-w-popover-width">
      <Field label="Height">
        <InputGroup>
          <Input
            defaultValue="10"
            inputMode="decimal"
            accepted={accepted}
            onBlur={() => {
              setAccepted((n) => n + 1);
            }}
          />
          <InputAddon>m</InputAddon>
        </InputGroup>
      </Field>
    </div>
  );
};

/** A value used as it is typed: a check mark for 2 seconds once the app accepts it. */
export const Accepted = meta.story({
  render: () => <Used />,
  play: async ({ canvas, userEvent }) => {
    holdTheMark();
    const input = canvas.getByRole("textbox", { name: "Height" });
    await userEvent.type(input, "5");
    await userEvent.tab();
    const mark = input.parentElement?.querySelector("svg");
    if (!mark) throw new Error("no mark");
    const at = mark.getBoundingClientRect();
    const box = input.getBoundingClientRect();
    await expect(box.right - at.right).toBeCloseTo(token("space-2-5"));
    // The input still meets its unit.
    await expect(px(getComputedStyle(input).borderTopRightRadius)).toBe(0);
    await expect(
      canvas.getByText("m").getBoundingClientRect().left,
    ).toBeCloseTo(box.right);
  },
});

export const WithPrefix = meta.story({
  args: {
    label: "Cost per watt",
    children: (
      <InputGroup>
        <InputAddon>₹</InputAddon>
        <Input defaultValue="42.50" inputMode="decimal" />
      </InputGroup>
    ),
  },
});

export const Search = meta.story({
  render: () => (
    <SearchInput
      aria-label="Search projects"
      placeholder="Search projects"
      shortcut="⌘K"
      className="max-w-prose"
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const search = canvas.getByRole("searchbox", { name: "Search projects" });
    await userEvent.type(search, "Pavagada");
    await expect(search).toHaveValue("Pavagada");
    // What you type starts after the magnifying glass, not under it.
    const icon = search.parentElement?.querySelector("svg");
    if (!icon) throw new Error("no icon");
    await expect(
      search.getBoundingClientRect().left +
        px(getComputedStyle(search).paddingLeft),
    ).toBeGreaterThan(icon.getBoundingClientRect().right);
  },
});

export const Multiline = meta.story({
  args: {
    label: "Notes",
    optional: true,
    children: <Textarea name="notes" />,
  },
  play: async ({ canvas }) => {
    const ta = canvas.getByRole("textbox", { name: /Notes/ });
    await expect(px(getComputedStyle(ta).minHeight)).toBe(
      token("textarea-min-height"),
    );
    // Taller, never wider than its field.
    await expect(getComputedStyle(ta).resize).toBe("vertical");
    await expect(getComputedStyle(canvas.getByText(/optional/i)).color).toBe(
      rgb("color-text-muted"),
    );
  },
});

export const Small = meta.story({
  args: { label: "Filter", children: <Input size="sm" placeholder="City" /> },
});

const Page = () => (
  <form
    className="flex max-w-prose flex-col gap-5"
    onSubmit={(e) => {
      e.preventDefault();
    }}
  >
    <Form />
    <div className="flex justify-end gap-2">
      <Button variant="ghost">Cancel</Button>
      <Button type="submit" variant="primary">
        Save project
      </Button>
    </div>
  </form>
);
export const Mobile = meta.story({ render: Page, globals: atMobile });
export const Tablet = meta.story({
  tags: ["!test"],
  render: Page,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Page,
  globals: atDesktop,
});
