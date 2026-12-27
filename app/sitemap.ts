import type { MetadataRoute } from "next";
import { CATEGORY_SLUGS } from "@/data/categories";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vivekbhatt.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: "2026-12-27",
      changeFrequency: "monthly",
      priority: 1,
    },
    ...CATEGORY_SLUGS.map((slug) => ({
      url: `${SITE_URL}/work/${slug}`,
      lastModified: "2026-12-27",
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
  ];
}
