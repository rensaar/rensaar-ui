import type { SyntheticEvent } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FormSection } from "./FormSection.tsx";

const words = {
  message: "Unsaved changes",
  discardLabel: "Discard",
  saveLabel: "Save changes",
};

describe("FormSection's save footer", () => {
  it("tells the app to save or to discard", async () => {
    const onSave = vi.fn();
    const onDiscard = vi.fn();
    render(
      <FormSection
        card
        title="Workspace details"
        save={{ ...words, unsaved: true, onSave, onDiscard }}
      >
        <input aria-label="Company name" />
      </FormSection>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(onDiscard).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(onSave).toHaveBeenCalledOnce();
  });

  it("submits the section's form, which the button sits outside of", async () => {
    const onSubmit = vi.fn((event: SyntheticEvent) => {
      event.preventDefault();
    });
    render(
      <FormSection
        card
        title="Workspace details"
        save={{ ...words, unsaved: true, form: "details", onDiscard: vi.fn() }}
      >
        <form id="details" onSubmit={onSubmit}>
          <input aria-label="Company name" />
        </form>
      </FormSection>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("can't save twice or discard while it saves", async () => {
    const onSave = vi.fn();
    render(
      <FormSection
        card
        title="Workspace details"
        save={{
          ...words,
          unsaved: true,
          saving: true,
          onSave,
          onDiscard: vi.fn(),
        }}
      >
        <input aria-label="Company name" />
      </FormSection>,
    );
    const save = screen.getByRole("button", { name: "Save changes" });
    save.focus();
    await userEvent.keyboard("{Enter}");
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Discard" })).toBeDisabled();
  });
});
