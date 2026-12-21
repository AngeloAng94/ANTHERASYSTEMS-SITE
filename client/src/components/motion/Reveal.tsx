/*
 * Lightweight scroll reveal: fade + small rise, optional stagger.
 * One shared IntersectionObserver for the whole page; each element is
 * revealed once and then left alone (no infinite animations).
 * With prefers-reduced-motion the CSS shows everything immediately.
 */

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

let observer: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return null;
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          observer?.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
  }
  return observer;
}

/** Reveal `el` once when it scrolls into view. Returns a cleanup function. */
export function observeReveal(el: Element): () => void {
  const io = getObserver();
  if (!io) {
    el.classList.add("is-revealed");
    return () => {};
  }
  io.observe(el);
  return () => io.unobserve(el);
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Position in a staggered group: each step adds 90 ms. */
  index?: number;
  /** Extra delay in ms. */
  delay?: number;
  as?: ElementType;
}

export default function Reveal({ children, className = "", style, index = 0, delay = 0, as: Tag = "div" }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return observeReveal(el);
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${className}`}
      style={{ ...style, ["--reveal-delay" as string]: `${delay + index * 90}ms` }}
    >
      {children}
    </Tag>
  );
}
