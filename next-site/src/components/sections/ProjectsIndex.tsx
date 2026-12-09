"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { blurReveal, prefersReduced } from "@/lib/animations";
import TransitionLink from "@/components/transition/TransitionLink";

gsap.registerPlugin(useGSAP);

/* /projects: the full list as large rows over the dark scene. */
export default function ProjectsIndex() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // the headline does the same blur-to-sharp reveal as the hero, after the overlay lifts
      root.current!.querySelectorAll<HTMLElement>("[data-blur]").forEach((el) => blurReveal(el, { delay: 0.55 }));
      if (prefersReduced()) return;
      gsap.from("[data-row]", { opacity: 0, y: 40, duration: 0.9, ease: "power3.out", stagger: 0.07, delay: 0.8 });
    },
    { scope: root },
  );

  return (
    <main ref={root} className="min-h-[100svh] bg-[#040508]/70 px-5 pb-24 pt-32 md:px-10 md:pt-44">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/50">( {String(site.projects.length).padStart(2, "0")} projects )</p>
      <h1 data-blur className="mt-4 font-display text-[clamp(56px,10vw,180px)] font-medium leading-[0.9] tracking-[-0.06em] text-[#f2f1ee]">
        All projects
      </h1>

      <ol className="mt-16 border-b border-white/10 md:mt-24">
        {site.projects.map((p, i) => {
          const row = (
            <>
              <span className="font-mono text-[11px] tracking-[0.16em] text-white/40">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-display text-[clamp(30px,4.4vw,72px)] font-medium leading-none tracking-[-0.04em] text-[#f2f1ee] transition-transform duration-500 group-hover:translate-x-2">
                {p.title}
              </span>
              <span className="text-[14px] text-white/55 md:text-right">{p.line}</span>
              <span aria-hidden="true" className="hidden text-ember md:block">{p.href ? "↗" : ""}</span>
            </>
          );
          const cls = "group grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-2 border-t border-white/10 py-7 md:grid-cols-[3rem_1.3fr_1fr_1.5rem]";
          return (
            <li key={p.title} data-row>
              {p.href ? (
                <a href={p.href} target="_blank" rel="noopener" className={cls}>{row}</a>
              ) : (
                <div className={cls}>{row}</div>
              )}
            </li>
          );
        })}
      </ol>

      <TransitionLink href="/" className="group mt-16 inline-flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.14em] text-white/80 hover:text-white">
        <span aria-hidden="true" className="transition-transform duration-500 group-hover:-translate-x-1">←</span> Back home
      </TransitionLink>
    </main>
  );
}
