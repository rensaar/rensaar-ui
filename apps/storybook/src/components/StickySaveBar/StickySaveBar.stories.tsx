import { useState } from "react";
import {
  Button,
  Field,
  Input,
  LeavePageDialog,
  Select,
  StickySaveBar,
  type StickySaveBarProps,
  Switch,
} from "@rensaar/ui";
import { expect, fn, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, settled, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

function Page(props: StickySaveBarProps) {
  return (
    <div className="flex h-panel-list-max-height flex-col overflow-y-auto rounded-md border border-default bg-default">
      <div className="grid max-w-dialog-width-md flex-1 content-start gap-4 p-6">
        <Field label="Workspace name">
          <Input defaultValue="Rensaar Projects – India" />
        </Field>
        <Field label="Default units">
          <Select>
            <option>Metric (m, MWp)</option>
          </Select>
        </Field>
        <Switch defaultChecked>Email me when an export finishes</Switch>
      </div>
      <StickySaveBar {...props} />
    </div>
  );
}

const meta = preview.meta({
  title: "Components/Forms/Sticky save bar",
  component: StickySaveBar,
  subcomponents: { LeavePageDialog },
  args: {
    changes: ["Workspace name", "Default units", "Export emails"],
    onSave: fn(),
    onDiscard: fn(),
  },
  render: (args) => <Page {...args} />,
});

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  play: async ({ canvas, args }) => {
    const bar = canvas.getByRole("region", { name: "Unsaved changes" });
    await expect(getComputedStyle(bar).backgroundColor).toBe(
      rgb("color-surface-inverse"),
    );
    await expect(bar.getBoundingClientRect().width).toBeLessThanOrEqual(
      token("save-bar-width"),
    );
    await userEvent.keyboard("{Control>}s{/Control}");
    await expect(args.onSave).toHaveBeenCalledOnce();
  },
});

/** The first change brings it in; saving or discarding takes it away. */
export const Changing = meta.story({
  render: function Demo() {
    const [name, setName] = useState("Rensaar Projects");
    const [saved, setSaved] = useState(name);
    return (
      <div className="flex h-panel-list-max-height flex-col overflow-y-auto rounded-md border border-default bg-default">
        <div className="flex-1 p-6">
          <Field label="Workspace name">
            <Input
              value={name}
              onChange={(event) => {
                setName(event.target.value);
              }}
            />
          </Field>
        </div>
        <StickySaveBar
          changes={name === saved ? [] : ["Workspace name"]}
          onSave={() => {
            setSaved(name);
          }}
          onDiscard={() => {
            setName(saved);
          }}
        />
      </div>
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("region")).toBeNull();
    await userEvent.type(canvas.getByRole("textbox"), " – India");
    await expect(canvas.getByRole("region")).toHaveTextContent(
      "You have 1 unsaved change",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Discard" }));
    await expect(canvas.queryByRole("region")).toBeNull();
    await expect(canvas.getByRole("textbox")).toHaveValue("Rensaar Projects");
  },
});

export const Saving = meta.story({
  args: { saving: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Save changes" }),
    ).toHaveAttribute("aria-busy", "true");
  },
});

export const WithError = meta.story({
  args: { error: "Not saved. Fix the workspace name and try again." },
});

/** For a link followed while changes are unsaved. */
export const Leaving = meta.story({
  render: function Demo() {
    const [open, setOpen] = useState(false);
    const close = () => {
      setOpen(false);
    };
    return (
      <>
        <Button
          onClick={() => {
            setOpen(true);
          }}
        >
          Go to billing
        </Button>
        <LeavePageDialog
          open={open}
          count={3}
          onDiscard={close}
          onKeep={close}
        />
      </>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button"));
    await settled();
    await expect(
      await within(canvasElement.ownerDocument.body).findByRole("alertdialog", {
        name: "Discard 3 unsaved changes?",
      }),
    ).toBeVisible();
  },
});

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    const [discard, save] = canvas
      .getAllByRole("button")
      .map((b) => b.getBoundingClientRect().width);
    await expect(discard).toBeCloseTo(save ?? 0, 1);
    await expect(
      px(getComputedStyle(canvas.getByRole("region")).borderBottomLeftRadius),
    ).toBe(0);
  },
});
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
