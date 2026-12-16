import { component } from "@rensaar/tokens";
import { useState } from "react";
import {
  Activity,
  ArrowLeftRight,
  Check,
  Folder,
  RefreshCw,
  Search,
  Send,
} from "lucide-react";
import {
  Button,
  CableRouteArt,
  Icon,
  NoResultsArt,
  OfflinePage,
  Shortcut,
  SiteBoundaryArt,
  SystemPage,
} from "@rensaar/ui";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Feedback/System page",
  component: SystemPage,
  subcomponents: { OfflinePage },
  args: {
    code: "404",
    art: <NoResultsArt role="img" aria-label="Nothing found" />,
    title: "This page isn't on the map",
    children:
      "The link may be old, or the project may have been moved or deleted. Check the address, or find it from your projects.",
    actions: (
      <>
        <Button variant="primary">
          <Icon icon={Folder} />
          Go to projects
        </Button>
        <Button>
          <Icon icon={Search} />
          Search
          <Shortcut keys="⌘K" />
        </Button>
      </>
    ),
    links: (
      <>
        <a href="#help">Help centre</a>
        <a href="#support">Contact support</a>
      </>
    ),
  },
  parameters: {
    bleed: true,
    docs: { story: { inline: false, height: component["dialog-width-lg"] } },
  },
});

/** The approved NotFoundPage card, rebuilt from the component. */
export const Card = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const code = getComputedStyle(canvas.getByText("404"));
    await expect(code.color).toBe(rgb("color-brand-text"));
    await expect(code.fontFamily).toContain("JetBrains Mono");
    await expect(
      canvasElement.ownerDocument.documentElement.scrollWidth,
    ).toBeLessThanOrEqual(window.innerWidth);
    await expect(canvas.getByRole("img").getBoundingClientRect().width).toBe(
      token("empty-art-width"),
    );
  },
});

/** The ServerErrorPage card: our fault, what is safe, and a reference. */
export const ServerError = meta.story({
  args: {
    code: "500",
    art: <CableRouteArt role="img" aria-label="Cable routing" />,
    title: "We couldn't load this page",
    children:
      "The problem is on our side, and your work is safe: everything up to your last save is stored. Try again in a minute.",
    actions: (
      <>
        <Button variant="primary">
          <Icon icon={RefreshCw} />
          Try again
        </Button>
        <Button>
          <Icon icon={Activity} />
          Service status
        </Button>
      </>
    ),
    meta: "Reference 7f3c-91ad · 15 Dec 2026, 18:04 IST",
    links: <a href="#support">Contact support</a>,
  },
});

/** The NoAccessPage card. The request goes to the project's owner. */
export const NoAccess = meta.story({
  render: function Demo() {
    const [sent, setSent] = useState(false);
    return (
      <SystemPage
        code="No access"
        art={<SiteBoundaryArt role="img" aria-label="Site boundary" />}
        title="You don't have access to this project"
        actions={
          <>
            <Button
              variant="primary"
              disabled={sent}
              onClick={() => {
                setSent(true);
              }}
            >
              <Icon icon={sent ? Check : Send} />
              {sent ? "Request sent" : "Request access"}
            </Button>
            <Button>
              <Icon icon={ArrowLeftRight} />
              Switch workspace
            </Button>
          </>
        }
        meta={
          <>
            Signed in as asha.rao@example.com ·{" "}
            <a href="#account">Use a different account</a>
          </>
        }
      >
        <span role="status">
          {sent
            ? "Kavya Shetty will answer your request. We'll email you when you're in."
            : "Pavagada Phase 2 is in the Rensaar Engineering workspace. Ask its owner, Kavya Shetty, to add you, or open a workspace you're in."}
        </span>
      </SystemPage>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Request access" }),
    );
    await expect(
      canvas.getByRole("button", { name: "Request sent" }),
    ).toBeDisabled();
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Kavya Shetty will answer",
    );
  },
});

const tryAgain = fn();

/** The OfflinePage card. It tries again by itself, and says when. */
export const Offline = meta.story({
  render: () => (
    <OfflinePage onRetry={tryAgain}>
      SolarLayout needs a connection to open your projects. Check your network.
      This page reloads by itself when you&apos;re back.
    </OfflinePage>
  ),
  play: async ({ canvas }) => {
    tryAgain.mockClear();
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Trying again in",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(tryAgain).toHaveBeenCalled();
  },
});

export const Dark = meta.story({ tags: ["!test"], globals: { theme: "dark" } });
export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Desktop = meta.story({ tags: ["!test"], globals: atDesktop });
