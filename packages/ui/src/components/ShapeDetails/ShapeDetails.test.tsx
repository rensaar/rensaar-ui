import { useState } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { SiteShape } from "../Map/types.ts";
import type { ShapeFacts } from "./obstacle-facts.ts";
import {
  ChoosingMatch,
  CrossingBoundary,
  OpenBoundary,
  OtherDefect,
  ProposedMatch,
} from "./shape-flows.tsx";
import { ShapeDetails } from "./ShapeDetails.tsx";

const LINE: SiteShape = {
  id: "line",
  name: "132 kV line",
  use: "obstacle",
  obstacleType: "transmission-line",
  height: 28,
  geometry: {
    type: "LineString",
    coordinates: [
      [77.6, 15.2],
      [77.61, 15.2],
    ],
  },
};

function setup(shapes: SiteShape[]) {
  const onChange = vi.fn<(facts: ShapeFacts) => void>();
  const onAnnounce = vi.fn<(text: string) => void>();
  function Page() {
    const [own, setOwn] = useState(shapes);
    return (
      <ShapeDetails
        shapes={own}
        onAnnounce={onAnnounce}
        onChange={(facts) => {
          setOwn(own.map((s) => ({ ...s, ...facts })));
          onChange(facts);
        }}
      />
    );
  }
  render(<Page />);
  return { onChange, onAnnounce, user: userEvent.setup() };
}

describe("ShapeDetails", () => {
  it("clears a line's facts when its type changes, says so, and gives them back", async () => {
    const { onChange, onAnnounce, user } = setup([
      { ...LINE, voltage: 132, current: "DC" },
    ]);
    const type = screen.getByRole("combobox", { name: "Type" });
    await user.selectOptions(type, "Canal");
    expect(onChange).toHaveBeenLastCalledWith({
      obstacleType: "canal",
      voltage: undefined,
      current: undefined,
    });
    expect(onAnnounce).toHaveBeenLastCalledWith(
      "132 kV line changed to canal. Its voltage (132 kV) and current (DC) cleared.",
    );
    // Height stays.
    expect(screen.getByRole("textbox", { name: "Height" })).toHaveValue("28");

    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(type).toHaveValue("transmission-line");
    expect(screen.getByRole("textbox", { name: "Voltage" })).toHaveValue("132");
    expect(screen.getByRole("radio", { name: "DC" })).toBeChecked();
  });

  it("asks for a voltage once it is said to be known", async () => {
    const { onChange, user } = setup([LINE]);
    const voltage = screen.getByRole("textbox", { name: "Voltage" });
    expect(voltage).toBeDisabled();
    const notKnown = screen.getByRole("checkbox", {
      name: "Voltage not known",
    });
    await user.click(notKnown);
    expect(onChange).not.toHaveBeenCalled();
    await user.type(voltage, "220{Enter}");
    expect(onChange).toHaveBeenLastCalledWith({ voltage: 220 });
    await user.click(notKnown);
    expect(onChange).toHaveBeenLastCalledWith({ voltage: undefined });
  });

  it.each([
    ["road", "LineString", true],
    ["building", "LineString", false],
    ["road", "Polygon", false],
  ] as const)("a %s drawn as a %s: width %s", (obstacleType, type, has) => {
    const ring = [
      [77.6, 15.2],
      [77.61, 15.2],
      [77.61, 15.21],
      [77.6, 15.2],
    ] as const;
    setup([
      {
        ...LINE,
        obstacleType,
        geometry:
          type === "LineString" ? LINE.geometry : { type, coordinates: [ring] },
      },
    ]);
    expect(screen.queryByRole("textbox", { name: /^Width/ }) !== null).toBe(
      has,
    );
  });

  it("marks a shape, and renames a plot once the name is finished", async () => {
    const { onChange, user } = setup([
      { ...LINE, use: "unmarked", name: "Polygon 0412" },
    ]);
    await user.click(screen.getByRole("radio", { name: "Plot" }));
    expect(onChange).toHaveBeenLastCalledWith({ use: "plot" });
    const name = screen.getByRole("textbox", { name: "Name" });
    await user.clear(name);
    await user.type(name, "North field");
    expect(onChange).toHaveBeenCalledTimes(1);
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith({ name: "North field" });
    // An empty name is no name: the old one comes back.
    await user.clear(name);
    await user.tab();
    expect(name).toHaveValue("North field");
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("says a line drawn in parts is one line, and how long all of it is", () => {
    const [start, end] = LINE.geometry.coordinates as [
      [number, number],
      [number, number],
    ];
    setup([
      {
        ...LINE,
        geometry: {
          type: "MultiLineString",
          coordinates: [0, 1, 2].map((i) => [
            [start[0] + i * 0.02, start[1]],
            [end[0] + i * 0.02, end[1]],
          ]),
        },
      },
    ]);
    expect(screen.getByText(/line in 3 parts/)).toHaveTextContent(
      "line in 3 parts · 3,219 m",
    );
  });

  it("heads every shape with its folder, kind and size, marked or not", () => {
    const area: SiteShape = {
      id: "area",
      name: "Polygon 0412",
      folder: ["Land", "Survey 2019"],
      use: "unmarked",
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [77.6, 15.2],
            [77.601, 15.2],
            [77.601, 15.201],
            [77.6, 15.201],
            [77.6, 15.2],
          ],
        ],
      },
    };
    setup([area]);
    expect(screen.getByText(/^Survey 2019 · /)).toHaveTextContent(
      /^Survey 2019 · area · [\d.]+ ha$/,
    );
    cleanup();
    setup([
      {
        ...LINE,
        folder: ["Trees"],
        use: "unmarked",
        geometry: { type: "Point", coordinates: [77.6, 15.2] },
      },
    ]);
    expect(screen.getByText(/^Trees · /)).toHaveTextContent(/^Trees · point$/);
  });

  it("shows what several share, and changes them all at once", async () => {
    const { onChange, user } = setup([
      { ...LINE, id: "a", obstacleType: "tree", height: 9 },
      { ...LINE, id: "b", obstacleType: "tree", height: 12 },
    ]);
    expect(screen.getByRole("combobox", { name: "Type" })).toHaveValue("tree");
    const height = screen.getByRole("textbox", { name: "Height" });
    expect(height).toHaveAttribute("placeholder", "Mixed");
    await user.type(height, "10{Enter}");
    expect(onChange).toHaveBeenLastCalledWith({ height: 10 });
    expect(height).toHaveValue("10");
  });
});

describe("the fixes", () => {
  it("matches a line or a point by its distance, with 1 decimal", () => {
    render(
      <ProposedMatch
        current="132 kV line"
        distance={3.24}
        onConfirm={vi.fn()}
        onChooseAnother={vi.fn()}
        onMarkAsNew={vi.fn()}
      />,
    );
    expect(
      screen.getByText(/^It lies within 3\.2 m of the current 132 kV line\./),
    ).toBeVisible();
    cleanup();
    render(
      <ChoosingMatch current="132 kV line" by="distance" onCancel={vi.fn()} />,
    );
    expect(
      screen.getByText(
        /Each shows its largest distance from 132 kV line now\./,
      ),
    ).toBeVisible();
  });

  it("previews closing a gap while its button is pointed at or focused", async () => {
    const user = userEvent.setup();
    const onPreview = vi.fn<(on: boolean) => void>();
    const onClose = vi.fn();
    render(
      <OpenBoundary
        gap={140}
        limit={100}
        onPreview={onPreview}
        onClose={onClose}
        onLeaveOut={vi.fn()}
      />,
    );
    await user.tab();
    expect(onPreview).toHaveBeenLastCalledWith(true);
    await user.tab();
    expect(onPreview).toHaveBeenLastCalledWith(false);
    await user.click(
      screen.getByRole("button", { name: "Close with a straight line" }),
    );
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("keeps the larger part of a crossing unless the other is chosen", async () => {
    const user = userEvent.setup();
    const onKeep = vi.fn<(id: string) => void>();
    const onChoose = vi.fn<(id: string) => void>();
    render(
      <CrossingBoundary
        parts={[
          { id: "a", letter: "A", area: 16_000 },
          { id: "b", letter: "B", area: 124_000 },
        ]}
        limit={1}
        onChoose={onChoose}
        onKeep={onKeep}
        onLeaveOut={vi.fn()}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Keep part B" }));
    expect(onKeep).toHaveBeenLastCalledWith("b");
    await user.click(screen.getByRole("radio", { name: /Keep part A/ }));
    expect(onChoose).toHaveBeenLastCalledWith("a");
    await user.click(screen.getByRole("button", { name: "Keep part A" }));
    expect(onKeep).toHaveBeenLastCalledWith("a");
  });
});

it("names its fields, and what differs, in the app's words", () => {
  render(
    <ShapeDetails
      shapes={[{ ...LINE, use: "plot" }]}
      onChange={vi.fn()}
      labels={{ "details.name": "Nom" }}
    />,
  );
  expect(screen.getByRole("textbox", { name: "Nom" })).toBeInTheDocument();
  cleanup();
  render(
    <ShapeDetails
      shapes={[
        { ...LINE, id: "a", use: "plot" },
        { ...LINE, id: "b", use: "obstacle" },
      ]}
      onChange={vi.fn()}
      labels={{ "details.mixed": "Divers" }}
    />,
  );
  expect(screen.getAllByText("Divers").length).toBeGreaterThan(0);
  expect(screen.queryByText("Mixed")).not.toBeInTheDocument();
});

it("turns off each mark the shape can't have", () => {
  render(
    <ShapeDetails
      shapes={[{ ...LINE, use: "unmarked" }]}
      onChange={vi.fn()}
      marks={["obstacle"]}
    />,
  );
  expect(screen.getByRole("radio", { name: "Plot" })).toBeDisabled();
  expect(screen.getByRole("radio", { name: "Obstacle" })).toBeEnabled();
  expect(screen.getByRole("radio", { name: "Leave out" })).toBeEnabled();
  expect(
    screen.getByRole("radio", { name: "Plot" }),
  ).not.toHaveAccessibleDescription();
});

it("gives the API's reason for a mark it turns off", () => {
  render(
    <ShapeDetails
      shapes={[{ ...LINE, use: "unmarked" }]}
      onChange={vi.fn()}
      marks={["obstacle"]}
      markOff="pointNotPlot"
    />,
  );
  expect(
    screen.getByRole("radio", { name: "Plot" }),
  ).toHaveAccessibleDescription("A point cannot be a plot.");
  expect(
    screen.getByRole("radio", { name: "Obstacle" }),
  ).not.toHaveAccessibleDescription();
});

describe("a defect that can't be fixed here", () => {
  it("says why, and leaves only Leave out", async () => {
    const user = userEvent.setup();
    const onLeaveOut = vi.fn();
    const onChange = vi.fn<(facts: ShapeFacts) => void>();
    render(
      <ShapeDetails
        shapes={[{ ...LINE, use: "plot", name: "Plot 7" }]}
        onChange={onChange}
        onlyLeaveOut
        problems={
          <OtherDefect reason="too-few-corners" onLeaveOut={onLeaveOut} />
        }
      />,
    );
    expect(screen.getByText("Too few corners.")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Plot" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: "Obstacle" })).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: "Leave out" }));
    expect(onChange).toHaveBeenLastCalledWith({ use: "left-out" });
    await user.click(screen.getByRole("button", { name: "Leave out" }));
    expect(onLeaveOut).toHaveBeenCalledOnce();
  });

  it("names the largest loop in a hole that the import repairs", () => {
    render(
      <OtherDefect reason="loop-in-a-hole" limit={1} onLeaveOut={vi.fn()} />,
    );
    expect(
      screen.getByText(
        "Its edge crosses itself with a loop over 1 m². Leave the shape out, or fix it in the file and import it again.",
      ),
    ).toBeInTheDocument();
  });

  it("says a hole encloses no area when the API sends no limit", () => {
    render(<OtherDefect reason="loop-in-a-hole" onLeaveOut={vi.fn()} />);
    expect(screen.getByText("A hole cannot be repaired.")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Its edge encloses no area, so it cannot be cut out of the land. Leave the shape out, or fix it in the file and import it again.",
      ),
    ).toBeInTheDocument();
  });
});
