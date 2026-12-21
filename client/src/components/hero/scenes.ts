/*
 * Hero scenes — one per product shown in the home hero switch.
 * Shared by the 3D canvas, the static fallback and the text panel.
 * No three.js import here: this file ships in the main bundle.
 */

export type HeroSceneId = "powerleave" | "governai" | "agentaier";

export interface HeroPalette {
  /** Innermost core colour of the nucleus. */
  core: string;
  /** Mid tone of the nucleus and most nodes. */
  mid: string;
  /** Edge / deep tone of the nucleus. */
  edge: string;
  /** Accent used on a share of nodes, agent nodes and pulses. */
  accent: string;
  /** Background glow behind the nucleus (CSS colour). */
  glow: string;
  /** Readable text tint on the dark hero (labels, chips). */
  ink: string;
}

export interface HeroScene {
  id: HeroSceneId;
  index: number;
  label: string;
  palette: HeroPalette;
}

// Anthera brand gradient: #D6F3FC → #6FC3F6 → #2F82E0 → #0E48B8
export const HERO_SCENES: HeroScene[] = [
  {
    id: "powerleave",
    index: 0,
    label: "PowerLeave",
    // PowerLeave blue #2563EB / #3B82F6 with the AI violet accent #8B5CF6
    palette: { core: "#D6F3FC", mid: "#3B82F6", edge: "#2563EB", accent: "#8B5CF6", glow: "rgba(59,130,246,0.22)", ink: "#93C5FD" },
  },
  {
    id: "governai",
    index: 1,
    label: "GOVERN.AI",
    // Institutional blue-cyan: the Anthera gradient itself
    palette: { core: "#D6F3FC", mid: "#6FC3F6", edge: "#0E48B8", accent: "#2F82E0", glow: "rgba(111,195,246,0.2)", ink: "#A5E1FB" },
  },
  {
    id: "agentaier",
    index: 2,
    label: "agentAIer",
    // Agent violet / blue
    palette: { core: "#E4DEFF", mid: "#8B5CF6", edge: "#3B2FB8", accent: "#3B82F6", glow: "rgba(139,92,246,0.22)", ink: "#C4B5FD" },
  },
];

export const sceneById = (id: HeroSceneId): HeroScene =>
  HERO_SCENES.find((s) => s.id === id) ?? HERO_SCENES[0];
