"use client";

import Image from "next/image";
import { GALLERY_WALL_ITEMS, type GalleryProjectItem } from "@/data/projects";

export function GalleryFallback({
  onSelect,
}: {
  onSelect: (item: GalleryProjectItem) => void;
}) {
  return (
    <div className="mx-auto grid w-full max-w-[1680px] grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3 p-3 sm:p-5">
      {GALLERY_WALL_ITEMS.slice(0, 10).map((item, idx) => (
        <button
          key={`${item.id}-fb-${idx}`}
          type="button"
          onClick={() => onSelect(item)}
          className="group relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-[#111] cursor-pointer"
        >
          <Image
            src={item.thumbnail}
            alt={item.alt}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        </button>
      ))}
    </div>
  );
}
