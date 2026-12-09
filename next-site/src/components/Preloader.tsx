"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/content/site";
import { prefersReduced } from "@/lib/animations";
import { useScene } from "@/lib/store";

/* First-load preloader: counts 0 → 100% while fonts load and the
   WebGL chunk draws its first frame, then the wordmark swells and
   dissolves as the 3D logo grows into place behind it. */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const mark = useRef<HTMLParagraphElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const set = useScene.getState().set;
    if (prefersReduced()) { set({ loaded: true }); requestAnimationFrame(() => setGone(true)); return; }
    document.documentElement.classList.add("is-loading");

    const p = { v: 0 };
    const draw = () => { if (num.current) num.current.textContent = String(Math.round(p.v)).padStart(3, "0"); };
    // creep toward 80% on time alone; the last stretch waits for real readiness
    const creep = gsap.to(p, { v: 80, duration: 1.6, ease: "power2.out", onUpdate: draw });

    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((res) => {
        if (useScene.getState().sceneReady) return res();
        const off = useScene.subscribe((s) => { if (s.sceneReady) { off(); res(); } });
      }),
      new Promise((res) => setTimeout(res, 1200)),   // short floor so it never just flashes
    ]);
    // never hang: give up waiting for WebGL after 8s
    const timeout = new Promise((res) => setTimeout(res, 8000));

    let tl: gsap.core.Timeline | null = null;
    Promise.race([ready, timeout]).then(() => {
      creep.kill();
      tl = gsap.timeline({
        onComplete: () => {
          document.documentElement.classList.remove("is-loading");
          // the scrollbar is back: re-measure pinned sections
          ScrollTrigger.refresh();
          setGone(true);
        },
      })
        .to(p, { v: 100, duration: 0.5, ease: "power2.inOut", onUpdate: draw })
        .add(() => set({ loaded: true }))
        .to(num.current, { opacity: 0, y: -20, duration: 0.4 }, "<+0.1")
        .to(mark.current, { scale: 2.6, opacity: 0, filter: "blur(18px)", duration: 1.1, ease: "power3.in" }, "<")
        .to(root.current, { opacity: 0, duration: 0.7, ease: "power2.out" }, "-=0.5");
    });
    return () => { creep.kill(); tl?.kill(); document.documentElement.classList.remove("is-loading"); };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[100] grid place-items-center bg-[#040508]" role="status" aria-label="Loading">
      <p ref={mark} className="font-display text-[clamp(80px,16vw,260px)] font-medium tracking-[-0.06em] text-[#f2f1ee]">
        {site.logo}<span className="text-ember">.</span>
      </p>
      <p className="absolute bottom-6 left-5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/50 md:bottom-10 md:left-10">
        <span ref={num}>000</span>%
      </p>
    </div>
  );
}
