"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { prefersReduced } from "@/lib/animations";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* The section pins while a line draws across and the steps arrive one
   by one along it. On phones the steps simply stack and fade in. */
export default function Process() {
  const root = useRef<HTMLElement>(null);
  const { heading, sub, steps } = site.process;

  useGSAP(
    () => {
      if (prefersReduced()) return;
      const wide = window.matchMedia("(min-width: 768px)").matches;
      const items = gsap.utils.toArray<HTMLElement>("[data-step]");
      if (!wide) {
        items.forEach((el) =>
          gsap.from(el, { opacity: 0, y: 30, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 80%" } }),
        );
        return;
      }
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, pin: true, start: "top top", end: "+=140%", scrub: 0.6, anticipatePin: 1 },
      });
      tl.fromTo("[data-line]", { scaleX: 0 }, { scaleX: 1, duration: steps.length });
      items.forEach((el, i) => {
        tl.fromTo(el, { opacity: 0, y: 40, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "power2.out" }, i * 0.9);
        tl.fromTo(el.querySelector("[data-dot]"), { scale: 0 }, { scale: 1, duration: 0.3 }, i * 0.9);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="process" aria-labelledby="process-title" className="flex min-h-[100svh] flex-col justify-center bg-[#ecebe8] px-5 py-24 md:px-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/50">( Process )</p>
      <h2 id="process-title" className="mt-4 font-display text-[clamp(44px,6.4vw,112px)] font-medium leading-[0.95] tracking-[-0.05em]">
        {heading}
      </h2>
      <p className="mt-4 max-w-[34ch] text-[15px] text-black/60">{sub}</p>

      <div className="relative mt-16 md:mt-24">
        <span data-line aria-hidden="true" className="absolute left-0 right-0 top-[5px] hidden h-px origin-left bg-black/30 md:block" />
        <ol className="grid gap-12 md:grid-cols-3 md:gap-10">
          {steps.map((s, i) => (
            <li key={s.title} data-step className="relative md:pt-10">
              <span data-dot aria-hidden="true" className="absolute left-0 top-0 hidden h-[11px] w-[11px] rounded-full bg-ember md:block" />
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/45">Step {i + 1}</p>
              <h3 className="mt-3 font-display text-[clamp(26px,2.4vw,40px)] font-medium tracking-[-0.035em]">{s.title}</h3>
              <p className="mt-3 max-w-[34ch] text-[15px] leading-[1.6] text-black/65">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
