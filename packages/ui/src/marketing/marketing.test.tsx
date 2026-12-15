import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Map } from "lucide-react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { desktopQuery } from "../lib/media.ts";
import { setMedia } from "../../test/media.ts";
import {
  Feature,
  FeatureGrid,
  Hero,
  HeroAnnouncement,
  PricePlan,
  Reveal,
  SiteFooterLink,
  SiteNav,
  SiteNavLink,
  StatsBand,
  StatsBandItem,
} from "./index.ts";

beforeEach(() => {
  setMedia();
});
afterEach(() => {
  vi.unstubAllGlobals();
  window.scrollY = 0;
});

const nav = (
  <SiteNav
    brand={<a href="/">SolarLayout</a>}
    signIn={<SiteNavLink href="#in">Sign in</SiteNavLink>}
  >
    <SiteNavLink href="#pricing" current>
      Pricing
    </SiteNavLink>
  </SiteNav>
);

it("turns the site nav to glass only after 8px of scroll", () => {
  render(nav);
  const bar = screen.getByRole("banner");
  expect(bar).not.toHaveClass("glass");
  window.scrollY = 8;
  act(() => void window.dispatchEvent(new Event("scroll")));
  expect(bar).not.toHaveClass("glass");
  window.scrollY = 9;
  act(() => void window.dispatchEvent(new Event("scroll")));
  expect(bar).toHaveClass("glass");
});

it("opens the links in a sheet that a link closes", async () => {
  const user = userEvent.setup();
  render(nav);
  await user.click(screen.getByRole("button", { name: "Open menu" }));
  expect(screen.getByRole("dialog", { name: "Main" })).toBeInTheDocument();
  const link = screen.getByRole("link", { name: "Pricing" });
  expect(link).toHaveAttribute("aria-current", "page");
  await user.click(link);
  await waitFor(() => {
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

it("closes the sheet when its logo takes you home", async () => {
  const user = userEvent.setup();
  render(nav);
  await user.click(screen.getByRole("button", { name: "Open menu" }));
  await user.click(screen.getByRole("link", { name: "SolarLayout" }));
  await waitFor(() => {
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

it("reveals an item itself, without a wrapper", () => {
  render(
    <ul>
      <Reveal asChild index={1}>
        <li className="item">Pro</li>
      </Reveal>
    </ul>,
  );
  const item = screen.getByRole("listitem");
  expect(item.parentElement?.tagName).toBe("UL");
  expect(item).toHaveClass("item");
  expect(item).toHaveAttribute("data-state", "shown");
});

it("closes the sheet in a window wide enough for the links", async () => {
  const user = userEvent.setup();
  setMedia(desktopQuery);
  render(nav);
  await user.click(screen.getByRole("button", { name: "Open menu" }));
  await waitFor(() => {
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

it("gives a page one h1, and h2 and h3 below it", () => {
  render(
    <>
      <Hero title="Plants before lunch" />
      <FeatureGrid title="In one pass">
        <Feature icon={Map} title="Boundary to layout">
          Import KML.
        </Feature>
      </FeatureGrid>
    </>,
  );
  expect(
    screen.getAllByRole("heading").map((h) => `${h.tagName} ${h.textContent}`),
  ).toEqual([
    "H1 Plants before lunch",
    "H2 In one pass",
    "H3 Boundary to layout",
  ]);
});

it("puts a router's link round the announcement and footer links", () => {
  render(
    <>
      <HeroAnnouncement asChild>
        <a href="/news">Cable routing</a>
      </HeroAnnouncement>
      <SiteFooterLink asChild>
        <a href="/docs">Docs</a>
      </SiteFooterLink>
    </>,
  );
  expect(
    screen.getByRole("link", { name: /^New\s*Cable routing$/ }),
  ).toHaveAttribute("href", "/news");
  expect(screen.getByRole("link", { name: "Docs" })).toHaveClass("text-muted");
});

it("names each figure with what it counts", () => {
  render(
    <StatsBand title="Utility scale">
      <StatsBandItem value="60 s" label="boundary to layout" />
    </StatsBand>,
  );
  expect(screen.getByRole("term")).toHaveTextContent("boundary to layout");
  expect(screen.getByRole("definition")).toHaveTextContent("60 s");
});

it("badges only the featured plan", () => {
  const plan = { price: "₹ 9,800", action: null, features: ["Support"] };
  render(
    <>
      <PricePlan name="Starter" {...plan} />
      <PricePlan name="Pro" featured {...plan} />
    </>,
  );
  expect(screen.getAllByText("Most popular")).toHaveLength(1);
});

it("reveals content once, and leaves alone what starts on screen", () => {
  let report: (isIntersecting: boolean) => void = () => undefined;
  const disconnect = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        report = (isIntersecting) => {
          callback([{ isIntersecting }]);
        };
      }
      observe = vi.fn();
      disconnect = disconnect;
    },
  );
  const { unmount } = render(<Reveal data-testid="r">Words</Reveal>);
  const block = () => screen.getByTestId("r");
  expect(block()).toHaveAttribute("data-state", "shown");
  act(() => {
    report(false);
  });
  expect(block()).toHaveAttribute("data-state", "waiting");
  act(() => {
    report(true);
  });
  expect(block()).toHaveAttribute("data-state", "arriving");
  expect(disconnect).toHaveBeenCalledOnce();
  unmount();
  render(<Reveal data-testid="r">Words</Reveal>);
  act(() => {
    report(true);
  });
  expect(block()).toHaveAttribute("data-state", "shown");
});
