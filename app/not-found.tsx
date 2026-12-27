import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-[#FF6500] p-8 text-center text-[#080808]">
      <h1 className="font-display text-[clamp(6rem,20vw,14rem)] leading-[0.85] uppercase">
        404
      </h1>
      <p className="mt-4 font-sans text-sm uppercase tracking-[0.22em]">
        Page Not Found
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-[#080808] px-7 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-white"
      >
        Back to Portfolio
      </Link>
    </main>
  );
}
