import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert } from "./Alert.tsx";

describe("Alert", () => {
  it("works without a title", () => {
    render(<Alert role="alert">Fix the amount.</Alert>);
    expect(screen.getByRole("alert")).toHaveTextContent("Fix the amount.");
  });
});
