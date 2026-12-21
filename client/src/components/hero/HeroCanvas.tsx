/*
 * Lazy chunk: the only module that imports three.js.
 * Owns the <canvas>, the scene lifecycle, resize, and pause/resume
 * (out of viewport or hidden tab = no animation frames at all).
 */

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { NetworkScene, type Framing, type Quality } from "./NetworkScene";
import type { HeroPalette } from "./scenes";

export interface HeroCanvasHandle {
  setPointer: (x: number, y: number) => void;
  drag: (dx: number) => void;
  tap: () => void;
}

interface Props {
  ref?: Ref<HeroCanvasHandle>;
  quality: Quality;
  reducedMotion: boolean;
  sceneIndex: number;
  palettes: HeroPalette[];
  /** Element observed for visibility and size (the hero section). */
  hostRef: React.RefObject<HTMLElement | null>;
  getFraming: () => Framing | null;
  onReady: () => void;
  onFail: (reason: string) => void;
}

export default function HeroCanvas({
  ref,
  quality,
  reducedMotion,
  sceneIndex,
  palettes,
  hostRef,
  getFraming,
  onReady,
  onFail,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<NetworkScene | null>(null);
  const sceneIndexRef = useRef(sceneIndex);
  const cbRef = useRef({ onReady, onFail, getFraming });
  cbRef.current = { onReady, onFail, getFraming };

  useImperativeHandle(
    ref,
    () => ({
      setPointer: (x, y) => sceneRef.current?.setPointer(x, y),
      drag: (dx) => sceneRef.current?.drag(dx),
      tap: () => sceneRef.current?.tap(),
    }),
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;

    let scene: NetworkScene;
    try {
      scene = new NetworkScene({
        canvas,
        quality,
        reducedMotion,
        initialScene: sceneIndexRef.current,
        palettes,
        onReady: () => cbRef.current.onReady(),
        onFail: (r) => cbRef.current.onFail(r),
      });
    } catch {
      // No usable WebGL context (or a software renderer): static fallback.
      cbRef.current.onFail("no-webgl");
      return;
    }
    sceneRef.current = scene;

    const reframe = () => {
      const f = cbRef.current.getFraming();
      if (f && f.width > 0 && f.height > 0) scene.setFraming(f);
    };
    reframe();

    const ro = new ResizeObserver(reframe);
    ro.observe(host);

    let inView = true;
    const update = () => scene.setActive(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        update();
      },
      { threshold: 0.01 }
    );
    io.observe(host);
    document.addEventListener("visibilitychange", update);
    update();

    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
      scene.dispose();
      sceneRef.current = null;
    };
    // palettes is a module constant; quality/reducedMotion re-create the scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality, reducedMotion]);

  useEffect(() => {
    if (sceneIndexRef.current === sceneIndex) return;
    sceneIndexRef.current = sceneIndex;
    sceneRef.current?.setScene(sceneIndex);
  }, [sceneIndex]);

  return <canvas ref={canvasRef} className="block w-full h-full" />;
}
