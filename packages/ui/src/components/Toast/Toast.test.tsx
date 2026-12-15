import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Toast, ToastProvider, ToastViewport } from "./Toast.tsx";

const renderToast = (ui: React.ReactNode) =>
  render(
    <ToastProvider>
      {ui}
      <ToastViewport />
    </ToastProvider>,
  );

describe("Toast", () => {
  it("is a floating sheet with its status icon and a dismiss button", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderToast(
      <Toast tone="success" open onOpenChange={onOpenChange}>
        Invoice created.
      </Toast>,
    );
    const text = screen.getByText("Invoice created.");
    const toast = text.closest("li");
    expect(toast).toHaveClass(
      "bg-surface-overlay",
      "border-default",
      "shadow-lg",
    );
    expect(toast?.querySelector("svg")).toHaveClass("text-success");
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("an error is announced at once", () => {
    renderToast(
      <Toast tone="danger" open>
        Couldn’t reach the server.
      </Toast>,
    );
    const toast = screen.getByText("Couldn’t reach the server.").closest("li");
    expect(toast).toHaveClass("text-default");
    expect(toast?.querySelector("svg")).toHaveClass("text-danger");
  });
});
