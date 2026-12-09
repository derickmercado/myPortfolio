"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { prefersReduced, splitLines } from "@/lib/animations";

gsap.registerPlugin(useGSAP);

/* A tab row of names; switching crossfades the quote and reveals
   it line by line from behind a mask. Renders nothing until real
   recommendations are added to content/site.ts. */
export default function Testimonials() {
  const list = site.testimonials;
  const [active, setActive] = useState(0);
  const quote = useRef<HTMLQuoteElement>(null);

  useGSAP(
    () => {
      const el = quote.current;
      if (!el || !list.length) return;
      el.textContent = list[active].quote;
      const lines = splitLines(el);
      if (prefersReduced()) return;
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.4 });
      gsap.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.08 });
    },
    { dependencies: [active], scope: quote },
  );

  if (!list.length) return null;
  const t = list[active];

  return (
    <section aria-labelledby="kind-words" className="px-5 py-[16vh] md:px-10">
      <h2 id="kind-words" className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/50">( Kind words )</h2>
      <div role="tablist" aria-label="Recommendations" className="mt-6 flex flex-wrap gap-2">
        {list.map((r, i) => (
          <button
            key={r.name}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls="kind-words-panel"
            onClick={() => setActive(i)}
            className={`rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
              i === active ? "border-[#0a0b0f] bg-[#0a0b0f] text-white" : "border-black/20 text-black/70 hover:border-black/50"
            }`}
          >
            {r.name}
          </button>
        ))}
      </div>
      <div id="kind-words-panel" role="tabpanel" className="mt-12 max-w-[1100px]">
        <blockquote ref={quote} className="font-display text-[clamp(26px,3.4vw,56px)] font-medium leading-[1.12] tracking-[-0.03em]">
          {t.quote}
        </blockquote>
        <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-black/55">{t.name} · {t.role}</p>
      </div>
    </section>
  );
}
