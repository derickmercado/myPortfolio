"use client";

import { useRouter } from "next/navigation";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { useTransitionNav } from "./TransitionProvider";

/* A link that plays the page transition (or smooth-scrolls for an
   anchor on the current page). Modified clicks still open normally. */
export default function TransitionLink({
  href, children, onClick, ...rest
}: { href: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { navigate } = useTransitionNav();
  const router = useRouter();

  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(href);
  };

  return (
    <a href={href} onClick={click} onPointerEnter={() => href.startsWith("/") && router.prefetch(href.split("#")[0] || "/")} {...rest}>
      {children}
    </a>
  );
}
