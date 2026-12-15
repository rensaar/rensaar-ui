import { cn } from "../lib/cn.ts";
import { Logo, type LogoProps } from "../components/BrandMark/BrandMark.tsx";

export type SiteLogoProps = Omit<LogoProps, "size" | "inverse">;

/**
 * The sun mark and a product's name, at the size of a site's bar and footer.
 * Make it a link home: `<SiteLogo asChild name="SolarLayout"><a href="/" /></SiteLogo>`.
 */
export function SiteLogo({ className, ...props }: SiteLogoProps) {
  return (
    <Logo
      className={cn("text-lg tracking-tight touch-area", className)}
      {...props}
    />
  );
}
