"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReduced } from "@/lib/animations";
import { useScene } from "@/lib/store";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* The light panel that wipes up over the dark 3D scene. As it rises,
   its inset corners open out to full bleed and the canvas fades away.
   The header reads data-theme="light" and inverts over it. */
export default function LightPanel({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const set = useScene.getState().set;
      ScrollTrigger.create({
        trigger: root.current, start: "top bottom", end: "top 15%",
        onUpdate: (self) => set({ lightProgress: self.progress }),
        onLeaveBack: () => set({ lightProgress: 0 }),
        onLeave: () => set({ lightProgress: 1 }),
      });
      if (prefersReduced()) return;
      gsap.fromTo(
        root.current,
        { clipPath: "inset(0% 5% 0% 5% round 48px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 20%", scrub: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <div ref={root} data-theme="light" className="relative bg-gradient-to-b from-[#c3c3c3] via-[#ebebea] to-white text-[#0a0b0f]">
      {children}
    </div>
  );
}
