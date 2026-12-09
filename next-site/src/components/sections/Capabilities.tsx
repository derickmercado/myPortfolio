"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { prefersReduced } from "@/lib/animations";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* Numbered rows; each opens to show the tools. Height animates with
   grid-template-rows (0fr → 1fr), so no JavaScript measuring. */
export default function Capabilities() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  const list = site.capabilities;

  useGSAP(
    () => {
      if (prefersReduced()) return;
      gsap.from("[data-row]", {
        opacity: 0, y: 30, duration: 0.8, ease: "power3.out", stagger: 0.06,
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="skills" aria-labelledby="skills-title" className="px-5 py-[16vh] md:px-10">
      <div className="mb-10 flex items-end justify-between gap-6">
        <h2 id="skills-title" className="font-display text-[clamp(36px,4.6vw,76px)] font-medium leading-none tracking-[-0.05em]">
          What I work with
        </h2>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/50">( Skills )</p>
      </div>

      <ol className="border-t border-black/15">
        {list.map((c, i) => {
          const isOpen = open === i;
          const id = `cap-${i}`;
          return (
            <li key={c.title} data-row className="border-b border-black/15">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={id}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="group grid w-full grid-cols-[3rem_1fr_auto] items-center gap-4 py-5 text-left md:grid-cols-[6rem_1fr_auto] md:py-6"
                >
                  <span className="font-mono text-[12px] text-black/45">{i + 1}.</span>
                  <span className="font-display text-[clamp(22px,2.4vw,38px)] font-medium tracking-[-0.03em] transition-transform duration-500 group-hover:translate-x-1">
                    {c.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`grid h-9 w-9 place-items-center rounded-full border border-black/20 transition-[transform,background-color,color] duration-500 ${
                      isOpen ? "rotate-90 bg-[#0a0b0f] text-white" : "group-hover:border-black/50"
                    }`}
                  >
                    →
                  </span>
                </button>
              </h3>
              <div
                id={id}
                className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden">
                  <div className="grid gap-5 pb-7 pl-[3rem] md:grid-cols-[1fr_1.4fr] md:pl-[6rem]">
                    <p className="max-w-[40ch] text-[15px] leading-[1.6] text-black/65">{c.text}</p>
                    <ul className="flex flex-wrap content-start gap-2">
                      {c.tools.map((t) => (
                        <li key={t} className="rounded-full border border-black/15 px-3 py-1.5 text-[13px]">{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
