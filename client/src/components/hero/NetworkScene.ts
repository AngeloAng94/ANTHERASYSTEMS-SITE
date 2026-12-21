/*
 * ANTHERA hero — "Cortex" network scene (three.js, generated from code).
 *
 * A luminous nucleus surrounded by agent nodes and connections. Three node
 * layouts (one per product) are baked into vertex attributes and morphed on
 * the GPU, so switching scene costs no CPU work and no allocations.
 *
 * No textures, no external assets: every visual is a shader.
 * Loaded lazily (dynamic import) — never part of the main bundle.
 */

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LineSegments,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import type { HeroPalette } from "./scenes";

export type Quality = "high" | "medium" | "low";

interface Tier {
  nodes: number;
  agents: number;
  dust: number;
  sphereSegments: number;
  maxDpr: number;
  antialias: boolean;
}

const TIERS: Record<Quality, Tier> = {
  high: { nodes: 168, agents: 10, dust: 120, sphereSegments: 64, maxDpr: 1.75, antialias: true },
  medium: { nodes: 120, agents: 8, dust: 80, sphereSegments: 48, maxDpr: 1.5, antialias: true },
  low: { nodes: 72, agents: 6, dust: 40, sphereSegments: 40, maxDpr: 1.5, antialias: true },
};

/** Upper bound on drawing-buffer pixels, whatever the screen. */
const MAX_PIXELS = 2.4e6;
/** World radius the whole network is framed around. */
const FRAME_RADIUS = 3.35;
const FOV = 32;
const TRANSITION_S = 2.1;

export interface SceneOptions {
  canvas: HTMLCanvasElement;
  quality: Quality;
  reducedMotion: boolean;
  initialScene: number;
  palettes: HeroPalette[];
  /** Called once the first frame is on screen. */
  onReady?: () => void;
  /** Called when the device cannot keep up, or the GL context is lost. */
  onFail?: (reason: string) => void;
}

export interface Framing {
  /** Canvas size in CSS pixels. */
  width: number;
  height: number;
  /** Where the nucleus sits, in CSS pixels from the canvas top-left. */
  focusX: number;
  focusY: number;
  /** Radius, in CSS pixels, the network should fit into. */
  radius: number;
}

/* ───────────────────────── helpers ───────────────────────── */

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

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Vec = [number, number, number];
type Edge = [number, number]; // node index, node index or -1 for the nucleus

function rotateXZ(p: Vec, rx: number, rz: number): Vec {
  const [x, y, z] = p;
  const cy = Math.cos(rx), sy = Math.sin(rx);
  const y1 = y * cy - z * sy;
  const z1 = y * sy + z * cy;
  const cz = Math.cos(rz), sz = Math.sin(rz);
  return [x * cz - y1 * sz, x * sz + y1 * cz, z1];
}

const dist2 = (a: Vec, b: Vec) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

function nearest(points: Vec[], i: number, count: number, filter?: (j: number) => boolean): number[] {
  const cand: { j: number; d: number }[] = [];
  for (let j = 0; j < points.length; j++) {
    if (j === i || (filter && !filter(j))) continue;
    cand.push({ j, d: dist2(points[i], points[j]) });
  }
  cand.sort((a, b) => a.d - b.d);
  return cand.slice(0, count).map((c) => c.j);
}

function edgeKey(a: number, b: number) {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

/* ───────────────────────── layouts ─────────────────────────
 * Node 0..agents-1 are "agent" nodes in every layout, so agents stay agents
 * while the network re-organises around the nucleus.
 */

interface Layout {
  pos: Vec[];
  edges: Edge[];
}

/** PowerLeave — orderly orbits: teams around a shared core. */
function layoutOrbits(n: number, k: number, rnd: () => number): Layout {
  const rings = [
    { r: 1.75, rx: 0.95, rz: 0.3 },
    { r: 2.4, rx: 1.18, rz: -0.45 },
    { r: 3.0, rx: 0.78, rz: 0.75 },
  ];
  const members: number[][] = [[], [], []];
  const agentsOf: number[][] = [[], [], []];
  for (let a = 0; a < k; a++) agentsOf[a % 3].push(a);
  const weights = rings.map((r) => r.r);
  const total = weights.reduce((s, w) => s + w, 0);
  let cursor = k;
  rings.forEach((_, ri) => {
    const share = ri === 2 ? n - cursor : Math.round(((n - k) * weights[ri]) / total);
    const others: number[] = [];
    for (let c = 0; c < share && cursor < n; c++) others.push(cursor++);
    // insert agents at regular intervals in the ring sequence
    const seq = [...others];
    const ag = agentsOf[ri];
    ag.forEach((a, m) => {
      const at = Math.round(((m + 0.5) * seq.length) / Math.max(ag.length, 1)) + m;
      seq.splice(Math.min(at, seq.length), 0, a);
    });
    members[ri] = seq;
  });

  const pos: Vec[] = new Array(n);
  members.forEach((seq, ri) => {
    const { r, rx, rz } = rings[ri];
    const off = rnd() * Math.PI * 2;
    seq.forEach((idx, m) => {
      const ang = off + (m / seq.length) * Math.PI * 2;
      const rr = r + (rnd() - 0.5) * 0.08;
      const p: Vec = [Math.cos(ang) * rr, Math.sin(ang) * rr, (rnd() - 0.5) * 0.06];
      pos[idx] = rotateXZ(p, rx, rz);
    });
  });

  const edges: Edge[] = [];
  members.forEach((seq) => {
    for (let m = 0; m < seq.length; m++) edges.push([seq[m], seq[(m + 1) % seq.length]]);
  });
  // agents feed the core, and talk to the nearest node of the next orbit
  for (let a = 0; a < k; a++) {
    edges.push([a, -1]);
    const ring = a % 3;
    const next = members[(ring + 1) % 3];
    const set = new Set(next);
    const nb = nearest(pos, a, 1, (j) => set.has(j));
    if (nb.length) edges.push([a, nb[0]]);
  }
  return { pos, edges };
}

/** GOVERN.AI — a governed perimeter: an even lattice enclosing the core. */
function layoutLattice(n: number, k: number, rnd: () => number): Layout {
  const R = 2.6;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const lattice: Vec[] = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const phi = i * golden;
    lattice.push([Math.cos(phi) * r * R, y * R * 0.92, Math.sin(phi) * r * R]);
  }
  // agents take evenly spread lattice slots, the rest fill in order
  const agentSlots = new Set<number>();
  for (let a = 0; a < k; a++) agentSlots.add(Math.min(n - 1, Math.round(((a + 0.5) * n) / k)));
  const order: number[] = Array.from(agentSlots);
  for (let i = 0; i < n; i++) if (!agentSlots.has(i)) order.push(i);
  const pos: Vec[] = order.map((slot) => {
    const p = lattice[slot];
    const j = 1 + (rnd() - 0.5) * 0.03;
    return [p[0] * j, p[1] * j, p[2] * j];
  });

  const edges: Edge[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < n; i++) {
    for (const j of nearest(pos, i, 3)) {
      const key = edgeKey(i, j);
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push([i, j]);
    }
  }
  for (let a = 0; a < k; a++) edges.push([a, -1]);
  return { pos, edges };
}

/** agentAIer — autonomous agents, each with its own cluster of tools. */
function layoutClusters(n: number, k: number, rnd: () => number): Layout {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pos: Vec[] = new Array(n);
  for (let a = 0; a < k; a++) {
    const y = 1 - (2 * (a + 0.5)) / k;
    const r = Math.sqrt(1 - y * y);
    const phi = a * golden + 0.6;
    const R = 2.15 + (rnd() - 0.5) * 0.35;
    pos[a] = [Math.cos(phi) * r * R, y * R * 0.85, Math.sin(phi) * r * R];
  }
  const edges: Edge[] = [];
  for (let i = k; i < n; i++) {
    const owner = (i - k) % k;
    const c = pos[owner];
    // point on a small shell around the agent
    const u = rnd() * 2 - 1;
    const t = rnd() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const rr = 0.32 + rnd() * 0.38;
    pos[i] = [c[0] + Math.cos(t) * s * rr, c[1] + u * rr, c[2] + Math.sin(t) * s * rr];
    edges.push([i, owner]);
  }
  const seen = new Set<string>();
  for (let a = 0; a < k; a++) {
    edges.push([a, -1]);
    for (const b of nearest(pos, a, 2, (j) => j < k)) {
      const key = edgeKey(a, b);
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push([a, b]);
    }
  }
  return { pos, edges };
}

/* ───────────────────────── shaders ───────────────────────── */

const MORPH_GLSL = /* glsl */ `
  uniform vec3 uFrom;
  uniform vec3 uTo;
  uniform float uProg;
  uniform float uTime;
  attribute vec3 pA;
  attribute vec3 pB;
  attribute vec3 pC;
  // set by morphP(): layout weights and "in flight" amount of the last vertex
  vec3 gW;
  float gMid;
  float easeIO(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }
  vec3 morphP(vec3 a, vec3 b, vec3 c, float seed) {
    // each node leaves at its own moment: a wave, not a cross-fade
    float local = clamp((uProg - seed * 0.38) / 0.62, 0.0, 1.0);
    gW = mix(uFrom, uTo, easeIO(local));
    gMid = sin(local * 3.14159265);
    vec3 p = a * gW.x + b * gW.y + c * gW.z;
    float on = step(0.01, length(p));
    // mid-flight: open outwards, swirl around the nucleus, lift slightly
    p *= 1.0 + gMid * 0.42;
    float ang = gMid * (0.9 + seed * 1.1);
    float cs = cos(ang);
    float sn = sin(ang);
    p.xz = vec2(p.x * cs - p.z * sn, p.x * sn + p.z * cs);
    p.y += on * gMid * (seed - 0.5) * 0.7;
    // gentle idle drift (frozen when uTime is frozen)
    p += on * 0.045 * vec3(
      sin(uTime * 0.50 + seed * 12.9),
      cos(uTime * 0.43 + seed * 7.1),
      sin(uTime * 0.37 + seed * 3.7));
    return p;
  }
  vec3 morphed(float seed) {
    return morphP(pA, pB, pC, seed);
  }
`;

const POINTS_VERT = /* glsl */ `
  ${MORPH_GLSL}
  uniform float uSizeScale;
  uniform float uCamDist;
  uniform vec3 uMid;
  uniform vec3 uAccent;
  uniform vec3 uCore;
  attribute float aSize;
  attribute float aSeed;
  attribute float aKind;
  attribute float aMix;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = morphed(aSeed);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uSizeScale / -mv.z;
    float twinkle = 0.78 + 0.22 * sin(uTime * 1.3 + aSeed * 40.0);
    float depth = -mv.z - uCamDist;
    vColor = mix(mix(uMid, uAccent, aMix), uCore, aKind * 0.5);
    vAlpha = (0.6 + 0.4 * aKind) * twinkle * mix(1.0, 0.35, smoothstep(-3.0, 3.0, depth));
    vAlpha *= 1.0 + gMid * 0.6;
  }
`;

const POINTS_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float halo = pow(smoothstep(0.5, 0.0, d), 2.4);
    float hot = smoothstep(0.16, 0.0, d);
    float a = (halo * 0.75 + hot) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor + hot * 0.55, a);
    #include <colorspace_fragment>
  }
`;

const LINES_VERT = /* glsl */ `
  ${MORPH_GLSL}
  uniform float uCamDist;
  attribute float aT;
  attribute float aSeed;
  attribute float aSet;
  attribute float aFlow;
  attribute float aNodeSeed;
  varying float vT;
  varying float vSeed;
  varying float vFlow;
  varying float vVis;
  varying float vFade;
  void main() {
    vec3 p = morphed(aNodeSeed);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float w = aSet < 0.5 ? gW.x : (aSet < 1.5 ? gW.y : gW.z);
    vVis = w * w * (3.0 - 2.0 * w);
    vT = aT;
    vSeed = aSeed;
    vFlow = aFlow;
    vFade = mix(1.0, 0.3, smoothstep(-3.0, 3.0, -mv.z - uCamDist));
  }
`;

const LINES_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPulseOn;
  uniform vec3 uMid;
  uniform vec3 uAccent;
  uniform vec3 uCore;
  varying float vT;
  varying float vSeed;
  varying float vFlow;
  varying float vVis;
  varying float vFade;
  void main() {
    float speed = 0.22 + vSeed * 0.22;
    float head = fract(uTime * speed + vSeed * 7.0);
    float d = vT - head;
    // comet: bright head, short trail behind it
    float trail = clamp(1.0 + d / 0.3, 0.0, 1.0) * step(d, 0.0);
    float pulse = pow(trail, 2.6) * vFlow * uPulseOn;
    float a = (0.24 * vFade + pulse * 1.15) * vVis;
    if (a < 0.004) discard;
    vec3 col = mix(uMid, uAccent, 0.35) + pulse * uCore;
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`;

/* Data packets: bright dots that travel along the flow edges into the nucleus. */
const PACKET_VERT = /* glsl */ `
  ${MORPH_GLSL}
  uniform float uSizeScale;
  uniform float uCamDist;
  uniform float uPulseOn;
  attribute vec3 eA;
  attribute vec3 eB;
  attribute vec3 eC;
  attribute float aSeed;
  attribute float aEndSeed;
  attribute float aSet;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aToCore;
  varying float vAlpha;
  varying float vHot;
  void main() {
    vec3 e = morphP(eA, eB, eC, aEndSeed);
    vec3 s = morphP(pA, pB, pC, aSeed);
    float w = aSet < 0.5 ? gW.x : (aSet < 1.5 ? gW.y : gW.z);
    float t = fract(uTime * aSpeed + aPhase);
    // accelerate into the nucleus
    float k = mix(t, t * t, aToCore);
    vec3 p = mix(s, e, k);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float life = sin(t * 3.14159265);
    gl_PointSize = (0.16 + 0.1 * aToCore * t) * uSizeScale / -mv.z;
    float depth = -mv.z - uCamDist;
    vAlpha = life * w * w * (1.0 - gMid) * uPulseOn * mix(1.0, 0.4, smoothstep(-3.0, 3.0, depth));
    vHot = aToCore * t;
  }
`;

const PACKET_FRAG = /* glsl */ `
  uniform vec3 uCore;
  uniform vec3 uAccent;
  varying float vAlpha;
  varying float vHot;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = (pow(smoothstep(0.5, 0.0, d), 2.0) * 0.7 + smoothstep(0.14, 0.0, d)) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(mix(uCore, uAccent, 0.35), uCore, vHot) + 0.2, a);
    #include <colorspace_fragment>
  }
`;

const NUCLEUS_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  varying vec3 vN;
  varying vec3 vView;
  varying vec3 vObj;
  void main() {
    vec3 p = position;
    float w = sin(p.x * 3.1 + uTime * 0.9) * sin(p.y * 2.7 + uTime * 0.7) * sin(p.z * 3.3 + uTime * 0.8);
    p += normal * (w * 0.018 + uPulse * 0.06);
    vObj = position;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vN = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const NUCLEUS_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform vec3 uCore;
  uniform vec3 uMid;
  uniform vec3 uEdge;
  uniform vec3 uAccent;
  varying vec3 vN;
  varying vec3 vView;
  varying vec3 vObj;
  void main() {
    float ndv = max(dot(normalize(vN), normalize(vView)), 0.0);
    // r: apparent distance from the disc centre (0 centre, 1 silhouette)
    float r = sqrt(1.0 - ndv * ndv);
    float band = sin(vObj.y * 6.0 + uTime * 1.1 + sin(vObj.x * 4.0 + uTime * 0.6) * 1.6) * 0.5 + 0.5;
    float swirl = sin((vObj.x + vObj.z) * 5.0 - uTime * 0.8) * 0.5 + 0.5;
    float energy = band * swirl;
    // Anthera gradient from the centre outwards: core → mid → edge → deep, then a lit rim
    vec3 col = mix(uCore, uMid, smoothstep(0.0, 0.55, r + energy * 0.12));
    col = mix(col, uEdge, smoothstep(0.55, 0.9, r));
    col = mix(col, uEdge * 0.55, smoothstep(0.88, 1.0, r));
    col += uAccent * 0.25 * energy * (1.0 - r);
    col += uMid * pow(r, 6.0) * 0.9;
    col *= 1.0 + uPulse * 0.4;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const GLOW_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GLOW_FRAG = /* glsl */ `
  uniform vec3 uMid;
  uniform vec3 uCore;
  uniform float uStrength;
  uniform float uPower;
  uniform float uPulse;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float g = pow(max(1.0 - d, 0.0), uPower);
    float a = g * uStrength * (1.0 + uPulse * 0.6);
    if (a < 0.003) discard;
    gl_FragColor = vec4(mix(uMid, uCore, g * g), a);
    #include <colorspace_fragment>
  }
`;

const DUST_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSizeScale;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (0.035 + aSeed * 0.04) * uSizeScale / -mv.z;
    vAlpha = 0.16 + 0.14 * sin(uTime * 0.7 + aSeed * 30.0);
  }
`;

const DUST_FRAG = /* glsl */ `
  uniform vec3 uMid;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uMid, a);
    #include <colorspace_fragment>
  }
`;

/* ───────────────────────── scene ───────────────────────── */

export class NetworkScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  private root = new Group();
  private network = new Group();
  private dust = new Group();
  private disposables: { dispose: () => void }[] = [];

  private uniforms = {
    uTime: { value: 0 },
    uFrom: { value: new Vector3(1, 0, 0) },
    uTo: { value: new Vector3(1, 0, 0) },
    uProg: { value: 1 },
    uCore: { value: new Color() },
    uMid: { value: new Color() },
    uEdge: { value: new Color() },
    uAccent: { value: new Color() },
    uPulse: { value: 0 },
    uPulseOn: { value: 1 },
    uSizeScale: { value: 1 },
    uCamDist: { value: 12 },
  };

  private palettes: { core: Color; mid: Color; edge: Color; accent: Color }[];
  private sceneIndex = 0;
  private spinBoost = 0;
  private fromCol = { core: new Color(), mid: new Color(), edge: new Color(), accent: new Color() };
  private toCol = { core: new Color(), mid: new Color(), edge: new Color(), accent: new Color() };
  private transitionT = 1;

  private reduced: boolean;
  private quality: Quality;
  private dpr = 1;
  private framing: Framing | null = null;

  private raf = 0;
  private running = false;
  private active = false;
  private last = 0;
  private time = 0;

  // interaction state
  private pointer = { x: 0, y: 0 };
  private rot = { x: 0, y: 0 };
  private spin = 0;
  private dragVel = 0;

  // performance watchdog
  private perfFrames = 0;
  private perfTotal = 0;
  private perfStage = 0;

  private readyFired = false;
  private failed = false;
  private onReady?: () => void;
  private onFail?: (reason: string) => void;

  constructor(opts: SceneOptions) {
    this.reduced = opts.reducedMotion;
    this.quality = opts.quality;
    this.onReady = opts.onReady;
    this.onFail = opts.onFail;
    const tier = TIERS[opts.quality];

    this.renderer = new WebGLRenderer({
      canvas: opts.canvas,
      antialias: tier.antialias,
      alpha: true,
      powerPreference: "default",
      failIfMajorPerformanceCaveat: true,
    });
    this.renderer.setClearColor(0x000000, 0);

    opts.canvas.addEventListener("webglcontextlost", this.handleContextLost, false);

    this.palettes = opts.palettes.map((p) => ({
      core: new Color(p.core),
      mid: new Color(p.mid),
      edge: new Color(p.edge),
      accent: new Color(p.accent),
    }));

    this.scene.add(this.root);
    this.root.add(this.dust);
    this.root.add(this.network);
    this.network.rotation.set(0.18, 0, -0.08);

    // reduced motion: a still composition, no travelling pulses
    if (this.reduced) this.uniforms.uPulseOn.value = 0;
    this.build(tier);
    this.setScene(opts.initialScene, true);
  }

  /* ── construction ── */

  private build(tier: Tier) {
    const rnd = mulberry32(0xa47e3a);
    const n = tier.nodes;
    const k = tier.agents;
    const layouts = [layoutOrbits(n, k, rnd), layoutLattice(n, k, rnd), layoutClusters(n, k, rnd)];

    /* nodes */
    const pA = new Float32Array(n * 3);
    const pB = new Float32Array(n * 3);
    const pC = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const seed = new Float32Array(n);
    const kind = new Float32Array(n);
    const mix = new Float32Array(n);
    const nodeSeed: number[] = [];
    for (let i = 0; i < n; i++) {
      pA.set(layouts[0].pos[i], i * 3);
      pB.set(layouts[1].pos[i], i * 3);
      pC.set(layouts[2].pos[i], i * 3);
      const isAgent = i < k;
      size[i] = isAgent ? 0.34 + rnd() * 0.08 : 0.1 + rnd() * 0.1;
      seed[i] = rnd();
      nodeSeed.push(seed[i]);
      kind[i] = isAgent ? 1 : 0;
      mix[i] = isAgent ? 0.6 : rnd() < 0.28 ? 0.85 : rnd() * 0.25;
    }
    const nodeGeo = new BufferGeometry();
    nodeGeo.setAttribute("position", new BufferAttribute(pA, 3));
    nodeGeo.setAttribute("pA", new BufferAttribute(pA, 3));
    nodeGeo.setAttribute("pB", new BufferAttribute(pB, 3));
    nodeGeo.setAttribute("pC", new BufferAttribute(pC, 3));
    nodeGeo.setAttribute("aSize", new BufferAttribute(size, 1));
    nodeGeo.setAttribute("aSeed", new BufferAttribute(seed, 1));
    nodeGeo.setAttribute("aKind", new BufferAttribute(kind, 1));
    nodeGeo.setAttribute("aMix", new BufferAttribute(mix, 1));
    const nodeMat = new ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: POINTS_VERT,
      fragmentShader: POINTS_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const nodes = new Points(nodeGeo, nodeMat);
    nodes.frustumCulled = false;
    nodes.renderOrder = 3;
    this.network.add(nodes);
    this.disposables.push(nodeGeo, nodeMat);

    /* connections — all three layouts in one draw call */
    const verts: number[][] = [[], [], []];
    const aT: number[] = [];
    const aSeed: number[] = [];
    const aSet: number[] = [];
    const aFlow: number[] = [];
    const aNodeSeed: number[] = [];
    const zero: Vec = [0, 0, 0];
    layouts.forEach((layout, set) => {
      for (const [a, b] of layout.edges) {
        const s = rnd();
        const toCore = b === -1;
        const flow = toCore ? 1 : rnd() < 0.22 ? 1 : 0;
        // pulses travel from the node towards the nucleus (or along the edge)
        [a, b].forEach((idx, end) => {
          for (let l = 0; l < 3; l++) verts[l].push(...(idx === -1 ? zero : layouts[l].pos[idx]));
          aT.push(end);
          aSeed.push(s);
          aSet.push(set);
          aFlow.push(flow);
          aNodeSeed.push(idx === -1 ? 0 : nodeSeed[idx]);
        });
      }
    });
    const lineGeo = new BufferGeometry();
    const lA = new Float32Array(verts[0]);
    lineGeo.setAttribute("position", new BufferAttribute(lA, 3));
    lineGeo.setAttribute("pA", new BufferAttribute(lA, 3));
    lineGeo.setAttribute("pB", new BufferAttribute(new Float32Array(verts[1]), 3));
    lineGeo.setAttribute("pC", new BufferAttribute(new Float32Array(verts[2]), 3));
    lineGeo.setAttribute("aT", new BufferAttribute(new Float32Array(aT), 1));
    lineGeo.setAttribute("aSeed", new BufferAttribute(new Float32Array(aSeed), 1));
    lineGeo.setAttribute("aSet", new BufferAttribute(new Float32Array(aSet), 1));
    lineGeo.setAttribute("aFlow", new BufferAttribute(new Float32Array(aFlow), 1));
    lineGeo.setAttribute("aNodeSeed", new BufferAttribute(new Float32Array(aNodeSeed), 1));
    const lineMat = new ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: LINES_VERT,
      fragmentShader: LINES_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const lines = new LineSegments(lineGeo, lineMat);
    lines.frustumCulled = false;
    lines.renderOrder = 2;
    this.network.add(lines);
    this.disposables.push(lineGeo, lineMat);

    /* packets: two per spoke (agent → nucleus), one per other flow edge */
    const pk: Record<string, number[]> = {
      pA: [], pB: [], pC: [], eA: [], eB: [], eC: [], aSeed: [], aEndSeed: [], aSet: [], aPhase: [], aSpeed: [], aToCore: [],
    };
    layouts.forEach((layout, set) => {
      layout.edges.forEach(([a, b], ei) => {
        const toCore = b === -1;
        const flows = toCore ? 2 : (ei * 7 + set) % 5 === 0 ? 1 : 0;
        for (let f = 0; f < flows; f++) {
          for (let l = 0; l < 3; l++) {
            pk[["pA", "pB", "pC"][l]].push(...layouts[l].pos[a]);
            pk[["eA", "eB", "eC"][l]].push(...(toCore ? zero : layouts[l].pos[b]));
          }
          pk.aSeed.push(nodeSeed[a]);
          pk.aEndSeed.push(toCore ? 0 : nodeSeed[b]);
          pk.aSet.push(set);
          pk.aPhase.push(rnd() + f * 0.5);
          pk.aSpeed.push(toCore ? 0.28 + rnd() * 0.18 : 0.18 + rnd() * 0.12);
          pk.aToCore.push(toCore ? 1 : 0);
        }
      });
    });
    const packetGeo = new BufferGeometry();
    const pkPos = new Float32Array(pk.pA);
    packetGeo.setAttribute("position", new BufferAttribute(pkPos, 3));
    (["pA", "pB", "pC", "eA", "eB", "eC"] as const).forEach((name) =>
      packetGeo.setAttribute(name, new BufferAttribute(name === "pA" ? pkPos : new Float32Array(pk[name]), 3))
    );
    (["aSeed", "aEndSeed", "aSet", "aPhase", "aSpeed", "aToCore"] as const).forEach((name) =>
      packetGeo.setAttribute(name, new BufferAttribute(new Float32Array(pk[name]), 1))
    );
    const packetMat = new ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: PACKET_VERT,
      fragmentShader: PACKET_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const packets = new Points(packetGeo, packetMat);
    packets.frustumCulled = false;
    packets.renderOrder = 3;
    this.network.add(packets);
    this.disposables.push(packetGeo, packetMat);

    /* nucleus */
    const sphereGeo = new SphereGeometry(1, tier.sphereSegments, Math.round(tier.sphereSegments * 0.75));
    const sphereMat = new ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: NUCLEUS_VERT,
      fragmentShader: NUCLEUS_FRAG,
    });
    const nucleus = new Mesh(sphereGeo, sphereMat);
    nucleus.renderOrder = 0;
    this.root.add(nucleus);
    this.disposables.push(sphereGeo, sphereMat);

    /* glow planes: a wide halo behind, a soft bloom in front */
    const planeGeo = new PlaneGeometry(1, 1);
    this.disposables.push(planeGeo);
    const makeGlow = (scale: number, z: number, strength: number, power: number, order: number) => {
      const mat = new ShaderMaterial({
        uniforms: {
          uMid: this.uniforms.uMid,
          uCore: this.uniforms.uCore,
          uPulse: this.uniforms.uPulse,
          uStrength: { value: strength },
          uPower: { value: power },
        },
        vertexShader: GLOW_VERT,
        fragmentShader: GLOW_FRAG,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      });
      const mesh = new Mesh(planeGeo, mat);
      mesh.scale.setScalar(scale);
      mesh.position.z = z;
      mesh.renderOrder = order;
      this.root.add(mesh);
      this.disposables.push(mat);
    };
    makeGlow(8.5, -1.5, 0.42, 2.6, 1);
    makeGlow(3.2, 1.4, 0.16, 2.6, 4);

    /* dust: faint depth particles */
    const dn = tier.dust;
    const dPos = new Float32Array(dn * 3);
    const dSeed = new Float32Array(dn);
    for (let i = 0; i < dn; i++) {
      const u = rnd() * 2 - 1;
      const t = rnd() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const r = 3.6 + rnd() * 2.6;
      dPos.set([Math.cos(t) * s * r, u * r * 0.7, Math.sin(t) * s * r], i * 3);
      dSeed[i] = rnd();
    }
    const dustGeo = new BufferGeometry();
    dustGeo.setAttribute("position", new BufferAttribute(dPos, 3));
    dustGeo.setAttribute("aSeed", new BufferAttribute(dSeed, 1));
    const dustMat = new ShaderMaterial({
      uniforms: { uTime: this.uniforms.uTime, uSizeScale: this.uniforms.uSizeScale, uMid: this.uniforms.uMid },
      vertexShader: DUST_VERT,
      fragmentShader: DUST_FRAG,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const dust = new Points(dustGeo, dustMat);
    dust.frustumCulled = false;
    dust.renderOrder = 1;
    this.dust.add(dust);
    this.disposables.push(dustGeo, dustMat);
  }

  /* ── public API ── */

  setFraming(f: Framing) {
    this.framing = f;
    const tier = TIERS[this.quality];
    const device = window.devicePixelRatio || 1;
    const area = Math.max(1, f.width * f.height);
    this.dpr = Math.max(1, Math.min(device, tier.maxDpr, Math.sqrt(MAX_PIXELS / area)));
    if (this.perfStage > 0) this.dpr = 1;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(f.width, f.height, false);

    const half = Math.tan(((FOV / 2) * Math.PI) / 180);
    const radius = Math.max(40, f.radius);
    const dist = (FRAME_RADIUS * (f.height / 2)) / (radius * half);
    this.camera.aspect = f.width / f.height;
    this.camera.position.set(0, 0, dist);
    this.camera.near = Math.max(0.1, dist - 12);
    this.camera.far = dist + 14;
    this.camera.setViewOffset(f.width, f.height, f.width / 2 - f.focusX, f.height / 2 - f.focusY, f.width, f.height);
    this.camera.updateProjectionMatrix();
    this.uniforms.uCamDist.value = dist;
    // gl_PointSize = worldSize * scale / depth  →  scale = buffer height / (2·tan(fov/2))
    this.uniforms.uSizeScale.value = (f.height * this.dpr) / (2 * half);
    this.requestRender();
  }

  setScene(index: number, instant = false) {
    const pal = this.palettes[index] ?? this.palettes[0];
    const target = new Vector3(index === 0 ? 1 : 0, index === 1 ? 1 : 0, index === 2 ? 1 : 0);
    const u = this.uniforms;
    if (instant || this.reduced) {
      this.sceneIndex = index;
      u.uFrom.value.copy(target);
      u.uTo.value.copy(target);
      u.uProg.value = 1;
      u.uCore.value.copy(pal.core);
      u.uMid.value.copy(pal.mid);
      u.uEdge.value.copy(pal.edge);
      u.uAccent.value.copy(pal.accent);
      this.transitionT = 1;
      this.requestRender();
      return;
    }
    if (index === this.sceneIndex && this.transitionT >= 1) return;
    this.sceneIndex = index;
    // start from where the network is now (approximation if still in flight)
    u.uFrom.value.lerpVectors(u.uFrom.value, u.uTo.value, easeInOutCubic(this.transitionT));
    u.uTo.value.copy(target);
    u.uProg.value = 0;
    this.fromCol.core.copy(u.uCore.value);
    this.fromCol.mid.copy(u.uMid.value);
    this.fromCol.edge.copy(u.uEdge.value);
    this.fromCol.accent.copy(u.uAccent.value);
    this.toCol.core.copy(pal.core);
    this.toCol.mid.copy(pal.mid);
    this.toCol.edge.copy(pal.edge);
    this.toCol.accent.copy(pal.accent);
    this.transitionT = 0;
    this.spinBoost = 1.1;
    u.uPulse.value = 1;
  }

  /** Pointer position relative to the nucleus, each axis in [-1, 1]. */
  setPointer(x: number, y: number) {
    if (this.reduced) return;
    this.pointer.x = Math.max(-1, Math.min(1, x));
    this.pointer.y = Math.max(-1, Math.min(1, y));
  }

  /** Horizontal drag on touch screens, as a fraction of the visual width. */
  drag(dx: number) {
    if (this.reduced) return;
    this.dragVel += dx * 9;
    this.dragVel = Math.max(-4, Math.min(4, this.dragVel));
  }

  tap() {
    if (this.reduced) return;
    this.uniforms.uPulse.value = 1;
  }

  /** Visible and tab in foreground: run. Otherwise: stop the loop entirely. */
  setActive(active: boolean) {
    this.active = active;
    if (this.reduced) {
      if (active) this.requestRender();
      return;
    }
    if (active && !this.running && !this.failed) {
      this.running = true;
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.loop);
    } else if (!active && this.running) {
      this.running = false;
      cancelAnimationFrame(this.raf);
    }
  }

  dispose() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.renderer.domElement.removeEventListener("webglcontextlost", this.handleContextLost, false);
    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  /* ── internals ── */

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.fail("context-lost");
  };

  private fail(reason: string) {
    if (this.failed) return;
    this.failed = true;
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.onFail?.(reason);
  }

  private renderPending = false;
  /** On-demand render, used when the loop is not running (reduced motion). */
  private requestRender() {
    if (this.running || this.renderPending || !this.framing || this.failed) return;
    this.renderPending = true;
    requestAnimationFrame(() => {
      this.renderPending = false;
      if (this.running || this.failed) return;
      this.applyPose(0);
      this.renderFrame();
    });
  }

  private loop = (now: number) => {
    if (!this.running) return;
    const raw = now - this.last;
    this.last = now;
    const dt = Math.min(raw / 1000, 0.05);
    this.watchPerformance(raw);
    if (this.failed) return;
    this.time += dt;
    this.uniforms.uTime.value = this.time;

    if (this.transitionT < 1) {
      this.transitionT = Math.min(1, this.transitionT + dt / TRANSITION_S);
      this.uniforms.uProg.value = this.transitionT;
      // colours settle a little before the nodes do
      const e = easeInOutCubic(Math.min(1, this.transitionT / 0.7));
      this.uniforms.uCore.value.lerpColors(this.fromCol.core, this.toCol.core, e);
      this.uniforms.uMid.value.lerpColors(this.fromCol.mid, this.toCol.mid, e);
      this.uniforms.uEdge.value.lerpColors(this.fromCol.edge, this.toCol.edge, e);
      this.uniforms.uAccent.value.lerpColors(this.fromCol.accent, this.toCol.accent, e);
    }
    this.uniforms.uPulse.value *= Math.exp(-dt * 2.4);

    this.applyPose(dt);
    this.renderFrame();
    this.raf = requestAnimationFrame(this.loop);
  };

  private applyPose(dt: number) {
    if (!this.reduced) {
      const k = 1 - Math.exp(-dt * 2.6); // inertia
      this.rot.y += (this.pointer.x * 0.5 - this.rot.y) * k;
      this.rot.x += (-this.pointer.y * 0.3 - this.rot.x) * k;
      this.spin += dt * (0.055 + this.spinBoost) + this.dragVel * dt;
      this.spinBoost *= Math.exp(-dt * 1.6);
      this.dragVel *= Math.exp(-dt * 2.2);
    }
    this.network.rotation.set(0.18 + this.rot.x, this.spin + this.rot.y, -0.08);
    this.root.position.set(this.rot.y * 0.22, -this.rot.x * 0.22, 0);
    this.dust.rotation.set(-this.rot.x * 0.4, -this.spin * 0.35 - this.rot.y * 0.6, 0);
  }

  private renderFrame() {
    this.renderer.render(this.scene, this.camera);
    if (!this.readyFired) {
      this.readyFired = true;
      this.onReady?.();
    }
  }

  /**
   * Watch the first seconds of animation. Slow → drop resolution once.
   * Still slow → give up and let the page show the static fallback.
   */
  private watchPerformance(frameMs: number) {
    if (this.perfStage >= 2 || !this.active) return;
    if (frameMs > 250) return; // tab switch or hitch: ignore
    this.perfFrames++;
    if (this.perfFrames <= 12) return; // warm-up (shader compile, layout)
    this.perfTotal += frameMs;
    const sampled = this.perfFrames - 12;
    if (sampled < 60) return;
    const avg = this.perfTotal / sampled;
    this.perfFrames = 0;
    this.perfTotal = 0;
    if (this.perfStage === 0) {
      if (avg > 34 && this.dpr > 1) {
        this.perfStage = 1;
        if (this.framing) this.setFraming(this.framing);
      } else if (avg > 50) {
        this.perfStage = 2;
        this.fail("slow-device");
      } else {
        this.perfStage = 2; // healthy: stop measuring
      }
    } else if (this.perfStage === 1) {
      this.perfStage = 2;
      if (avg > 45) this.fail("slow-device");
    }
  }
}
