"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { guide, type Stop } from "@/content/guide";
import { useScene } from "@/lib/store";
import { lenisInstance } from "@/components/SmoothScroll";
import { useTransitionNav } from "@/components/transition/TransitionProvider";
import { figureHeightPx, figureWidthPx } from "@/components/guide/figure";

const SETTLE_MS = 1700;      // hard cap on waiting for a scroll
const AFTER_ROUTE_MS = 1300; // after a page change: let the wipe finish resetting scroll, and ScrollTrigger refresh
const HOLD_MS = 2600;        // pause after he finishes a line

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

/** When the tour began, so leftover trackpad momentum doesn't end it instantly. */
let startedAt = 0;

/** Start the tour. Callable from anywhere — the driver reacts to the store. */
export function startTour() {
  const first = guide.stops.findIndex((s) => s.page === window.location.pathname);
  startedAt = performance.now();
  useScene.getState().set({
    tourActive: true,
    tourStop: first >= 0 ? first : 0,
    tourPhase: "travelling",
    tourTarget: null,
    contactOpen: false,
  });
}

/** Where to scroll so this stop's subject is on screen. */
function scrollTargetFor(stop: Stop): number | null {
  const el = document.querySelector(stop.anchor);
  if (!el) return null;

  // pinned sections: scroll to a fraction of the pin's range, not to the element
  if (stop.offset !== undefined) {
    const pin = ScrollTrigger.getAll().find((t) => t.pin && t.trigger instanceof Element && t.trigger.contains(el));
    if (pin) return pin.start + stop.offset * (pin.end - pin.start);
  }

  const top = el.getBoundingClientRect().top + window.scrollY;
  return Math.max(0, top - window.innerHeight * 0.3);
}

/** Where he should hover, in CSS pixels (his centre). */
function placeFor(stop: Stop, el: Element) {
  const r = el.getBoundingClientRect();
  const mobile = useScene.getState().mobile;
  const w = figureWidthPx(mobile);
  const h = figureHeightPx(mobile);
  const pad = 20;

  // phones: no room beside the text, so he waits in the bottom corner while the
  // subject sits in the top third (see scrollTargetFor)
  if (mobile) return { x: window.innerWidth - w / 2 - 10, y: window.innerHeight - h / 2 - 14 };

  const x = stop.side === "right" ? r.right + w / 2 + pad : r.left - w / 2 - pad;
  const y = r.top + r.height / 2;

  return {
    x: clamp(x, w / 2 + 12, window.innerWidth - w / 2 - 12),
    // kept in the lower half so the bubble always has room above him
    y: clamp(y, window.innerHeight * 0.42, window.innerHeight - h / 2 - 20),
  };
}

function scrollTo(y: number): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => { if (!settled) { settled = true; resolve(); } };
    const lenis = lenisInstance;
    if (!lenis) {
      window.scrollTo(0, y);
      setTimeout(finish, 80);
    } else {
      lenis.scrollTo(y, { duration: 1.1, onComplete: finish });
      setTimeout(finish, SETTLE_MS);
    }
  });
}

const twoFrames = () =>
  new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

export function useTourDriver() {
  const active = useScene((s) => s.tourActive);
  const stopIndex = useScene((s) => s.tourStop);
  const pathname = usePathname();
  const { navigate } = useTransitionNav();

  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPath = useRef(pathname);
  const routeAt = useRef(0);

  const clearHold = () => { if (hold.current) { clearTimeout(hold.current); hold.current = null; } };

  const exit = useCallback(() => {
    clearHold();
    useScene.getState().set({ tourActive: false, tourTarget: null, tourStop: 0, tourPhase: "travelling" });
  }, []);

  const advance = useCallback(() => {
    clearHold();
    const s = useScene.getState();
    const next = s.tourStop + 1;
    if (next >= guide.stops.length) { exit(); return; }
    s.set({ tourStop: next, tourPhase: "travelling" });
  }, [exit]);

  /** The bubble calls this once a line has finished typing. */
  const onLineDone = useCallback(() => {
    useScene.getState().set({ tourPhase: "waiting" });
    clearHold();
    hold.current = setTimeout(advance, HOLD_MS);
  }, [advance]);

  /* run the current stop */
  useEffect(() => {
    if (!active) return;
    const stop = guide.stops[stopIndex];
    if (!stop) { exit(); return; }

    // next stop lives on another page: hand over to the page transition
    if (stop.page !== pathname) {
      useScene.getState().set({ tourTarget: null, tourPhase: "travelling" });
      navigate(stop.page);
      return;
    }

    // timed from when the new page actually arrived, not from when we left the old one
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      routeAt.current = performance.now();
    }

    let cancelled = false;
    (async () => {
      const sinceRoute = performance.now() - routeAt.current;
      if (sinceRoute < AFTER_ROUTE_MS) {
        await new Promise((r) => setTimeout(r, AFTER_ROUTE_MS - sinceRoute));
      }
      if (cancelled) return;

      const y = scrollTargetFor(stop);
      if (y !== null) await scrollTo(y);
      if (cancelled) return;

      await twoFrames();
      if (cancelled) return;

      const el = document.querySelector(stop.anchor);
      if (!el) { advance(); return; }   // section not on this page: skip it
      useScene.getState().set({ tourTarget: placeFor(stop, el), tourPhase: "speaking" });
    })();

    return () => { cancelled = true; clearHold(); };
  }, [active, stopIndex, pathname, navigate, advance, exit]);

  /* the visitor takes over: Escape, or any scroll of their own */
  useEffect(() => {
    if (!active) return;
    const bail = () => {
      if (performance.now() - startedAt < 600) return;  // ignore leftover momentum
      exit();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { exit(); return; }
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key)) bail();
    };
    addEventListener("wheel", bail, { passive: true });
    addEventListener("touchmove", bail, { passive: true });
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("wheel", bail);
      removeEventListener("touchmove", bail);
      removeEventListener("keydown", onKey);
    };
  }, [active, exit]);

  /* keep him beside his anchor if the window changes size */
  useEffect(() => {
    if (!active) return;
    const replace = () => {
      const stop = guide.stops[useScene.getState().tourStop];
      const el = stop && document.querySelector(stop.anchor);
      if (el) useScene.getState().set({ tourTarget: placeFor(stop, el) });
    };
    addEventListener("resize", replace);
    return () => removeEventListener("resize", replace);
  }, [active]);

  useEffect(() => () => clearHold(), []);

  return { exit, advance, onLineDone };
}
