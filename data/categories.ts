export type CategorySlug =
  | "wedding"
  | "jewellery"
  | "commercial"
  | "automotive"
  | "social-media"
  | "editing";

export interface CategoryConfig {
  id: string;
  number: string;
  slug: CategorySlug;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  services: string[];
  ctaLabel: string;
  ctaHeadingLine1: string;
  ctaHeadingLine2: string;
  enquiryMessage: string;
  seoTitle: string;
  seoDescription: string;
  poster: string;
  previewVideo: string;
  supportingImages: string[];
  mood: "warm" | "luxury" | "bold" | "dynamic" | "social" | "technical";
}

export const CATEGORIES: CategoryConfig[] = [
  {
    id: "wedding",
    number: "01",
    slug: "wedding",
    title: "WEDDING STORIES",
    shortTitle: "WEDDING",
    subtitle: "Moments that become memories.",
    description:
      "Capturing emotions, celebrations and unforgettable moments through cinematic wedding content and instant social media storytelling.",
    services: [
      "Wedding content creation",
      "Pre-wedding shoots",
      "Wedding reels",
      "Haldi & Mehendi coverage",
      "Sangeet highlights",
      "Couple reels",
      "Bridal content",
      "Behind-the-scenes coverage",
      "Instant reel editing",
    ],
    ctaLabel: "EXPLORE WEDDING STORIES",
    ctaHeadingLine1: "LET'S CAPTURE",
    ctaHeadingLine2: "YOUR STORY.",
    enquiryMessage:
      "Hi Vivek, I explored your Wedding Stories portfolio and would like to know more about your wedding content creation services, availability and packages.",
    seoTitle: "Wedding Content Creator & Videographer",
    seoDescription:
      "Explore Vivek Bhatt's wedding reels, ceremony highlights, pre-wedding storytelling and instant wedding content creation.",
    poster: "/images/projects/vivek-work-10.jpg",
    previewVideo:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791990196/vivek-portfolio/Vivek_Work_10.mp4",
    supportingImages: [
      "/images/projects/vivek-work-4.jpg",
      "/images/projects/vivek-work-9.jpg",
    ],
    mood: "warm",
  },
  {
    id: "jewellery",
    number: "02",
    slug: "jewellery",
    title: "JEWELLERY & LUXURY",
    shortTitle: "JEWELLERY",
    subtitle: "Every detail deserves the spotlight.",
    description:
      "Premium visual storytelling designed to highlight craftsmanship, elegance, texture and the beauty of luxury collections.",
    services: [
      "Jewellery videography",
      "Jewellery photography",
      "Macro product visuals",
      "Luxury promotional reels",
      "Collection launches",
      "Bridal jewellery campaigns",
      "Product detail showcases",
      "Lifestyle jewellery content",
    ],
    ctaLabel: "EXPLORE LUXURY WORK",
    ctaHeadingLine1: "LET'S MAKE",
    ctaHeadingLine2: "EVERY DETAIL SHINE.",
    enquiryMessage:
      "Hi Vivek, I explored your Jewellery & Luxury portfolio and would like to discuss a jewellery shoot or promotional reel.",
    seoTitle: "Jewellery Videography & Luxury Content",
    seoDescription:
      "Macro jewellery showcases, luxury product reels and refined visual storytelling by Vivek Bhatt.",
    poster: "/images/projects/vivek-work-8.jpg",
    previewVideo:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791992125/vivek-portfolio/Vivek_Work_8.mp4",
    supportingImages: [
      "/images/projects/vivek-work-10.jpg",
      "/images/projects/vivek-work-9.jpg",
    ],
    mood: "luxury",
  },
  {
    id: "commercial",
    number: "03",
    slug: "commercial",
    title: "BRAND & COMMERCIAL",
    shortTitle: "COMMERCIAL",
    subtitle: "Visuals that build brands.",
    description:
      "Creative commercial content that communicates brand identity, showcases products and connects businesses with their audience.",
    services: [
      "Brand promotional videos",
      "Product advertisements",
      "Commercial videography",
      "Product launches",
      "Business promotional reels",
      "Social media advertising",
      "Store & showroom promotions",
      "Campaign content",
    ],
    ctaLabel: "EXPLORE COMMERCIALS",
    ctaHeadingLine1: "LET'S BUILD",
    ctaHeadingLine2: "YOUR BRAND.",
    enquiryMessage:
      "Hi Vivek, I explored your Brand & Commercial work and would like to discuss a promotional video or campaign.",
    seoTitle: "Brand Films & Commercial Video Production",
    seoDescription:
      "Commercial reels, brand promotions and product showcase videos produced and edited by Vivek Bhatt.",
    poster: "/images/projects/vivek-work-7.jpg",
    previewVideo:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791992083/vivek-portfolio/Vivek_Work_7.mp4",
    supportingImages: [
      "/images/projects/vivek-work-8.jpg",
      "/images/projects/vivek-work-3.jpg",
    ],
    mood: "bold",
  },
  {
    id: "automotive",
    number: "04",
    slug: "automotive",
    title: "AUTOMOTIVE & DELIVERY",
    shortTitle: "AUTOMOTIVE",
    subtitle: "Every delivery tells a story.",
    description:
      "Cinematic automotive visuals capturing the excitement of new beginnings, vehicle deliveries and memorable ownership experiences.",
    services: [
      "Car delivery videos",
      "Bike delivery videos",
      "Showroom promotional reels",
      "Vehicle reveal videos",
      "Automotive cinematography",
      "Customer delivery moments",
      "Vehicle detail shoots",
      "Dynamic automotive reels",
    ],
    ctaLabel: "EXPLORE AUTOMOTIVE",
    ctaHeadingLine1: "LET'S CAPTURE",
    ctaHeadingLine2: "YOUR DELIVERY.",
    enquiryMessage:
      "Hi Vivek, I explored your Automotive & Delivery portfolio and would like to book a vehicle delivery or showroom reel.",
    seoTitle: "Automotive & Vehicle Delivery Videography",
    seoDescription:
      "Showroom promotional reels and cinematic automotive storytelling by Vivek Bhatt.",
    poster: "/images/projects/vivek-work-7.jpg",
    previewVideo:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791992083/vivek-portfolio/Vivek_Work_7.mp4",
    supportingImages: [
      "/images/projects/vivek-work-3.jpg",
      "/images/projects/vivek-work-6.jpg",
    ],
    mood: "dynamic",
  },
  {
    id: "social-media",
    number: "05",
    slug: "social-media",
    title: "SOCIAL MEDIA CONTENT",
    shortTitle: "SOCIAL MEDIA",
    subtitle: "Created for the scroll.",
    description:
      "Engaging short-form content designed around storytelling, attention, personality and contemporary social media culture.",
    services: [
      "Instagram reels",
      "YouTube Shorts",
      "Trending content",
      "Influencer shoots",
      "Personal branding",
      "Lifestyle content",
      "Talking-head videos",
      "Creative social campaigns",
    ],
    ctaLabel: "EXPLORE SOCIAL CONTENT",
    ctaHeadingLine1: "LET'S CREATE",
    ctaHeadingLine2: "YOUR NEXT REEL.",
    enquiryMessage:
      "Hi Vivek, I explored your Social Media Content work and would like to collaborate on reels or short-form video.",
    seoTitle: "Instagram Reels & Social Media Content Creator",
    seoDescription:
      "High-retention vertical Instagram Reels, creator edits and lifestyle short-form storytelling by Vivek Bhatt.",
    poster: "/images/projects/vivek-work-1.jpg",
    previewVideo:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791990038/vivek-portfolio/Vivek_Work_1.mp4",
    supportingImages: [
      "/images/projects/vivek-work-3.jpg",
      "/images/projects/vivek-work-4.jpg",
    ],
    mood: "social",
  },
  {
    id: "editing",
    number: "06",
    slug: "editing",
    title: "POST-PRODUCTION",
    shortTitle: "POST-PRODUCTION",
    subtitle: "Where raw footage becomes a story.",
    description:
      "Transforming raw footage into polished visual experiences through precise editing, colour grading, motion design and creative storytelling.",
    services: [
      "Professional video editing",
      "Cinematic editing",
      "Wedding video editing",
      "Reels editing",
      "Colour correction & grading",
      "Motion graphics",
      "Sound design",
      "Before-and-after finishing",
    ],
    ctaLabel: "EXPLORE EDITING",
    ctaHeadingLine1: "LET'S EDIT",
    ctaHeadingLine2: "YOUR STORY.",
    enquiryMessage:
      "Hi Vivek, I explored your Post-Production work and would like to discuss video editing and colour grading for my footage.",
    seoTitle: "Professional Video Editing & Colour Grading",
    seoDescription:
      "Professional video editing, colour grading, motion design and post-production storytelling by Vivek Bhatt.",
    poster: "/images/projects/vivek-work-8.jpg",
    previewVideo:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791992125/vivek-portfolio/Vivek_Work_8.mp4",
    supportingImages: [
      "/images/projects/vivek-work-3.jpg",
      "/images/projects/vivek-work-1.jpg",
    ],
    mood: "technical",
  },
];

export const CATEGORY_SLUGS: CategorySlug[] = CATEGORIES.map((c) => c.slug);
export const WHATSAPP_BASE_URL = "https://wa.me/919313119830";

export function getCategoryBySlug(slug: string): CategoryConfig | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getNextCategory(slug: CategorySlug): CategoryConfig {
  const idx = CATEGORIES.findIndex((c) => c.slug === slug);
  return CATEGORIES[(idx + 1) % CATEGORIES.length];
}

export function getCategoryWhatsAppUrl(category: CategoryConfig): string {
  return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(category.enquiryMessage)}`;
}
