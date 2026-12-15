// What the design cards show, shared by the block stories and the landing
// page. The logos, the product drawing, the figures and the prices are
// placeholders: never ship them.
import { Amount, Button, Icon } from "@rensaar/ui";
import {
  CtaBand,
  type CtaBandProps,
  Feature,
  FeatureGrid,
  type FeatureGridProps,
  Hero,
  HeroAnnouncement,
  HeroFrame,
  type HeroProps,
  LogoStrip,
  LogoStripItem,
  type LogoStripProps,
  PricePlan,
  Pricing,
  type PricingProps,
  SiteFooter,
  SiteFooterColumn,
  SiteFooterLink,
  type SiteFooterProps,
  SiteLogo,
  SiteNav,
  SiteNavLink,
  type SiteNavProps,
  StatsBand,
  StatsBandItem,
  type StatsBandProps,
} from "@rensaar/ui/marketing";
import {
  ArrowRight,
  BatteryCharging,
  ChartColumn,
  FolderKanban,
  House,
  Layers,
  Map,
  ReceiptText,
  Users,
  Zap,
} from "lucide-react";
import { PlantSketch } from "../components/plant-sketch";

const PAGES = ["Product", "BESS", "Pricing", "Customers", "Docs"];

export const DemoNav = ({
  brand = (
    <SiteLogo asChild name="SolarLayout">
      <a href="#home" />
    </SiteLogo>
  ),
  children = PAGES.map((page) => (
    <SiteNavLink key={page} href={`#${page.toLowerCase()}`}>
      {page}
    </SiteNavLink>
  )),
  ...props
}: Partial<SiteNavProps>) => (
  <SiteNav
    brand={brand}
    signIn={<SiteNavLink href="#sign-in">Sign in</SiteNavLink>}
    action={
      <Button variant="primary" size="sm">
        Start free
      </Button>
    }
    {...props}
  >
    {children}
  </SiteNav>
);

/** A sketch of the product. Placeholder: a real page shows a real screen. */
const ProductSketch = () => (
  <div className="flex bg-default text-left">
    <div className="hidden w-1/6 shrink-0 flex-col gap-1.5 border-r border-default bg-subtle px-3 py-4 text-xs font-medium tablet:flex">
      {(
        [
          [House, "Home"],
          [FolderKanban, "Projects"],
          [Layers, "Layouts"],
          [ReceiptText, "BOQ"],
          [ChartColumn, "Reports"],
        ] as const
      ).map(([icon, name]) => (
        <span
          key={name}
          className={
            name === "Projects"
              ? "flex h-control-sm items-center gap-2 rounded-sm bg-surface-raised px-2 text-strong shadow-button-secondary"
              : "flex h-control-sm items-center gap-2 px-2"
          }
        >
          <Icon
            icon={icon}
            className={name === "Projects" ? "text-brand-text" : "text-muted"}
          />
          {name}
        </span>
      ))}
    </div>
    <div className="min-w-0 flex-1 p-4">
      <PlantSketch aria-label="A solar plant laid out in SolarLayout (placeholder drawing)" />
    </div>
  </div>
);

export const DemoHero = (props: Partial<HeroProps>) => (
  <Hero
    announcement={
      <HeroAnnouncement href="#routing">
        Cable routing for central inverters
      </HeroAnnouncement>
    }
    title="Lay out a 100 MW solar plant before lunch"
    lead="Upload a site boundary. SolarLayout fills it with tables, strings, roads and cables, and hands you a bill of quantities in about a minute."
    actions={
      <>
        <Button variant="primary" size="xl">
          Start free trial <Icon icon={ArrowRight} />
        </Button>
        <Button size="xl">Book a demo</Button>
      </>
    }
    note="14 days free · no card needed"
    media={
      <HeroFrame>
        <ProductSketch />
      </HeroFrame>
    }
    {...props}
  />
);

const MARKS = [
  "M10 0a10 10 0 1 0 0 20A10 10 0 0 0 10 0z",
  "M0 4h20v12H0z",
  "M10 0l10 20H0z",
  "M0 0h9v9H0zM11 11h9v9h-9z",
  "M2 10a8 8 0 0 1 16 0v8H2z",
  "M10 0l3 7h7l-6 4 2 9-6-5-6 5 2-9-6-4h7z",
];

export const DemoLogos = ({ children, ...props }: Partial<LogoStripProps>) => (
  <LogoStrip label="Trusted by EPC teams across India" {...props}>
    {children ??
      MARKS.map((mark, i) => (
        <LogoStripItem key={mark}>
          {/* As a real logo is: one image, with the customer's name. */}
          <svg
            viewBox="0 0 82 24"
            role="img"
            aria-label={`Logo ${String(i + 1)} (placeholder)`}
            className="h-icon-xl fill-current font-sans text-lg font-semibold"
          >
            <path d={mark} transform="translate(0 2)" />
            <text x="28" y="18">
              Logo {i + 1}
            </text>
          </svg>
        </LogoStripItem>
      ))}
  </LogoStrip>
);

export const FEATURES = [
  {
    icon: Map,
    title: "Boundary to layout",
    text: "Import KML, KMZ or DXF; set setbacks and exclusion zones; get a full table layout in seconds.",
  },
  {
    icon: Layers,
    title: "Strings and cables",
    text: "Strings sized to the inverter at the site's minimum temperature, with DC and AC cable routes.",
  },
  {
    icon: ReceiptText,
    title: "Bill of quantities",
    text: "Modules, structures, cable lengths and civil works, ready to price, in Excel or PDF.",
  },
  {
    icon: BatteryCharging,
    title: "BESS sizing",
    text: "Container layouts and fire spacing for battery storage beside the plant.",
  },
  {
    icon: Zap,
    title: "Substations",
    text: "Single-line and yard layouts that follow the plant's AC capacity.",
  },
  {
    icon: Users,
    title: "Built for teams",
    text: "Projects, reviews and exports shared across your workspace, with history.",
  },
];

export const DemoFeatures = ({
  children,
  ...props
}: Partial<FeatureGridProps>) => (
  <FeatureGrid
    eyebrow="Ground-mount PV"
    title="Everything your design team does by hand, in one pass"
    lead="From the site boundary to the bill of quantities, every step is checked against the last."
    {...props}
  >
    {children ??
      FEATURES.map(({ text, ...feature }) => (
        <Feature key={feature.title} {...feature}>
          {text}
        </Feature>
      ))}
  </FeatureGrid>
);

export const STATS = [
  ["1.8 GWp", "designed"],
  ["60 s", "boundary to layout"],
  ["4.2%", "more capacity per site"],
  ["3", "products, one workspace"],
] as const;

export const DemoStats = ({
  stats = STATS,
  children,
  ...props
}: Partial<StatsBandProps> & {
  stats?: readonly (readonly [string, string])[];
}) => (
  <StatsBand
    eyebrow="By the numbers (sample)"
    title="Built for utility scale"
    {...props}
  >
    {children ??
      stats.map(([value, label]) => (
        <StatsBandItem key={label} value={value} label={label} />
      ))}
  </StatsBand>
);

export const DemoPricing = ({ children, ...props }: Partial<PricingProps>) => (
  <Pricing
    eyebrow="Pricing"
    title="Simple, per-seat pricing"
    lead="Prices in rupees, exclusive of GST."
    {...props}
  >
    {children ?? (
      <>
        <PricePlan
          name="Starter"
          audience="For a single designer."
          price={<Amount value={4900} />}
          unit="per month"
          action={
            <Button size="lg" block>
              Start free trial
            </Button>
          }
          features={[
            "Up to 25 MWp per project",
            "DXF and PDF exports",
            "Email support",
          ]}
        />
        <PricePlan
          featured
          name="Pro"
          audience="For EPC design teams."
          price={<Amount value={9800} />}
          unit="per seat / month"
          action={
            <Button variant="primary" size="lg" block>
              Start free trial
            </Button>
          }
          features={[
            "Unlimited capacity",
            "Strings, cables and BOQ",
            "BESS and substation layouts",
            "Priority support",
          ]}
        />
        <PricePlan
          name="Enterprise"
          audience="For developers with many sites."
          price="Let's talk"
          action={
            <Button size="lg" block>
              Contact sales
            </Button>
          }
          features={[
            "SSO and audit log",
            "Custom module library",
            "Dedicated engineer",
          ]}
        />
      </>
    )}
  </Pricing>
);

export const DemoCta = ({ actions, ...props }: Partial<CtaBandProps>) => (
  <CtaBand
    title="Your next site, laid out by this afternoon"
    text="Start with a sample site or upload your own boundary. No card needed."
    actions={
      actions ?? (
        <>
          <Button variant="primary" size="xl">
            Start free trial
          </Button>
          <Button variant="inverse-outline" size="xl">
            Book a demo
          </Button>
        </>
      )
    }
    {...props}
  />
);

const COLUMNS_OF_LINKS = [
  ["Products", ["SolarLayout", "BESS", "SubstationLayout"]],
  ["Company", ["About", "Customers", "Careers"]],
  ["Resources", ["Docs", "Changelog", "Status"]],
] as const;

export const DemoFooter = ({
  brand,
  children,
  ...props
}: Partial<SiteFooterProps>) => (
  <SiteFooter
    brand={
      brand ?? (
        <SiteLogo asChild>
          <a href="#home" />
        </SiteLogo>
      )
    }
    description="Design software for solar, storage and substations. Bengaluru, India."
    legal="© 2026 Rensaar Private Limited"
    legalLinks={
      <>
        <SiteFooterLink href="#privacy">Privacy</SiteFooterLink>
        <SiteFooterLink href="#terms">Terms</SiteFooterLink>
      </>
    }
    {...props}
  >
    {children ??
      COLUMNS_OF_LINKS.map(([title, links]) => (
        <SiteFooterColumn key={title} title={title}>
          {links.map((link) => (
            <SiteFooterLink key={link} href={`#${link.toLowerCase()}`}>
              {link}
            </SiteFooterLink>
          ))}
        </SiteFooterColumn>
      ))}
  </SiteFooter>
);
