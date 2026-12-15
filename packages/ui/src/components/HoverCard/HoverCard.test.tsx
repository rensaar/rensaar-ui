import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import {
  HoverCard,
  HoverCardContent,
  HoverCardHeader,
  HoverCardTrigger,
} from "./HoverCard.tsx";

it("previews a link when it is hovered, and leaves the link a link", async () => {
  const user = userEvent.setup();
  render(
    <HoverCard openDelay={0}>
      <HoverCardTrigger href="/people/kavya">Kavya S.</HoverCardTrigger>
      <HoverCardContent>
        <HoverCardHeader
          avatar={null}
          name="Kavya Shetty"
          context="Senior designer"
        />
      </HoverCardContent>
    </HoverCard>,
  );
  const link = screen.getByRole("link", { name: "Kavya S." });
  expect(link).toHaveAttribute("href", "/people/kavya");
  expect(screen.queryByText("Senior designer")).toBeNull();
  await user.hover(link);
  expect(await screen.findByText("Senior designer")).toBeInTheDocument();
});
