"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { canvasOpacity, useScene } from "@/lib/store";

/* One persistent canvas for the whole site, loaded only in the
   browser as its own chunk. Also owns the hold-to-blast input
   (mouse hold, or touch-and-hold on phones). */
const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function WebGLRoot() {
  const wrap = useRef<HTMLDivElement>(null);

  // fade the canvas as the light panel covers it (no React re-renders)
  useEffect(() => {
    const apply = (s: ReturnType<typeof useScene.getState>) => {
      if (wrap.current) wrap.current.style.opacity = String(canvasOpacity(s));
    };
    apply(useScene.getState());
    return useScene.subscribe(apply);
  }, []);

  useEffect(() => {
    const set = useScene.getState().set;
    let raf = 0;
    let start = 0;

    const charging = (now: number) => {
      set({ charge: Math.min(1, (now - start) / 1600) });
      raf = requestAnimationFrame(charging);
    };
    const down = (e: PointerEvent) => {
      const { reduced, heroProgress, loaded } = useScene.getState();
      if (!loaded || reduced || heroProgress > 0.6 || e.button !== 0) return;
      // ignore presses on links, buttons and form fields
      if ((e.target as HTMLElement).closest("a,button,input,textarea,select,[data-no-blast]")) return;
      start = performance.now();
      set({ holding: true });
      raf = requestAnimationFrame(charging);
    };
    const release = () => {
      const s = useScene.getState();
      if (!s.holding) return;
      cancelAnimationFrame(raf);
      set({ holding: false, blastAt: performance.now(), blastPower: s.charge, charge: 0 });
    };
    // a touch that turns into a scroll (or a lost window) cancels without blasting
    const cancel = () => {
      if (!useScene.getState().holding) return;
      cancelAnimationFrame(raf);
      set({ holding: false, charge: 0 });
    };

    addEventListener("pointerdown", down);
    addEventListener("pointerup", release);
    addEventListener("pointercancel", cancel);
    addEventListener("blur", cancel);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", release);
      removeEventListener("pointercancel", cancel);
      removeEventListener("blur", cancel);
    };
  }, []);

  return (
    <div ref={wrap} aria-hidden="true" className="fixed inset-0 -z-10 bg-[#040508]">
      <Scene />
    </div>
  );
}
