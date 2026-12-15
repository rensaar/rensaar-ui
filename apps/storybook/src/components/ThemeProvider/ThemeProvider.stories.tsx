import { Text, ThemeProvider, useTheme } from "@rensaar/ui";
import { expect, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";

const meta = preview.meta({
  title: "Components/Theme provider",
  component: ThemeProvider,
});

const choices = ["light", "dark", "system"] as const;

function ThemeChooser() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <fieldset className="flex flex-col gap-2 rounded-md border border-default p-4">
      <legend className="px-1 text-field-label text-strong">Theme</legend>
      {choices.map((c) => (
        <label key={c} className="flex min-h-touch items-center gap-2">
          <input
            type="radio"
            name="theme"
            value={c}
            checked={theme === c}
            onChange={() => {
              setTheme(c);
            }}
            className="accent-brand"
          />
          {c}
        </label>
      ))}
      <Text variant="sm" tone="muted" role="status">
        Painted: {resolvedTheme}
      </Text>
    </fieldset>
  );
}

export const Default = meta.story({
  render: () => (
    <ThemeProvider defaultTheme="light" storageKey="rensaar-theme-story">
      <ThemeChooser />
    </ThemeProvider>
  ),
  play: async ({ canvas, userEvent, globals }) => {
    const start = globals.theme === "dark" ? "dark" : "light";
    await userEvent.click(canvas.getByRole("radio", { name: "dark" }));
    await waitFor(() =>
      expect(document.documentElement.dataset.theme).toBe("dark"),
    );
    await expect(canvas.getByRole("status")).toHaveTextContent("Painted: dark");
    // Leave the page in the theme this test project runs in.
    await userEvent.click(canvas.getByRole("radio", { name: start }));
    await waitFor(() =>
      expect(document.documentElement.dataset.theme).toBe(start),
    );
    localStorage.removeItem("rensaar-theme-story");
  },
});
