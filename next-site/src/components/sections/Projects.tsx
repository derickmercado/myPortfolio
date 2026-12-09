"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { horizontalScroll, prefersReduced } from "@/lib/animations";
import TransitionLink from "@/components/transition/TransitionLink";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReduced() || !root.current || !track.current) return;
      const scroller = horizontalScroll(root.current, track.current);

      gsap.utils.toArray<HTMLElement>("[data-project]").forEach((card) => {
        // image drifts inside its frame
        const img = card.querySelector("[data-parallax]");
        if (img) {
          gsap.fromTo(img, { xPercent: -8 }, {
            xPercent: 8, ease: "none",
            scrollTrigger: { trigger: card, containerAnimation: scroller, start: "left right", end: "right left", scrub: true },
          });
        }
        // the card nearest the middle is "active" and scales up slightly
        ScrollTrigger.create({
          trigger: card, containerAnimation: scroller, start: "left 62%", end: "right 38%",
          onToggle: (self) => card.toggleAttribute("data-active", self.isActive),
        });
      });
    },
    { scope: root },
  );

  const projects = site.projects;

  return (
    <section ref={root} id="work" aria-labelledby="work-title" className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-24 motion-reduce:overflow-visible">
      <div className="mb-10 flex items-end justify-between px-5 md:px-10">
        <h2 id="work-title" className="font-display text-[clamp(36px,4.6vw,76px)] font-medium leading-none tracking-[-0.05em]">
          Selected work
        </h2>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/50">
          ( {String(projects.length).padStart(2, "0")} projects )
        </p>
      </div>

      <div ref={track} className="flex w-max items-stretch pl-5 will-change-transform md:pl-10 motion-reduce:w-auto motion-reduce:overflow-x-auto">
        {projects.map((p, i) => (
          <article
            key={p.title}
            data-project
            className="group/card w-[78vw] shrink-0 scale-[0.94] border-l border-black/15 px-5 transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] data-[active]:scale-100 sm:w-[56vw] md:w-[38vw] md:px-7 lg:w-[30vw]"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#0a0b0f]">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  data-parallax
                  src={p.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-y-0 -left-[10%] h-full w-[120%] max-w-none object-cover object-left-top transition-transform duration-700 group-hover/card:scale-[1.03]"
                />
              ) : (
                <div data-parallax className="absolute inset-y-0 -left-[10%] grid w-[120%] place-items-center bg-[radial-gradient(circle_at_50%_60%,rgba(255,106,43,.22),transparent_60%)]">
                  <span className="font-display text-[clamp(60px,8vw,140px)] font-medium tracking-[-0.06em] text-white/90">
                    {p.title.split(" ").map((w) => w[0]).join("")}
                  </span>
                </div>
              )}
              <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-white/85 backdrop-blur">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-5 font-display text-[clamp(22px,2vw,30px)] font-medium tracking-[-0.03em]">{p.title}</h3>
            <p className="mt-1 text-[14px] leading-[1.45] text-black/60">{p.line}</p>
            {p.href ? (
              <a href={p.href} target="_blank" rel="noopener" className="group/link mt-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
                <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 group-hover/link:bg-[length:0%_1px]">
                  Explore project
                </span>
                <span aria-hidden="true" className="transition-transform duration-500 group-hover/link:translate-x-1">→</span>
              </a>
            ) : (
              <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-black/45">Private client repo · demo on request</p>
            )}
          </article>
        ))}

        <div className="flex w-[78vw] shrink-0 items-center justify-center border-l border-black/15 px-8 sm:w-[46vw] md:w-[30vw]">
          <TransitionLink href="/projects" className="group/cta text-center">
            <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-black/50">( All of it )</span>
            <span className="mt-4 block font-display text-[clamp(40px,4.4vw,72px)] font-medium leading-[0.95] tracking-[-0.05em]">
              View all<br />projects
            </span>
            <span className="mx-auto mt-6 grid h-14 w-14 place-items-center rounded-full bg-[#0a0b0f] text-white transition-transform duration-500 group-hover/cta:scale-110" aria-hidden="true">→</span>
          </TransitionLink>
        </div>
        <div className="w-5 shrink-0 md:w-10" aria-hidden="true" />
      </div>
    </section>
  );
}
