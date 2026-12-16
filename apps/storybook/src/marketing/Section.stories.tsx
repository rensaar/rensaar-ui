import { Reveal, Section, SectionHead } from "@rensaar/ui/marketing";
import { expect, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { atMobile } from "../components/viewports";

const head = {
  eyebrow: "How it works",
  title: "From a boundary to a bill of quantities",
  lead: "Three steps, each checked against the last.",
};

const meta = preview.meta({
  title: "Marketing/Section",
  component: Section,
  parameters: { bleed: true },
  args: { tone: "default" },
  render: (args) => (
    <Section {...args}>
      <SectionHead {...head} inverse={args.tone === "inverse"} />
      <p>Your own content.</p>
    </Section>
  ),
});

export const Default = meta.story({});
export const Subtle = meta.story({ args: { tone: "subtle" } });
export const Inverse = meta.story({ args: { tone: "inverse" } });
export const Centred = meta.story({
  render: (args) => (
    <Section {...args}>
      <SectionHead {...head} align="center" />
    </Section>
  ),
});
export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });

/** Content fades up the first time it scrolls into view. */
export const Revealed = meta.story({
  render: () => (
    <>
      {["Boundary", "Layout", "Quantities"].map((step) => (
        <Section key={step} className="min-h-dvh">
          <Reveal data-testid={step}>
            <SectionHead title={step} />
          </Reveal>
        </Section>
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("Boundary").dataset.state).toBe("shown");
    const last = canvas.getByTestId("Quantities");
    await waitFor(async () => {
      await expect(last.dataset.state).toBe("waiting");
    });
    last.scrollIntoView({ behavior: "instant" });
    await waitFor(async () => {
      await expect(last.dataset.state).toBe("arriving");
      await expect(getComputedStyle(last).opacity).toBe("1");
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  },
});
