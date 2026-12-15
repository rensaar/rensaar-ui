import { render, screen } from "@testing-library/react";
import { PenTool } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Logo } from "../BrandMark/BrandMark.tsx";
import { AuthPanel } from "./AuthPanel.tsx";
import { AuthShell } from "./AuthShell.tsx";

describe("AuthShell", () => {
  it("holds the form in the page's main part, and brings no title", () => {
    render(
      <AuthShell
        logo={<Logo name="SolarLayout" />}
        help={<a href="/help">Help</a>}
        legal="© 2026 Rensaar Private Limited"
        links={<a href="/privacy">Privacy</a>}
        panel={
          <AuthPanel
            product="SolarLayout"
            statement="From a boundary to a layout."
            points={[{ icon: PenTool, title: "Layout", text: "In a minute." }]}
            byline="SolarLayout · by Rensaar"
          />
        }
      >
        <form aria-label="Sign in" />
      </AuthShell>,
    );
    expect(screen.getByRole("main")).toContainElement(
      screen.getByRole("form", { name: "Sign in" }),
    );
    expect(screen.queryByRole("heading")).toBeNull();
    const panel = screen.getByRole("complementary", {
      name: "About SolarLayout",
    });
    expect(panel).toHaveTextContent("From a boundary to a layout.");
    expect(screen.getByRole("main")).not.toContainElement(panel);
  });

  it("is one column without a panel", () => {
    const { container } = render(
      <AuthShell logo="SolarLayout">Form</AuthShell>,
    );
    expect(container.firstElementChild).not.toHaveClass("desktop:grid-cols-2");
  });
});
