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
    expect(screen.getAllByRole("term").map((t) => t.textContent)).toEqual([
      "Version",
      "Commit",
    ]);
    expect(screen.getAllByRole("definition")).toHaveLength(2);
    expect(list.querySelectorAll(":scope > div > dt + dd")).toHaveLength(2);
  });
});
