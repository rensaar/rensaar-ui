import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button.tsx";
import { Viewer, ViewerContent, ViewerTrigger } from "./Viewer.tsx";

/** After the Viewer adds its history entry, which waits a microtask. */
const added = () => act(() => Promise.resolve());

function Diagram({
  onOpenChange,
  onPrevious = () => undefined,
  onNext = () => undefined,
  at = 3,
}: {
  onOpenChange?: (open: boolean) => void;
  onPrevious?: () => void;
  onNext?: () => void;
  at?: number;
}) {
  return (
    <Viewer onOpenChange={onOpenChange}>
      <ViewerTrigger asChild>
        <Button>Present</Button>
      </ViewerTrigger>
      <ViewerContent
        title="Inverter block wiring"
        meta={`Version 4 · a41c9e2 · ${String(at)} of 9`}
        onPrevious={onPrevious}
        onNext={onNext}
        previousDisabled={at === 1}
        nextDisabled={at === 9}
      >
        <p>The diagram</p>
      </ViewerContent>
    </Viewer>
  );
}

const open = async (ui = <Diagram />) => {
  const user = userEvent.setup();
  render(ui);
  await user.click(screen.getByRole("button", { name: "Present" }));
  await added();
  return user;
};

/** The browser's full screen, as far as the page can see it. */
function fullScreen(enabled = true) {
  let on = false;
  const change = () => {
    document.dispatchEvent(new Event("fullscreenchange"));
  };
  const request = vi.fn(() => {
    on = true;
    change();
    return Promise.resolve();
  });
  Object.defineProperty(document, "fullscreenEnabled", {
    configurable: true,
    get: () => enabled,
  });
  Object.defineProperty(document, "fullscreenElement", {
    configurable: true,
    // The element it was asked on.
    get: () => (on ? (request.mock.contexts.at(-1) as Element) : null),
  });
  const exit = vi.fn(() => {
    on = false;
    change();
    return Promise.resolve();
  });
  Object.defineProperty(Element.prototype, "requestFullscreen", {
    configurable: true,
    value: request,
  });
  Object.defineProperty(document, "exitFullscreen", {
    configurable: true,
    value: exit,
  });
  return {
    request,
    exit,
    /** The person pressed Escape, and the browser left full screen. */
    leave: () => {
      on = false;
      act(change);
    },
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  for (const name of [
    "fullscreenEnabled",
    "fullscreenElement",
    "exitFullscreen",
  ])
    Reflect.deleteProperty(document, name);
  Reflect.deleteProperty(Element.prototype, "requestFullscreen");
});

describe("Viewer", () => {
  it("adds a history entry, and Back closes it", async () => {
    const onOpenChange = vi.fn();
    const before = history.length;
    await open(<Diagram onOpenChange={onOpenChange} />);
    expect(history.length).toBe(before + 1);
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("takes its entry away when it closes some other way", async () => {
    const back = vi.spyOn(history, "back").mockImplementation(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    const user = await open();
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(back).toHaveBeenCalledOnce();
  });

  it("stays open when opened again before the last close's Back lands", async () => {
    // The browser answers history.back() later, with a popstate.
    let land: () => void = () => undefined;
    vi.spyOn(history, "back").mockImplementation(() => {
      land = () => {
        window.dispatchEvent(new PopStateEvent("popstate"));
      };
    });
    const user = await open();
    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.click(screen.getByRole("button", { name: "Present" }));
    act(land);
    await added();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    // Closing it asks for Back again; answer that too.
    cleanup();
    act(land);
  });

  it("keeps the app's own history state in its entry", async () => {
    history.replaceState({ router: "page 2" }, "");
    await open();
    expect(history.state).toMatchObject({ router: "page 2" });
  });

  it("moves through the set with Page Up and Page Down", async () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    const user = await open(
      <Diagram onPrevious={onPrevious} onNext={onNext} />,
    );
    await user.keyboard("{PageUp}{PageDown}{PageDown}");
    expect(onPrevious).toHaveBeenCalledOnce();
    expect(onNext).toHaveBeenCalledTimes(2);
  });

  it("keeps Previous at the first item, disabled", async () => {
    const onPrevious = vi.fn();
    const user = await open(<Diagram at={1} onPrevious={onPrevious} />);
    const button = screen.getByRole("button", { name: "Previous (Page Up)" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    await user.click(button);
    await user.keyboard("{PageUp}");
    expect(onPrevious).not.toHaveBeenCalled();
  });
});

describe("Viewer full screen", () => {
  it("asks for full screen on the document, and follows the browser", async () => {
    const browser = fullScreen();
    const user = await open();
    await user.click(screen.getByRole("button", { name: /^Full screen/ }));
    expect(browser.request.mock.contexts).toEqual([document.documentElement]);
    // The browser leaves it on Escape; the button follows.
    browser.leave();
    expect(
      screen.getByRole("button", { name: /^Full screen/ }),
    ).toBeInTheDocument();
    await user.keyboard("{Shift>}F{/Shift}");
    expect(
      screen.getByRole("button", { name: /^Exit full screen/ }),
    ).toBeInTheDocument();
  });

  it("leaves full screen as it closes, if it turned it on", async () => {
    const browser = fullScreen();
    const user = await open();
    await user.keyboard("{Shift>}F{/Shift}");
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(browser.exit).toHaveBeenCalledOnce();
  });

  it("leaves the first Escape in full screen to the browser", async () => {
    fullScreen();
    const user = await open();
    await user.keyboard("{Shift>}F{/Shift}");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("has no Full screen where the browser offers none", async () => {
    fullScreen(false);
    await open();
    expect(screen.queryByRole("button", { name: /Full screen/ })).toBeNull();
  });
});
