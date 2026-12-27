export type PerformanceTier = "high" | "medium" | "low";

export interface PerformanceSettings {
  tier: PerformanceTier;
  dpr: [number, number];
  gallerySegments: [number, number];
  filmstripSegments: number;
  maxActiveVideos: number;
  anisotropy: number;
}

export function getPerformanceSettings(
  tier: PerformanceTier,
  viewportWidth: number
): PerformanceSettings {
  const isSmallScreen = viewportWidth < 768;

  if (tier === "low") {
    return {
      tier,
      dpr: [1, 1.15],
      gallerySegments: [8, 12],
      filmstripSegments: 64,
      maxActiveVideos: isSmallScreen ? 1 : 3,
      anisotropy: 2,
    };
  }

  if (tier === "medium") {
    return {
      tier,
      dpr: [1, isSmallScreen ? 1.25 : 1.5],
      gallerySegments: isSmallScreen ? [10, 14] : [14, 20],
      filmstripSegments: isSmallScreen ? 84 : 128,
      maxActiveVideos: isSmallScreen ? 2 : 5,
      anisotropy: 4,
    };
  }

  return {
    tier,
    dpr: [1, isSmallScreen ? 1.35 : 1.75],
    gallerySegments: isSmallScreen ? [12, 16] : [16, 24],
    filmstripSegments: isSmallScreen ? 96 : 160,
    maxActiveVideos: isSmallScreen ? 2 : 7,
    anisotropy: 8,
  };
}
