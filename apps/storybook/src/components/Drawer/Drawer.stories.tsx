import { component } from "@rensaar/tokens";
import {
  Badge,
  Button,
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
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
  NumberInput,
  Switch,
} from "@rensaar/ui";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { expectElevatedEdge, rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const meta = preview.meta({
  title: "Components/Drawer",
  component: DrawerContent,
  // Each in its own frame on the docs page: an open drawer covers its page.
  parameters: {
    docs: { story: { inline: false, height: component["drawer-width"] } },
  },
});

const settled = (el: Element) =>
  Promise.all(el.getAnimations().map((a) => a.finished));

const Settings = ({ open }: { open?: boolean }) => (
  <Drawer defaultOpen={open}>
    <DrawerTrigger asChild>
      <Button>Table settings</Button>
    </DrawerTrigger>
    <DrawerContent aria-describedby={undefined}>
      <DrawerHeader>
        <DrawerTitle>Edit table settings</DrawerTitle>
      </DrawerHeader>
      <DrawerBody>
        <Field label="Row pitch">
          <NumberInput defaultValue={5.8} unit="m" step={0.1} />
        </Field>
        <Field label="Tilt angle">
          <NumberInput defaultValue={18} unit="°" min={0} max={60} />
        </Field>
        <Switch defaultChecked>Avoid shading from the boundary fence</Switch>
      </DrawerBody>
      <DrawerActions>
        <DrawerClose asChild>
          <Button variant="ghost">Cancel</Button>
        </DrawerClose>
        <Button variant="primary">Apply</Button>
      </DrawerActions>
    </DrawerContent>
  </Drawer>
);

const Open = () => <Settings open />;

/** The approved Drawer card, rebuilt from the components. */
export const Card = meta.story({ render: Open });

export const Default = meta.story({
  render: Open,
  globals: atDesktop,
  play: async () => {
    const drawer = await screen.findByRole("dialog", {
      name: "Edit table settings",
    });
    await settled(drawer);
    const s = getComputedStyle(drawer);
    await expect(s.backgroundColor).toBe(rgb("color-surface-overlay"));
    await expect(px(s.borderLeftWidth)).toBe(1);
    // One edge: the border in light, the shadow's ring in dark.
    await expectElevatedEdge(drawer, ["Left"], "shadow-xl");
    const scrim = drawer.parentElement;
    if (!scrim) throw new Error("no scrim");
    await expect(getComputedStyle(scrim).backgroundColor).toBe(
      rgb("color-scrim"),
    );
    // Against the right edge, full height, drawer-width wide.
    const box = drawer.getBoundingClientRect();
    await expect(box.width).toBe(token("drawer-width"));
    await expect(window.innerWidth - box.right).toBeLessThan(1);
    await expect(box.top).toBeLessThan(1);
    await expect(window.innerHeight - box.bottom).toBeLessThan(1);
    // The buttons sit at the end of a ruled-off row.
    const apply = within(drawer).getByRole("button", { name: "Apply" });
    const actions = apply.parentElement;
    if (!actions) throw new Error("no actions");
    const row = getComputedStyle(actions);
    await expect(px(row.borderTopWidth)).toBe(1);
    await expect(
      actions.getBoundingClientRect().right -
        apply.getBoundingClientRect().right,
    ).toBeCloseTo(px(row.paddingRight), 0);
  },
});

export const OpenAndClose = meta.story({
  render: () => <Settings />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Table settings" });
    await userEvent.click(trigger);
    const drawer = await screen.findByRole("dialog");
    await expect(drawer.contains(document.activeElement)).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.click(trigger);
    await screen.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

/** A row's details, with a line under the title. */
export const Details = meta.story({
  render: () => (
    <Drawer defaultOpen>
      <DrawerTrigger asChild>
        <Button>Open block E-04</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Block E-04</DrawerTitle>
          <DrawerDescription>Pavagada Phase 2, east field</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <DescriptionList>
            <DescriptionItem>
              <DescriptionTerm>Capacity</DescriptionTerm>
              <DescriptionDetails>3.3 MWp</DescriptionDetails>
            </DescriptionItem>
            <DescriptionItem>
              <DescriptionTerm>Inverter</DescriptionTerm>
              <DescriptionDetails>SG3300UD-MV</DescriptionDetails>
            </DescriptionItem>
            <DescriptionItem>
              <DescriptionTerm>Strings</DescriptionTerm>
              <DescriptionDetails>214</DescriptionDetails>
            </DescriptionItem>
            <DescriptionItem>
              <DescriptionTerm>Status</DescriptionTerm>
              <DescriptionDetails>
                <Badge tone="success">Approved</Badge>
              </DescriptionDetails>
            </DescriptionItem>
          </DescriptionList>
        </DrawerBody>
        <DrawerActions>
          <DrawerClose asChild>
            <Button variant="ghost">Close</Button>
          </DrawerClose>
          <Button variant="primary">Edit block</Button>
        </DrawerActions>
      </DrawerContent>
    </Drawer>
  ),
  play: async () => {
    await expect(
      await screen.findByRole("dialog", { name: "Block E-04" }),
    ).toHaveAccessibleDescription("Pavagada Phase 2, east field");
  },
});

/** The body scrolls; the title and the buttons stay in view. */
export const LongContent = meta.story({
  render: () => (
    <Drawer defaultOpen>
      <DrawerTrigger asChild>
        <Button>Block pitches</Button>
      </DrawerTrigger>
      <DrawerContent aria-describedby={undefined}>
        <DrawerHeader>
          <DrawerTitle>Block pitches</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          {Array.from({ length: 16 }, (_, i) => (
            <Field key={i} label={`Block E-${String(i + 1).padStart(2, "0")}`}>
              <NumberInput defaultValue={5.8} unit="m" step={0.1} />
            </Field>
          ))}
        </DrawerBody>
        <DrawerActions>
          <Button variant="primary">Apply</Button>
        </DrawerActions>
      </DrawerContent>
    </Drawer>
  ),
  play: async () => {
    const drawer = await screen.findByRole("dialog");
    await settled(drawer);
    const apply = screen.getByRole("button", { name: "Apply" });
    await expect(apply.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight,
    );
  },
});

export const Mobile = meta.story({
  render: Open,
  globals: atMobile,
  play: async () => {
    const drawer = await screen.findByRole("dialog");
    await settled(drawer);
    // It fills the screen.
    const box = drawer.getBoundingClientRect();
    await expect(box.width).toBe(window.innerWidth);
    await expect(Math.abs(window.innerHeight - box.height)).toBeLessThan(1);
    await expect(px(getComputedStyle(drawer).borderLeftWidth)).toBe(0);
  },
});
export const Tablet = meta.story({
  tags: ["!test"],
  render: Open,
  globals: atTablet,
});
export const Desktop = meta.story({
  tags: ["!test"],
  render: Open,
  globals: atDesktop,
});
