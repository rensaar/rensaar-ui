import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider, ToastViewport } from "../Toast/Toast.tsx";
import {
  ConnectionBanner,
  type ConnectionBannerProps,
} from "./ConnectionBanner.tsx";
import { useOnline } from "./use-online.ts";

const onRetry = vi.fn();
const page = (props: Partial<ConnectionBannerProps>) => (
  <ToastProvider>
    <ConnectionBanner offline onRetry={onRetry} {...props}>
      Changes won&apos;t save.
    </ConnectionBanner>
    <ToastViewport />
  </ToastProvider>
);
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

describe("ConnectionBanner", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    onRetry.mockReset();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("waits 2 seconds, so that a blip shows nothing", async () => {
    const { rerender } = render(page({}));
    await wait(1900);
    expect(screen.queryByText("You're offline")).toBeNull();
    rerender(page({ offline: false }));
    await wait(5000);
    expect(screen.queryByText("You're offline")).toBeNull();
    expect(screen.queryByText("Back online")).toBeNull();
  });

  it("says so, retries, and confirms when it is over", async () => {
    const { rerender } = render(page({}));
    await wait(2000);
    expect(screen.getByText("You're offline").closest("[role]")).toHaveRole(
      "status",
    );
    fireEvent.click(screen.getByRole("button", { name: "Retry now" }));
    await wait(0);
    expect(onRetry).toHaveBeenCalledTimes(1);
    rerender(page({ offline: false }));
    await wait(0);
    expect(screen.queryByText("You're offline")).toBeNull();
    expect(screen.getByText("Back online")).toBeVisible();
  });

  it("is an alert with a count while changes are unsaved", async () => {
    const { rerender } = render(page({ offline: false, unsaved: 2 }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "2 changes aren't saved",
    );
    rerender(page({ offline: false, unsaved: 1 }));
    expect(screen.getByRole("alert")).toHaveTextContent("1 change isn't saved");
    rerender(page({ offline: false, unsaved: 0 }));
    await wait(0);
    expect(screen.queryByRole("alert")).toBeNull();
    // The connection never went, so it isn't back.
    expect(screen.queryByText("Back online")).toBeNull();
  });

  it("confirms after unsaved changes from a lost connection are saved", async () => {
    const { rerender } = render(page({}));
    await wait(2000);
    rerender(page({ offline: false, unsaved: 1 }));
    await wait(0);
    rerender(page({ offline: false, unsaved: 0 }));
    await wait(0);
    expect(screen.getByText("Back online")).toBeVisible();
  });

  it("gives up on a try that never ends, and tries again", async () => {
    onRetry.mockReturnValue(new Promise(() => undefined));
    render(page({}));
    await wait(2000);
    await wait(2000);
    expect(onRetry).toHaveBeenCalledTimes(1);
    await wait(30_000);
    fireEvent.click(screen.getByRole("button", { name: "Retry now" }));
    expect(onRetry).toHaveBeenCalledTimes(2);
  });
});

describe("useOnline", () => {
  it("follows the browser", () => {
    const Probe = () => <p>{useOnline() ? "on" : "off"}</p>;
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    render(<Probe />);
    expect(screen.getByText("on")).toBeVisible();
    online.mockReturnValue(false);
    act(() => {
      window.dispatchEvent(new Event("offline"));
    });
    expect(screen.getByText("off")).toBeVisible();
    online.mockRestore();
  });
});
