import { useState } from "react";
import {
  Alert,
  Badge,
  BreadcrumbLink,
  BreadcrumbPage,
  CardBody,
  Field,
  NumberInput,
  PageHeader,
  Segment,
  SegmentedControl,
  Select,
  Slider,
  StickySaveBar,
  Switch,
} from "@rensaar/ui";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { atDesktop, atMobile, atTablet } from "../components/viewports";
import { DemoApp, SettingsSection } from "./app-demo";

const SAVED = {
  capacity: 50 as number | null,
  ratio: 1.28 as number | null,
  module: "545",
  mounting: "fixed",
  tilt: 18,
  pitch: 5.8 as number | null,
  coverage: 0.42,
  setback: 10 as number | null,
  road: 4 as number | null,
  roads: true,
  inverter: "central",
  perBlock: 4 as number | null,
};
type Values = typeof SAVED;

const NAMES: Record<keyof Values, string> = {
  capacity: "Plant capacity",
  ratio: "DC/AC ratio",
  module: "Module",
  mounting: "Mounting",
  tilt: "Tilt angle",
  pitch: "Row pitch",
  coverage: "Ground coverage ratio",
  setback: "Boundary setback",
  road: "Road width",
  roads: "Internal roads",
  inverter: "Inverter type",
  perBlock: "Inverters per block",
};

const pair = "grid gap-4 tablet:grid-cols-2";

function PlantParametersPage() {
  const [saved, setSaved] = useState(SAVED);
  const [values, setValues] = useState(SAVED);
  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((now) => ({ ...now, [key]: value }));
  };
  const changes = (Object.keys(NAMES) as (keyof Values)[])
    .filter((key) => values[key] !== saved[key])
    .map((key) => NAMES[key]);
  const tooTight = values.pitch !== null && values.pitch < 4;

  return (
    <DemoApp
      current="Projects"
      trail={[
        <BreadcrumbLink key="projects" href="#projects">
          Projects
        </BreadcrumbLink>,
        <BreadcrumbLink key="project" href="#pavagada">
          Pavagada Phase 2
        </BreadcrumbLink>,
        <BreadcrumbPage key="page">Plant parameters</BreadcrumbPage>,
      ]}
    >
      <PageHeader
        title="Plant parameters"
        badge={<Badge tone="neutral">Draft</Badge>}
        description="SolarLayout uses these to fill the site boundary."
      />
      <div>
        <SettingsSection
          title="Capacity"
          about="What the plant should reach, and the module it's built from."
        >
          <CardBody className="flex flex-col gap-5">
            <div className={pair}>
              <Field label="Plant capacity">
                <NumberInput
                  value={values.capacity}
                  onValueChange={(v) => {
                    set("capacity", v);
                  }}
                  unit="MWp"
                  fractionDigits={1}
                  min={0}
                />
              </Field>
              <Field label="DC/AC ratio">
                <NumberInput
                  value={values.ratio}
                  onValueChange={(v) => {
                    set("ratio", v);
                  }}
                  step={0.01}
                  fractionDigits={2}
                  min={1}
                  max={2}
                />
              </Field>
            </div>
            <Field label="Module">
              <Select
                value={values.module}
                onChange={(event) => {
                  set("module", event.target.value);
                }}
              >
                <option value="545">545 Wp, bifacial</option>
                <option value="580">580 Wp, bifacial</option>
                <option value="615">615 Wp, bifacial</option>
              </Select>
            </Field>
          </CardBody>
        </SettingsSection>
        <SettingsSection
          title="Tables"
          about="How tables are mounted and how far apart the rows sit."
        >
          <CardBody className="flex flex-col gap-5">
            <SegmentedControl
              label="Mounting"
              value={values.mounting}
              onValueChange={(v) => {
                set("mounting", v);
              }}
            >
              <Segment value="fixed">Fixed tilt</Segment>
              <Segment value="tracker">Tracker</Segment>
            </SegmentedControl>
            <Slider
              label="Tilt angle"
              min={0}
              max={40}
              value={values.tilt}
              onValueChange={(v) => {
                set("tilt", v);
              }}
              format={(v) => `${String(v)}°`}
              valueText={(v) => `${String(v)} degrees`}
              disabled={values.mounting === "tracker"}
              marks={[0, 20, 40].map((value) => ({
                value,
                label: `${String(value)}°`,
              }))}
            />
            <Slider
              label="Ground coverage ratio"
              min={0.2}
              max={0.7}
              step={0.01}
              value={values.coverage}
              onValueChange={(v) => {
                set("coverage", v);
              }}
              format={(v) => v.toFixed(2)}
              marks={[0.2, 0.45, 0.7].map((value) => ({
                value,
                label: String(value),
              }))}
            />
            <div className={pair}>
              <Field
                label="Row pitch"
                help="Centre to centre, between rows."
                error={
                  tooTight
                    ? "Enter at least 4 m, or rows will shade each other."
                    : undefined
                }
              >
                <NumberInput
                  value={values.pitch}
                  onValueChange={(v) => {
                    set("pitch", v);
                  }}
                  unit="m"
                  step={0.1}
                />
              </Field>
            </div>
          </CardBody>
        </SettingsSection>
        <SettingsSection
          title="Site"
          about="What stays clear inside the boundary."
        >
          <CardBody className="flex flex-col gap-5">
            <div className={pair}>
              <Field label="Boundary setback">
                <NumberInput
                  value={values.setback}
                  onValueChange={(v) => {
                    set("setback", v);
                  }}
                  unit="m"
                  min={0}
                />
              </Field>
              <Field label="Road width">
                <NumberInput
                  value={values.road}
                  onValueChange={(v) => {
                    set("road", v);
                  }}
                  unit="m"
                  min={3}
                  disabled={!values.roads}
                />
              </Field>
            </div>
            <Switch
              checked={values.roads}
              onCheckedChange={(v) => {
                set("roads", v);
              }}
            >
              Internal roads between blocks
            </Switch>
          </CardBody>
        </SettingsSection>
        <SettingsSection
          title="Inverters"
          about="Strings are sized to the inverter you choose."
        >
          <CardBody className="flex flex-col gap-5">
            <div className={pair}>
              <Field label="Inverter type">
                <Select
                  value={values.inverter}
                  onChange={(event) => {
                    set("inverter", event.target.value);
                  }}
                >
                  <option value="central">Central, 3.125 MVA</option>
                  <option value="string">String, 350 kVA</option>
                </Select>
              </Field>
              <Field label="Inverters per block">
                <NumberInput
                  value={values.perBlock}
                  onValueChange={(v) => {
                    set("perBlock", v);
                  }}
                  min={1}
                  max={12}
                  steppers
                />
              </Field>
            </div>
            <Alert tone="info">
              A change here sizes every string again when you save.
            </Alert>
          </CardBody>
        </SettingsSection>
      </div>
      <StickySaveBar
        changes={changes}
        error={tooTight ? "Fix the row pitch to save your changes." : undefined}
        onSave={() => {
          if (!tooTight) setSaved(values);
        }}
        onDiscard={() => {
          setValues(saved);
        }}
      />
    </DemoApp>
  );
}

const meta = preview.meta({
  title: "Pages/PlantParametersPage",
  component: PlantParametersPage,
  parameters: { bleed: true },
});

/** A long form of engineering values. The design system has no card for it. */
export const Default = meta.story({});

/** The first change brings in the save bar; discarding puts the values back. */
export const Changed = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("region", { name: "Unsaved changes" }),
    ).toBeNull();
    await userEvent.click(canvas.getByRole("radio", { name: "Tracker" }));
    await expect(
      canvas.getByRole("region", { name: "Unsaved changes" }),
    ).toHaveTextContent("You have 1 unsaved change");
    const pitch = canvas.getByRole("textbox", { name: "Row pitch" });
    await userEvent.clear(pitch);
    await userEvent.type(pitch, "3.5");
    await userEvent.tab();
    await expect(
      canvas.getByRole("region", { name: "Unsaved changes" }),
    ).toHaveTextContent("Fix the row pitch to save your changes.");
    await expect(pitch).toBeInvalid();
    await expect(
      canvas.getByRole("slider", { name: "Tilt angle" }),
    ).toHaveAttribute("aria-disabled", "true");
  },
});

export const Discarded = meta.story({
  play: async ({ canvas }) => {
    const pitch = canvas.getByRole("textbox", { name: "Row pitch" });
    await userEvent.clear(pitch);
    await userEvent.type(pitch, "6");
    await userEvent.tab();
    await userEvent.click(canvas.getByRole("button", { name: "Discard" }));
    await waitFor(() =>
      expect(
        canvas.queryByRole("region", { name: "Unsaved changes" }),
      ).toBeNull(),
    );
    await expect(pitch).toHaveValue("5.8");
  },
});

export const Dark = meta.story({ globals: { theme: "dark" } });
export const Mobile = meta.story({ globals: atMobile });
export const Tablet = meta.story({ globals: atTablet });
export const Desktop = meta.story({ globals: atDesktop });
