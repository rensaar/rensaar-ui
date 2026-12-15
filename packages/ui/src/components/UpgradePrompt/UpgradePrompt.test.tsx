import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button.tsx";
import { UpgradeDialog } from "./UpgradeDialog.tsx";
import { UpgradePrompt } from "./UpgradePrompt.tsx";

describe("UpgradePrompt", () => {
  it("names the feature and the plan, with the app's actions", () => {
    render(
      <UpgradePrompt
        icon={Route}
        title="Route cables with Pro"
        plan="Pro"
        actions={<Button variant="primary">Upgrade to Pro</Button>}
      >
        Draw cable routes.
      </UpgradePrompt>,
    );
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Route cables with Pro Pro",
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Upgrade to Pro" }),
    ).toBeVisible();
  });
});

describe("UpgradeDialog", () => {
  it("lists the benefits and the price, and can be put off", async () => {
    const onOpenChange = vi.fn();
    const onUpgrade = vi.fn();
    render(
      <UpgradeDialog
        open
        onOpenChange={onOpenChange}
        title="Upgrade to Pro to route cables"
        benefits={["Strings", "BESS", "Unlimited capacity"]}
        price="₹ 9,800"
        priceNote="per seat / month"
        upgradeLabel="Upgrade to Pro"
        onUpgrade={onUpgrade}
      />,
    );
    const dialog = screen.getByRole("dialog", {
      name: "Upgrade to Pro to route cables",
    });
    expect(dialog).toHaveAccessibleDescription("₹ 9,800 per seat / month");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    await userEvent.click(
      screen.getByRole("button", { name: "Upgrade to Pro" }),
    );
    expect(onUpgrade).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: "Not now" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
