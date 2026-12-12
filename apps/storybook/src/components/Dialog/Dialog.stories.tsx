import {
  Button,
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Field,
  Input,
} from "@rensaar/ui";
import { expect, screen, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Dialog",
  component: DialogContent,
  parameters: { layout: "fullscreen" },
});

const Confirm = ({ open }: { open?: boolean }) => (
  <Dialog defaultOpen={open}>
    <DialogTrigger asChild>
      <Button variant="danger">Delete project</Button>
    </DialogTrigger>
    <DialogContent>
      <DialogTitle>Delete Bhadla 50 MW?</DialogTitle>
      <DialogDescription>
        Its layouts, cable schedules and yield reports are deleted with it. This
        can’t be undone.
      </DialogDescription>
      <DialogActions>
        <DialogClose asChild>
          <Button>Keep project</Button>
        </DialogClose>
        <Button variant="danger">Delete project</Button>
      </DialogActions>
    </DialogContent>
  </Dialog>
);

const Open = () => <Confirm open />;

export const Default = meta.story({
  render: Open,
  play: async () => {
    const dialog = await screen.findByRole("dialog", {
      name: "Delete Bhadla 50 MW?",
    });
    const s = getComputedStyle(dialog);
    await expect(s.backgroundColor).toBe(rgb("color-bg"));
    await expect(s.borderTopColor).toBe(rgb("color-divider"));
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    await expect(s.boxShadow).not.toBe("none");
    await expect(
      dialog.querySelectorAll(":scope > [data-blueprint-corner]"),
    ).toHaveLength(4);
    const backdrop = dialog.parentElement;
    if (!backdrop) throw new Error("The dialog sits in its backdrop.");
    await expect(getComputedStyle(backdrop).backgroundColor).toBe(
      rgb("color-scrim"),
    );
  },
});

export const OpenAndClose = meta.story({
  render: () => <Confirm />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Delete project" });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole("dialog");
    await expect(dialog).toHaveAccessibleDescription(/can’t be undone/);
    // Focus moves in; Escape closes and returns it.
    await expect(dialog.contains(document.activeElement)).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect(screen.queryByRole("dialog")).toBeNull();
    await expect(trigger).toHaveFocus();
  },
});

export const WithForm = meta.story({
  render: () => (
    <Dialog defaultOpen>
      <DialogTrigger asChild>
        <Button>Rename</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Rename project</DialogTitle>
        <DialogDescription>
          The new name shows on every report.
        </DialogDescription>
        <Field label="Project name">
          <Input defaultValue="Bhadla 50 MW" />
        </Field>
        <DialogActions>
          <DialogClose asChild>
            <Button>Cancel</Button>
          </DialogClose>
          <Button variant="primary">Save</Button>
        </DialogActions>
      </DialogContent>
    </Dialog>
  ),
});

export const Mobile = meta.story({
  render: Open,
  globals: atMobile,
  play: async () => {
    const dialog = await screen.findByRole("dialog");
    const box = dialog.getBoundingClientRect();
    // A bottom sheet: it sits at the foot of the screen …
    await expect(window.innerHeight - box.bottom).toBeLessThan(box.top);
    // … with its actions stacked full width, the main one on top.
    const main = screen.getByRole("button", {
      name: "Delete project",
      hidden: false,
    });
    const keep = screen.getByRole("button", { name: "Keep project" });
    await expect(main.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      keep.getBoundingClientRect().top,
    );
    await expect(main.getBoundingClientRect().width).toBe(
      keep.getBoundingClientRect().width,
    );
  },
});

export const Tablet = meta.story({ render: Open, globals: atTablet });

export const Desktop = meta.story({
  render: Open,
  globals: atDesktop,
  play: async () => {
    const dialog = await screen.findByRole("dialog");
    const box = dialog.getBoundingClientRect();
    await expect(box.width).toBe(token("dialog-width"));
    // Centred, with its actions in one row at the end.
    await expect(
      Math.abs(box.left - (window.innerWidth - box.right)),
    ).toBeLessThan(2);
    const keep = screen
      .getByRole("button", { name: "Keep project" })
      .getBoundingClientRect();
    const main = screen
      .getByRole("button", { name: "Delete project" })
      .getBoundingClientRect();
    await expect(main.top).toBe(keep.top);
    await expect(main.left).toBeGreaterThan(keep.right);
  },
});
