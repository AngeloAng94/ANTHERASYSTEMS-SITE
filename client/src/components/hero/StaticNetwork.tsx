/*
 * Static fallback for the hero visual: pure SVG, no JS animation.
 * Shown instantly on first paint, while the 3D chunk loads, and
 * permanently when WebGL is missing or the device is too slow.
 * Colours follow the selected product with a CSS transition.
 */

import { useMemo } from "react";
import type { HeroPalette } from "./scenes";

interface Props {
  palette: HeroPalette;
  className?: string;
  style?: React.CSSProperties;
}

const ORBITS = [
  { rx: 118, ry: 38, rot: -18 },
  { rx: 150, ry: 52, rot: 22 },
  { rx: 176, ry: 44, rot: 64 },
];

export default function StaticNetwork({ palette, className, style }: Props) {
  const nodes = useMemo(() => {
    const out: { x: number; y: number; r: number; agent: boolean; accent: boolean }[] = [];
    ORBITS.forEach((o, oi) => {
      const count = 7 + oi * 2;
      const rad = (o.rot * Math.PI) / 180;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + oi * 0.7;
        const x0 = Math.cos(a) * o.rx;
        const y0 = Math.sin(a) * o.ry;
        const agent = i % 4 === 0;
        out.push({
          x: 200 + x0 * Math.cos(rad) - y0 * Math.sin(rad),
          y: 200 + x0 * Math.sin(rad) + y0 * Math.cos(rad),
          r: agent ? 4.2 : 2 + ((i * 7 + oi) % 3) * 0.5,
          agent,
          accent: (i + oi) % 3 === 0,
        });
      }
    });
    return out;
  }, []);

  const t = { transition: "stop-color 0.9s ease, fill 0.9s ease, stroke 0.9s ease" };

  return (
    <svg viewBox="0 0 400 400" className={className} style={style} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="hero-core" cx="42%" cy="38%" r="65%">
          <stop offset="0%" style={{ stopColor: palette.core, ...t }} />
          <stop offset="38%" style={{ stopColor: palette.mid, ...t }} />
          <stop offset="78%" style={{ stopColor: palette.edge, ...t }} />
          <stop offset="100%" style={{ stopColor: "#0E48B8", ...t }} />
        </radialGradient>
        <radialGradient id="hero-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style={{ stopColor: palette.mid, stopOpacity: 0.5, ...t }} />
          <stop offset="45%" style={{ stopColor: palette.mid, stopOpacity: 0.12, ...t }} />
          <stop offset="100%" style={{ stopColor: palette.mid, stopOpacity: 0, ...t }} />
        </radialGradient>
        <radialGradient id="hero-node" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="200" cy="200" r="196" fill="url(#hero-halo)" />

      <g className="hero-static-orbits">
        {ORBITS.map((o, i) => (
          <ellipse
            key={i}
            cx="200"
            cy="200"
            rx={o.rx}
            ry={o.ry}
            transform={`rotate(${o.rot} 200 200)`}
            fill="none"
            strokeWidth="0.8"
            style={{ stroke: palette.mid, opacity: 0.28, ...t }}
          />
        ))}
        {nodes
          .filter((n) => n.agent)
          .map((n, i) => (
            <line
              key={`l${i}`}
              x1={n.x}
              y1={n.y}
              x2="200"
              y2="200"
              strokeWidth="0.7"
              style={{ stroke: palette.mid, opacity: 0.35, ...t }}
            />
          ))}
        {nodes.map((n, i) => (
          <g key={i}>
            {n.agent && <circle cx={n.x} cy={n.y} r={n.r * 3} fill="url(#hero-node)" opacity="0.35" />}
            <circle
              cx={n.x}
              cy={n.y}
              r={n.r}
              style={{ fill: n.agent ? palette.core : n.accent ? palette.accent : palette.mid, opacity: n.agent ? 1 : 0.8, ...t }}
            />
          </g>
        ))}
      </g>

      <circle cx="200" cy="200" r="50" fill="url(#hero-core)" />
      <circle cx="186" cy="184" r="16" fill="#ffffff" opacity="0.18" />
    </svg>
  );
}
