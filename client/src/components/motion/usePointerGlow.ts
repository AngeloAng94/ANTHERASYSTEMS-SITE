/*
 * Mouse-following highlight for cards and glass buttons (`data-glow`,
 * `.glass-card`, `.glass-card-hover`). Writes --mx / --my in px on the hovered
 * element, at most once per animation frame. Mouse and pen only: on touch
 * nothing happens, so there is no sticky hover.
 */

import { useEffect, type RefObject } from "react";

const GLOW_SELECTOR = "[data-glow], .glass-card, .glass-card-hover";

export default function usePointerGlow(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    let target: HTMLElement | null = null;
    let x = 0;
    let y = 0;

    const apply = () => {
      frame = 0;
      if (!target) return;
      const r = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${x - r.left}px`);
      target.style.setProperty("--my", `${y - r.top}px`);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      target = (e.target as Element | null)?.closest<HTMLElement>(GLOW_SELECTOR) ?? null;
      if (!target) return;
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    root.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      root.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [rootRef]);
}
