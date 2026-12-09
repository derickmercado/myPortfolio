"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useScene } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

/** The live Lenis instance (null with reduced motion). */
export let lenisInstance: Lenis | null = null;

/** Jump to the top instantly (used by route changes). */
export function resetScroll() {
  if (lenisInstance) lenisInstance.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

/* Lenis drives the scroll; GSAP's ticker drives Lenis, and every
   Lenis scroll updates ScrollTrigger, so scrubbed animations and
   the 3D scene stay in step. Also tracks mouse, viewport and
   reduced-motion into the shared store. */
export default function SmoothScroll() {
  useEffect(() => {
    const set = useScene.getState().set;
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = window.matchMedia("(max-width: 767px)");
    const sync = () => set({ reduced: mqReduce.matches, mobile: mqMobile.matches });
    sync();
    mqReduce.addEventListener("change", sync);
    mqMobile.addEventListener("change", sync);

    let lenis: Lenis | null = null;
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (!mqReduce.matches) {
      lenis = new Lenis({ autoRaf: false, lerp: 0.1, anchors: { offset: 0 } });
      lenisInstance = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      set({
        scroll: max > 0 ? scrollY / max : 0,
        heroProgress: Math.min(1, Math.max(0, scrollY / innerHeight)),
      });
    };
    const onMove = (e: PointerEvent) =>
      set({ pointerSeen: true, mouse: { x: (e.clientX / innerWidth) * 2 - 1, y: -(e.clientY / innerHeight) * 2 + 1 } });

    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("pointermove", onMove, { passive: true });
    onScroll();

    return () => {
      mqReduce.removeEventListener("change", sync);
      mqMobile.removeEventListener("change", sync);
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", onMove);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenisInstance = null;
    };
  }, []);

  return null;
}
