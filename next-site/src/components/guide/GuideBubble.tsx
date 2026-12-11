"use client";

import { useEffect, useRef, useState } from "react";
import { useScene } from "@/lib/store";
import { prefersReduced } from "@/lib/animations";
import { figureHeightPx } from "./figure";

const TYPE_MS = 18;

/* His speech bubble and controls. Plain DOM: WebGL text reads worse and
   screen readers can't see it. Positioned from the same target the figure
   uses, so the two never drift apart. */
export default function GuideBubble({
  line, index, total, onDone, onNext, onExit,
}: {
  line: string;
  index: number;
  total: number;
  onDone: () => void;
  onNext: () => void;
  onExit: () => void;
}) {
  const target = useScene((s) => s.tourTarget);
  const mobile = useScene((s) => s.mobile);
  // the parent remounts this per stop (key), so the line never changes under it
  const [shown, setShown] = useState(() => (prefersReduced() ? line : ""));
  const done = useRef(false);

  // type the line out
  useEffect(() => {
    if (prefersReduced()) {
      done.current = true;
      onDone();
      return;
    }
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(line.slice(0, i));
      if (i >= line.length) {
        clearInterval(id);
        done.current = true;
        onDone();
      }
    }, TYPE_MS);
    return () => clearInterval(id);
  }, [line, onDone]);

  if (!target) return null;

  const finish = () => {
    if (!done.current) {
      setShown(line);
      done.current = true;
      onDone();
      return;
    }
    onNext();
  };

  const gap = figureHeightPx(mobile) / 2 + 14;
  const width = mobile ? 250 : 320;
  const half = width / 2;
  const x = Math.min(Math.max(target.x, half + 12), (typeof window === "undefined" ? 1200 : window.innerWidth) - half - 12);
  const y = Math.max(target.y - gap, 96);

  return (
    <div
      className="fixed z-[76] -translate-x-1/2 -translate-y-full"
      style={{ left: x, top: y, width }}
    >
      <div className="rounded-xl border border-white/15 bg-[#0b0d13]/95 p-4 text-[#f2f1ee] shadow-[0_18px_50px_-18px_rgba(0,0,0,.9)] backdrop-blur-sm">
        <p className="min-h-[3.2em] text-[14px] leading-[1.45]" aria-live="polite">
          {shown}
          <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-ember align-middle" aria-hidden="true" />
        </p>

        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={finish}
            className="rounded-full bg-ember px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#0a0b0f] transition-opacity hover:opacity-85"
          >
            Next
          </button>
          <button
            type="button"
            onClick={onExit}
            className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/55 hover:text-white"
          >
            Exit
          </button>
          <span className="ml-auto font-mono text-[10.5px] text-white/40">
            {index + 1} / {total}
          </span>
        </div>

        <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/12" aria-hidden="true">
          <i
            className="block h-full rounded-full bg-ember transition-[width] duration-500"
            style={{ width: `${((index + 1) / total) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
