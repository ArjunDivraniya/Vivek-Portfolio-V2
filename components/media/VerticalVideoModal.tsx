"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { GalleryProjectItem } from "@/data/projects";
import { useScrollLock } from "@/hooks/useScrollLock";
import { soundEngine } from "@/hooks/useSound";

function fmt(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function VerticalVideoModal({
  projects,
  index,
  onClose,
  onChangeIndex,
}: {
  projects: GalleryProjectItem[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchYRef = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const idleTimerRef = useRef<number | null>(null);

  const revealControls = () => {
    setControlsVisible(true);
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    if (playing) {
      idleTimerRef.current = window.setTimeout(() => setControlsVisible(false), 2600);
    }
  };

  useEffect(() => {
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  const open = index !== null && Boolean(projects[index]);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && index !== null) {
        onChangeIndex((index + 1) % projects.length);
      } else if (e.key === "ArrowLeft" && index !== null) {
        onChangeIndex((index - 1 + projects.length) % projects.length);
      } else if (e.key === " " && videoRef.current) {
        e.preventDefault();
        if (videoRef.current.paused) {
          videoRef.current.play().catch(() => {});
          setPlaying(true);
        } else {
          videoRef.current.pause();
          setPlaying(false);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, projects.length, onChangeIndex, onClose]);

  if (!open || index === null) return null;
  const current = projects[index];
  const pct = duration > 0 ? (time / duration) * 100 : 0;

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const replay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().then(() => setPlaying(true)).catch(() => {});
  };

  const go = (dir: number) => {
    soundEngine.playClick();
    setTime(0);
    setPlaying(true);
    onChangeIndex((index + dir + projects.length) % projects.length);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${current.title}`}
      className="fixed inset-0 z-[80] flex flex-col items-center justify-between bg-[#050505]/96 backdrop-blur-2xl"
      style={{
        height: "100dvh",
        paddingTop: "max(0.85rem, calc(env(safe-area-inset-top, 0px) + 0.5rem))",
        paddingBottom: "max(0.85rem, calc(env(safe-area-inset-bottom, 0px) + 0.5rem))",
        paddingLeft: "max(0.85rem, env(safe-area-inset-left, 0px))",
        paddingRight: "max(0.85rem, env(safe-area-inset-right, 0px))",
      }}
      onPointerMove={revealControls}
      onTouchStart={(e) => {
        revealControls();
        touchYRef.current = e.touches[0]?.clientY ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchYRef.current === null || projects.length < 2) return;
        const dy = e.changedTouches[0].clientY - touchYRef.current;
        touchYRef.current = null;
        if (dy < -60) go(1);
        else if (dy > 60) go(-1);
      }}
    >
      {/* Top Bar */}
      <div className="flex w-full max-w-[1280px] items-center justify-between gap-3 px-1 sm:px-4 z-20">
        <div className="min-w-0">
          <span className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.2em] text-[#FF8500] block truncate">
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(projects.length).padStart(2, "0")} · {current.category}
          </span>
          <h2 className="truncate font-display text-lg sm:text-2xl uppercase tracking-tight text-white">
            {current.title}
          </h2>
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          aria-label="Close video player"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#FF6500] hover:text-[#070707] transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Centered Vertical 9:16 Video Frame sized by 100dvh with side Prev/Next controls */}
      <div className="relative flex w-full flex-1 items-center justify-center gap-3 sm:gap-8 min-h-0 py-2">
        {projects.length > 1 ? (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous video"
            className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:border-[#FF6500]/65 hover:bg-[#FF6500]/20 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        ) : null}

        <div
          className={
            current.aspectRatio === "16:9"
              ? "relative aspect-video w-[min(calc(100vw-2rem),calc(68dvh*16/9))] max-h-[68dvh] overflow-hidden rounded-2xl border border-[#FF6500]/35 bg-black shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
              : "relative aspect-[9/16] w-[min(calc(100vw-2rem),calc(70dvh*9/16))] max-h-[70dvh] overflow-hidden rounded-2xl border border-[#FF6500]/35 bg-black shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
          }
        >
          <video
            key={current.id}
            ref={videoRef}
            src={current.videoUrl}
            poster={current.thumbnail}
            muted={muted}
            autoPlay
            loop
            playsInline
            onClick={togglePlay}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            className="h-full w-full object-contain cursor-pointer"
          />

          {/* Glass Controls (auto-fade during active playback, stay visible while paused/focused) */}
          <div
            onFocus={revealControls}
            className={`lg-surface lg-surface--dark absolute inset-x-2.5 bottom-2.5 flex flex-col gap-1.5 rounded-xl px-3 py-2 transition-opacity duration-400 ${
              !playing || controlsVisible ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={time}
              onChange={(e) => {
                if (!videoRef.current) return;
                videoRef.current.currentTime = Number(e.target.value);
                setTime(Number(e.target.value));
              }}
              aria-label="Seek video"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-[#FF6500]"
              style={{
                background: `linear-gradient(to right, #FF6500 ${pct}%, rgba(255,255,255,0.2) ${pct}%)`,
              }}
            />

            <div className="flex items-center justify-between text-white">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? "Pause" : "Play"}
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:text-[#FF8500] cursor-pointer"
                >
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:text-[#FF8500] cursor-pointer"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={replay}
                  aria-label="Replay"
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:text-[#FF8500] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono text-[10px] text-white/75 tabular-nums">
                  {fmt(time)} / {fmt(duration)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => videoRef.current?.requestFullscreen?.().catch(() => {})}
                aria-label="Fullscreen"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:text-[#FF8500] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {projects.length > 1 ? (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next video"
            className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:border-[#FF6500]/65 hover:bg-[#FF6500]/20 transition-colors cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        ) : null}
      </div>

      {/* Bottom hint + explicit mobile Prev/Next buttons */}
      <div className="flex w-full max-w-[440px] flex-col items-center gap-2">
        {projects.length > 1 ? (
          <div className="flex sm:hidden items-center gap-4">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous video"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/8 text-white active:bg-[#FF6500] active:text-[#070707]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#777777]">
              Swipe or tap
            </span>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next video"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/8 text-white active:bg-[#FF6500] active:text-[#070707]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        ) : null}
        <p className="hidden sm:block font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#777777]">
          Space: Play/Pause · Arrows: Next/Prev · Esc: Close
        </p>
      </div>
    </div>
  );
}
