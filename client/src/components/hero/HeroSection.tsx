/*
 * ANTHERA Home — hero with the interactive "Cortex" network.
 *
 * Text, product switch and CTAs render immediately (no 3D needed).
 * The three.js canvas is lazy-loaded after first paint, sits behind the
 * content (pointer-events: none) and fades in over an equivalent SVG.
 * If WebGL is missing, the device is weak or the chunk fails, the SVG stays.
 */

import { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { AGENTAIER_URL } from "@/const";
import { HERO_SCENES, type HeroSceneId } from "./scenes";
import StaticNetwork from "./StaticNetwork";
import type { HeroCanvasHandle } from "./HeroCanvas";
import type { Framing, Quality } from "./NetworkScene";

const HeroCanvas = lazy(() => import("./HeroCanvas"));

const POWERLEAVE_APP = "https://powerleave-web.onrender.com";
const GOVERNAI_DEMO = "https://governai-demo-web.onrender.com";

const PALETTES = HERO_SCENES.map((s) => s.palette);

type Mode = "static" | "loading" | "3d";

interface SceneCopy {
  tag: string;
  tab: string;
  status: string;
  live: boolean;
  title: string;
  desc: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
}

/* ── capability check: decides 3D vs static before loading anything ── */
function detectQuality(): Quality | null {
  if (typeof window === "undefined") return null;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return null;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 2) return null;
  const cores = nav.hardwareConcurrency || 4;
  if (cores <= 2) return null;
  try {
    const c = document.createElement("canvas");
    const attrs = { failIfMajorPerformanceCaveat: true };
    const gl = (c.getContext("webgl2", attrs) || c.getContext("webgl", attrs)) as WebGLRenderingContext | null;
    if (!gl) return null;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return null;
  }
  const w = window.innerWidth;
  if (w < 640) return "low";
  if (cores <= 4 || w < 1200) return "medium";
  return "high";
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/** Chunk-load or render error in the 3D layer → keep the static visual. */
class CanvasBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function HeroSection() {
  const { t } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<Mode>("static");
  const [quality, setQuality] = useState<Quality | null>(null);
  const [isTouch, setIsTouch] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const canvasApi = useRef<HeroCanvasHandle>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const drag = useRef<{ id: number; x: number } | null>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  const scene = HERO_SCENES[active];

  const copy: Record<HeroSceneId, SceneCopy> = {
    powerleave: {
      tag: t("home.products.pl.tag"),
      tab: t("home.hero3d.pl.tab"),
      status: t("home.hero3d.pl.status"),
      live: true,
      title: `${t("pl.hero.title1")} ${t("pl.hero.title2")}`.trim(),
      desc: t("home.products.pl.desc"),
      primary: { label: t("home.hero.cta1"), href: "/powerleave" },
      secondary: { label: t("pl.hero.cta1"), href: POWERLEAVE_APP },
    },
    governai: {
      tag: t("home.products.gov.tag"),
      tab: t("home.hero3d.gov.tab"),
      status: t("home.hero3d.gov.status"),
      live: true,
      title: `${t("gov.hero.title1")} ${t("gov.hero.title2")}`,
      desc: t("home.products.gov.desc"),
      primary: { label: t("home.hero.cta2"), href: "/govern-ai" },
      secondary: { label: t("gov.hero.ctaDemo"), href: GOVERNAI_DEMO },
    },
    agentaier: {
      tag: t("home.products.aa.tag"),
      tab: t("home.hero3d.aa.tab"),
      status: t("home.hero3d.aa.status"),
      live: false,
      title: `${t("aa.h1a")} ${t("aa.h1b")}`,
      desc: t("home.products.aa.desc"),
      primary: { label: t("home.hero.cta4"), href: "/agent-aier" },
      secondary: { label: t("aa.tryDemo"), href: AGENTAIER_URL },
    },
  };

  /* Decide and schedule the 3D layer after the first paint. */
  useEffect(() => {
    setIsTouch(window.matchMedia("(pointer: coarse)").matches);
    const q = detectQuality();
    if (!q) return;
    const start = () => {
      setQuality(q);
      setMode("loading");
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(start, { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(start, 300);
    return () => window.clearTimeout(id);
  }, []);

  const getFraming = useCallback((): Framing | null => {
    const section = sectionRef.current;
    const slot = slotRef.current;
    if (!section || !slot) return null;
    const s = section.getBoundingClientRect();
    const r = slot.getBoundingClientRect();
    const wide = s.width >= 1024;
    const radius = wide ? Math.min(r.width, r.height) * 0.47 : Math.min(r.width * 0.46, r.height * 0.6);
    return {
      width: s.width,
      height: s.height,
      focusX: r.left - s.left + r.width / 2,
      focusY: r.top - s.top + r.height / 2,
      radius,
    };
  }, []);

  const onReady = useCallback(() => setMode("3d"), []);
  const onFail = useCallback(() => {
    setMode("static");
    setQuality(null);
  }, []);

  /* Mouse: parallax relative to the nucleus, over the whole hero. */
  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" || !canvasApi.current) return;
    const s = sectionRef.current?.getBoundingClientRect();
    const r = slotRef.current?.getBoundingClientRect();
    if (!s || !r) return;
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    canvasApi.current.setPointer((e.clientX - cx) / (s.width * 0.5), (e.clientY - cy) / (s.height * 0.5));
  };
  const handlePointerLeave = () => canvasApi.current?.setPointer(0, 0);

  /* Touch: horizontal drag on the visual rotates it; vertical scroll stays native (touch-action: pan-y). */
  const onSlotDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "touch") return;
    drag.current = { id: e.pointerId, x: e.clientX };
    canvasApi.current?.tap();
  };
  const onSlotMove = (e: React.PointerEvent) => {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    const w = slotRef.current?.clientWidth || 1;
    canvasApi.current?.drag((e.clientX - drag.current.x) / w);
    drag.current.x = e.clientX;
  };
  const onSlotEnd = () => {
    drag.current = null;
  };

  /* Tabs: roving tabindex, arrows / Home / End, automatic activation. */
  const select = (i: number, focus = false) => {
    setActive(i);
    if (focus) tabRefs.current[i]?.focus();
  };
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const n = HERO_SCENES.length;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next >= 0) {
      e.preventDefault();
      select(next, true);
    }
  };

  /* Sliding indicator under the active tab: measured, then moved with a CSS transform. */
  useLayoutEffect(() => {
    const list = tablistRef.current;
    if (!list) return;
    const measure = () => {
      const tab = tabRefs.current[active];
      if (tab) setPill({ x: tab.offsetLeft, w: tab.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [active]);

  const show3d = mode === "3d";

  return (
    <>
      <section
        ref={sectionRef}
        id="home-hero"
        data-ambient-cover
        className="hero-anthera relative isolate flex items-center overflow-hidden text-white"
        aria-labelledby="hero-title"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {/* Backdrop: navy gradient + discreet glow that follows the product */}
        <div aria-hidden="true" className="absolute inset-0 -z-20 hero-backdrop" />
        {HERO_SCENES.map((s, i) => (
          <div
            key={s.id}
            aria-hidden="true"
            className="absolute inset-0 -z-10 hero-glow"
            style={{ opacity: active === i ? 1 : 0, ["--hero-glow" as string]: s.palette.glow }}
          />
        ))}

        {/* 3D layer: behind all content, never interactive itself */}
        {quality && mode !== "static" && (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0 pointer-events-none hero-fade"
            style={{ opacity: show3d ? 1 : 0 }}
          >
            <CanvasBoundary onError={onFail}>
              <Suspense fallback={null}>
                <HeroCanvas
                  ref={canvasApi}
                  quality={quality}
                  reducedMotion={reducedMotion}
                  sceneIndex={active}
                  palettes={PALETTES}
                  hostRef={sectionRef}
                  getFraming={getFraming}
                  onReady={onReady}
                  onFail={onFail}
                />
              </Suspense>
            </CanvasBoundary>
          </div>
        )}

        <div className="container relative z-10 grid w-full grid-cols-1 lg:grid-cols-2 lg:gap-x-12 items-center pt-14 pb-12 lg:pt-28 lg:pb-20">
          {/* Visual slot: reserves the space of the nucleus (no layout shift) */}
          <div
            ref={slotRef}
            className="hero-slot relative order-first lg:order-last h-[clamp(140px,24svh,260px)] lg:h-[min(600px,70vh)]"
            onPointerDown={onSlotDown}
            onPointerMove={onSlotMove}
            onPointerUp={onSlotEnd}
            onPointerCancel={onSlotEnd}
          >
            <StaticNetwork
              palette={scene.palette}
              className={`absolute inset-0 m-auto h-full max-w-full hero-fade ${show3d ? "hero-static-still" : ""}`}
              style={{ opacity: show3d ? 0 : 1 }}
            />
            {show3d && !reducedMotion && (
              <p className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono-brand text-[10px] tracking-wider text-white/40 hidden lg:block">
                {isTouch ? t("home.hero3d.hint.touch") : t("home.hero3d.hint.pointer")}
              </p>
            )}
          </div>

          {/* Content */}
          <div className="max-w-xl lg:max-w-none">
            <p className="hidden sm:block font-mono-brand text-[11px] tracking-[0.2em] uppercase text-[#8FB8E8] mb-5">
              {t("home.hero.badge1")} · {t("home.hero.badge2")} · {t("home.hero.badge3")}
            </p>
            <h1
              id="hero-title"
              className="font-display font-bold text-[1.85rem] leading-[1.08] sm:text-5xl lg:text-[3.6rem] tracking-tight text-white"
            >
              {t("home.hero.title1")} <span className="hero-gradient-text">{t("home.hero.title2")}</span>
            </h1>
            <p className="mt-3 sm:mt-5 text-[14.5px] sm:text-lg leading-relaxed text-[#AEBBD3] max-w-xl">
              {t("home.hero.desc")}
            </p>

            {/* Product switch */}
            <div
              role="tablist"
              ref={tablistRef}
              aria-label={t("home.hero3d.tablist")}
              className="relative mt-5 sm:mt-8 flex w-full sm:w-auto sm:inline-flex gap-1 p-1 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md"
            >
              {pill && (
                <span
                  aria-hidden="true"
                  className="hero-tab-pill"
                  style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
                />
              )}
              {HERO_SCENES.map((s, i) => {
                const selected = active === i;
                return (
                  <button
                    key={s.id}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    role="tab"
                    type="button"
                    id={`hero-tab-${s.id}`}
                    aria-selected={selected}
                    aria-controls={`hero-panel-${s.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => select(i)}
                    onKeyDown={(e) => onTabKey(e, i)}
                    className={`relative flex-1 sm:flex-none min-h-11 px-3 sm:px-4 py-2 rounded-xl text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6FC3F6] ${
                      selected ? "text-white" : "text-white/60 hover:text-white/90"
                    }`}
                  >
                    <span className="relative flex items-center justify-center sm:justify-start gap-2">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full shrink-0 transition-shadow"
                        style={{ background: s.palette.mid, boxShadow: selected ? `0 0 10px ${s.palette.mid}` : "none" }}
                      />
                      <span className="font-display font-semibold text-[13px] sm:text-sm whitespace-nowrap">{s.label}</span>
                    </span>
                    <span className="relative hidden sm:block font-mono-brand text-[10px] text-white/45 mt-0.5 pl-3.5 whitespace-nowrap">
                      {copy[s.id].tab}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Panels share one grid cell: the tallest sets the height, switching never shifts layout */}
            <div className="mt-3 sm:mt-4 grid">
              {HERO_SCENES.map((s, i) => {
                const c = copy[s.id];
                const selected = active === i;
                return (
                  <div
                    key={s.id}
                    role="tabpanel"
                    id={`hero-panel-${s.id}`}
                    aria-labelledby={`hero-tab-${s.id}`}
                    aria-hidden={!selected}
                    inert={!selected}
                    className={`hero-panel [grid-area:1/1] ${selected ? "is-active" : ""}`}
                  >
                    <div className="h-full rounded-2xl border border-white/10 bg-[#0B1226]/55 backdrop-blur-xl p-4 sm:p-6 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.8)]">
                      <div className="flex flex-wrap items-center gap-2 mb-2.5 sm:mb-3">
                        <span
                          className="hidden sm:inline-block font-mono-brand text-[10px] tracking-wider px-2 py-1 rounded-md border"
                          style={{ color: s.palette.ink, borderColor: `${s.palette.mid}40`, background: `${s.palette.mid}14` }}
                        >
                          {c.tag}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono-brand text-[10px] tracking-wider px-2 py-1 rounded-md border border-white/10 bg-white/[0.04] text-white/75">
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ background: c.live ? "#34D399" : "#6FC3F6" }}
                          />
                          {c.status}
                        </span>
                      </div>
                      <h2 className="font-display font-semibold text-lg sm:text-2xl leading-snug text-white">{c.title}</h2>
                      <p className="hidden sm:block mt-2 text-sm leading-relaxed text-[#AEBBD3]">{c.desc}</p>
                      <div className="mt-4 sm:mt-5 flex flex-wrap gap-2.5 sm:gap-3">
                        <Link href={c.primary.href} className="btn-hero-primary" data-glow>
                          {c.primary.label}
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                        <a href={c.secondary.href} target="_blank" rel="noopener noreferrer" className="btn-glass" data-glow>
                          {c.secondary.label}
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                          <span className="sr-only">{t("home.hero3d.newTab")}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
