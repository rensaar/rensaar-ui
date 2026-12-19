import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Crosshair } from "lucide-react";
import { expect, it, vi } from "vitest";
import { ToolButton } from "./ToolButton.tsx";

it("keeps focus but does nothing while disabled", async () => {
  const onClick = vi.fn();
  render(
    <ToolButton icon={Crosshair} label="Centre" disabled onClick={onClick} />,
  );
  await userEvent.tab();
  const button = screen.getByRole("button", { name: "Centre" });
  expect(button).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await userEvent.click(button);
  expect(onClick).not.toHaveBeenCalled();
});
