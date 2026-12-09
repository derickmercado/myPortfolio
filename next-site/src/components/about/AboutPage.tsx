"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { blurReveal, prefersReduced, scrubBlurWords, scrubFill } from "@/lib/animations";
import LightPanel from "@/components/sections/LightPanel";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const A = site.aboutPage;

/* 1 — the statement holds in place and sharpens word by word as you scroll. */
function Intro() {
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      gsap.set(text.current, { opacity: 1 });
      scrubBlurWords(text.current!, { trigger: root.current, start: "top top", end: "bottom bottom" });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="relative h-[220svh] px-5 md:px-10">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center">
        <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.16em] text-ember">( About )</p>
        <h1 ref={text} className="max-w-[22ch] font-display text-[clamp(34px,5.4vw,96px)] font-medium leading-[1.04] tracking-[-0.045em] text-[#f2f1ee] opacity-0">
          {A.statement}
        </h1>
      </div>
    </section>
  );
}

/* 2 — portrait on ember, like a studio shot: the cut-out photo stands in
   natural colour (with a warm/teal light wash) against an orange backdrop;
   name, notes and the quote sit around it. */
function Portrait() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const r = root.current!;
      blurReveal(r.querySelector<HTMLElement>("[data-name]")!, { scrollTrigger: { trigger: r, start: "top 70%" } });
      scrubFill(r.querySelector<HTMLElement>("[data-quote]")!, r.querySelector("[data-quote]")!);
      if (prefersReduced()) return;
      gsap.utils.toArray<HTMLElement>("[data-note]", r).forEach((el) =>
        gsap.fromTo(el, { opacity: 0, filter: "blur(10px)", y: 20 }, {
          opacity: 1, filter: "blur(0px)", y: 0, duration: 1, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        }),
      );
      gsap.fromTo("[data-photo]", { yPercent: 0 }, {
        yPercent: 6, ease: "none",
        scrollTrigger: { trigger: r, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: root },
  );
  const cut = A.portrait.cutout;
  return (
    <section
      ref={root}
      data-theme="dark"
      aria-labelledby="portrait-name"
      className="relative overflow-hidden bg-[radial-gradient(70%_55%_at_50%_42%,#f0702f_0%,#d24a14_42%,#8f2a08_75%,#5a1a05_100%)] text-white"
    >
      {/* the photo */}
      <div data-photo aria-hidden="true" className="portrait-fade pointer-events-none absolute left-1/2 top-[14svh] h-[78svh] -translate-x-1/2 md:top-[3svh] md:h-[clamp(560px,150svh,1500px)]">
        <div className="relative h-full" style={{ aspectRatio: "1000 / 1200" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cut} alt="" width={1000} height={1200} decoding="async" className="h-full w-full" />
          {/* light wash: warm from the left, cool teal from the right, only on the person */}
          <div
            className="absolute inset-0 mix-blend-soft-light"
            style={{
              background: "linear-gradient(100deg, rgba(255,120,50,.9) 0%, rgba(255,140,70,.35) 45%, rgba(40,170,180,.55) 100%)",
              WebkitMaskImage: `url(${cut})`, maskImage: `url(${cut})`,
              WebkitMaskSize: "100% 100%", maskSize: "100% 100%",
            }}
          />
        </div>
      </div>
      <span className="sr-only">{A.portrait.alt}</span>

      {/* overlay text (absolute on wide screens, stacked on phones) */}
      <div className="relative px-5 pb-[8vh] md:min-h-[185svh] pt-[16svh] md:px-[9vw] md:pt-[9svh]">
        <h2 id="portrait-name" data-name className="font-display text-[clamp(44px,4.4vw,88px)] font-medium leading-none tracking-[-0.05em] text-[#efe7e1]">
          {A.name}
        </h2>
        <p data-note className="mt-4 font-display text-[clamp(18px,1.6vw,30px)] tracking-[-0.02em] text-white/70">{A.role}</p>

        <div data-note className="mt-[62svh] max-w-[230px] md:absolute md:right-[10vw] md:top-[32svh] md:mt-0">
          <span className="grid h-9 w-9 place-items-center bg-[#0a0b0f] font-display text-[13px] font-semibold" aria-hidden="true">DM</span>
          <p className="mt-4 text-[13.5px] uppercase leading-[1.3] tracking-[0.01em] text-white/90">{A.note}</p>
        </div>

        <div data-note className="mt-10 max-w-[300px] md:absolute md:left-[9vw] md:top-[68svh] md:mt-0">
          <a href={site.contact.socials[0].href} target="_blank" rel="noopener" aria-label="LinkedIn profile" className="grid h-9 w-9 place-items-center bg-[#0a0b0f] text-[15px] font-bold hover:bg-white hover:text-[#0a0b0f]">
            in
          </a>
          <p className="mt-4 text-[clamp(15px,1.05vw,18px)] leading-[1.3] text-white/90">{A.bio}</p>
        </div>

        {/* the quote, lower down, over the shirt */}
        <div className="mt-[12svh] grid items-start gap-6 md:absolute md:bottom-[9svh] md:left-[9vw] md:right-[9vw] md:mt-0 md:grid-cols-[1fr_auto]">
          <blockquote data-quote className="max-w-[17ch] font-display text-[clamp(34px,4.6vw,88px)] font-medium leading-[1.02] tracking-[-0.045em]">
            {A.quote}
          </blockquote>
          <span aria-hidden="true" className="font-display text-[clamp(60px,6vw,110px)] leading-none text-white/90">”</span>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/70 md:col-span-2">( Why I build ) · {A.quoteBy}</p>
        </div>
      </div>
    </section>
  );
}

/* 3 — where I've worked. */
function Experience() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReduced()) return;
      gsap.utils.toArray<HTMLElement>("[data-job]").forEach((el) =>
        gsap.from(el, { opacity: 0, y: 30, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } }),
      );
    },
    { scope: root },
  );
  return (
    <section ref={root} id="experience" aria-labelledby="exp-title" className="px-5 py-[16vh] md:px-10">
      <div className="mb-10 flex items-end justify-between gap-6">
        <h2 id="exp-title" className="font-display text-[clamp(36px,4.6vw,76px)] font-medium leading-none tracking-[-0.05em]">Experience</h2>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/50">( Where I&apos;ve worked )</p>
      </div>
      <ol className="border-t border-black/15">
        {A.experience.map((j) => (
          <li key={j.role + j.date} data-job className="grid gap-2 border-b border-black/15 py-7 md:grid-cols-[1.2fr_1.4fr_auto] md:gap-8">
            <div>
              <h3 className="font-display text-[clamp(22px,2.2vw,32px)] font-medium tracking-[-0.03em]">{j.role}</h3>
              <p className="mt-1 text-[14px] text-black/55">{j.org}</p>
            </div>
            <p className="max-w-[52ch] text-[15px] leading-[1.6] text-black/65">{j.note}</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-black/50 md:text-right">{j.date}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* 4 — credential cards stack on top of each other as you scroll. */
function Credentials() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReduced() || !window.matchMedia("(min-width: 768px)").matches) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-cred]");
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        // as the next card slides over, this one settles back
        gsap.fromTo(card, { scale: 1, filter: "brightness(1)" }, {
          scale: 0.94, filter: "brightness(0.93)", ease: "none",
          scrollTrigger: { trigger: next, start: "top bottom", end: "top 30%", scrub: true },
        });
      });
    },
    { scope: root },
  );
  const n = A.credentials.length;
  return (
    <section ref={root} id="credentials" aria-labelledby="cred-title" className="bg-[#ecebe8] px-5 py-[16vh] md:px-10">
      <div className="grid gap-10 md:grid-cols-[1fr_1.7fr]">
        <div className="md:sticky md:top-28 md:self-start">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/50">( {String(n).padStart(2, "0")} groups )</p>
          <h2 id="cred-title" className="mt-4 font-display text-[clamp(44px,5.6vw,100px)] font-medium leading-[0.95] tracking-[-0.05em]">Credentials</h2>
          <p className="mt-5 max-w-[30ch] text-[15px] leading-[1.6] text-black/60">TESDA NC III in web development, a Design for Six Sigma Green Belt, and a programming competition title from Grade 12.</p>
        </div>

        <div className="relative">
          {A.credentials.map((g, i) => (
            <article
              key={g.title}
              data-cred
              className="mb-6 origin-top rounded-2xl border border-black/10 bg-white p-6 shadow-[0_24px_60px_-30px_rgba(0,0,0,.35)] md:sticky md:mb-[12vh] md:min-h-[min(74vh,600px)] md:p-9"
              style={{ top: `${110 + i * 22}px` }}
            >
              <header className="flex items-baseline justify-between gap-4 border-b border-black/10 pb-5">
                <h3 className="font-display text-[clamp(26px,2.4vw,38px)] font-medium tracking-[-0.035em]">{g.title}</h3>
                <span className="font-mono text-[11px] text-black/40">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
              </header>
              <ul>
                {g.items.map((it) => (
                  <li key={it.name} className="border-b border-black/8 py-5 last:border-0 last:pb-0">
                    <p className="flex flex-wrap items-center gap-2 text-[16px] font-medium">
                      {it.name}
                      {it.tag && <span className="rounded-full bg-ember/12 px-2.5 py-0.5 font-mono text-[10.5px] text-[#c2410c]">{it.tag}</span>}
                    </p>
                    <p className="mt-1 text-[14px] leading-[1.5] text-black/55">{it.meta}</p>
                    {it.chips.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {it.chips.map((c) => <li key={c} className="rounded-md bg-black/[0.05] px-2.5 py-1 text-[12.5px]">{c}</li>)}
                      </ul>
                    )}
                    {it.date && <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-black/45">{it.date}</p>}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 5 — big staggered closing lines that slide in with the scroll. */
function Closing() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReduced()) return;
      gsap.utils.toArray<HTMLElement>("[data-line]").forEach((el, i) =>
        gsap.fromTo(el, { xPercent: i % 2 ? 12 : -12, opacity: 0 }, {
          xPercent: 0, opacity: 1, ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top 55%", scrub: true },
        }),
      );
    },
    { scope: root },
  );
  return (
    <section ref={root} aria-label={A.closing.join(" ")} className="overflow-hidden bg-[#050608] px-5 py-[18vh] md:px-10">
      {A.closing.map((l, i) => (
        <p
          key={l}
          data-line
          aria-hidden="true"
          className="font-display text-[clamp(52px,10vw,190px)] font-medium uppercase leading-[0.9] tracking-[-0.055em] text-[#f2f1ee]"
          style={{ paddingLeft: `${i * 9}vw` }}
        >
          {l}
        </p>
      ))}
    </section>
  );
}

export default function AboutPage() {
  return (
    <main>
      <Intro />
      <LightPanel>
        <Portrait />
        <Experience />
        <Credentials />
      </LightPanel>
      <Closing />
    </main>
  );
}
