import { component } from "@rensaar/tokens";
import {
  Button,
  DatePicker,
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  Input,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "@rensaar/ui";
import { Trash2 } from "lucide-react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Dialog",
  component: DialogContent,
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  // Each in its own frame on the docs page: an open dialog covers its page.
  parameters: {
    docs: { story: { inline: false, height: component["dialog-width-md"] } },
  },
});

const settled = (el: Element) =>
  Promise.all(el.getAnimations().map((a) => a.finished));

const Confirm = ({
  open,
  icon = true,
  size,
}: {
  open?: boolean;
  icon?: boolean;
  size?: "sm" | "md" | "lg" | null;
}) => (
  <Dialog defaultOpen={open}>
    <DialogTrigger asChild>
      <Button variant="danger-secondary">Delete project</Button>
    </DialogTrigger>
    <DialogContent size={size}>
      <DialogHeader dangerIcon={icon ? Trash2 : undefined}>
        <DialogTitle>Delete Pavagada Phase 2?</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <DialogDescription>
          The layout, its 3 exports and its history will be deleted for everyone
          in Rensaar. This can’t be undone.
        </DialogDescription>
      </DialogBody>
      <DialogActions>
        <DialogClose asChild>
          <Button>Cancel</Button>
        </DialogClose>
        <Button variant="danger">Delete project</Button>
      </DialogActions>
    </DialogContent>
  </Dialog>
);

/** The approved Dialog card, rebuilt from the components. */
export const Card = meta.story({
  render: ({ size }) => <Confirm open size={size} />,
});

/** The approved Sheet card: below 600px the dialog rises from the bottom. */
export const SheetCard = meta.story({
  render: () => <Confirm open icon={false} />,
  globals: atMobile,
});

export const Default = meta.story({
  render: () => <Confirm open />,
  globals: atDesktop,
  play: async () => {
    const dialog = await screen.findByRole("dialog", {
      name: "Delete Pavagada Phase 2?",
    });
    const s = getComputedStyle(dialog);
    await expect(s.backgroundColor).toBe(rgb("color-surface-overlay"));
    await expect(px(s.borderTopLeftRadius)).toBe(token("space-3"));
    await expect(s.boxShadow).not.toBe("none");
    const scrim = dialog.parentElement;
    if (!scrim) throw new Error("no scrim");
    await expect(getComputedStyle(scrim).backgroundColor).toBe(
      rgb("color-scrim"),
    );
    // The text lines up with the title, not with the icon.
    const title = screen.getByRole("heading").getBoundingClientRect();
    const text = screen.getByText(/be undone/).getBoundingClientRect();
    await expect(text.left).toBeCloseTo(title.left);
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
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    // So do the close button and Cancel.
    for (const name of ["Close", "Cancel"]) {
      await userEvent.click(trigger);
      await userEvent.click(await screen.findByRole("button", { name }));
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    }
  },
});

export const Small = meta.story({
  globals: atDesktop,
  render: () => <Confirm open icon={false} size="sm" />,
  play: async () => {
    const dialog = await screen.findByRole("dialog");
    await expect(px(getComputedStyle(dialog).width)).toBe(
      token("dialog-width-sm"),
    );
  },
});

export const Large = meta.story({
  globals: atDesktop,
  render: () => (
    <Dialog defaultOpen>
      <DialogTrigger asChild>
        <Button>New project</Button>
      </DialogTrigger>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <DialogDescription>
            You can change these later in the project’s settings.
          </DialogDescription>
          <div className="grid gap-4 tablet:grid-cols-2">
            <Field label="Project name">
              <Input placeholder="Pavagada Phase 2" />
            </Field>
            <Field label="City">
              <Input placeholder="Tumakuru" />
            </Field>
          </div>
        </DialogBody>
        <DialogActions>
          <DialogClose asChild>
            <Button>Cancel</Button>
          </DialogClose>
          <Button variant="primary">Create project</Button>
        </DialogActions>
      </DialogContent>
    </Dialog>
  ),
  play: async () => {
    const dialog = await screen.findByRole("dialog");
    await expect(px(getComputedStyle(dialog).width)).toBe(
      token("dialog-width-lg"),
    );
  },
});

export const WithForm = meta.story({
  render: () => (
    <Dialog defaultOpen>
      <DialogTrigger asChild>
        <Button>Rename</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename project</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <DialogDescription>
            The new name shows on every report.
          </DialogDescription>
          <Field label="Project name">
            <Input defaultValue="Pavagada Phase 2" />
          </Field>
        </DialogBody>
        <DialogActions>
          <DialogClose asChild>
            <Button>Cancel</Button>
          </DialogClose>
          <Button variant="primary">Rename project</Button>
        </DialogActions>
      </DialogContent>
    </Dialog>
  ),
});

/** A calendar or a menu opened from a dialog sits on top of it. */
export const WithMenuAndCalendar = meta.story({
  render: () => (
    <Dialog defaultOpen>
      <DialogTrigger asChild>
        <Button>Schedule export</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Schedule export</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <DialogDescription>
            The export runs overnight on the day you choose.
          </DialogDescription>
          <Field label="Export on">
            <DatePicker defaultValue={new Date(2026, 11, 15)} />
          </Field>
          <Menu>
            <MenuTrigger asChild>
              <Button>Format</Button>
            </MenuTrigger>
            <MenuContent align="start">
              <MenuItem>DXF</MenuItem>
              <MenuItem>PDF</MenuItem>
            </MenuContent>
          </Menu>
        </DialogBody>
      </DialogContent>
    </Dialog>
  ),
  play: async () => {
    const onTop = async (el: Element) => {
      await settled(el.closest("[data-state]") ?? el);
      const { left, top, width, height } = el.getBoundingClientRect();
      const hit = document.elementFromPoint(left + width / 2, top + height / 2);
      await expect(el.contains(hit)).toBe(true);
    };
    const dialog = await screen.findByRole("dialog");
    await settled(dialog);
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Format" }),
    );
    await onTop(await screen.findByRole("menuitem", { name: "DXF" }));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());

    await userEvent.click(
      within(dialog).getByRole("button", { name: /calendar|date/i }),
    );
    const day = await screen.findByRole("button", {
      name: /15 December|December 15/,
    });
    await onTop(day);
    // The focus is in the calendar; the dialog doesn't take it back.
    await waitFor(() => expect(day).toHaveFocus());
    // Escape closes the calendar, not the dialog under it.
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.getAllByRole("dialog")).toHaveLength(1));
    await expect(dialog).toBeVisible();
  },
});

export const Mobile = meta.story({
  render: () => <Confirm open />,
  globals: atMobile,
  play: async () => {
    const dialog = await screen.findByRole("dialog");
    await settled(dialog);
    const box = dialog.getBoundingClientRect();
    // A bottom sheet: full width, at the foot of the screen …
    await expect(box.width).toBe(window.innerWidth);
    await expect(Math.abs(window.innerHeight - box.bottom)).toBeLessThan(1);
    // … only as tall as what is in it …
    await expect(box.height).toBeLessThan(
      window.innerHeight - token("space-6"),
    );
    await expect(px(getComputedStyle(dialog).borderBottomLeftRadius)).toBe(0);
    // … with its actions stacked full width, the main one on top.
    const main = screen
      .getByRole("button", { name: "Delete project" })
      .getBoundingClientRect();
    const cancel = screen
      .getByRole("button", { name: "Cancel" })
      .getBoundingClientRect();
    await expect(main.bottom).toBeLessThanOrEqual(cancel.top);
    await expect(main.width).toBe(cancel.width);
  },
});

export const Tablet = meta.story({
  tags: ["!test"],
  render: () => <Confirm open />,
  globals: atTablet,
});

export const Desktop = meta.story({
  render: () => <Confirm open />,
  globals: atDesktop,
  play: async () => {
    const dialog = await screen.findByRole("dialog");
    await settled(dialog);
    const box = dialog.getBoundingClientRect();
    await expect(box.width).toBe(token("dialog-width-md"));
    // Centred, with its actions in one row at the end.
    await expect(
      Math.abs(box.left - (window.innerWidth - box.right)),
    ).toBeLessThan(2);
    const cancel = screen
      .getByRole("button", { name: "Cancel" })
      .getBoundingClientRect();
    const main = screen
      .getByRole("button", { name: "Delete project" })
      .getBoundingClientRect();
    await expect(main.top).toBe(cancel.top);
    await expect(main.left).toBeGreaterThan(cancel.right);
  },
});
