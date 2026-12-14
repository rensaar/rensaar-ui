import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "./DescriptionList.tsx";

describe("DescriptionList", () => {
  it("renders a dl of terms and values inside a container", () => {
    render(
      <DescriptionList aria-label="Build">
        <DescriptionItem>
          <DescriptionTerm>Version</DescriptionTerm>
          <DescriptionDetails>1.5.0</DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Commit</DescriptionTerm>
          <DescriptionDetails>
            <code>8f0f35c</code>
          </DescriptionDetails>
        </DescriptionItem>
      </DescriptionList>,
    );
    const list = screen.getByLabelText("Build");
    expect(list.tagName).toBe("DL");
    expect(list.parentElement).toHaveClass("@container");
    expect(screen.getAllByRole("term").map((t) => t.textContent)).toEqual([
      "Version",
      "Commit",
    ]);
    expect(screen.getAllByRole("definition")).toHaveLength(2);
    expect(list.querySelectorAll(":scope > div > dt + dd")).toHaveLength(2);
  });

  it("sets terms muted and values in body, figures in data", () => {
    render(
      <DescriptionList>
        <DescriptionTerm>Capacity</DescriptionTerm>
        <DescriptionDetails numeric>12.4 MWp</DescriptionDetails>
        <DescriptionTerm>Site</DescriptionTerm>
        <DescriptionDetails>Bhadla, Rajasthan</DescriptionDetails>
      </DescriptionList>,
    );
    expect(screen.getByText("Capacity")).toHaveClass(
      "text-field-label",
      "text-muted",
    );
    expect(screen.getByText("12.4 MWp")).toHaveClass(
      "font-dense",
      "text-data",
      "tabular-nums",
    );
    const site = screen.getByText("Bhadla, Rajasthan");
    expect(site).not.toHaveClass("font-dense");
    expect(site).toHaveClass("wrap-anywhere", "min-w-0");
  });

  it("passes className and other props to the dl, and wrapperClassName to the wrapper", () => {
    render(
      <DescriptionList
        className="mt-4"
        wrapperClassName="max-w-page"
        data-testid="dl"
      />,
    );
    const dl = screen.getByTestId("dl");
    expect(dl).toHaveClass("mt-4");
    expect(dl.parentElement).toHaveClass("max-w-page");
  });
});
