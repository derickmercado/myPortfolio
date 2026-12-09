"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { prefersReduced, scrubFill } from "@/lib/animations";
import { useScene } from "@/lib/store";
import { RollText } from "@/components/ui/RollLink";
import TransitionLink from "@/components/transition/TransitionLink";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function About() {
  const root = useRef<HTMLElement>(null);
  const para = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const set = useScene.getState().set;
      // the camera dollies forward and orbits while this section passes
      ScrollTrigger.create({
        trigger: root.current, start: "top bottom", end: "bottom top",
        onUpdate: (self) => set({ aboutProgress: self.progress }),
        onLeaveBack: () => set({ aboutProgress: 0 }),
      });
      if (para.current) scrubFill(para.current, root.current!);
      if (prefersReduced()) return;
      gsap.from("[data-side]", {
        opacity: 0, filter: "blur(10px)", y: 24, stagger: 0.15, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 55%" },
      });
    },
    { scope: root },
  );

  const { statement, side, moreLabel, moreHref } = site.about;

  return (
    <section ref={root} id="about" className="relative px-5 py-[22vh] md:px-10">
      <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-[1fr_minmax(0,3.2fr)_1fr] md:gap-10">
        <div data-side className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/45 md:pt-3">
          <p className="text-ember">( About )</p>
          <p className="mt-3 max-w-[22ch] normal-case tracking-normal text-white/55 md:text-[13px]">{side[0].label} — {side[0].text}</p>
        </div>

        <div>
          <p ref={para} className="font-display text-[clamp(26px,3.3vw,54px)] font-medium leading-[1.12] tracking-[-0.03em] text-[#f2f1ee] md:text-center">
            {statement}
          </p>
          <div data-side className="mt-12 flex md:justify-center">
            <TransitionLink href={moreHref} aria-label={moreLabel} className="group inline-flex items-center gap-3 rounded-full border border-white/25 px-6 py-3 font-mono text-[12px] uppercase tracking-[0.14em] text-white">
              <RollText text={moreLabel} />
              <span aria-hidden="true" className="text-ember">→</span>
            </TransitionLink>
          </div>
        </div>

        <div data-side className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/45 md:pt-3 md:text-right">
          <p>{site.location}</p>
          <p className="mt-3 normal-case tracking-normal text-white/55 md:ml-auto md:max-w-[22ch] md:text-[13px]">{side[1].label} — {side[1].text}</p>
        </div>
      </div>
    </section>
  );
}
