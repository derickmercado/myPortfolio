"use client";

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReduced } from "@/lib/animations";
import { lenisInstance, resetScroll } from "@/components/SmoothScroll";
import { useScene } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

type Nav = { navigate: (href: string) => void };
const Ctx = createContext<Nav>({ navigate: () => {} });
export const useTransitionNav = () => useContext(Ctx);

const COLS = 5;

/* Route changes: staggered columns rise over the page, the route
   swaps underneath, then the columns lift away. In-page anchors on
   the current route just scroll. */
export default function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const busy = useRef(false);

  const cols = () => Array.from(overlay.current?.children ?? []) as HTMLElement[];

  const navigate = useCallback(
    (href: string) => {
      const url = new URL(href, location.href);
      // same page + hash → smooth scroll only
      if (url.pathname === location.pathname) {
        const target = url.hash ? document.querySelector(url.hash) : null;
        if (target && lenisInstance) lenisInstance.scrollTo(target as HTMLElement);
        else if (target) target.scrollIntoView();
        else if (lenisInstance) lenisInstance.scrollTo(0);
        else scrollTo(0, 0);
        return;
      }
      if (busy.current) return;
      if (prefersReduced()) { router.push(href); return; }
      busy.current = true;
      overlay.current!.style.pointerEvents = "auto";
      gsap.timeline()
        .set(cols(), { transformOrigin: "50% 100%", scaleY: 0 })
        .to(cols(), { scaleY: 1, duration: 0.6, ease: "power3.inOut", stagger: 0.06 })
        .add(() => { pending.current = true; router.push(href); });
    },
    [router],
  );

  // new route mounted under the overlay → reset scroll state and reveal
  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    resetScroll();
    useScene.getState().set({ heroProgress: 0, aboutProgress: 0, lightProgress: 0, contactProgress: 0 });
    requestAnimationFrame(() => ScrollTrigger.refresh());
    gsap.timeline({ delay: 0.15, onComplete: () => { busy.current = false; overlay.current!.style.pointerEvents = "none"; } })
      .set(cols(), { transformOrigin: "50% 0%" })
      .to(cols(), { scaleY: 0, duration: 0.7, ease: "power3.inOut", stagger: 0.06 });
  }, [pathname]);

  return (
    <Ctx.Provider value={{ navigate }}>
      {children}
      <div ref={overlay} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] flex">
        {Array.from({ length: COLS }, (_, i) => (
          <div key={i} className="h-full flex-1 origin-bottom scale-y-0 bg-[#0a0b0f] [&:nth-child(3)]:bg-ember" />
        ))}
      </div>
    </Ctx.Provider>
  );
}
