import { CheckboxMark } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, settled } from "../checks";

const meta = preview.meta({
  title: "Components/Forms/CheckboxMark",
  component: CheckboxMark,
  args: { checked: true },
});

const row =
  "flex min-h-option-height items-center gap-3 rounded-xs px-2 text-md text-default data-active:bg-state-hover aria-disabled:text-disabled";

/** The approved CheckboxMark card, rebuilt from the component. */
export const Card = meta.story({
  render: () => (
    <div className="flex flex-wrap items-start gap-8">
      <div className="flex items-center gap-4">
        <CheckboxMark checked={false} />
        <CheckboxMark checked />
        <CheckboxMark checked={false} indeterminate />
        <CheckboxMark checked={false} disabled />
        <CheckboxMark checked disabled />
        <CheckboxMark checked={false} invalid />
      </div>
      <div
        role="listbox"
        aria-multiselectable="true"
        aria-label="Regions"
        tabIndex={0}
        className="w-full max-w-popover-width"
      >
        <div role="option" aria-selected="true" className={row}>
          <CheckboxMark checked />
          Karnataka
        </div>
        <div role="option" aria-selected="false" data-active="" className={row}>
          <CheckboxMark checked={false} />
          Rajasthan
        </div>
        <div
          role="option"
          aria-selected="false"
          aria-disabled="true"
          className={row}
        >
          <CheckboxMark checked={false} disabled />
          Kerala
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await settled();
    const box = canvas
      .getByRole("option", { name: "Rajasthan" })
      .querySelector("span");
    if (!box) throw new Error("no mark");
    await expect(getComputedStyle(box).borderTopColor).toBe(
      rgb("color-text-muted"),
    );
  },
});
