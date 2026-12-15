import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button.tsx";
import { NoResultsArt } from "../Illustrations/Illustrations.tsx";
import { OfflinePage } from "./OfflinePage.tsx";
import { SystemPage } from "./SystemPage.tsx";

describe("SystemPage", () => {
  it("says what happened under its code, with actions, facts and links", () => {
    render(
      <SystemPage
        art={<NoResultsArt />}
        code="404"
        title="This page isn't on the map"
        actions={<Button variant="primary">Go to projects</Button>}
        meta="Reference 7f3c-91ad"
        links={<a href="/help">Help centre</a>}
      >
        The link may be old.
      </SystemPage>,
    );
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "This page isn't on the map",
      }),
    ).toBeVisible();
    expect(screen.getByText("404")).toHaveClass("font-mono");
    expect(screen.getByText("Reference 7f3c-91ad")).toBeVisible();
    expect(screen.getByRole("link")).toBeVisible();
  });
});

describe("OfflinePage", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  const wait = (seconds: number) =>
    act(() => vi.advanceTimersByTimeAsync(seconds * 1000));

  it("tries again after 2, 4 and 8 seconds, then every 30", async () => {
    const onRetry = vi.fn().mockRejectedValue(new Error("offline"));
    render(<OfflinePage onRetry={onRetry}>It needs a connection.</OfflinePage>);
    let tries = 0;
    for (const seconds of [2, 4, 8, 30, 30]) {
      await wait(seconds - 1);
      expect(onRetry).toHaveBeenCalledTimes(tries);
      await wait(1);
      tries += 1;
      expect(onRetry).toHaveBeenCalledTimes(tries);
    }
  });

  it("counts down, and reads out each wait only once", async () => {
    render(<OfflinePage onRetry={vi.fn()}>It needs one.</OfflinePage>);
    const [read, seen] = screen.getByRole("status").children;
    expect(seen).toHaveTextContent("Trying again in 2 s");
    await wait(1);
    expect(seen).toHaveTextContent("Trying again in 1 s");
    expect(read).toHaveTextContent("Trying again in 2 s");
  });

  it("tries at once from the button, and when the network is back", async () => {
    const onRetry = vi.fn();
    render(<OfflinePage onRetry={onRetry}>It needs one.</OfflinePage>);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await wait(0);
    expect(onRetry).toHaveBeenCalledTimes(1);
    act(() => {
      window.dispatchEvent(new Event("online"));
    });
    await wait(0);
    expect(onRetry).toHaveBeenCalledTimes(2);
  });

  it("doesn't start a second try while one is under way", async () => {
    const onRetry = vi.fn(() => new Promise(() => undefined));
    render(<OfflinePage onRetry={onRetry}>It needs one.</OfflinePage>);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    fireEvent.click(button);
    await wait(60);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
