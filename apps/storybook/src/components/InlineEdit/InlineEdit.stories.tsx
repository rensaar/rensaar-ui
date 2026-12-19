import { useState } from "react";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  InlineEdit,
  type InlineEditProps,
} from "@rensaar/ui";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

/** Keeps what was saved, like an app would. */
function Demo({ onSave, ...props }: InlineEditProps) {
  const [value, setValue] = useState(props.value);
  return (
    <InlineEdit
      {...props}
      editLabel={props.editLabel.replace(props.value, value)}
      value={value}
      onSave={async (next) => {
        const answer = await onSave(next);
        if (typeof answer !== "string") setValue(next);
        return answer;
      }}
    />
  );
}

const meta = preview.meta({
  title: "Components/Forms/Inline edit",
  component: InlineEdit,
  args: {
    editLabel: "Rename Pavagada Phase 2",
    label: "Project name",
    value: "Pavagada Phase 2",
    size: "title",
    headingLevel: 2,
    onSave: fn(),
  },
  render: (args) => <Demo {...args} />,
});

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  render: () => (
    <div className="grid max-w-dialog-width-md gap-6">
      <div className="grid gap-2">
        <span className="text-field-label text-muted">
          Page title: at rest, on hover, editing
        </span>
        <InlineEdit
          size="title"
          headingLevel={2}
          editLabel="Rename Pavagada Phase 2"
          label="Project name"
          value="Pavagada Phase 2"
          onSave={fn()}
        />
        <InlineEdit
          size="title"
          editLabel="Rename Pavagada Phase 2 – revised"
          label="New project name"
          value="Pavagada Phase 2 – revised"
          onSave={fn()}
        />
      </div>
      <div className="grid gap-2">
        <span className="text-field-label text-muted">
          In a details list: saving, then saved
        </span>
        <DescriptionList>
          <DescriptionItem>
            <DescriptionTerm>Owner</DescriptionTerm>
            <DescriptionDetails>
              <InlineEdit
                editLabel="Change the owner, Kavya S."
                label="Owner"
                value="Kavya S."
                onSave={fn()}
              />
            </DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>Row pitch</DescriptionTerm>
            <DescriptionDetails>
              <InlineEdit
                editLabel="Change the row pitch, 5.8 m"
                label="Row pitch"
                value="5.8"
                unit="m"
                inputMode="decimal"
                onSave={() => new Promise(() => undefined)}
              >
                5.8 m
              </InlineEdit>
            </DescriptionDetails>
          </DescriptionItem>
          <DescriptionItem>
            <DescriptionTerm>Tilt</DescriptionTerm>
            <DescriptionDetails>
              <Demo
                editLabel="Change the tilt, 18°"
                label="Tilt"
                value="18"
                unit="°"
                inputMode="numeric"
                onSave={fn()}
              >
                18°
              </Demo>
            </DescriptionDetails>
          </DescriptionItem>
        </DescriptionList>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /^Change the row pitch/ }),
    );
    await userEvent.keyboard("6.2{Enter}");
    await userEvent.click(canvas.getByRole("button", { name: /revised$/ }));
    await expect(
      canvas.getByRole("textbox", { name: "New project name" }),
    ).toHaveFocus();
    await expect(canvas.getByText("Saving")).toBeVisible();
    // Nothing is cut while there is room for it.
    const title = canvas.getByText("Pavagada Phase 2");
    await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
  },
});

export const Title = meta.story({
  play: async ({ canvas, args }) => {
    const rest = canvas.getByRole("button");
    await userEvent.tab();
    await expect(rest).toHaveFocus();
    await userEvent.keyboard("{F2}");
    const input = canvas.getByRole("textbox", { name: "Project name" });
    await expect(px(getComputedStyle(input).height)).toBe(token("control-lg"));
    await userEvent.keyboard("Pavagada Phase 4{Enter}");
    await expect(args.onSave).toHaveBeenCalledWith("Pavagada Phase 4");
    const saved = await canvas.findByText("Saved");
    await expect(getComputedStyle(saved).color).toBe(rgb("color-success-text"));
    await waitFor(() =>
      expect(canvas.getByRole("heading", { level: 2 })).toHaveTextContent(
        "Pavagada Phase 4",
      ),
    );
  },
});

/** ×, like Escape, puts the old value back. */
export const Cancelling = meta.story({
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button"));
    await userEvent.keyboard("Something else");
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await expect(args.onSave).not.toHaveBeenCalled();
    await expect(canvas.getByRole("button")).toHaveFocus();
  },
});

export const InAList = meta.story({
  args: {
    size: "md",
    headingLevel: undefined,
    editLabel: "Change the owner, Kavya S.",
    label: "Owner",
    value: "Kavya S.",
  },
});

/** What went wrong, and the field stays open. */
export const WithError = meta.story({
  args: { onSave: () => "Another project has this name. Choose a new one." },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button"));
    await userEvent.keyboard("Pavagada Phase 3{Enter}");
    await expect(await canvas.findByRole("alert")).toBeVisible();
    await expect(canvas.getByRole("textbox")).toBeInvalid();
  },
});

const editing = async ({
  canvas,
}: {
  canvas: { getByRole: (role: string) => HTMLElement };
}) => {
  await userEvent.click(canvas.getByRole("button"));
};
export const Dark = meta.story({
  tags: ["!test"],
  globals: { theme: "dark" },
  play: editing,
});
export const Mobile = meta.story({ globals: atMobile, play: editing });
export const Tablet = meta.story({
  tags: ["!test"],
  globals: atTablet,
  play: editing,
});
export const Desktop = meta.story({
  tags: ["!test"],
  globals: atDesktop,
  play: editing,
});
