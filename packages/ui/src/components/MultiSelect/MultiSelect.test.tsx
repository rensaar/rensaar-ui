import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { touchQuery } from "../../lib/media.ts";
import { setMedia } from "../../../test/media.ts";
import { hydrate, typeEarly } from "../../../test/hydrate.ts";
import { Field } from "../Field/Field.tsx";
import { MultiSelect, type MultiSelectOption } from "./MultiSelect.tsx";

const regions: MultiSelectOption[] = [
  { value: "ka", label: "Karnataka", meta: 42 },
  { value: "rj", label: "Rajasthan", meta: 31 },
  { value: "tn", label: "Tamil Nadu", meta: 18 },
];

describe("MultiSelect with a mouse", () => {
  it("stays on the option it chose once the search is cleared", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        allLabel="All regions"
        onValuesChange={onValuesChange}
      />,
    );
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("raj{ArrowDown}{Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith(["rj"]);
    await user.keyboard("{Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith([]);
  });

  it("keeps every letter, however fast they come", () => {
    // Outside act, as in a browser: the next key doesn't wait for effects.
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", false);
    render(<MultiSelect aria-label="Regions" options={regions} />);
    const input = screen.getByRole<HTMLInputElement>("combobox");
    const type = (value: string) =>
      Reflect.set(HTMLInputElement.prototype, "value", value, input);
    for (const letter of "raj") {
      type(input.value + letter);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    expect(input).toHaveValue("raj");
    vi.unstubAllGlobals();
  });

  it("leaves no text behind, and keeps values it has no option for", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        defaultValues={["ka", "archived"]}
        onValuesChange={onValuesChange}
      />,
    );
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.click(screen.getByRole("option", { name: "Rajasthan 31" }));
    expect(onValuesChange).toHaveBeenLastCalledWith(["ka", "archived", "rj"]);
    await user.keyboard("{ArrowDown}");
    await user.tab();
    expect(input).toHaveValue("");
    await user.click(input);
    await user.keyboard("raj{Escape}");
    await user.tab();
    expect(input).toHaveValue("");
  });

  it("adds choices as removable tags and keeps the list open", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        onValuesChange={onValuesChange}
      />,
    );
    const input = screen.getByRole("combobox", { name: "Regions" });
    await user.click(input);
    expect(screen.getByRole("listbox")).toHaveAttribute(
      "aria-multiselectable",
      "true",
    );
    await user.click(screen.getByRole("option", { name: "Rajasthan 31" }));
    await user.click(screen.getByRole("option", { name: "Karnataka 42" }));
    expect(onValuesChange).toHaveBeenLastCalledWith(["rj", "ka"]);
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(input).toHaveAccessibleDescription("2 selected");
    expect(
      screen.getByRole("option", { name: "Rajasthan 31" }),
    ).toHaveAttribute("aria-selected", "true");
    await user.click(screen.getByRole("button", { name: "Remove Rajasthan" }));
    expect(onValuesChange).toHaveBeenLastCalledWith(["ka"]);
  });

  it("drops a choice when chosen again, and the last one with Backspace", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        defaultValues={["ka", "rj", "tn"]}
        onValuesChange={onValuesChange}
      />,
    );
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Karnataka 42" }));
    expect(onValuesChange).toHaveBeenLastCalledWith(["rj", "tn"]);
    await user.keyboard("{Backspace}");
    expect(onValuesChange).toHaveBeenLastCalledWith(["rj"]);
  });

  it("toggles with Space on an option, and types a space otherwise", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        onValuesChange={onValuesChange}
      />,
    );
    const input = screen.getByRole("combobox");
    await user.type(input, "tamil n");
    expect(input).toHaveValue("tamil n");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.keyboard("{ArrowDown} ");
    expect(onValuesChange).toHaveBeenLastCalledWith(["tn"]);
    await user.keyboard("{Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith([]);
    expect(input).toHaveValue("");
  });

  it("highlights the first match that can be chosen, for Enter to toggle", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        options={[
          { value: "a", label: "Rajkot", disabled: true },
          { value: "b", label: "Rajasthan" },
          { value: "c", label: "Rajnandgaon" },
        ]}
        onValuesChange={onValuesChange}
      />,
    );
    const input = screen.getByRole("combobox");
    const highlighted = () => input.getAttribute("aria-activedescendant");
    await user.type(input, "raj");
    expect(highlighted()).toBe(
      screen.getByRole("option", { name: "Rajasthan" }).id,
    );
    await user.type(input, "n");
    expect(highlighted()).toBe(screen.getByRole("option").id);
    await user.type(input, "x{Enter}");
    expect(highlighted()).toBe("");
    expect(onValuesChange).not.toHaveBeenCalled();
    expect(input).toHaveValue("rajnx");
    await user.type(input, "{Backspace}{Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith(["c"]);
    expect(input).toHaveAttribute("aria-expanded", "true");
  });

  it("chooses everything from its first row, but nothing disabled", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        allLabel="All regions"
        options={[
          ...regions,
          { value: "mh", label: "Maharashtra", disabled: true },
        ]}
        defaultValues={["rj"]}
        onValuesChange={onValuesChange}
      />,
    );
    await user.click(screen.getByRole("combobox"));
    const all = screen.getByRole("option", { name: "All regions 1 of 4" });
    expect(all).toHaveAttribute("aria-selected", "false");
    await user.click(all);
    expect(onValuesChange).toHaveBeenLastCalledWith(["rj", "ka", "tn"]);
    await user.click(
      screen.getByRole("option", { name: "All regions 3 of 4" }),
    );
    expect(onValuesChange).toHaveBeenLastCalledWith([]);
  });

  it("says when nothing matches", async () => {
    const user = userEvent.setup();
    render(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        emptyText="No region matches."
      />,
    );
    await user.type(screen.getByRole("combobox"), "xyz");
    expect(screen.getByText("No region matches.")).toBeInTheDocument();
  });
});

describe("MultiSelect on touch", () => {
  it("says how many and opens a sheet of checkboxes", async () => {
    setMedia(touchQuery);
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <Field label="Regions" help="Where the projects are.">
        <MultiSelect
          options={regions}
          defaultValues={["ka", "tn"]}
          onValuesChange={onValuesChange}
        />
      </Field>,
    );
    const button = screen.getByRole("combobox", { name: "Regions" });
    expect(button).toHaveTextContent("2 selected Karnataka, Tamil Nadu");
    expect(button).toHaveAccessibleDescription("Where the projects are.");
    await user.click(button);
    const sheet = screen.getByRole("dialog", { name: "Regions" });
    await user.click(
      within(sheet).getByRole("checkbox", { name: /Rajasthan/ }),
    );
    expect(onValuesChange).toHaveBeenLastCalledWith(["ka", "tn", "rj"]);
    await user.type(within(sheet).getByRole("searchbox"), "raj");
    expect(within(sheet).getAllByRole("checkbox")).toHaveLength(1);
    await user.click(within(sheet).getByRole("button", { name: "Clear" }));
    expect(onValuesChange).toHaveBeenLastCalledWith([]);
    await user.click(within(sheet).getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(button).toHaveFocus();
  });
});

describe("MultiSelect as a summary", () => {
  it("opens a short list of checkboxes, without a search", async () => {
    const user = userEvent.setup();
    render(
      <MultiSelect
        display="summary"
        size="sm"
        aria-label="Value"
        options={regions}
        defaultValues={["ka", "tn"]}
        countLabel={(n) => `${String(n)} regions`}
      />,
    );
    const button = screen.getByRole("combobox", { name: "Value" });
    expect(button).toHaveTextContent(/^2 regions$/);
    await user.click(button);
    expect(screen.queryByRole("searchbox")).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: /Rajasthan/ }));
    expect(button).toHaveTextContent(/^3 regions$/);
  });

  it("can be required in a form", () => {
    const { container } = render(
      <form>
        <MultiSelect
          display="summary"
          aria-label="V"
          options={regions}
          required
        />
      </form>,
    );
    expect(container.querySelector("form")?.checkValidity()).toBe(false);
  });
});

it("sends one entry per chosen value, in a form", () => {
  render(
    <form aria-label="Test">
      <MultiSelect
        aria-label="Regions"
        name="region"
        options={regions}
        defaultValues={["tn", "ka"]}
      />
    </form>,
  );
  const form = screen.getByRole<HTMLFormElement>("form");
  expect(new FormData(form).getAll("region")).toEqual(["tn", "ka"]);
});

describe("MultiSelect that can add a value", () => {
  it("adds what is typed on Enter, without its outer spaces", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Tags"
        creatable
        options={regions}
        defaultValues={["ka"]}
        onValuesChange={onValuesChange}
      />,
    );
    await user.type(screen.getByRole("combobox"), "  Tender 2027 {Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith(["ka", "Tender 2027"]);
    expect(
      screen.getByRole("button", { name: "Remove Tender 2027" }),
    ).toBeVisible();
    expect(screen.getByRole("combobox")).toHaveValue("");
  });

  it("chooses the option of that name, in any case, rather than add it twice", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Tags"
        creatable
        options={regions}
        onValuesChange={onValuesChange}
      />,
    );
    const input = screen.getByRole("combobox");
    await user.type(input, "tamil nadu{Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith(["tn"]);
    await user.type(input, "Solar{Enter}sOLAR");
    expect(screen.queryByRole("option", { name: /Create/ })).toBeNull();
    await user.keyboard("{Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith(["tn", "Solar"]);
  });

  it("adds one from the sheet too, and lists it there to untick", async () => {
    setMedia(touchQuery);
    const user = userEvent.setup();
    render(<MultiSelect aria-label="Tags" creatable options={regions} />);
    await user.click(screen.getByRole("combobox"));
    await user.type(screen.getByRole("searchbox"), "Solar");
    await user.click(screen.getByRole("button", { name: "Create “Solar”" }));
    await user.click(screen.getByRole("checkbox", { name: "Solar" }));
    expect(screen.queryByRole("checkbox", { name: "Solar" })).toBeNull();
  });
});

describe("MultiSelect with a limit", () => {
  it("offers no more at the limit, says so, and opens up when one goes", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Regions"
        max={2}
        creatable
        options={regions}
        defaultValues={["ka"]}
        onValuesChange={onValuesChange}
      />,
    );
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.click(screen.getByRole("option", { name: "Rajasthan 31" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "You can choose up to 2. Remove one to choose another.",
    );
    expect(input).toHaveAccessibleDescription("2 of 2");
    await user.type(input, "tamil{ArrowDown}{Enter}");
    await user.clear(input);
    await user.type(input, "Solar{Enter}");
    expect(onValuesChange).toHaveBeenCalledOnce();
    await user.clear(input);
    await user.click(screen.getByRole("option", { name: "Rajasthan 31" }));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await user.click(screen.getByRole("option", { name: "Tamil Nadu 18" }));
    expect(onValuesChange).toHaveBeenLastCalledWith(["ka", "tn"]);
  });
});

describe("MultiSelect that searches a server", () => {
  const people: Record<string, MultiSelectOption[]> = {
    ra: [
      { value: "1", label: "Rahul Menon" },
      { value: "2", label: "Rajiv Nair" },
    ],
    raj: [{ value: "2", label: "Rajiv Nair" }],
    zzz: [],
  };
  const names = () => screen.queryAllByRole("option").map((o) => o.textContent);
  const wait = (ms: number) =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(ms);
    });
  const setup = () =>
    userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
  beforeEach(() => {
    vi.useFakeTimers();
    // Testing Library moves fake timers on by itself only when it sees Jest.
    vi.stubGlobal("jest", {
      advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("asks from two letters on, once typing stops, and keeps the last results meanwhile", async () => {
    const user = setup();
    const load = vi.fn((q: string) => Promise.resolve(people[q] ?? []));
    render(<MultiSelect aria-label="Team" options={[]} loadOptions={load} />);
    const input = screen.getByRole("combobox");
    await user.type(input, "r");
    await wait(1000);
    expect(load).not.toHaveBeenCalled();
    expect(input).toHaveAttribute("aria-expanded", "false");
    await user.type(input, "a");
    await wait(249);
    expect(load).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("Searching…");
    expect(input).toHaveAttribute("aria-busy", "true");
    await wait(1);
    expect(names()).toEqual(["Rahul Menon ", "Rajiv Nair "]);
    await user.type(input, "j");
    expect(names()).toEqual(["Rahul Menon ", "Rajiv Nair "]);
    await wait(250);
    expect(names()).toEqual(["Rajiv Nair "]);
    expect(input).not.toHaveAttribute("aria-busy");
  });

  it("ignores an answer that comes after a newer search", async () => {
    const user = setup();
    const signals: AbortSignal[] = [];
    const load = vi.fn((q: string, { signal }: { signal: AbortSignal }) => {
      signals.push(signal);
      return new Promise<MultiSelectOption[]>((resolve) => {
        setTimeout(
          () => {
            resolve(people[q] ?? []);
          },
          q === "ra" ? 1000 : 10,
        );
      });
    });
    render(<MultiSelect aria-label="Team" options={[]} loadOptions={load} />);
    const input = screen.getByRole("combobox");
    await user.type(input, "ra");
    await wait(250);
    await user.type(input, "j");
    expect(signals[0]?.aborted).toBe(true);
    await wait(2000);
    expect(names()).toEqual(["Rajiv Nair "]);
  });

  it("keeps a choice that a later search doesn't find", async () => {
    const user = setup();
    render(
      <MultiSelect
        aria-label="Team"
        options={[]}
        loadOptions={(q) => Promise.resolve(people[q] ?? [])}
      />,
    );
    const input = screen.getByRole("combobox");
    await user.type(input, "ra");
    await wait(250);
    await user.click(screen.getByRole("option", { name: "Rahul Menon" }));
    await user.type(input, "raj");
    await wait(250);
    expect(names()).toEqual(["Rajiv Nair "]);
    expect(
      screen.getByRole("button", { name: "Remove Rahul Menon" }),
    ).toBeVisible();
  });

  it("says it failed, and Enter searches again for the same text", async () => {
    const user = setup();
    const load = vi
      .fn((q: string) => Promise.resolve(people[q] ?? []))
      .mockRejectedValueOnce(new Error("offline"));
    render(
      <MultiSelect
        aria-label="Team"
        options={[]}
        loadOptions={load}
        errorText="Couldn't load people."
      />,
    );
    const input = screen.getByRole("combobox");
    await user.type(input, "ra");
    await wait(250);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Couldn't load people.",
    );
    await user.keyboard("{Enter}");
    expect(input).toHaveValue("ra");
    await wait(250);
    expect(names()).toEqual(["Rahul Menon ", "Rajiv Nair "]);
  });

  it("offers to add a value only once the server doesn't know it", async () => {
    const user = setup();
    const onValuesChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Team"
        creatable
        options={[]}
        loadOptions={(q) => Promise.resolve(people[q] ?? [])}
        onValuesChange={onValuesChange}
      />,
    );
    await user.type(screen.getByRole("combobox"), "zzz{Enter}");
    expect(onValuesChange).not.toHaveBeenCalled();
    await wait(250);
    await user.keyboard("{Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith(["zzz"]);
  });
});

describe("MultiSelect, before React runs the page", () => {
  const input = () => screen.getByRole<HTMLInputElement>("combobox");

  it("searches for what was typed", async () => {
    const user = userEvent.setup();
    const onValuesChange = vi.fn();
    await hydrate(
      <MultiSelect
        aria-label="Regions"
        options={regions}
        onValuesChange={onValuesChange}
      />,
      () => {
        typeEarly(input(), "raj");
      },
    );
    expect(input()).toHaveValue("raj");
    await user.keyboard("{Enter}");
    expect(onValuesChange).toHaveBeenCalledExactlyOnceWith(["rj"]);
  });

  it("leaves no text behind when the person has already left", async () => {
    await hydrate(
      <MultiSelect aria-label="Regions" options={regions} />,
      () => {
        typeEarly(input(), "raj");
        input().blur();
      },
    );
    expect(input()).toHaveValue("");
    expect(input()).toHaveAttribute("aria-expanded", "false");
  });
});
