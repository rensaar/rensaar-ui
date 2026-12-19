import { RemoveButton } from "@rensaar/ui";
import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { token } from "../checks";

const meta = preview.meta({
  title: "Components/Forms/RemoveButton",
  component: RemoveButton,
  args: { "aria-label": "Remove Karnataka", onClick: fn() },
});

/** The approved RemoveButton card, rebuilt from the component. */
export const Card = meta.story({
  render: (args) => (
    <div className="flex flex-wrap items-center gap-8">
      <span className="inline-flex h-tag-height items-center gap-1 rounded-xs bg-muted pr-0.5 pl-2 text-sm text-strong">
        Karnataka
        <RemoveButton {...args} />
      </span>
      <span className="inline-flex h-control-sm items-center gap-1 overflow-clip rounded-full bg-surface-raised pl-3 text-sm text-default shadow-button-secondary">
        Status is <b className="font-medium text-strong">Exported</b>
        <RemoveButton
          aria-label="Remove filter: Status is Exported"
          className="mr-1 focus-visible:focus-inside"
        />
      </span>
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Remove Karnataka" });
    const r = button.getBoundingClientRect();
    await expect(r.width).toBe(token("icon-lg"));
    // Drawn small, it still takes a click just outside its edge.
    await expect(
      document.elementFromPoint(r.x + r.width / 2, r.bottom + 1),
    ).toBe(button);
  },
});
