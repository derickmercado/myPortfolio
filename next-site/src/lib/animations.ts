import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* Reusable GSAP helpers. Call them inside useGSAP so tweens and
   ScrollTriggers are cleaned up with the component. */

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Wrap every character in a span (words stay unbroken). */
export function splitChars(el: HTMLElement): HTMLElement[] {
  if (el.dataset.split === "chars") return Array.from(el.querySelectorAll<HTMLElement>(".ch"));
  const text = el.textContent ?? "";
  el.setAttribute("aria-label", text);
  el.textContent = "";
  const chars: HTMLElement[] = [];
  text.split(/(\s+)/).forEach((word) => {
    if (/^\s+$/.test(word)) { el.append(" "); return; }
    const w = document.createElement("span");
    w.className = "inline-block whitespace-nowrap";
    w.setAttribute("aria-hidden", "true");
    for (const c of word) {
      const s = document.createElement("span");
      s.className = "ch inline-block";
      s.textContent = c;
      w.append(s);
      chars.push(s);
    }
    el.append(w);
  });
  el.dataset.split = "chars";
  return chars;
}

/** Wrap every word in a span. */
export function splitWords(el: HTMLElement): HTMLElement[] {
  if (el.dataset.split === "words") return Array.from(el.querySelectorAll<HTMLElement>(".wd"));
  const text = el.textContent ?? "";
  el.textContent = "";
  const words: HTMLElement[] = [];
  text.split(/\s+/).filter(Boolean).forEach((w, i) => {
    if (i) el.append(" ");
    const s = document.createElement("span");
    s.className = "wd";
    s.textContent = w;
    el.append(s);
    words.push(s);
  });
  el.dataset.split = "words";
  return words;
}

/** Group words into rendered lines, each wrapped in a clipping mask.
    Returns the inner line elements (animate their yPercent). */
export function splitLines(el: HTMLElement): HTMLElement[] {
  const text = el.textContent ?? "";
  el.textContent = "";
  const probe = text.split(/\s+/).filter(Boolean).map((w) => {
    const s = document.createElement("span");
    s.textContent = w + " ";
    el.append(s);
    return s;
  });
  const lines: string[][] = [];
  let top = -1;
  probe.forEach((s) => {
    if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; }
    lines[lines.length - 1].push(s.textContent ?? "");
  });
  el.textContent = "";
  return lines.map((words) => {
    const mask = document.createElement("span");
    mask.className = "block overflow-hidden pb-[0.08em]";
    const inner = document.createElement("span");
    inner.className = "block";
    inner.textContent = words.join("").trim();
    mask.append(inner);
    el.append(mask);
    return inner;
  });
}

/** Characters go from blurred and transparent to sharp, in random order. */
export function blurReveal(el: HTMLElement, opts: { delay?: number; duration?: number; scrollTrigger?: ScrollTrigger.Vars } = {}) {
  const chars = splitChars(el);
  gsap.set(el, { opacity: 1 });
  if (prefersReduced()) { gsap.set(chars, { opacity: 1 }); return null; }
  return gsap.fromTo(
    chars,
    { opacity: 0, filter: "blur(14px)", yPercent: 20 },
    {
      opacity: 1, filter: "blur(0px)", yPercent: 0,
      duration: opts.duration ?? 1.1, delay: opts.delay ?? 0, ease: "power3.out",
      stagger: { each: 0.035, from: "random" },
      scrollTrigger: opts.scrollTrigger,
      clearProps: "filter",
    },
  );
}

/** Words fill from dim to full as the element scrolls through. */
export function scrubFill(el: HTMLElement, trigger: Element = el) {
  const words = splitWords(el);
  if (prefersReduced()) return null;
  return gsap.fromTo(
    words,
    { opacity: 0.16 },
    { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger, start: "top 75%", end: "bottom 45%", scrub: true } },
  );
}

/** Infinite horizontal loop; scroll speed boosts it and scroll direction flips it.
    The track must contain its content twice. Returns a cleanup function. */
export function marquee(track: HTMLElement, opts: { speed?: number } = {}) {
  if (prefersReduced()) return () => {};
  const base = opts.speed ?? 60; // px per second
  let x = 0, dir = 1, boost = 0;
  const st = ScrollTrigger.create({
    trigger: track, start: "top bottom", end: "bottom top",
    onUpdate: (self) => {
      dir = self.direction;
      boost = Math.min(Math.abs(self.getVelocity()) / 4, 1400);
    },
  });
  const tick = (_t: number, deltaMs: number) => {
    const half = track.scrollWidth / 2;
    if (!half) return;
    x -= dir * (base + boost) * (deltaMs / 1000);
    boost *= 0.93;
    x = gsap.utils.wrap(-half, 0, x);
    gsap.set(track, { x });
  };
  gsap.ticker.add(tick);
  return () => { gsap.ticker.remove(tick); st.kill(); };
}

/** Pin a section and move its track sideways while scrolling down.
    Returns the tween so children can use it as containerAnimation. */
export function horizontalScroll(section: HTMLElement, track: HTMLElement) {
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
  return gsap.to(track, {
    x: () => -distance(),
    ease: "none",
    scrollTrigger: {
      trigger: section, pin: true, scrub: 0.8, start: "top top",
      end: () => "+=" + distance(), invalidateOnRefresh: true, anticipatePin: 1,
    },
  });
}

/** Words start blurred and dim and come into focus one after another
    as the trigger scrolls through (scrubbed). */
export function scrubBlurWords(el: HTMLElement, scrollTrigger: ScrollTrigger.Vars) {
  const words = splitWords(el);
  if (prefersReduced()) return null;
  return gsap.fromTo(
    words,
    { opacity: 0.12, filter: "blur(10px)" },
    { opacity: 1, filter: "blur(0px)", ease: "none", stagger: 0.12, scrollTrigger: { scrub: true, ...scrollTrigger } },
  );
}
