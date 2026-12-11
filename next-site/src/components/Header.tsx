"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/content/site";
import { useScene } from "@/lib/store";
import { lenisInstance } from "@/components/SmoothScroll";
import TransitionLink from "@/components/transition/TransitionLink";
import { RollText } from "@/components/ui/RollLink";
import SocialLinks from "@/components/ui/SocialLinks";
import TourButton from "@/components/guide/TourButton";
import { prefersReduced } from "@/lib/animations";

const MENU = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/#services" },
  { label: "Work", href: "/#work" },
  { label: "All projects", href: "/projects" },
  { label: "Contact", href: "/#contact" },
];

/* Fixed header. Elements marked data-theme="light" flip it to
   dark-on-light while they sit under it; data-theme="split" (dark left,
   light right) keeps the logo light and makes the buttons dark.
   ScrollTrigger only fires on the change, so scrolling costs nothing. */
export default function Header() {
  const muted = useScene((s) => s.muted);
  const pathname = usePathname();
  const [theme, setTheme] = useState<"dark" | "light" | "split" | "dark">("dark");
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const active = new Map<Element, "light" | "split" | "dark">();
    const sync = () => setTheme(active.size ? Array.from(active.values()).pop()! : "dark");
    const triggers = Array.from(document.querySelectorAll<HTMLElement>("[data-theme]")).map((el) =>
      ScrollTrigger.create({
        trigger: el, start: "top 32px", end: "bottom 32px",
        refreshPriority: -1,   // measure after the pinned sections have added their scroll space
        onToggle: (self) => {
          if (self.isActive) active.set(el, el.dataset.theme as "light" | "split" | "dark"); else active.delete(el);
          sync();
        },
      }),
    );
    ScrollTrigger.sort();
    requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => { triggers.forEach((t) => t.kill()); setTheme("dark"); };
  }, [pathname]);

  // menu: stop page scroll, animate links in, Escape closes
  useEffect(() => {
    if (!open) return;
    lenisInstance?.stop();
    const btn = menuBtn.current;
    const el = panel.current!;
    if (!prefersReduced()) {
      gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "power4.inOut" });
      gsap.fromTo(el.querySelectorAll("[data-item]"), { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: "power4.out", stagger: 0.06, delay: 0.25 });
    }
    el.querySelector<HTMLElement>("a")?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", key);
    return () => { lenisInstance?.start(); removeEventListener("keydown", key); btn?.focus(); };
  }, [open]);

  const dark = theme !== "dark" && !open;          // buttons
  const logoDark = theme === "light" && !open;
  const ink = dark ? "text-[#0a0b0f]" : "text-[#f2f1ee]";
  const pillFill = dark ? "bg-[#0a0b0f] text-[#f2f1ee]" : "bg-[#f2f1ee] text-[#0a0b0f]";
  const pillLine = dark ? "border-[#0a0b0f]/40" : "border-[#f2f1ee]/40";

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-[70] transition-colors duration-500 ${ink}`}>
        <div className="flex items-center justify-between px-5 py-4 md:px-10 md:py-6">
          <TransitionLink href="/" onClick={() => setOpen(false)} className={`font-display text-[20px] font-semibold tracking-[-0.04em] transition-colors duration-500 ${logoDark ? "text-[#0a0b0f]" : "text-[#f2f1ee]"}`} aria-label={`${site.name}, home`}>
            {site.logo}<span className="text-ember">.</span>
          </TransitionLink>

          <div className="flex items-center gap-2 md:gap-3">
            <button
              type="button"
              onClick={() => useScene.getState().set({ muted: !muted })}
              aria-pressed={!muted}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              className="grid h-9 w-9 place-items-center rounded-full"
            >
              <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                {[0.5, 1, 0.7, 0.9].map((h, i) => (
                  <i
                    key={i}
                    className={`block w-[2px] bg-current ${muted ? "" : "animate-eq"}`}
                    style={{ height: muted ? "2px" : `${h * 12}px`, animationDelay: `${i * 0.12}s` }}
                  />
                ))}
              </span>
            </button>
            <button type="button" aria-label="Let's talk" onClick={() => { setOpen(false); useScene.getState().set({ contactOpen: true }); }} className={`group rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors md:px-5 ${pillFill}`}>
              <RollText text="Let's talk" />
            </button>
            <button
              ref={menuBtn}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-controls="site-menu"
              className={`group rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors md:px-5 ${pillLine}`}
            >
              <RollText text={open ? "Close" : "Menu"} />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div ref={panel} id="site-menu" className="fixed inset-0 z-[65] flex flex-col justify-end bg-[#0a0b0f] px-5 pb-10 md:px-10 md:pb-14" role="dialog" aria-modal="true" aria-label="Menu">
          <nav aria-label="Main">
            <ul>
              {MENU.map((m, i) => (
                <li key={m.href} className="overflow-hidden border-t border-white/10">
                  <TransitionLink
                    href={m.href}
                    aria-label={m.label}
                    onClick={() => setOpen(false)}
                    className="group flex items-baseline justify-between py-3 font-display text-[clamp(40px,7vw,110px)] font-medium leading-none tracking-[-0.05em] text-[#f2f1ee]"
                  >
                    <span data-item className="block"><RollText text={m.label} /></span>
                    <span data-item className="block font-mono text-[11px] tracking-[0.16em] text-white/40">{String(i + 1).padStart(2, "0")}</span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <TourButton onStarted={() => setOpen(false)} />
            <SocialLinks />
          </div>
        </div>
      )}
    </>
  );
}
