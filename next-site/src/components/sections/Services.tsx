"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { prefersReduced } from "@/lib/animations";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* Split screen: a sticky dark panel on the left shows the project behind
   each service; the light column on the right scrolls through the services.
   The panel swaps (crossfade + slight scale) as each service reaches the middle. */

function Shot({ title, image }: { title: string; image: string }) {
  return image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-left-top" />
  ) : (
    <div className="grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_60%,rgba(255,106,43,.25),transparent_62%)]">
      <span className="font-display text-[clamp(56px,7vw,120px)] font-medium tracking-[-0.06em] text-white/90">{title}</span>
    </div>
  );
}

export default function Services() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const list = site.services;

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-service]").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el, start: "top 55%", end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(i),
        });
        if (prefersReduced()) return;
        gsap.from(el.querySelectorAll("[data-in]"), {
          opacity: 0, y: 28, duration: 0.9, ease: "power3.out", stagger: 0.06,
          scrollTrigger: { trigger: el, start: "top 70%" },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="services" data-theme="split" aria-labelledby="services-title" className="relative md:grid md:grid-cols-2">
      {/* left: sticky project panel (desktop) */}
      <div className="sticky top-0 hidden h-[100svh] flex-col justify-center bg-[#0a0b0f] px-10 text-white md:flex">
        <p className="mb-6 max-w-[30ch] font-mono text-[11px] uppercase leading-[1.6] tracking-[0.16em] text-white/55">
          Built for real clients
          <br />
          <span className="text-white/35">( {list[active].project} )</span>
        </p>
        <div className="relative aspect-[16/11] w-full overflow-hidden rounded-xl border border-white/10 bg-black">
          {list.map((s, i) => (
            <div
              key={s.title}
              aria-hidden={i !== active}
              className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(.2,.7,.2,1)] ${
                i === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
              }`}
            >
              <Shot title={s.project} image={s.image} />
            </div>
          ))}
        </div>
        <ol className="mt-6 flex gap-2" aria-hidden="true">
          {list.map((s, i) => (
            <li key={s.title} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${i === active ? "bg-ember" : "bg-white/15"}`} />
          ))}
        </ol>
      </div>

      {/* right: the services */}
      <div className="bg-white text-[#0a0b0f]">
        <h2 id="services-title" className="sr-only">What I build</h2>
        {list.map((s, i) => (
          <article key={s.title} data-service className="flex min-h-[100svh] flex-col justify-center border-b border-black/10 px-5 py-20 md:px-14">
            <div className="mb-8 overflow-hidden rounded-xl bg-[#0a0b0f] md:hidden">
              <div className="aspect-[16/11]"><Shot title={s.project} image={s.image} /></div>
            </div>
            <p data-in className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/45">
              {String(i + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
            </p>
            <h3 data-in className="mt-4 font-display text-[clamp(34px,3.6vw,60px)] font-medium leading-[1] tracking-[-0.045em]">{s.title}</h3>
            <p data-in className="mt-5 max-w-[44ch] text-[15px] leading-[1.6] text-black/65">{s.text}</p>
            <p data-in className="mt-10 font-mono text-[10.5px] uppercase tracking-[0.16em] text-black/40">What I deliver</p>
            <ul className="mt-3 max-w-[460px]">
              {s.deliver.map((d) => (
                <li key={d} data-in className="flex items-center justify-between border-b border-black/12 py-3 text-[14.5px]">
                  {d}
                  <span aria-hidden="true" className="text-ember">+</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
