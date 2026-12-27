"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import type { GalleryProjectItem } from "@/data/projects";
import { VerticalVideoModal } from "@/components/media/VerticalVideoModal";

function CategoryVideoCard({
  project,
  onClick,
}: {
  project: GalleryProjectItem;
  onClick: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        setHovered(true);
        videoRef.current?.play().catch(() => {});
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        setHovered(false);
        videoRef.current?.pause();
      }}
      className="group flex flex-col gap-3 text-left cursor-pointer focus-visible:outline-none"
    >
      <div
        className={
          project.aspectRatio === "16:9"
            ? "relative aspect-video w-full overflow-hidden rounded-2xl border border-white/12 bg-[#101010] transition-all duration-500 group-hover:border-[#FF6500]/65"
            : "relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#101010] transition-all duration-500 group-hover:border-[#FF6500]/65"
        }
      >
        <Image
          src={project.thumbnail}
          alt={project.alt}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
        />
        {hovered ? (
          <video
            ref={videoRef}
            src={project.videoUrl}
            poster={project.thumbnail}
            muted
            loop
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
        <span className="absolute bottom-3.5 right-3.5 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md transition-all group-hover:border-[#FF6500] group-hover:bg-[#FF6500] group-hover:text-[#070707]">
          <Play className="ml-0.5 h-4 w-4 fill-current" />
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-2 px-0.5">
        <h3 className="font-display text-lg sm:text-xl uppercase tracking-tight text-[#F7F7F5] group-hover:text-[#FF8500] transition-colors">
          {project.title}
        </h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#777777]">
          {project.aspectRatio}
        </span>
      </div>
    </button>
  );
}

export function CategoryGallery({
  projects,
}: {
  projects: GalleryProjectItem[];
}) {
  const [modalIdx, setModalIdx] = useState<number | null>(null);

  return (
    <section className="mx-auto w-[92vw] max-w-[1680px] py-14 sm:py-20">
      <div className="mb-10 flex items-center justify-between border-b border-white/10 pb-5">
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#FF8500]">
          Selected Reels
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#777777]">
          {String(projects.length).padStart(2, "0")} items
        </span>
      </div>

      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-6">
        {projects.map((p, idx) => (
          <CategoryVideoCard
            key={p.id}
            project={p}
            onClick={() => setModalIdx(idx)}
          />
        ))}
      </div>

      <VerticalVideoModal
        projects={projects}
        index={modalIdx}
        onClose={() => setModalIdx(null)}
        onChangeIndex={setModalIdx}
      />
    </section>
  );
}
