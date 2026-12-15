import type { ReactNode } from "react";
import {
  Amount,
  Badge,
  BrandMark,
  BreadcrumbLink,
  BreadcrumbPage,
  Button,
  Card as Surface,
  CardBody,
  CardFooter,
  Count,
  Field,
  FieldHelp,
  Heading,
  Icon,
  Input,
  InputAddon,
  InputGroup,
  PageHeader,
  Progress,
  Segment,
  SegmentedControl,
  Select,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
} from "@rensaar/ui";
import { Check } from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { DemoApp } from "./app-demo";

/** What a section is about on the left, its card on the right. */
const SettingsSection = ({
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

const Meter = ({
  label,
  amount,
  value,
  tone,
}: {
  label: string;
  amount: string;
  value: number;
  tone?: "warning";
}) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex justify-between gap-2">
      <span className="text-field-label text-strong">{label}</span>
      <span className="text-muted tabular-nums">{amount}</span>
    </div>
    <Progress
      value={value}
      tone={tone}
      aria-label={label}
      aria-valuetext={amount}
    />
  </div>
);

const Workspace = () => (
  <>
    <SettingsSection
      title="Workspace details"
      about="Shown on exported layouts, invoices and reports."
    >
      <CardBody className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <span className="flex size-avatar-xl shrink-0 items-center justify-center rounded-md bg-muted border border-default">
            <BrandMark name="" />
          </span>
          <div className="flex flex-col gap-1">
            <div className="flex gap-2">
              <Button size="sm">Upload logo</Button>
              <Button variant="ghost" size="sm">
                Remove
              </Button>
            </div>
            <FieldHelp>SVG or PNG, at least 256 × 256 px.</FieldHelp>
          </div>
        </div>
        <div className="grid gap-4 tablet:grid-cols-2">
          <Field label="Company name">
            <Input defaultValue="Rensaar Private Limited" />
          </Field>
          <Field label="GSTIN">
            <Input defaultValue="29ABCDE1234F1Z5" className="font-mono" />
          </Field>
        </div>
        <Field label="Workspace URL">
          <InputGroup>
            <InputAddon>app.solarlayout.in/</InputAddon>
            <Input defaultValue="rensaar" />
          </InputGroup>
        </Field>
        <div className="grid gap-4 tablet:grid-cols-2">
          <SegmentedControl label="Default units" defaultValue="metric">
            <Segment value="metric">Metric</Segment>
            <Segment value="imperial">Imperial</Segment>
          </SegmentedControl>
          <Field label="Time zone">
            <Select defaultValue="ist">
              <option value="ist">(UTC+05:30) India Standard Time</option>
              <option value="utc">(UTC+00:00) UTC</option>
            </Select>
          </Field>
        </div>
      </CardBody>
      <CardFooter>
        <FieldHelp className="mr-auto">Last saved 15 Dec 2026, 11:02</FieldHelp>
        <Button variant="ghost" size="sm">
          Discard
        </Button>
        <Button variant="primary" size="sm">
          Save changes
        </Button>
      </CardFooter>
    </SettingsSection>
    <SettingsSection
      title="Plan"
      about="You're on the Pro plan, billed yearly."
    >
      <CardBody className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-auto">
            <p className="text-heading-4 text-strong">Pro · 50 seats</p>
            <p className="text-muted tabular-nums">
              <Amount value={118000} /> per year · renews 15 Jan 2027
            </p>
          </div>
          <Badge tone="success">
            <Icon icon={Check} />
            Active
          </Badge>
        </div>
        <Meter label="Seats" amount="42 of 50" value={84} />
        <Meter
          label="Layout storage"
          amount="9.2 of 10 GB"
          value={92}
          tone="warning"
        />
      </CardBody>
      <CardFooter>
        <Button size="sm">View invoices</Button>
        <Button variant="primary" size="sm">
          Upgrade plan
        </Button>
      </CardFooter>
    </SettingsSection>
    <SettingsSection
      title="Notifications"
      about="Email goes to arun@example.com."
    >
      <CardBody className="flex flex-col items-start gap-3">
        <Switch defaultChecked>When an export finishes</Switch>
        <Switch defaultChecked>When someone comments on a layout</Switch>
        <Switch>Weekly usage summary</Switch>
      </CardBody>
    </SettingsSection>
    <SettingsSection
      title="Danger zone"
      about="Deleting the workspace removes every project for all members."
    >
      <CardBody className="flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <p className="font-medium text-strong">Delete workspace</p>
          <p className="text-muted">This can&apos;t be undone.</p>
        </div>
        <Button variant="danger-secondary">Delete workspace</Button>
      </CardBody>
    </SettingsSection>
  </>
);

/** Settings: tabs across the top, then sections that each save on their own. */
const SettingsPage = () => (
  <DemoApp
    current="Settings"
    trail={[
      <BreadcrumbLink key="settings" href="#settings">
        Settings
      </BreadcrumbLink>,
      <BreadcrumbPage key="page">Workspace</BreadcrumbPage>,
    ]}
  >
    <Tabs defaultValue="workspace" className="flex flex-col gap-6">
      <PageHeader
        title="Settings"
        description="Manage your workspace, billing and team."
      >
        <TabList aria-label="Settings">
          <Tab value="workspace">Workspace</Tab>
          <Tab value="billing">Billing</Tab>
          <Tab value="team">
            Team <Count>42</Count>
          </Tab>
          <Tab value="keys">API keys</Tab>
          <Tab value="notifications">Notifications</Tab>
        </TabList>
      </PageHeader>
      <TabPanel value="workspace">
        <Workspace />
      </TabPanel>
      {["billing", "team", "keys", "notifications"].map((value) => (
        <TabPanel key={value} value={value}>
          The other tabs follow the same layout.
        </TabPanel>
      ))}
    </Tabs>
  </DemoApp>
);

const meta = preview.meta({
  title: "Pages/SettingsPage",
  component: SettingsPage,
  parameters: { bleed: true },
});

/** The approved SettingsPage card, rebuilt from the components. */
export const Card = meta.story({
  globals: atDesktop,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("heading", { level: 2 })).toHaveLength(4);
    await expect(canvas.getByLabelText("GSTIN")).toBeVisible();
  },
});
export const Tablet = meta.story({ globals: atTablet });
export const Mobile = meta.story({ globals: atMobile });
export const Dark = meta.story({ globals: { ...atDesktop, theme: "dark" } });
