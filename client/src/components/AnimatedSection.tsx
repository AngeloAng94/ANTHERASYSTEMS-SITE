/*
 * Scroll reveal used by every page. Same engine as the home (Reveal):
 * fade + small rise, once, driven by one shared IntersectionObserver and
 * CSS transitions on opacity/transform. With prefers-reduced-motion the CSS
 * shows everything immediately. The props API is unchanged.
 */

import { useEffect, useRef, type ReactNode } from "react";
import Reveal, { observeReveal } from "@/components/motion/Reveal";

interface AnimatedSectionProps {
  children: ReactNode;
  className?: string;
  /** Delay in seconds (kept for compatibility with the old API). */
  delay?: number;
  direction?: "up" | "left" | "right" | "none";
}

export default function AnimatedSection({ children, className = "", delay = 0, direction = "up" }: AnimatedSectionProps) {
  const dirClass = direction === "up" ? "" : `reveal-${direction}`;
  return (
    <Reveal className={`${dirClass} ${className}`} delay={Math.round(delay * 1000)}>
      {children}
    </Reveal>
  );
}

export function StaggerContainer({
  children,
  className = "",
  staggerDelay = 0.1,
}: {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.querySelectorAll<HTMLElement>(".reveal-item").forEach((item, i) => {
      item.style.setProperty("--reveal-delay", `${Math.round(i * staggerDelay * 1000)}ms`);
    });
    return observeReveal(el);
  }, [staggerDelay]);

  return (
    <div ref={ref} className={`reveal-group ${className}`}>
      {children}
    </div>
  );
}

export function StaggerItem({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`reveal-item ${className}`}>{children}</div>;
}
