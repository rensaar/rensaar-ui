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
  it("has a dismiss button", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderToast(
      <Toast tone="success" open onOpenChange={onOpenChange}>
        Invoice created.
      </Toast>,
    );
    expect(screen.getByText("Invoice created.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
