"use client";

import { guide } from "@/content/guide";
import { useScene } from "@/lib/store";
import { startTour } from "@/lib/useTourDriver";

/* Starts the guided tour. Never automatic, never a popup. */
export default function TourButton({
  className = "", tone = "dark", onStarted,
}: { className?: string; tone?: "dark" | "light"; onStarted?: () => void }) {
  const active = useScene((s) => s.tourActive);
  if (active) return null;

  const line =
    tone === "dark"
      ? "border-white/25 text-white/85 hover:border-white/60 hover:text-white"
      : "border-black/25 text-black/75 hover:border-black/60 hover:text-black";

  return (
    <button
      type="button"
      onClick={() => { onStarted?.(); startTour(); }}
      className={`inline-flex items-center gap-2.5 rounded-full border px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${line} ${className}`}
    >
      <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true" className="text-ember">
        <path d="M8 5.5v13l11-6.5z" />
      </svg>
      {guide.cta}
    </button>
  );
}
