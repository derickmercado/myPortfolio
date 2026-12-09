"use client";

import { Fragment, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { marquee } from "@/lib/animations";

export default function Marquee() {
  const track = useRef<HTMLDivElement>(null);

  useGSAP(() => (track.current ? marquee(track.current, { speed: 70 }) : undefined), { scope: track });

  // the words twice over, so the loop can wrap at half width
  const words = [...site.marquee, ...site.marquee, ...site.marquee];
  const run = (copy: number) =>
    words.map((w, i) => (
      <Fragment key={`${copy}-${i}`}>
        <span>{w}</span>
        <span className="mx-[0.35em] align-middle text-[0.4em] text-ember" aria-hidden="true">+</span>
      </Fragment>
    ));

  return (
    <section aria-label={site.marquee.join(", ")} className="overflow-hidden py-[8vh]">
      <div
        ref={track}
        aria-hidden="true"
        className="flex w-max whitespace-nowrap font-display text-[clamp(72px,15vw,260px)] font-medium uppercase leading-none tracking-[-0.05em] text-[#f2f1ee] will-change-transform"
      >
        <div className="flex items-center pr-[0.35em]">{run(0)}</div>
        <div className="flex items-center pr-[0.35em]">{run(1)}</div>
      </div>
    </section>
  );
}
