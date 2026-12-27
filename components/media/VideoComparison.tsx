"use client";

import { useRef, useState } from "react";
import { MoveHorizontal, Pause, Play } from "lucide-react";

interface VideoComparisonProps {
  rawVideo?: string;
  editedVideo?: string;
  poster?: string;
}

/**
 * Exclusive Post-Production draggable BEFORE / AFTER synchronised video comparison.
 * Never fabricates unrelated clips: displays an honest configuration-ready state when
 * matching raw + graded footage pairs have not yet been supplied.
 */
export function VideoComparison({ rawVideo, editedVideo, poster }: VideoComparisonProps) {
  const rawRef = useRef<HTMLVideoElement>(null);
  const editedRef = useRef<HTMLVideoElement>(null);
  const [pos, setPos] = useState(50);
  const [playing, setPlaying] = useState(false);

  const hasPair = Boolean(rawVideo && editedVideo);

  const togglePlay = () => {
    const r = rawRef.current;
    const e = editedRef.current;
    if (!r || !e) return;
    if (r.paused) {
      e.currentTime = r.currentTime;
      Promise.all([r.play(), e.play()]).then(() => setPlaying(true)).catch(() => {});
    } else {
      r.pause();
      e.pause();
      setPlaying(false);
    }
  };

  return (
    <section className="mx-auto w-[92vw] max-w-[1440px] py-16 sm:py-24 border-t border-white/10">
      <div className="mb-10 flex flex-col gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#FF8500]">
          Interactive Comparison
        </span>
        <h2 className="font-display text-[clamp(2.2rem,6.5vw,5.8rem)] uppercase leading-[0.88] text-[#F7F7F5]">
          BEFORE. <span className="text-[#FF6500]">AFTER.</span>{" "}
          <span className="block text-[#F7F7F5]/85">THE DIFFERENCE.</span>
        </h2>
      </div>

      {hasPair ? (
        <div className="flex flex-col gap-4">
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/14 bg-[#0D0D0D] select-none">
            <video
              ref={editedRef}
              src={editedVideo}
              poster={poster}
              muted
              loop
              playsInline
              onTimeUpdate={() => {
                if (rawRef.current && editedRef.current) {
                  const drift = Math.abs(rawRef.current.currentTime - editedRef.current.currentTime);
                  if (drift > 0.12) editedRef.current.currentTime = rawRef.current.currentTime;
                }
              }}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
            >
              <video
                ref={rawRef}
                src={rawVideo}
                poster={poster}
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            </div>

            <span className="pointer-events-none absolute top-4 left-4 rounded-full border border-white/15 bg-black/65 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur-md">
              Raw Footage
            </span>
            <span className="pointer-events-none absolute top-4 right-4 rounded-full border border-[#FF6500]/50 bg-[#FF6500]/20 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF9D4D] backdrop-blur-md">
              Final Edit
            </span>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#FF6500] shadow-[0_0_16px_rgba(255,101,0,0.9)]"
              style={{ left: `${pos}%` }}
            >
              <span className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#FF8500] bg-[#070707]/92 text-white shadow-lg">
                <MoveHorizontal className="h-5 w-5 text-[#FF8500]" />
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              aria-label="Compare raw footage and final edit"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0 touch-pan-y"
            />
          </div>

          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white hover:border-[#FF6500]/60 cursor-pointer"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            <span>{playing ? "Pause Both" : "Play Synchronised"}</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/18 bg-[#101010] p-8 sm:p-12 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF8500]">
            Ready For Authentic Comparison Pair
          </p>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#A3A3A3]">
            Drop matching ungraded (<code className="text-white/80">rawVideo</code>) and
            final graded (<code className="text-white/80">editedVideo</code>) exports into{" "}
            <code className="text-white/80">public/media/comparisons/</code> and attach them
            to any editing project in <code className="text-white/80">data/projects.ts</code> to
            activate the synchronised draggable slider. No unrelated clips are simulated here.
          </p>
        </div>
      )}
    </section>
  );
}
