import { Accordion, AccordionItem } from "@rensaar/ui";
import { expect, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const layout = (
  <>
    <AccordionItem value="site" title="Site and boundary" summary="212.4 acres">
      <p>
        Boundary from <strong>pavagada-boundary.kmz</strong>, 212.4 acres, 10 m
        setback on every side. One exclusion zone (pond, 3.1 acres).
      </p>
    </AccordionItem>
    <AccordionItem
      value="modules"
      title="Modules and mounting"
      summary="Bifacial 545 Wp · 2P×28"
    >
      <p>Fixed tilt at 18°, two in portrait, 28 to a table.</p>
    </AccordionItem>
    <AccordionItem
      value="electrical"
      title="Electrical"
      summary="4 inverters · 1.24 DC/AC"
    >
      <p>Four central inverters of 3.125 MW, each with its own transformer.</p>
    </AccordionItem>
    <AccordionItem
      value="cables"
      title="Cables"
      summary="Available after the layout run"
      disabled
    >
      <p>Nothing yet.</p>
    </AccordionItem>
  </>
);

const questions = (
  <>
    <AccordionItem
      value="files"
      title="Which file types can I upload for a boundary?"
    >
      <p>
        KML, KMZ and DXF, up to 25 MB. For a DXF, put the boundary on its own
        layer and tell us its units.
      </p>
    </AccordionItem>
    <AccordionItem value="two" title="Can two people edit a layout at once?">
      <p>One person edits at a time. Others can watch and comment.</p>
    </AccordionItem>
    <AccordionItem value="ratio" title="How is the DC/AC ratio calculated?">
      <p>The modules’ total capacity, divided by the inverters’.</p>
    </AccordionItem>
  </>
);

const meta = preview.meta({
  title: "Components/Accordion",
  component: Accordion,
  subcomponents: { AccordionItem },
  args: { defaultValue: ["site"], children: layout },
  render: (args) => (
    <div className="max-w-dialog-width-sm">
      <Accordion {...args} />
    </div>
  ),
});

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  render: () => (
    <div className="grid items-start gap-8 tablet:grid-cols-2">
      <Accordion defaultValue={["site"]}>{layout}</Accordion>
      <div className="grid gap-2">
        <span className="text-field-label text-muted">
          Flush, for help and FAQs
        </span>
        <Accordion flush defaultValue={["files"]}>
          {questions}
        </Accordion>
      </div>
    </div>
  ),
});

/** Opening one leaves the others as they were. */
export const Several = meta.story({
  play: async ({ canvas }) => {
    const electrical = canvas.getByRole("button", { name: /^Electrical/ });
    await expect(
      electrical.getBoundingClientRect().height,
    ).toBeGreaterThanOrEqual(token("control-xl"));
    await userEvent.click(electrical);
    await expect(electrical).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("button", { name: /^Site/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  },
});

export const Flush = meta.story({
  args: { flush: true, defaultValue: ["files"], children: questions },
});

/** It can be reached, so that its reason is read out, but not opened. */
export const Disabled = meta.story({
  play: async ({ canvas }) => {
    const cables = canvas.getByRole("button", { name: /^Cables/ });
    await expect(getComputedStyle(cables).color).toBe(
      rgb("color-text-disabled"),
    );
    cables.focus();
    await userEvent.keyboard("{Enter}");
    await expect(cables).toHaveAttribute("aria-expanded", "false");
  },
});

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
