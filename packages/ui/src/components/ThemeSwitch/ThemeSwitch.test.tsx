import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "../ThemeProvider/ThemeProvider.tsx";
import { THEME_STORAGE_KEY } from "../ThemeProvider/theme-script.ts";
import { ThemeSwitch } from "./ThemeSwitch.tsx";

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ThemeSwitch", () => {
  it("offers System, Light and Dark in that order, named for screen readers", () => {
    render(
      <ThemeProvider>
        <ThemeSwitch />
      </ThemeProvider>,
    );
    const group = screen.getByRole("radiogroup", { name: "Theme" });
    expect(group).toBeInTheDocument();
    const radios = screen.getAllByRole("radio");
    expect(radios.map((r) => r.getAttribute("value"))).toEqual([
      "system",
      "light",
      "dark",
    ]);
    expect(screen.getByRole("radio", { name: "System" })).toBeChecked();
  });

  it("hides the group's label and each word on screen when icons alone", () => {
    render(
      <ThemeProvider>
        <ThemeSwitch />
      </ThemeProvider>,
    );
    expect(screen.getByText("Theme")).toHaveClass("sr-only");
    expect(screen.getByText("Dark")).toHaveClass("sr-only");
  });

  it("shows the label and words with display=label", () => {
    render(
      <ThemeProvider>
        <ThemeSwitch display="label" />
      </ThemeProvider>,
    );
    expect(screen.getByText("Theme")).not.toHaveClass("sr-only");
    expect(screen.getByRole("radio", { name: "Dark" })).toBeInTheDocument();
    expect(screen.queryByText("Dark", { selector: ".sr-only" })).toBeNull();
  });

  it("sets the theme and stores the choice", async () => {
    render(
      <ThemeProvider>
        <ThemeSwitch />
      </ThemeProvider>,
    );
    await userEvent.click(screen.getByRole("radio", { name: "Dark" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
  });

  it("shows a stored choice once the page has loaded", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    render(
      <ThemeProvider>
        <ThemeSwitch />
      </ThemeProvider>,
    );
    expect(screen.getByRole("radio", { name: "Light" })).toBeChecked();
  });

  it("takes words in another language", () => {
    render(
      <ThemeProvider>
        <ThemeSwitch
          label="थीम"
          labels={{ system: "सिस्टम", light: "हल्का", dark: "गहरा" }}
        />
      </ThemeProvider>,
    );
    expect(screen.getByRole("radiogroup", { name: "थीम" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "गहरा" })).toBeInTheDocument();
  });
});
