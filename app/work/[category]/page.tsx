import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  CATEGORY_SLUGS,
  getCategoryBySlug,
  getNextCategory,
} from "@/data/categories";
import { getProjectsByCategory } from "@/lib/categoryUtils";
import { CategoryHero } from "@/components/categories/CategoryHero";
import { CategoryGallery } from "@/components/categories/CategoryGallery";
import { CategoryEnquiry } from "@/components/categories/CategoryEnquiry";
import { NextCategory } from "@/components/categories/NextCategory";
import { VideoComparison } from "@/components/media/VideoComparison";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vivekbhatt.vercel.app";

export function generateStaticParams() {
  return CATEGORY_SLUGS.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return { title: "Category Not Found | Vivek Bhatt" };
  return {
    title: `${cat.seoTitle} | Vivek Bhatt`,
    description: cat.seoDescription,
    alternates: { canonical: `${SITE_URL}/work/${cat.slug}` },
    openGraph: {
      title: `${cat.seoTitle} | Vivek Bhatt`,
      description: cat.seoDescription,
      images: [{ url: `${SITE_URL}${cat.poster}` }],
    },
  };
}

export default async function CategoryPortfolioPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const projects = getProjectsByCategory(category.slug);
  const next = getNextCategory(category.slug);

  const rawPairProject = projects.find((p) => p.rawVideo && p.editedVideo);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: category.title,
        item: `${SITE_URL}/work/${category.slug}`,
      },
    ],
  };

  return (
    <main className="min-h-[100svh] bg-[#070707] text-[#F7F7F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CategoryHero category={category} projectCount={projects.length} />
      <CategoryGallery projects={projects} />
      {category.slug === "editing" ? (
        <VideoComparison
          rawVideo={rawPairProject?.rawVideo}
          editedVideo={rawPairProject?.editedVideo}
          poster={rawPairProject?.thumbnail}
        />
      ) : null}
      <CategoryEnquiry category={category} />
      <NextCategory next={next} />
    </main>
  );
}
