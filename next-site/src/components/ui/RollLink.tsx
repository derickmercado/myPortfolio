import type { ReactNode } from "react";

/* Each letter is stacked on a copy of itself; on hover every letter
   slides up and is replaced by its copy, one after another. */
export function RollText({ text }: { text: string }) {
  return (
    <span className="inline-flex" aria-hidden="true">
      {Array.from(text).map((c, i) => (
        <span key={i} className="relative inline-block h-[1.15em] overflow-hidden leading-[1.15]">
          <span
            className="block transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2"
            style={{ transitionDelay: `${i * 22}ms` }}
          >
            <span className="block">{c === " " ? " " : c}</span>
            <span className="block">{c === " " ? " " : c}</span>
          </span>
        </span>
      ))}
    </span>
  );
}

export default function RollLink({ href, text, children, className = "" }: { href: string; text: string; children?: ReactNode; className?: string }) {
  return (
    <a href={href} className={`group inline-flex items-center gap-3 ${className}`} aria-label={text}>
      <RollText text={text} />
      {children}
    </a>
  );
}
