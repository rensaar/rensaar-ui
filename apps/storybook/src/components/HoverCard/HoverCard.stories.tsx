import {
  Avatar,
  Badge,
  Button,
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  HoverCard,
  HoverCardActions,
  HoverCardContent,
  HoverCardHeader,
  HoverCardTrigger,
  Icon,
} from "@rensaar/ui";
import { Clock, Download, Folder, MessageSquare } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb, token } from "../checks";
import { atDesktop, atMobile, atTablet, px } from "../viewports";

const person = (
  <HoverCardContent>
    <HoverCardHeader
      avatar={<Avatar size="lg" name="Kavya S." id="kavya" />}
      name="Kavya S."
      context="Senior designer · Rensaar Projects"
    />
    <p className="flex items-center gap-1.5 text-sm text-muted">
      <Icon icon={Clock} size="sm" />
      4:12 pm local · Bengaluru
    </p>
    <HoverCardActions>
      <Button size="sm">
        <Icon icon={MessageSquare} />
        Message
      </Button>
      <Button size="sm" variant="ghost">
        View profile
      </Button>
    </HoverCardActions>
  </HoverCardContent>
);
const project = (
  <HoverCardContent>
    <HoverCardHeader
      avatar={<Avatar size="lg" shape="square" icon={Folder} />}
      name="Pavagada Phase 2"
      context="Tumakuru, Karnataka"
      badge={<Badge tone="success">Exported</Badge>}
    />
    <DescriptionList size="sm">
      <DescriptionItem>
        <DescriptionTerm>Capacity</DescriptionTerm>
        <DescriptionDetails>50.04 MWp</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Modules</DescriptionTerm>
        <DescriptionDetails>91,816</DescriptionDetails>
      </DescriptionItem>
      <DescriptionItem>
        <DescriptionTerm>Updated</DescriptionTerm>
        <DescriptionDetails>2 min ago</DescriptionDetails>
      </DescriptionItem>
    </DescriptionList>
    <HoverCardActions>
      <Button size="sm" variant="primary">
        Open layout
      </Button>
      <Button size="sm" variant="ghost">
        <Icon icon={Download} />
        Latest PDF
      </Button>
    </HoverCardActions>
  </HoverCardContent>
);

const meta = preview.meta({
  title: "Components/Hover card",
  component: HoverCard,
  subcomponents: {
    HoverCardTrigger,
    HoverCardContent,
    HoverCardHeader,
    HoverCardActions,
  },
  render: (args) => (
    <p className="text-md text-default">
      Last export by{" "}
      <HoverCard {...args}>
        <HoverCardTrigger href="#kavya">Kavya S.</HoverCardTrigger>
        {person}
      </HoverCard>{" "}
      on{" "}
      <HoverCard>
        <HoverCardTrigger href="#pavagada">Pavagada Phase 2</HoverCardTrigger>
        {project}
      </HoverCard>
      , 2 minutes ago.
    </p>
  ),
});

const hover =
  (name: string) =>
  async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    await userEvent.hover(within(canvasElement).getByRole("link", { name }));
    await within(canvasElement.ownerDocument.body).findByText(
      name === "Kavya S." ? /Senior designer/ : "Tumakuru, Karnataka",
    );
  };

/** The approved card, rebuilt from the component. */
export const Card = meta.story({
  play: async (context) => {
    await hover("Pavagada Phase 2")(context);
    const trigger = context.canvas.getByRole("link", {
      name: "Pavagada Phase 2",
    });
    const s = getComputedStyle(trigger);
    await expect(s.textDecorationStyle).toBe("dotted");
    await expect(s.textDecorationColor).toBe(rgb("color-border-control"));
    const card = within(context.canvasElement.ownerDocument.body)
      .getByText("Tumakuru, Karnataka")
      .closest("[data-side]");
    if (!card) throw new Error("no card");
    await expect(px(getComputedStyle(card).width)).toBe(token("popover-width"));
  },
});

export const Person = meta.story({ play: hover("Kavya S.") });

export const Project = meta.story({ play: hover("Pavagada Phase 2") });
export const Mobile = meta.story({
  tags: ["!test"],
  globals: atMobile,
  play: hover("Kavya S."),
});
export const Tablet = meta.story({
  tags: ["!test"],
  globals: atTablet,
  play: hover("Kavya S."),
});
export const Desktop = meta.story({
  tags: ["!test"],
  globals: atDesktop,
  play: hover("Kavya S."),
});
