"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-[#050505] p-8 text-center text-white">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#FF6500]">
        Playback Interrupted
      </p>
      <h1 className="mt-3 font-display text-5xl sm:text-7xl uppercase">
        Something Dropped.
      </h1>
      <button
        type="button"
        onClick={reset}
        className="mt-8 rounded-full bg-[#FF6500] px-7 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#080808] cursor-pointer"
      >
        Try Again
      </button>
    </main>
  );
}
