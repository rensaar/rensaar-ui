// The shell around the app page cards, with made-up people and projects.
import type { ReactNode } from "react";
import {
  AppShell,
  AppShellBody,
  AppShellHeader,
  Avatar,
  Breadcrumb,
  Button,
  Card as Surface,
  Heading,
  Icon,
  SearchInput,
  Sidebar,
  SidebarBrand,
  SidebarFooter,
  SidebarGroup,
  SidebarLink,
  Text,
} from "@rensaar/ui";
import {
  BatteryCharging,
  Bell,
  ChartColumn,
  CircleQuestionMark,
  FolderKanban,
  House,
  Inbox,
  ReceiptText,
  Settings,
  Sun,
  Users,
  Zap,
} from "lucide-react";

export interface DemoAppProps {
  current: "Projects" | "Settings";
  /** What goes in the bar's breadcrumb. */
  trail: ReactNode[];
  children: ReactNode;
}

export const DemoApp = ({ current, trail, children }: DemoAppProps) => (
  <AppShell
    sidebar={
      <Sidebar>
        <SidebarBrand switcher asChild>
          <button type="button" aria-label="Rensaar, switch workspace" />
        </SidebarBrand>
        <SidebarGroup>
          <SidebarLink href="#home" icon={House}>
            Home
          </SidebarLink>
          <SidebarLink
            href="#projects"
            icon={FolderKanban}
            current={current === "Projects"}
          >
            Projects
          </SidebarLink>
          <SidebarLink href="#reports" icon={ChartColumn}>
            Reports
          </SidebarLink>
          <SidebarLink href="#inbox" icon={Inbox} count={3} countTone="brand">
            Inbox
          </SidebarLink>
        </SidebarGroup>
        <SidebarGroup label="Products">
          <SidebarLink href="#solarlayout" icon={Sun}>
            SolarLayout
          </SidebarLink>
          <SidebarLink href="#bess" icon={BatteryCharging}>
            BESS
          </SidebarLink>
          <SidebarLink href="#substationlayout" icon={Zap}>
            SubstationLayout
          </SidebarLink>
        </SidebarGroup>
        <SidebarGroup label="Account">
          <SidebarLink href="#billing" icon={ReceiptText}>
            Billing
          </SidebarLink>
          <SidebarLink href="#team" icon={Users}>
            Team
          </SidebarLink>
        </SidebarGroup>
        <SidebarFooter>
          <SidebarLink
            href="#settings"
            icon={Settings}
            current={current === "Settings"}
          >
            Settings
          </SidebarLink>
          <SidebarLink
            href="#account"
            icon={<Avatar size="xs" name="Arun Patra" />}
          >
            Arun Patra
          </SidebarLink>
        </SidebarFooter>
      </Sidebar>
    }
  >
    <AppShellHeader>
      <Breadcrumb className="mr-auto hidden tablet:block">{trail}</Breadcrumb>
      <SearchInput
        size="sm"
        aria-label="Search projects, layouts…"
        placeholder="Search projects, layouts…"
        shortcut="⌘K"
        className="flex-1 tablet:max-w-popover-width"
      />
      <Button
        variant="ghost"
        size="sm"
        iconOnly
        aria-label="Help"
        className="hidden tablet:inline-flex"
      >
        <Icon icon={CircleQuestionMark} />
      </Button>
      <Button variant="ghost" size="sm" iconOnly aria-label="Notifications">
        <Icon icon={Bell} />
      </Button>
    </AppShellHeader>
    <AppShellBody className="flex flex-col gap-6">{children}</AppShellBody>
  </AppShell>
);

/** What a section is about on the left, its card on the right. */
export const SettingsSection = ({
  title,
  about,
  children,
}: {
  title: string;
  about: string;
  children: ReactNode;
}) => (
  <section className="flex flex-col gap-4 border-t border-default py-8 first:border-t-0 first:pt-0 desktop:flex-row desktop:gap-8">
    <div className="flex flex-col gap-1 desktop:w-settings-aside-width desktop:shrink-0">
      <Heading level={2} size={4}>
        {title}
      </Heading>
      <Text variant="sm" tone="muted">
        {about}
      </Text>
    </div>
    <Surface className="min-w-0 flex-1 desktop:self-start">{children}</Surface>
  </section>
);
