"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { gsap } from "gsap";
import { site } from "@/content/site";
import { useScene } from "@/lib/store";
import { prefersReduced } from "@/lib/animations";
import { lenisInstance } from "@/components/SmoothScroll";

/* "Let's talk" drawer: slides in from the right. Nothing is sent to a
   server; submitting opens the visitor's email app with the message
   addressed to Derick and filled in. */
export default function ContactDrawer() {
  const open = useScene((s) => s.contactOpen);
  const close = () => useScene.getState().set({ contactOpen: false });
  const panel = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const [needs, setNeeds] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    lenisInstance?.stop();
    if (!prefersReduced()) {
      gsap.fromTo(panel.current, { xPercent: 100 }, { xPercent: 0, duration: 0.7, ease: "power4.out" });
      gsap.fromTo(shade.current, { opacity: 0 }, { opacity: 1, duration: 0.4 });
      gsap.fromTo(panel.current!.querySelectorAll("[data-in]"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, delay: 0.2, ease: "power3.out" });
    }
    panel.current?.querySelector<HTMLElement>("input")?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", key);
    return () => { lenisInstance?.start(); removeEventListener("keydown", key); back?.focus(); };
  }, [open]);

  if (!open) return null;
  const f = site.contactForm;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const name = String(d.get("name") ?? "").trim();
    const from = String(d.get("from") ?? "").trim();
    const msg = String(d.get("message") ?? "").trim();
    const body = [
      msg,
      "",
      needs.length ? `Looking for: ${needs.join(", ")}` : "",
      `From: ${name}${from ? ` <${from}>` : ""}`,
    ].filter((l, i) => l || i === 1).join("\n");
    const subject = `Project inquiry${name ? ` from ${name}` : ""}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const toggle = (n: string) => setNeeds((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]));
  const field = "w-full border-b border-black/20 bg-transparent py-3 text-[15px] outline-none placeholder:text-black/40 focus:border-black";

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-labelledby="talk-title">
      <div ref={shade} className="absolute inset-0 bg-black/50" onClick={close} aria-hidden="true" />
      <div ref={panel} className="absolute inset-y-0 right-0 flex w-full max-w-[540px] flex-col overflow-y-auto bg-[#f4f3f0] px-6 py-6 text-[#0a0b0f] md:px-10 md:py-8" data-lenis-prevent>
        <div className="flex items-center justify-between">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/50">( Let&apos;s talk )</p>
          <button type="button" onClick={close} className="rounded-full border border-black/20 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] hover:border-black/50">
            Close
          </button>
        </div>

        <h2 id="talk-title" data-in className="mt-10 font-display text-[clamp(32px,3.4vw,46px)] font-medium leading-[1] tracking-[-0.045em]">{f.heading}</h2>
        <p data-in className="mt-4 text-[14px] leading-[1.55] text-black/60">{f.sub}</p>

        <form onSubmit={submit} className="mt-8 flex flex-1 flex-col gap-5">
          <label data-in className="block">
            <span className="sr-only">Your name</span>
            <input name="name" required autoComplete="name" placeholder="Your name" className={field} />
          </label>
          <label data-in className="block">
            <span className="sr-only">Your email</span>
            <input name="from" type="email" autoComplete="email" placeholder="Your email (so I can reply)" className={field} />
          </label>

          <fieldset data-in className="mt-2">
            <legend className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-black/45">What do you need?</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {f.needs.map((n) => {
                const on = needs.includes(n);
                return (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(n)}
                    className={`rounded-full border px-3.5 py-1.5 text-[13px] transition-colors ${on ? "border-[#0a0b0f] bg-[#0a0b0f] text-white" : "border-black/20 hover:border-black/50"}`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label data-in className="block">
            <span className="sr-only">Message</span>
            <textarea name="message" required rows={5} placeholder="Tell me about the project" className={`${field} resize-none`} />
          </label>

          <div data-in className="mt-auto pt-6">
            <button type="submit" className="w-full rounded-full bg-[#0a0b0f] py-4 font-mono text-[12px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-ember hover:text-[#0a0b0f]">
              Write the email →
            </button>
            <p className="mt-4 text-center text-[13px] text-black/55">
              Or email <a href={`mailto:${site.email}`} className="underline underline-offset-4">{site.email}</a>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
