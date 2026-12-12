import referencePhoto from "@rensaar/tokens/photography/reference-photo.jpg";
import { Duotone, Figure, Grid, GridCell } from "@rensaar/ui";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { rgb } from "../checks";
import { atDesktop, atMobile, atTablet } from "../viewports";

const meta = preview.meta({
  title: "Components/Duotone and figure",
  component: Duotone,
});

const alt =
  "A hydroelectric dam with its spillway, a switchyard and transmission towers in front, and a reservoir and hills behind";

const Photo = () => (
  <Figure
    caption="The reference photograph, duotoned and framed."
    className="max-w-tablet"
  >
    <Duotone>
      <img src={referencePhoto} alt={alt} />
    </Duotone>
  </Figure>
);

export const Default = meta.story({
  render: Photo,
  play: async ({ canvas }) => {
    const figure = canvas.getByRole("figure");
    await expect(figure.querySelector("figcaption")).toHaveTextContent(
      "The reference photograph, duotoned and framed.",
    );
    const img = canvas.getByRole("img", { name: alt });
    const overlay = img.nextElementSibling as HTMLElement;
    await expect(getComputedStyle(overlay).mixBlendMode).toBe("color");
    await expect(getComputedStyle(overlay).backgroundColor).toBe(
      rgb("color-accent"),
    );
  },
});

export const WithoutCaption = meta.story({
  render: () => (
    <Duotone className="max-w-tablet">
      <img src={referencePhoto} alt={alt} />
    </Duotone>
  ),
});

const Gallery = () => (
  <Grid>
    {[1, 2, 3].map((n) => (
      <GridCell key={n}>
        <Figure caption={`Site photograph ${String(n)}.`}>
          <Duotone>
            <img src={referencePhoto} alt={alt} />
          </Duotone>
        </Figure>
      </GridCell>
    ))}
  </Grid>
);

export const Mobile = meta.story({ render: Gallery, globals: atMobile });
export const Tablet = meta.story({ render: Gallery, globals: atTablet });
export const Desktop = meta.story({ render: Gallery, globals: atDesktop });
