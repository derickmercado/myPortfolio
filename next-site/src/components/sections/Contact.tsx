"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { blurReveal } from "@/lib/animations";
import { useScene } from "@/lib/store";
import Magnetic from "@/components/ui/Magnetic";
import { RollText } from "@/components/ui/RollLink";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* Back to the dark: the 3D scene fades in behind the call to action. */
export default function Contact() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const set = useScene.getState().set;
      ScrollTrigger.create({
        trigger: root.current, start: "top 85%", end: "top 15%",
        onUpdate: (self) => set({ contactProgress: self.progress }),
        onLeaveBack: () => set({ contactProgress: 0 }),
      });
      const h = root.current!.querySelector<HTMLElement>("[data-blur]")!;
      blurReveal(h, { scrollTrigger: { trigger: h, start: "top 80%" } });
    },
    { scope: root },
  );

  const { heading, button, socials } = site.contact;
  const mail = site.email ? `mailto:${site.email}` : "";
  const links = socials.filter((s) => s.href);

  return (
    <section ref={root} id="contact" className="relative flex min-h-[100svh] flex-col justify-between px-5 pb-8 pt-[24vh] md:px-10 md:pb-10">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/50">( Contact )</p>
        <h2 data-blur className="mt-4 font-display text-[clamp(56px,10vw,190px)] font-medium leading-[0.9] tracking-[-0.06em] text-[#f2f1ee]">
          {heading}
        </h2>
        <div className="mt-12 flex flex-wrap items-center gap-6">
          <Magnetic>
            <a
              href={mail || "#contact"}
              className="group grid h-36 w-36 place-items-center rounded-full bg-ember font-mono text-[12px] uppercase tracking-[0.14em] text-[#0a0b0f] md:h-44 md:w-44"
              aria-label={button}
            >
              <RollText text={button} />
            </a>
          </Magnetic>
          {site.email && (
            <a href={mail} className="font-display text-[clamp(20px,2.4vw,36px)] tracking-[-0.03em] text-white/85 underline decoration-white/25 underline-offset-8 hover:decoration-ember">
              {site.email}
            </a>
          )}
        </div>
      </div>

      <footer className="mt-24 flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">
        <p>© {site.name}</p>
        <p>{site.location}</p>
        {links.length > 0 && (
          <ul className="flex gap-6">
            {links.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener" aria-label={s.label} className="group text-white/80 hover:text-white"><RollText text={s.label} /></a>
              </li>
            ))}
          </ul>
        )}
      </footer>
    </section>
  );
}
