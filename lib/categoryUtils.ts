import { PROJECTS, type GalleryProjectItem } from "@/data/projects";
import type { CategorySlug } from "@/data/categories";

export function getProjectsByCategory(slug: CategorySlug): GalleryProjectItem[] {
  return PROJECTS.filter((p) => p.categories.includes(slug));
}

export function getProjectCountForCategory(slug: CategorySlug): number {
  return getProjectsByCategory(slug).length;
}
