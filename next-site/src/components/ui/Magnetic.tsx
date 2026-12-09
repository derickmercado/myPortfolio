"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { prefersReduced } from "@/lib/animations";

gsap.registerPlugin(useGSAP);

/* Pulls its child toward the cursor while hovered, then springs back. */
export default function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const el = useRef<HTMLDivElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const node = el.current;
      if (!node || prefersReduced() || !window.matchMedia("(hover: hover)").matches) return;
      const xTo = gsap.quickTo(node, "x", { duration: 0.6, ease: "power3.out" });
      const yTo = gsap.quickTo(node, "y", { duration: 0.6, ease: "power3.out" });
      const move = contextSafe!((e: PointerEvent) => {
        const r = node.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * strength);
        yTo((e.clientY - (r.top + r.height / 2)) * strength);
      });
      const leave = contextSafe!(() => {
        gsap.to(node, { x: 0, y: 0, duration: 1, ease: "elastic.out(1, 0.35)" });
      });
      node.addEventListener("pointermove", move);
      node.addEventListener("pointerleave", leave);
      return () => {
        node.removeEventListener("pointermove", move);
        node.removeEventListener("pointerleave", leave);
      };
    },
    { scope: el },
  );

  return <div ref={el} className="inline-block">{children}</div>;
}
