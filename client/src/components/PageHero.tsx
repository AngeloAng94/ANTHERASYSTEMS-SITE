/*
 * Page header language shared with the home hero, without a second 3D canvas:
 * navy gradient, a discreet glow in the product colour that breathes slowly,
 * and the static "Cortex" network (the home hero's SVG fallback) as a
 * decorative accent on wide screens. Pure SVG/CSS; animations pause when the
 * header is off screen and are off with prefers-reduced-motion.
 */

import { useEffect, useRef, useState } from "react";
import StaticNetwork from "@/components/hero/StaticNetwork";
import { HERO_SCENES, type HeroPalette } from "@/components/hero/scenes";

export type PageAccent = "powerleave" | "governai" | "agentaier" | "antheralearn" | "brand";

const LEARN: HeroPalette = {
  core: "#D6F3FC",
  mid: "#22D3EE",
  edge: "#0891B2",
  accent: "#3B82F6",
  glow: "rgba(6,182,212,0.2)",
  ink: "#A5F3FC",
};

export function pagePalette(accent: PageAccent): HeroPalette {
  if (accent === "antheralearn") return LEARN;
  if (accent === "brand") return HERO_SCENES[1].palette;
  return HERO_SCENES.find((s) => s.id === accent)!.palette;
}

/**
 * Background of a page header. Put it first inside a
 * `<section className="relative isolate overflow-hidden ..." data-ambient-cover>`.
 */
export function PageHeroBackdrop({ accent, network = true }: { accent: PageAccent; network?: boolean }) {
  const palette = pagePalette(accent);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="page-hero-backdrop"
      data-paused={visible ? "false" : "true"}
      style={{ ["--ph-glow" as string]: palette.glow }}
    >
      <div className="page-hero-glow" />
      {network && (
        <div className="page-hero-network">
          <StaticNetwork palette={palette} className="w-full h-full" />
        </div>
      )}
    </div>
  );
}

export type StatusKind = "live" | "demo" | "beta";

/** Honest product status chip: green = live, blue = demo, amber = beta. */
export function StatusChip({ kind, label }: { kind: StatusKind; label: string }) {
  const dot = kind === "live" ? "#34D399" : kind === "demo" ? "#6FC3F6" : "#FBBF24";
  return (
    <span className="inline-flex items-center gap-1.5 font-mono-brand text-[11px] tracking-wider px-3 py-1.5 rounded-md border border-white/12 bg-white/[0.05] text-white/80">
      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full" style={{ background: dot, boxShadow: `0 0 8px ${dot}` }} />
      {label}
    </span>
  );
}
