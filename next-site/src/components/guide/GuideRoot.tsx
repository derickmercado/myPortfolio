"use client";

import dynamic from "next/dynamic";
import { guide } from "@/content/guide";
import { useScene } from "@/lib/store";
import { useTourDriver } from "@/lib/useTourDriver";
import GuideBubble from "./GuideBubble";

/* three.js is only fetched if someone actually takes the tour. */
const GuideCanvas = dynamic(() => import("./GuideCanvas"), { ssr: false });

export default function GuideRoot() {
  const active = useScene((s) => s.tourActive);
  const stop = useScene((s) => s.tourStop);
  const phase = useScene((s) => s.tourPhase);
  const { exit, advance, onLineDone } = useTourDriver();

  if (!active) return null;
  const current = guide.stops[stop];
  if (!current) return null;

  return (
    <>
      <GuideCanvas />
      {phase !== "travelling" && (
        <GuideBubble
          key={stop}
          line={current.line}
          index={stop}
          total={guide.stops.length}
          onDone={onLineDone}
          onNext={advance}
          onExit={exit}
        />
      )}
    </>
  );
}
