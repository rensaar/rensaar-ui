import {
  Button,
  Drawer,
  DrawerActions,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Field,
  Input,
  Tag,
} from "@rensaar/ui";
import type { ReactNode } from "react";
import { expect, screen, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Drawer",
  component: DrawerContent,
  parameters: { layout: "fullscreen" },
});

const facts: [string, ReactNode][] = [
  ["Capacity", "3.3 MW"],
  ["Inverter", "SG3300UD-MV"],
  ["Strings", "214"],
  [
    "Status",
    <Tag key="s" tone="success">
      Approved
    </Tag>,
  ],
];

const Block = ({ open }: { open?: boolean }) => (
  <Drawer defaultOpen={open}>
    <DrawerTrigger asChild>
      <Button>Open block E-04</Button>
    </DrawerTrigger>
    <DrawerContent>
      <DrawerHeader>
        <DrawerTitle>Block E-04</DrawerTitle>
        <DrawerDescription>Bhadla 50 MW, east field.</DrawerDescription>
      </DrawerHeader>
      <DrawerBody>
        <dl className="m-0 grid grid-cols-2 gap-2">
          {facts.map(([term, detail]) => (
            <div key={term} className="contents">
              <dt className="text-muted">{term}</dt>
              <dd className="m-0">{detail}</dd>
            </div>
          ))}
        </dl>
      </DrawerBody>
      <DrawerActions>
        <DrawerClose asChild>
          <Button>Done</Button>
        </DrawerClose>
        <Button variant="primary">Edit block</Button>
      </DrawerActions>
    </DrawerContent>
  </Drawer>
);

const Open = () => <Block open />;

export const Default = meta.story({
  render: Open,
  globals: atDesktop,
  play: async () => {
    const drawer = await screen.findByRole("dialog", { name: "Block E-04" });
    await expect(drawer).toHaveAccessibleDescription(
      "Bhadla 50 MW, east field.",
    );
    const s = getComputedStyle(drawer);
    await expect(s.backgroundColor).toBe(rgb("color-bg"));
    await expect(s.borderLeftColor).toBe(rgb("color-divider"));
    await expect(px(s.borderLeftWidth)).toBe(1);
    await expect(px(s.borderTopWidth)).toBe(0);
    await expect(px(s.borderTopLeftRadius)).toBe(0);
    await expect(s.boxShadow).not.toBe("none");
    // A floating sheet, not a framed object: no corner marks.
    await expect(
      drawer.querySelectorAll(":scope > [data-blueprint-corner]"),
    ).toHaveLength(0);
    const backdrop = drawer.parentElement;
    if (!backdrop) throw new Error("The drawer sits in its backdrop.");
    await expect(getComputedStyle(backdrop).backgroundColor).toBe(
      rgb("color-scrim"),
    );
    // Docked right, full height, drawer-width wide.
    const box = drawer.getBoundingClientRect();
    await expect(box.width).toBe(token("drawer-width"));
    await expect(window.innerWidth - box.right).toBeLessThan(1);
    await expect(box.top).toBeLessThan(1);
    await expect(window.innerHeight - box.bottom).toBeLessThan(1);
    // The title is heading-4: Barlow Condensed 20px.
    const title = screen.getByRole("heading", { name: "Block E-04" });
    await expect(px(getComputedStyle(title).fontSize)).toBe(20);
  },
});

export const OpenAndClose = meta.story({
  render: () => <Block />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Open block E-04" });
    await userEvent.click(trigger);
    const drawer = await screen.findByRole("dialog");
    await expect(drawer.contains(document.activeElement)).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await expect(screen.queryByRole("dialog")).toBeNull();
    await expect(trigger).toHaveFocus();
    await userEvent.click(trigger);
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await expect(screen.queryByRole("dialog")).toBeNull();
  },
});

export const WithForm = meta.story({
  render: () => (
    <Drawer defaultOpen>
      <DrawerTrigger asChild>
        <Button>Rename block</Button>
      </DrawerTrigger>
      <DrawerContent aria-describedby={undefined}>
        <DrawerHeader>
          <DrawerTitle>Rename block</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <Field label="Block name" help="Shown on the layout and reports.">
            <Input defaultValue="E-04" />
          </Field>
        </DrawerBody>
        <DrawerActions>
          <DrawerClose asChild>
            <Button>Cancel</Button>
          </DrawerClose>
          <Button variant="primary">Save</Button>
        </DrawerActions>
      </DrawerContent>
    </Drawer>
  ),
});

export const Mobile = meta.story({
  render: Open,
  globals: atMobile,
  play: async () => {
    const drawer = await screen.findByRole("dialog");
    const box = drawer.getBoundingClientRect();
    // A bottom sheet: full width, at the foot, a hairline on top.
    await expect(box.width).toBe(window.innerWidth);
    await expect(window.innerHeight - box.bottom).toBeLessThan(1);
    await expect(box.height).toBeLessThanOrEqual(window.innerHeight * 0.85 + 1);
    const s = getComputedStyle(drawer);
    await expect(px(s.borderTopWidth)).toBe(1);
    await expect(px(s.borderLeftWidth)).toBe(0);
    // Actions stacked full width, the main one on top.
    const main = screen.getByRole("button", { name: "Edit block" });
    const done = screen.getByRole("button", { name: "Done" });
    await expect(main.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      done.getBoundingClientRect().top,
    );
    await expect(main.getBoundingClientRect().width).toBe(
      done.getBoundingClientRect().width,
    );
  },
});

export const Tablet = meta.story({ render: Open, globals: atTablet });
