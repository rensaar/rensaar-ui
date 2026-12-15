import type { ReactNode } from "react";
import {
  Alert,
  Avatar,
  Badge,
  BreadcrumbLink,
  BreadcrumbPage,
  Button,
  Card as Surface,
  CardBody,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTitle,
  Count,
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  Grid,
  GridCell,
  Icon,
  PageHeader,
  Segment,
  SegmentedControl,
  StatCard,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
} from "@rensaar/ui";
import {
  Download,
  Ellipsis,
  ExternalLink,
  Layers,
  Map as MapIcon,
} from "lucide-react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { PlantSketch } from "../components/plant-sketch";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { DemoApp } from "./app-demo";

const FACTS: [string, ReactNode][] = [
  ["DC capacity", "50.04 MWp"],
  ["AC capacity", "39.20 MW"],
  ["DC / AC ratio", "1.28"],
  ["Modules", "91,816 × 545 Wp"],
  ["GCR", "0.42"],
  [
    "Owner",
    <span key="owner" className="flex items-center gap-2">
      <Avatar size="xs" name="Arun Patra" />
      Arun Patra
    </span>,
  ],
];

const KEY = [
  ["Tables (2P)", "bg-chart-1"],
  ["Roads", "bg-rule-strong"],
  ["Inverter stations", "bg-chart-4"],
] as const;

/** One project: its layout and a suggestion, with the facts beside them. */
const ProjectDetailPage = () => (
  <DemoApp
    current="Projects"
    trail={[
      <BreadcrumbLink key="projects" href="#projects">
        Projects
      </BreadcrumbLink>,
      <BreadcrumbPage key="page">Pavagada Phase 2</BreadcrumbPage>,
    ]}
  >
    <Tabs defaultValue="overview" className="flex flex-col gap-6">
      <PageHeader
        title="Pavagada Phase 2"
        badge={<Badge tone="success">Exported</Badge>}
        description={
          <>
            50.04 MWp ground-mount · Tumakuru, Karnataka ·{" "}
            <Text as="code" variant="code" tone="strong">
              prj_8f2kq91
            </Text>
          </>
        }
        actions={
          <>
            <Button iconOnly aria-label="More actions">
              <Icon icon={Ellipsis} />
            </Button>
            <Button>
              <Icon icon={ExternalLink} />
              Share
            </Button>
            <Button variant="primary">
              <Icon icon={Download} />
              Export layout
            </Button>
          </>
        }
      >
        <TabList aria-label="Project">
          <Tab value="overview">Overview</Tab>
          <Tab value="layouts">
            Layouts <Count>3</Count>
          </Tab>
          <Tab value="boq">Bill of quantities</Tab>
          <Tab value="activity">Activity</Tab>
        </TabList>
      </PageHeader>
      <TabPanel value="overview">
        <Grid>
          <GridCell span={8} className="flex flex-col gap-4">
            <Surface>
              <CardHeader>
                <CardHeading>
                  <CardTitle level={2}>Layout v3</CardTitle>
                </CardHeading>
                <SegmentedControl label="View" hideLabel defaultValue="layout">
                  <Segment value="map">
                    <Icon icon={MapIcon} />
                    Map
                  </Segment>
                  <Segment value="layout">
                    <Icon icon={Layers} />
                    Layout
                  </Segment>
                </SegmentedControl>
              </CardHeader>
              <PlantSketch
                aria-label="Layout v3, seen from above (placeholder drawing)"
                across={8}
                above={5}
                below={6}
              />
              <CardFooter className="justify-start">
                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                  {KEY.map(([name, colour]) => (
                    <li key={name} className="flex items-center gap-1.5">
                      <span className={`size-2 rounded-full ${colour}`} />
                      {name}
                    </li>
                  ))}
                </ul>
              </CardFooter>
            </Surface>
            <Alert
              title="Try a 5.6 m row pitch"
              actions={
                <>
                  <Button variant="soft" size="sm">
                    Preview change
                  </Button>
                  <Button variant="ghost" size="sm">
                    Dismiss
                  </Button>
                </>
              }
            >
              It adds 1.9 MWp with under 0.4% extra shading loss on this site.
            </Alert>
          </GridCell>
          <GridCell
            span={4}
            className="flex flex-col gap-4 tablet:col-span-full desktop:col-span-4"
          >
            <Surface>
              <CardHeader>
                <CardTitle level={2}>Summary</CardTitle>
              </CardHeader>
              <CardBody className="py-1">
                <DescriptionList aria-label="Summary">
                  {FACTS.map(([term, value]) => (
                    <DescriptionItem key={term}>
                      <DescriptionTerm>{term}</DescriptionTerm>
                      <DescriptionDetails numeric>{value}</DescriptionDetails>
                    </DescriptionItem>
                  ))}
                </DescriptionList>
              </CardBody>
            </Surface>
            <StatCard
              label="Estimated yield (P50)"
              value="86,420"
              suffix="MWh / yr"
              period={
                <>
                  Specific yield{" "}
                  <strong className="text-strong tabular-nums">
                    1,727 kWh/kWp
                  </strong>
                </>
              }
            />
          </GridCell>
        </Grid>
      </TabPanel>
      <TabPanel value="layouts">Three layouts, the newest first.</TabPanel>
      <TabPanel value="boq">Modules, structures and cables.</TabPanel>
      <TabPanel value="activity">What changed, and who changed it.</TabPanel>
    </Tabs>
  </DemoApp>
);

const meta = preview.meta({
  title: "Pages/ProjectDetailPage",
  component: ProjectDetailPage,
  parameters: { bleed: true },
});

/** The approved ProjectDetailPage card, rebuilt from the components. */
export const Card = meta.story({ tags: ["!test"], globals: atDesktop });
export const Tablet = meta.story({ tags: ["!test"], globals: atTablet });
export const Mobile = meta.story({ tags: ["!test"], globals: atMobile });
export const Dark = meta.story({
  tags: ["!test"],
  globals: { ...atDesktop, theme: "dark" },
});

/** The tabs change what is under them. */
export const OtherTab = meta.story({
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("tab", { name: /Layouts/ }));
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Three");
    await userEvent.click(canvas.getByRole("tab", { name: "Overview" }));
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("Summary");
  },
});
