import type { CategorySlug } from "./categories";

export interface GalleryProjectItem {
  id: string;
  title: string;
  category: string;
  categories: CategorySlug[];
  thumbnail: string;
  videoUrl: string;
  instagramUrl?: string;
  aspectRatio: "9:16" | "16:9";
  alt: string;
  rawVideo?: string;
  editedVideo?: string;
}

/**
 * Real verified video projects extracted from vivekbhat.vercel.app.
 * To build a rich 3-column x 4-row curved cinema wall while keeping genuine media,
 * GALLERY_WALL_ITEMS arranges all 9 verified videos into a balanced wall without
 * fabricating any third-party videos or fictional clients.
 */
export const PROJECTS: GalleryProjectItem[] = [
  {
    id: "work-8",
    title: "Heritage Gold Showcase",
    category: "Product Film",
    categories: ["jewellery", "commercial", "editing"],
    thumbnail: "/images/projects/vivek-work-8.jpg",
    videoUrl:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791992125/vivek-portfolio/Vivek_Work_8.mp4",
    instagramUrl: "https://www.instagram.com/p/DXuEIlTjMnQ/",
    aspectRatio: "9:16",
    alt: "Macro heritage gold jewellery film",
  },
  {
    id: "work-10",
    title: "Dusk Venue Entrance",
    category: "Wedding Film",
    categories: ["wedding", "editing"],
    thumbnail: "/images/projects/vivek-work-10.jpg",
    videoUrl:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791990196/vivek-portfolio/Vivek_Work_10.mp4",
    instagramUrl: "https://www.instagram.com/p/DVbJtrSDMYe/",
    aspectRatio: "9:16",
    alt: "Twilight illuminated floral wedding entrance",
  },
  {
    id: "work-7",
    title: "Royal Enfield Showroom",
    category: "Commercial",
    categories: ["commercial", "automotive", "social-media", "editing"],
    thumbnail: "/images/projects/vivek-work-7.jpg",
    videoUrl:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791992083/vivek-portfolio/Vivek_Work_7.mp4",
    instagramUrl: "https://www.instagram.com/p/DbXfHP0Isgp/",
    aspectRatio: "9:16",
    alt: "Royal Enfield showroom exterior reel",
  },
  {
    id: "work-4",
    title: "Vibhuti & Rushi",
    category: "Wedding Highlight",
    categories: ["wedding", "social-media", "editing"],
    thumbnail: "/images/projects/vivek-work-4.jpg",
    videoUrl:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791991598/vivek-portfolio/Vivek_Work_4.mp4",
    instagramUrl: "https://www.instagram.com/p/Db0a5SlzAxR/",
    aspectRatio: "9:16",
    alt: "Vibhuti and Rushi outdoor wedding reel",
  },
  {
    id: "work-3",
    title: "Ahmedabad Riverfront",
    category: "Videography",
    categories: ["social-media", "commercial", "editing"],
    thumbnail: "/images/projects/vivek-work-3.jpg",
    videoUrl:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791991093/vivek-portfolio/Vivek_Work_3.mp4",
    instagramUrl: "https://www.instagram.com/p/DcoI_s7S9Mu/",
    aspectRatio: "9:16",
    alt: "Sabarmati riverfront lifestyle reel at Atal Bridge",
  },
  {
    id: "work-9",
    title: "Evening Ceremony",
    category: "Wedding Film",
    categories: ["wedding", "editing"],
    thumbnail: "/images/projects/vivek-work-9.jpg",
    videoUrl:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791992204/vivek-portfolio/Vivek_Work_9.mp4",
    instagramUrl: "https://www.instagram.com/p/DTUhF63k65r/",
    aspectRatio: "9:16",
    alt: "Groom ceremony highlight in evening lighting",
  },
  {
    id: "work-1",
    title: "Sach Batao Edit",
    category: "Creator Reel",
    categories: ["social-media", "editing"],
    thumbnail: "/images/projects/vivek-work-1.jpg",
    videoUrl:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791990038/vivek-portfolio/Vivek_Work_1.mp4",
    instagramUrl: "https://www.instagram.com/p/DeUej1aIKKH/",
    aspectRatio: "9:16",
    alt: "Creator talking-head reel edit",
  },
  {
    id: "work-2",
    title: "Family Celebration",
    category: "Event Reel",
    categories: ["wedding", "social-media", "editing"],
    thumbnail: "/images/projects/vivek-work-2.jpg",
    videoUrl:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791990295/vivek-portfolio/Vivek_Work_2.mp4",
    instagramUrl: "https://www.instagram.com/p/DeHLgtsIc6i/",
    aspectRatio: "9:16",
    alt: "Festive family wedding celebration reel",
  },
  {
    id: "work-6",
    title: "Festival Street Energy",
    category: "Videography",
    categories: ["social-media", "commercial", "editing"],
    thumbnail: "/images/projects/vivek-work-6.jpg",
    videoUrl:
      "https://res.cloudinary.com/dncosrakg/video/upload/v1791991983/vivek-portfolio/Vivek_Work_6.mp4",
    instagramUrl: "https://www.instagram.com/p/Dbxi_IZz_4R/",
    aspectRatio: "9:16",
    alt: "Outdoor street festival crowd reel",
  },
];

// Exactly 5 full rows on 5-column desktop (5 × 5 = 25 vertical 9:16 tiles)
// cycling Vivek's 9 verified reels with staggered offsets so neighbors vary cleanly.
export const GALLERY_WALL_ITEMS: GalleryProjectItem[] = Array.from(
  { length: 25 },
  (_, i) => {
    const row = Math.floor(i / 5);
    const col = i % 5;
    const index = (col * 2 + row * 3) % PROJECTS.length;
    return PROJECTS[index];
  }
);
