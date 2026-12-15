import { useId, useState } from "react";
import {
  Alert,
  Amount,
  Avatar,
  Badge,
  type BadgeTone,
  BarChart,
  BreadcrumbPage,
  Button,
  Card as Surface,
  CardBody,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
  ChartLegend,
  type ChartSeries,
  Delta,
  Grid,
  GridCell,
  Icon,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  NumCell,
  PageHeader,
  PageNext,
  PagePrevious,
  PageSummary,
  Pagination,
  Pill,
  PillGroup,
  RecordLink,
  RecordList,
  RecordListItem,
  SearchInput,
  Segment,
  SegmentedControl,
  StatCard,
  StatGrid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableSortHeader,
  TableWrap,
  Timeline,
  TimelineItem,
} from "@rensaar/ui";
import {
  Check,
  Download,
  Ellipsis,
  ListFilter,
  Pencil,
  Plus,
  User,
  X,
} from "lucide-react";
import { expect, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { DemoApp } from "./app-demo";

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov".split(" ");
const actual = [
  5220, 6300, 7560, 8280, 7200, 4140, 3420, 3960, 5400, 5940, 5580,
];
const forecast = [
  5310, 6270, 7460, 8120, 7130, 4320, 3650, 4150, 5480, 5970, 5640,
];
const data = months.map((month, i) => ({
  month,
  actual: actual[i],
  forecast: forecast[i],
}));
const series: ChartSeries[] = [
  { key: "actual", label: "Actual" },
  { key: "forecast", label: "P50 forecast", forecast: true },
];

/** The trend under a figure. Decoration: the change beside it says it in words. */
const Spark = ({ points }: { points: number[] }) => {
  const id = useId();
  const line = points.map((y, i) => `${String(i * 20)},${String(y)}`).join(" ");
  return (
    <svg
      viewBox={`0 0 ${String((points.length - 1) * 20)} 40`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="h-10 w-full overflow-visible text-chart-area"
    >
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="currentColor" />
        <stop offset="1" stopColor="transparent" />
      </linearGradient>
      <polygon
        points={`0,40 ${line} ${String((points.length - 1) * 20)},40`}
        fill={`url(#${id})`}
      />
      <polyline
        points={line}
        vectorEffect="non-scaling-stroke"
        strokeWidth="2"
        className="fill-none stroke-chart-1"
      />
    </svg>
  );
};

const PROJECTS: {
  name: string;
  place: string;
  status: string;
  tone: BadgeTone;
  capacity: string;
  modules: string;
  owner: string;
  updated: string;
}[] = [
  {
    name: "Pavagada Phase 2",
    place: "Tumakuru, Karnataka",
    status: "Exported",
    tone: "success",
    capacity: "50.04 MWp",
    modules: "91,816",
    owner: "Arun Patra",
    updated: "2 min ago",
  },
  {
    name: "Bhadla Block C",
    place: "Jodhpur, Rajasthan",
    status: "In review",
    tone: "warning",
    capacity: "120.00 MWp",
    modules: "2,20,184",
    owner: "Kavya S",
    updated: "1 hr ago",
  },
  {
    name: "Kurnool Ultra Mega",
    place: "Kurnool, Andhra Pradesh",
    status: "Draft",
    tone: "neutral",
    capacity: "25.20 MWp",
    modules: "46,240",
    owner: "Kavya S",
    updated: "Yesterday",
  },
  {
    name: "Rewa Solar Park",
    place: "Rewa, Madhya Pradesh",
    status: "Exported",
    tone: "success",
    capacity: "75.60 MWp",
    modules: "1,38,720",
    owner: "Rahul N",
    updated: "12 Dec 2026",
  },
  {
    name: "Charanka BESS",
    place: "Patan, Gujarat",
    status: "Failed",
    tone: "danger",
    capacity: "40 MWh",
    modules: "—",
    owner: "Arun Patra",
    updated: "3 Dec 2026",
  },
];

const Projects = () => {
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [down, setDown] = useState<boolean>();
  const rows = PROJECTS.filter(
    (p) =>
      (status === "All" || p.status === status) &&
      p.name.toLowerCase().includes(search.toLowerCase()),
  );
  if (down !== undefined)
    rows.sort((a, b) => a.name.localeCompare(b.name) * (down ? -1 : 1));
  return (
    <TableWrap
      label="Projects"
      toolbar={
        <>
          <PillGroup aria-label="Status" className="hidden tablet:flex">
            {["All", "Exported", "In review", "Draft"].map((name) => (
              <Pill
                key={name}
                pressed={status === name}
                onPressedChange={() => {
                  setStatus(name);
                }}
              >
                {name}
                {name === "All" ? (
                  <span className="text-muted">128</span>
                ) : null}
              </Pill>
            ))}
          </PillGroup>
          <SearchInput
            size="sm"
            aria-label="Filter projects"
            placeholder="Filter projects"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
            className="ml-auto flex-1 tablet:max-w-popover-width"
          />
          <Button size="sm">
            <Icon icon={ListFilter} />
            <span className="sr-only tablet:not-sr-only">More filters</span>
          </Button>
        </>
      }
      footer={
        <Pagination>
          <PageSummary>
            {status === "All" && !search
              ? "1–5 of 128 projects"
              : `${String(rows.length)} of 5 on this page`}
          </PageSummary>
          <PagePrevious disabled />
          <PageNext href="#page-2" />
        </Pagination>
      }
    >
      <RecordList
        aria-label="Projects"
        className="rounded-none border-0 shadow-none tablet:hidden"
      >
        {rows.map((p) => (
          <RecordListItem
            key={p.name}
            title={<RecordLink href="#project">{p.name}</RecordLink>}
            status={<Badge tone={p.tone}>{p.status}</Badge>}
            meta={[p.place.split(",")[0], p.capacity, p.updated]}
          />
        ))}
      </RecordList>
      <Table className="hidden tablet:table">
        <TableHead>
          <TableRow>
            <TableSortHeader
              sort={
                down === undefined ? "none" : down ? "descending" : "ascending"
              }
              onSort={() => {
                setDown(down === false);
              }}
            >
              Project
            </TableSortHeader>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell numeric>Capacity</TableHeaderCell>
            <TableHeaderCell numeric>Modules</TableHeaderCell>
            <TableHeaderCell>Owner</TableHeaderCell>
            <TableHeaderCell>Updated</TableHeaderCell>
            <TableHeaderCell>
              <span className="sr-only">Actions</span>
            </TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((p) => (
            <TableRow key={p.name}>
              <TableCell main sub={p.place}>
                {p.name}
              </TableCell>
              <TableCell>
                <Badge tone={p.tone}>{p.status}</Badge>
              </TableCell>
              <NumCell>{p.capacity}</NumCell>
              <NumCell>{p.modules}</NumCell>
              <TableCell>
                <Avatar size="sm" name={p.owner} />
              </TableCell>
              <TableCell className="text-muted">{p.updated}</TableCell>
              <TableCell actions>
                <Menu>
                  <MenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      iconOnly
                      aria-label={`Actions for ${p.name}`}
                    >
                      <Icon icon={Ellipsis} />
                    </Button>
                  </MenuTrigger>
                  <MenuContent>
                    <MenuItem>Open project</MenuItem>
                    <MenuItem>Duplicate</MenuItem>
                  </MenuContent>
                </Menu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableWrap>
  );
};

/** The projects overview: the alert, the figures, the chart and the table. */
const DashboardPage = () => {
  const [warned, setWarned] = useState(true);
  const [span, setSpan] = useState("1Y");
  return (
    <DemoApp
      current="Projects"
      trail={[<BreadcrumbPage key="page">Projects</BreadcrumbPage>]}
    >
      <PageHeader
        title="Projects"
        description="128 projects across 3 products · updated 2 minutes ago"
        actions={
          <>
            <Button>
              <Icon icon={Download} />
              Export CSV
            </Button>
            <Button variant="primary">
              <Icon icon={Plus} />
              New project
            </Button>
          </>
        }
      />
      {warned ? (
        <Alert
          tone="warning"
          onDismiss={() => {
            setWarned(false);
          }}
        >
          <strong>Bhadla Block C</strong> has 3 strings above the
          inverter&apos;s maximum voltage.{" "}
          <a href="#strings" className="underline">
            Review strings
          </a>
        </Alert>
      ) : null}
      <StatGrid columns={4}>
        <StatCard
          label="Capacity designed"
          value="1.84 GWp"
          delta={<Delta direction="up">12.4%</Delta>}
          period="vs November"
        >
          <Spark points={[30, 26, 28, 22, 23, 18, 16, 17, 12, 9, 10, 6]} />
        </StatCard>
        <StatCard
          label="Layouts exported"
          value="318"
          delta={<Delta direction="down">3.1%</Delta>}
          period="vs November"
        >
          <Spark points={[10, 12, 9, 14, 13, 16, 15, 18, 16, 19, 18, 20]} />
        </StatCard>
        <StatCard
          label="Revenue this month"
          value={<Amount value={482500} />}
          delta={<Delta direction="up">8.0%</Delta>}
          period="vs November"
        >
          <Spark points={[32, 30, 31, 26, 27, 25, 21, 22, 19, 20, 16, 14]} />
        </StatCard>
        <StatCard
          label="Active seats"
          value="42 / 50"
          delta={<Delta direction="up">4 new</Delta>}
          period="this month"
        >
          <Spark points={[28, 28, 26, 25, 25, 22, 20, 20, 18, 16, 15, 12]} />
        </StatCard>
      </StatGrid>
      <Grid>
        <GridCell span={8}>
          <Surface className="h-full">
            <CardHeader>
              <CardHeading>
                <CardTitle level={2}>Energy yield across sites</CardTitle>
                <CardDescription>
                  MWh per month, actual vs P50 forecast
                </CardDescription>
              </CardHeading>
              <ChartLegend series={series} />
              <SegmentedControl
                label="Period"
                hideLabel
                value={span}
                onValueChange={setSpan}
              >
                <Segment value="6M">6M</Segment>
                <Segment value="1Y">1Y</Segment>
                <Segment value="All">All</Segment>
              </SegmentedControl>
            </CardHeader>
            <CardBody>
              <BarChart
                aria-label="Energy yield across sites, MWh per month"
                data={span === "6M" ? data.slice(-6) : data}
                category="month"
                categoryLabel="Month"
                series={series}
              />
            </CardBody>
          </Surface>
        </GridCell>
        <GridCell span={4} className="tablet:col-span-full desktop:col-span-4">
          <Surface className="h-full">
            <CardHeader>
              <CardHeading>
                <CardTitle level={2}>Recent activity</CardTitle>
              </CardHeading>
              <a
                href="#activity"
                className="touch-area text-sm font-medium text-brand-text"
              >
                View all
              </a>
            </CardHeader>
            <CardBody>
              <Timeline aria-label="Recent activity">
                <TimelineItem icon={Check} tone="success" time="2 min ago">
                  <strong>Pavagada Phase 2</strong> exported as DXF
                </TimelineItem>
                <TimelineItem icon={Pencil} time="48 min ago">
                  <strong>Kavya S.</strong> changed row pitch on Kurnool
                </TimelineItem>
                <TimelineItem icon={User} time="Yesterday">
                  <strong>Rahul N.</strong> joined the workspace
                </TimelineItem>
                <TimelineItem icon={X} tone="danger" time="3 Dec 2026">
                  Charanka BESS export failed
                </TimelineItem>
              </Timeline>
            </CardBody>
          </Surface>
        </GridCell>
      </Grid>
      <Projects />
    </DemoApp>
  );
};

const meta = preview.meta({
  title: "Pages/DashboardPage",
  component: DashboardPage,
  parameters: { bleed: true },
});

/** The approved DashboardPage card, rebuilt from the components. */
export const Card = meta.story({ globals: atDesktop });
export const Tablet = meta.story({ globals: atTablet });
export const Mobile = meta.story({
  globals: atMobile,
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("table", { name: "Projects" })).toBeNull();
    await expect(canvas.getByRole("list", { name: "Projects" })).toBeVisible();
  },
});
export const Dark = meta.story({ globals: { ...atDesktop, theme: "dark" } });

/** A status filters the table. */
export const Filtered = meta.story({
  globals: atDesktop,
  play: async ({ canvas, userEvent }) => {
    const table = within(canvas.getByRole("region", { name: "Projects" }));
    await userEvent.click(canvas.getByRole("button", { name: "Draft" }));
    await expect(table.getAllByRole("row")).toHaveLength(2);
    await userEvent.click(canvas.getByRole("button", { name: /^All/ }));
    await expect(table.getAllByRole("row")).toHaveLength(6);
  },
});
