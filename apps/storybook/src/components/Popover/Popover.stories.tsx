import {
  Button,
  Field,
  NumberInput,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Select,
} from "@rensaar/ui";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { nextClickAsAMouse } from "../pointer";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const Filters = () => (
  <Popover>
    <PopoverTrigger asChild>
      <Button>Filters</Button>
    </PopoverTrigger>
    <PopoverContent align="start" aria-label="Filters">
      <div className="flex flex-col gap-4">
        <Field label="Minimum capacity">
          <NumberInput defaultValue={10} unit="MWp" />
        </Field>
        <Field label="Status">
          <Select defaultValue="active">
            <option value="active">Active</option>
            <option value="draft">Draft</option>
          </Select>
        </Field>
        <div className="flex justify-end">
          <PopoverClose asChild>
            <Button size="sm" variant="primary">
              Show projects
            </Button>
          </PopoverClose>
        </div>
      </div>
    </PopoverContent>
  </Popover>
);

const meta = preview.meta({
  title: "Components/Popover",
  component: Filters,
});

const open = async ({
  canvas,
  userEvent,
}: {
  canvas: { getByRole: (r: string, o: object) => HTMLElement };
  userEvent: { click: (el: Element) => Promise<void> };
}) => {
  await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
  return screen.getByRole("dialog", { name: "Filters" });
};

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const panel = await open({ canvas, userEvent });
    const s = getComputedStyle(panel);
    await expect(s.backgroundColor).toBe(rgb("color-surface-raised"));
    await expect(s.boxShadow).not.toBe("none");
    await expect(px(s.paddingLeft)).toBe(token("space-3"));
    await expect(px(s.borderTopLeftRadius)).toBe(token("space-2"));
    await expect(panel.offsetWidth).toBeLessThanOrEqual(token("popover-width"));
    await expect(
      screen.getByRole("textbox", { name: "Minimum capacity" }),
    ).toHaveFocus();
  },
});

export const OpenAndClose = meta.story({
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Filters" });
    await open({ canvas, userEvent });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await expect(trigger).toHaveFocus();
    await open({ canvas, userEvent });
    await userEvent.click(
      screen.getByRole("button", { name: "Show projects" }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

/** A click on the button while the popover fades out opens it with the focus in it. */
export const OpenAgain = meta.story({
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Filters" });
    const fading = await open({ canvas, userEvent });
    // The fade stands still, so it can't end before the click.
    fading.style.animationPlayState = "paused";
    await userEvent.keyboard("{Escape}");
    await expect(fading).toBeInTheDocument();
    nextClickAsAMouse();
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() =>
      expect(
        screen.getByRole("textbox", { name: "Minimum capacity" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

export const TextOnly = meta.story({
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="link">What is GCR?</Button>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label="Ground coverage ratio">
        <p>
          Ground coverage ratio is module area divided by land area. A lower
          ratio means wider rows and less shading.{" "}
          <Button variant="link" asChild>
            <a href="#gcr">Read how we work it out</a>
          </Button>
        </p>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "What is GCR?" }));
    await waitFor(() =>
      expect(
        screen.getByRole("dialog", { name: "Ground coverage ratio" }),
      ).toBeVisible(),
    );
  },
});

export const Mobile = meta.story({
  globals: atMobile,
  play: async (context) => {
    const panel = (await open(context)).getBoundingClientRect();
    await expect(panel.left).toBeGreaterThanOrEqual(0);
    await expect(panel.right).toBeLessThanOrEqual(window.innerWidth);
  },
});
export const Tablet = meta.story({
  globals: atTablet,
  play: async (context) => {
    await open(context);
  },
});
export const Desktop = meta.story({
  tags: ["!test"],
  globals: atDesktop,
  play: async (context) => {
    await open(context);
  },
});
