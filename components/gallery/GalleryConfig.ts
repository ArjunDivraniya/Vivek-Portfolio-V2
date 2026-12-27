import type { PerformanceTier } from "@/lib/responsive/performanceConfig";
import { getPerformanceSettings } from "@/lib/responsive/performanceConfig";

export const GALLERY_CONFIG = {
  /** Strict vertical Instagram Reels format */
  tileAspect: 9 / 16,
  gapX: 0.11,
  gapY: 0.12,
  horizontalCurve: 0.11,
  verticalCurve: 0.048,
  barrelDistortion: 0.22,
  chromaticAberration: 0.0075,
  cameraZ: 6.2,
  cameraFov: 44,
  maxActiveVideosDesktop: 7,
  maxActiveVideosMobile: 2,
} as const;

export interface GalleryResponsiveConfig {
  columns: number;
  wallOverscan: number;
  gapX: number;
  gapY: number;
  horizontalCurve: number;
  verticalCurve: number;
  barrelDistortion: number;
  chromaticAberration: number;
  segments: [number, number];
  maxActiveVideos: number;
  isMobile: boolean;
}

export function getGalleryColumns(viewportWidthPx: number): number {
  if (viewportWidthPx >= 2560) return 6;
  if (viewportWidthPx >= 1600) return 5;
  if (viewportWidthPx >= 1024) return 4;
  if (viewportWidthPx >= 600) return 3;
  return 2;
}

export function getGalleryResponsiveConfig(
  viewportWidth: number,
  viewportHeight: number,
  tier: PerformanceTier
): GalleryResponsiveConfig {
  const perf = getPerformanceSettings(tier, viewportWidth);
  const columns = getGalleryColumns(viewportWidth);
  const isShortLandscape = viewportWidth > viewportHeight && viewportHeight <= 520;
  const isMobile = viewportWidth < 600;
  const isTablet = viewportWidth >= 600 && viewportWidth < 1024;
  const isLaptop = viewportWidth >= 1024 && viewportWidth < 1600;
  const isUltrawide = viewportWidth >= 2560;

  if (isMobile || isShortLandscape) {
    return {
      columns: isShortLandscape ? 3 : columns,
      wallOverscan: 1.05,
      gapX: 0.07,
      gapY: 0.08,
      horizontalCurve: tier === "low" ? 0.04 : 0.06,
      verticalCurve: tier === "low" ? 0.018 : 0.026,
      barrelDistortion: tier === "low" ? 0.08 : 0.12,
      chromaticAberration: tier === "low" ? 0.0 : 0.0025,
      segments: perf.gallerySegments,
      maxActiveVideos: Math.min(perf.maxActiveVideos, 2),
      isMobile: true,
    };
  }

  if (isTablet) {
    return {
      columns,
      wallOverscan: 1.05,
      gapX: 0.09,
      gapY: 0.1,
      horizontalCurve: 0.082,
      verticalCurve: 0.036,
      barrelDistortion: 0.16,
      chromaticAberration: tier === "low" ? 0.002 : 0.0045,
      segments: perf.gallerySegments,
      maxActiveVideos: Math.min(perf.maxActiveVideos, 3),
      isMobile: false,
    };
  }

  if (isLaptop) {
    return {
      columns,
      wallOverscan: 1.04,
      gapX: 0.1,
      gapY: 0.11,
      horizontalCurve: 0.096,
      verticalCurve: 0.042,
      barrelDistortion: 0.19,
      chromaticAberration: 0.006,
      segments: perf.gallerySegments,
      maxActiveVideos: Math.min(perf.maxActiveVideos, 5),
      isMobile: false,
    };
  }

  return {
    columns,
    wallOverscan: isUltrawide ? 1.03 : 1.04,
    gapX: GALLERY_CONFIG.gapX,
    gapY: GALLERY_CONFIG.gapY,
    horizontalCurve: isUltrawide ? 0.115 : GALLERY_CONFIG.horizontalCurve,
    verticalCurve: GALLERY_CONFIG.verticalCurve,
    barrelDistortion: GALLERY_CONFIG.barrelDistortion,
    chromaticAberration: isUltrawide ? 0.008 : GALLERY_CONFIG.chromaticAberration,
    segments: perf.gallerySegments,
    maxActiveVideos: perf.maxActiveVideos,
    isMobile: false,
  };
}
