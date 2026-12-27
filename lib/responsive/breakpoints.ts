export type DeviceCategory =
  | "xs-mobile"
  | "sm-mobile"
  | "md-mobile"
  | "lg-mobile"
  | "sm-tablet"
  | "tablet"
  | "sm-laptop"
  | "laptop"
  | "desktop"
  | "lg-desktop"
  | "ultrawide";

export const BREAKPOINTS = {
  xsMobile: 320,
  smMobile: 360,
  mdMobile: 390,
  lgMobile: 430,
  smTablet: 600,
  tablet: 768,
  smLaptop: 1024,
  laptop: 1280,
  desktop: 1440,
  lgDesktop: 1920,
  ultrawide: 2560,
} as const;

export function getDeviceCategory(width: number): DeviceCategory {
  if (width >= BREAKPOINTS.ultrawide) return "ultrawide";
  if (width >= BREAKPOINTS.lgDesktop) return "lg-desktop";
  if (width >= BREAKPOINTS.desktop) return "desktop";
  if (width >= BREAKPOINTS.laptop) return "laptop";
  if (width >= BREAKPOINTS.smLaptop) return "sm-laptop";
  if (width >= BREAKPOINTS.tablet) return "tablet";
  if (width >= BREAKPOINTS.smTablet) return "sm-tablet";
  if (width >= BREAKPOINTS.lgMobile) return "lg-mobile";
  if (width >= BREAKPOINTS.mdMobile) return "md-mobile";
  if (width >= BREAKPOINTS.smMobile) return "sm-mobile";
  return "xs-mobile";
}

export function isShortLandscapeViewport(width: number, height: number): boolean {
  return width > height && height <= 520;
}
