import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider, useTheme } from "./ThemeProvider.tsx";
import { THEME_STORAGE_KEY, themeScript } from "./theme-script.ts";

let systemDark = false;
const listeners = new Set<() => void>();

beforeEach(() => {
  systemDark = false;
  listeners.clear();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      get matches() {
        return query.includes("dark") && systemDark;
      },
      media: query,
      addEventListener: (_: string, cb: () => void) => {
        listeners.add(cb);
      },
      removeEventListener: (_: string, cb: () => void) => {
        listeners.delete(cb);
      },
    })),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function Probe() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <>
      <output>
        {theme}/{resolvedTheme}
      </output>
      <button
        type="button"
        onClick={() => {
          setTheme("dark");
        }}
      >
        Dark
      </button>
      <button
        type="button"
        onClick={() => {
          setTheme("system");
        }}
      >
        System
      </button>
    </>
  );
}

describe("ThemeProvider", () => {
  it("follows the device by default and writes data-theme", () => {
    systemDark = true;
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("system/dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("reacts when the device switches", () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(document.documentElement.dataset.theme).toBe("light");
    act(() => {
      systemDark = true;
      for (const cb of listeners) cb();
    });
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("stores the user's choice and restores it", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Dark" }));
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    unmount();

    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("dark/dark");
  });

  it("ignores a stored value it does not know", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "sepia");
    render(
      <ThemeProvider defaultTheme="light">
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("light/light");
  });

  it("useTheme outside a provider says what is wrong", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<Probe />)).toThrow(/inside a <ThemeProvider>/);
  });
});

describe("themeScript", () => {
  const run = (src: string) => {
    // eslint-disable-next-line @typescript-eslint/no-implied-eval -- runs the generated inline script exactly as a browser would
    const script = new Function(src) as () => void;
    script();
  };

  it("applies a stored choice before React runs", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    run(themeScript());
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("falls back to the device setting", () => {
    systemDark = true;
    run(themeScript());
    expect(document.documentElement.dataset.theme).toBe("dark");
    systemDark = false;
    localStorage.setItem(THEME_STORAGE_KEY, "system");
    run(themeScript());
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("uses a custom key safely quoted", () => {
    localStorage.setItem('my"key', "dark");
    run(themeScript('my"key'));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
