"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { blurReveal, prefersReduced } from "@/lib/animations";
import { useScene } from "@/lib/store";
import TourButton from "@/components/guide/TourButton";

gsap.registerPlugin(useGSAP);

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const holding = useScene((s) => s.holding);
  const loaded = useScene((s) => s.loaded);

  // starts once the preloader hands over (or straight away on later visits)
  useGSAP(
    () => {
      if (!loaded) return;
      gsap.utils.toArray<HTMLElement>("[data-blur]", root.current).forEach((el, i) => blurReveal(el, { delay: 0.35 + i * 0.25 }));
      if (prefersReduced()) { gsap.set("[data-fade]", { opacity: 1 }); return; }
      gsap.fromTo("[data-fade]", { opacity: 0, y: 16, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1, delay: 1.2, stagger: 0.12, ease: "power3.out" });
    },
    { scope: root, dependencies: [loaded] },
  );

  const { tagline, card, holdHint } = site.hero;

  return (
    <section ref={root} id="top" className="relative flex h-[100svh] min-h-[560px] flex-col justify-between px-5 pb-6 pt-28 md:px-10 md:pb-10 md:pt-36">
      <h1 className="font-display text-[clamp(46px,8.2vw,150px)] font-medium leading-[0.92] tracking-[-0.055em] text-[#f2f1ee]">
        {tagline.map((line) => (
          <span key={line} data-blur className="block">{line}</span>
        ))}
      </h1>

      <div data-fade className="mt-8 opacity-0">
        <TourButton />
      </div>

      <div className="flex items-end justify-between gap-6">
        <p data-fade className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/55 opacity-0 max-md:hidden">
          <span className={`mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle transition-colors ${holding ? "bg-ember shadow-[0_0_12px_#ff6a2b]" : "bg-white/50"}`} />
          {holdHint}
        </p>

        <aside data-fade className="ml-auto w-full max-w-[300px] rounded-xl border border-white/10 bg-[#0b0d13]/80 p-4 opacity-0">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/15 text-ember" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="6" rx="1.5" /><rect x="3" y="14" width="18" height="6" rx="1.5" />
                <path d="M7 7h.01M7 17h.01" />
              </svg>
            </span>
            <p className="font-mono text-[10.5px] uppercase leading-[1.5] tracking-[0.14em] text-white/80">
              {card.label}<br /><span className="text-white/50">{card.stat}</span>
            </p>
          </div>
          <p className="mt-3 text-[13px] leading-[1.5] text-white/60">{card.text}</p>
        </aside>
      </div>
    </section>
  );
}
