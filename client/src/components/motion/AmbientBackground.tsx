/*
 * Site-wide ambient layer, behind every page (below the page hero).
 * A navy gradient that "breathes" very slowly and a sparse constellation of
 * nodes kept to the side margins. Pure CSS animations on transform/opacity
 * (compositor only, no JS loop). Sits behind all content and is
 * paused while the hero covers it; disabled with prefers-reduced-motion.
 */

import { useEffect, useMemo, useState } from "react";

interface Node {
  x: number;
  y: number;
  r: number;
  twinkle: boolean;
  delay: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Nodes inside a rectangle of the 1600×900 view box, plus their short links. */
function cluster(rnd: () => number, count: number, x0: number, x1: number, y0: number, y1: number) {
  const nodes: Node[] = [];
  for (let i = 0; i < count; i++) {
    nodes.push({
      x: x0 + rnd() * (x1 - x0),
      y: y0 + rnd() * (y1 - y0),
      r: 1.2 + rnd() * 1.8,
      twinkle: rnd() < 0.45,
      delay: Math.round(rnd() * 8000),
    });
  }
  const links: [Node, Node][] = [];
  nodes.forEach((a, i) => {
    let best = -1;
    let bestD = Infinity;
    nodes.forEach((b, j) => {
      if (j <= i) return;
      const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = j;
      }
    });
    if (best >= 0 && bestD < 190 ** 2) links.push([a, nodes[best]]);
  });
  return { nodes, links };
}

/**
 * `routeKey` re-runs the cover lookup on navigation: the page hero marked with
 * `data-ambient-cover` hides this layer, so its animations pause while it is on screen.
 */
export default function AmbientBackground({ routeKey }: { routeKey?: string }) {
  const [paused, setPaused] = useState(true);

  const groups = useMemo(() => {
    const rnd = mulberry32(0x5eed);
    return [
      { cls: "ambient-drift-a", ...cluster(rnd, 10, 50, 280, 70, 830) },
      { cls: "ambient-drift-b", ...cluster(rnd, 10, 1320, 1550, 70, 830) },
      // a few faint ones near the top and bottom edges, visible on narrow screens
      { cls: "ambient-drift-c ambient-faint", ...cluster(rnd, 5, 560, 1040, 20, 110) },
    ];
  }, []);

  // Pause the CSS animations while the hero covers this layer or the tab is hidden.
  useEffect(() => {
    const cover = document.querySelector("[data-ambient-cover]");
    let covered = !!cover;
    const update = () => setPaused(covered || document.visibilityState !== "visible");
    let io: IntersectionObserver | null = null;
    if (cover && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([e]) => {
          covered = e.intersectionRatio > 0.75;
          update();
        },
        { threshold: [0, 0.75, 1] }
      );
      io.observe(cover);
    } else {
      covered = false;
    }
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      io?.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [routeKey]);

  return (
    <div aria-hidden="true" className="ambient-root">
      <div className="ambient-layer" data-paused={paused ? "true" : "false"}>
        <div className="ambient-glow ambient-glow-1" />
        <div className="ambient-glow ambient-glow-2" />
        <div className="ambient-glow ambient-glow-3" />
        <svg className="ambient-nodes" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" focusable="false">
          {groups.map((g, gi) => (
            <g key={gi} className={g.cls}>
              {g.links.map(([a, b], i) => (
                <line key={`l${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="ambient-link" />
              ))}
              {g.nodes.map((n, i) => (
                <circle
                  key={i}
                  cx={n.x}
                  cy={n.y}
                  r={n.r}
                  className={n.twinkle ? "ambient-node ambient-twinkle" : "ambient-node"}
                  style={n.twinkle ? { animationDelay: `-${n.delay}ms` } : undefined}
                />
              ))}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
