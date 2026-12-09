"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { blurReveal, prefersReduced } from "@/lib/animations";
import { useScene } from "@/lib/store";
import Magnetic from "@/components/ui/Magnetic";
import { RollText } from "@/components/ui/RollLink";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* Dark footer with drifting smoke (blurred shapes moved by transform only,
   so the GPU does it without repainting) and a giant striped wordmark. */
export default function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const h = root.current!.querySelector<HTMLElement>("[data-blur]")!;
      blurReveal(h, { scrollTrigger: { trigger: h, start: "top 85%" } });
      if (prefersReduced()) return;
      gsap.from("[data-mark]", {
        yPercent: 40, opacity: 0, duration: 1.4, ease: "power3.out",
        scrollTrigger: { trigger: "[data-mark]", start: "top bottom" },
      });
    },
    { scope: root },
  );

  const { kicker, heading, button, socials, wordmark } = site.contact;
  const mail = `mailto:${site.email}`;
  const links = socials.filter((s) => s.href);

  return (
    <footer ref={root} id="contact" className="relative overflow-hidden bg-[#050608] text-[#f2f1ee]">
      {/* smoke */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="smoke smoke-a" />
        <span className="smoke smoke-b" />
        <span className="smoke smoke-c" />
      </div>

      <div className="relative px-5 pb-6 pt-[20vh] md:px-10">
        <div className="grid gap-12 md:grid-cols-[1.6fr_1fr] md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/50">{kicker}</p>
            <h2 data-blur className="mt-5 max-w-[15ch] font-display text-[clamp(44px,6.6vw,120px)] font-medium leading-[0.95] tracking-[-0.05em]">
              {heading}
            </h2>
          </div>
          <div className="md:justify-self-end">
            <Magnetic>
              <button type="button" onClick={() => useScene.getState().set({ contactOpen: true })} aria-label={button} className="group grid h-36 w-36 place-items-center rounded-full bg-ember font-mono text-[12px] uppercase tracking-[0.14em] text-[#0a0b0f] md:h-44 md:w-44">
                <RollText text={button} />
              </button>
            </Magnetic>
          </div>
        </div>

        <div className="mt-20 grid gap-8 border-t border-white/10 pt-8 font-mono text-[11px] uppercase tracking-[0.14em] text-white/45 sm:grid-cols-3">
          <div>
            <p>Email</p>
            <a href={mail} className="mt-3 block normal-case tracking-normal text-[15px] text-white/85 underline decoration-white/20 underline-offset-4 hover:decoration-ember">
              {site.email}
            </a>
          </div>
          <div>
            <p>Elsewhere</p>
            <ul className="mt-3 flex gap-5">
              {links.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener" aria-label={s.label} className="group text-white/85 hover:text-white">
                    <RollText text={s.label} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p>Based in</p>
            <p className="mt-3 normal-case tracking-normal text-[15px] text-white/85">{site.location}</p>
          </div>
        </div>

        <p data-mark aria-hidden="true" className="wordmark mt-16 select-none text-center font-display font-semibold leading-[0.78] tracking-[-0.06em]">
          {wordmark}
        </p>
        <div className="mt-4 flex justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/35">
          <p>© {site.name}</p>
          <p>Built with Next.js & three.js</p>
        </div>
      </div>
    </footer>
  );
}
