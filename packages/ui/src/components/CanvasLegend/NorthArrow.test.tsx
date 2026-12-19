import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { NorthArrow } from "./NorthArrow.tsx";

it("is named in the app's words, for the way the view is turned", () => {
  const words = { northUpLabel: "Norden ist oben", turnLabel: "Einnorden" };
  const { rerender } = render(
    <NorthArrow bearing={360} onReset={() => undefined} {...words} />,
  );
  expect(screen.getByRole("button", { name: "Norden ist oben" })).toBeVisible();

  rerender(<NorthArrow bearing={30} onReset={() => undefined} {...words} />);
  expect(screen.getByRole("button", { name: "Einnorden" })).toBeVisible();
});
