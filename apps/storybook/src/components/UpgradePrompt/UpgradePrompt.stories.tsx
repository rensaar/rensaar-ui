import { component } from "@rensaar/tokens";
import { useState } from "react";
import { Route, Send } from "lucide-react";
import { Button, Icon, UpgradeDialog, UpgradePrompt } from "@rensaar/ui";
import { expect, fn, screen, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { settled } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/Upgrade prompt",
  component: UpgradePrompt,
  subcomponents: { UpgradeDialog },
  args: {
    icon: Route,
    title: "Route cables with Pro",
    plan: "Pro",
    children:
      "Draw DC and AC cable routes, size them, and add them to the bill of quantities. Your Starter plan includes layouts and exports.",
    actions: (
      <>
        <Button>Compare plans</Button>
        <Button variant="primary">Upgrade to Pro</Button>
      </>
    ),
  },
});

const askAdmin = (
  <UpgradePrompt
    icon={Route}
    title="Route cables with Pro"
    plan="Pro"
    actions={
      <Button>
        <Icon icon={Send} />
        Ask Kavya to upgrade
      </Button>
    }
  >
    Your workspace is on Starter. Only an admin can change the plan.
  </UpgradePrompt>
);

/** The approved card's two prompts: for an admin, and for a member. */
export const Card = meta.story({
  render: (args) => (
    <div className="flex flex-col gap-6">
      <UpgradePrompt {...args} />
      {askAdmin}
    </div>
  ),
});

/** Someone who can't change the plan gets one button, which asks an admin. */
export const ForAMember = meta.story({ render: () => askAdmin });

/** The approved card's dialog, for a locked action chosen from a menu. */
export const AsDialog = meta.story({
  parameters: {
    docs: { story: { inline: false, height: component["dialog-width-md"] } },
  },
  render: function Demo() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button
          onClick={() => {
            setOpen(true);
          }}
        >
          Route cables
        </Button>
        <UpgradeDialog
          open={open}
          onOpenChange={setOpen}
          title="Upgrade to Pro to route cables"
          benefits={[
            "Strings, cables and bill of quantities",
            "BESS and substation layouts",
            "Unlimited capacity per project",
          ]}
          price="₹ 9,800"
          priceNote="per seat / month · 3 seats in this workspace"
          upgradeLabel="Upgrade to Pro"
          onUpgrade={fn()}
        />
      </>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Route cables" }));
    await settled();
    await expect(
      await screen.findByRole("dialog", {
        name: "Upgrade to Pro to route cables",
      }),
    ).toBeVisible();
  },
});

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
/** The icon goes on top, and the buttons share the width. */
export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
