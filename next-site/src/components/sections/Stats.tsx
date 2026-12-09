"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { blurReveal, prefersReduced } from "@/lib/animations";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Stats() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const heading = root.current!.querySelector<HTMLElement>("[data-blur]")!;
      blurReveal(heading, { scrollTrigger: { trigger: heading, start: "top 82%" } });

      const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
      const counters = gsap.utils.toArray<HTMLElement>("[data-count]");
      if (prefersReduced()) {
        counters.forEach((el) => (el.textContent = el.dataset.count ?? ""));
        return;
      }

      // each card flies in from depth, tilted and skewed, and flattens near the centre
      const mobile = window.matchMedia("(max-width: 767px)").matches;
      cards.forEach((card, i) => {
        const side = i - (cards.length - 1) / 2; // -1, 0, 1
        gsap.fromTo(
          card,
          { z: -900, rotateX: 38, rotateY: mobile ? 0 : side * -28, skewY: side * 6 || 4, opacity: 0, y: 120 },
          {
            z: 0, rotateX: 0, rotateY: 0, skewY: 0, opacity: 1, y: 0, ease: "power2.out",
            scrollTrigger: { trigger: card, start: "top bottom", end: mobile ? "top 55%" : "top 40%", scrub: 0.6 },
          },
        );
      });

      // numbers count up once
      counters.forEach((el) => {
        const end = Number(el.dataset.count ?? 0);
        const o = { v: 0 };
        gsap.to(o, {
          v: end, duration: 1.8, ease: "power3.out",
          onUpdate: () => (el.textContent = String(Math.round(o.v))),
          scrollTrigger: { trigger: el, start: "top 75%", once: true },
        });
      });
    },
    { scope: root },
  );

  const { heading, items, stack } = site.stats;

  return (
    <section ref={root} id="highlights" className="overflow-x-clip px-5 pb-[14vh] pt-[22vh] md:px-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/50">( Highlights )</p>
      <h2 data-blur className="mt-4 max-w-[14ch] font-display text-[clamp(44px,7vw,128px)] font-medium leading-[0.95] tracking-[-0.05em]">
        {heading}
      </h2>

      <ul className="mt-16 grid gap-5 [perspective:1400px] md:mt-24 md:grid-cols-3 md:gap-6">
        {items.map((it) => (
          <li
            key={it.label}
            data-card
            className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl bg-[#0a0b0f] p-7 text-[#f2f1ee] [transform-style:preserve-3d] md:min-h-[340px] md:p-9"
          >
            <span className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-ember/25 blur-3xl" aria-hidden="true" />
            <p className="font-display text-[clamp(64px,7vw,120px)] font-medium leading-none tracking-[-0.05em]">
              <span data-count={it.value}>0</span>
              <span className="text-ember">{it.suffix || "+"}</span>
            </p>
            <p className="max-w-[26ch] text-[15px] leading-[1.45] text-white/65">{it.label}</p>
          </li>
        ))}
      </ul>

      <div className="mt-20 border-t border-black/15 pt-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/45">Tools I build with</p>
        <ul className="mt-5 flex flex-wrap gap-x-10 gap-y-4 font-display text-[clamp(20px,2.2vw,32px)] font-medium tracking-[-0.03em] text-black/80">
          {stack.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>
    </section>
  );
}
