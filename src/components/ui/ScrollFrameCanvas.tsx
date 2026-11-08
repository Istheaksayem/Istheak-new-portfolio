"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const MANIFEST_URL = "/hero/frames/manifest.json";

type Variant = { count: number; width: number; height: number };
type Manifest = { version?: number; desktop?: Variant; mobile?: Variant };

interface ScrollFrameCanvasProps {
  /** Element whose scroll range (top→bottom) scrubs the sequence. */
  triggerRef: RefObject<HTMLElement | null>;
  /** Image used when no frame sequence has been generated yet. */
  fallbackSrc: string;
  fallbackAlt: string;
}

const pad = (n: number) => String(n).padStart(4, "0");

/**
 * Scroll-scrubbed image sequence rendered to a DPR-aware canvas
 * (the cinematic "video on scroll" effect). If no frames exist in
 * /public/hero/frames it falls back to a colour-graded still with a
 * slow scroll zoom so the hero still feels cinematic.
 */
export function ScrollFrameCanvas({
  triggerRef,
  fallbackSrc,
  fallbackAlt,
}: ScrollFrameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stillRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"pending" | "frames" | "still">("pending");
  const [seq, setSeq] = useState<{ base: string; variant: Variant; v: number } | null>(null);

  // 1. Discover the frame manifest
  useEffect(() => {
    let cancelled = false;
    fetch(MANIFEST_URL, { cache: "no-cache" })
      .then((r) => (r.ok ? (r.json() as Promise<Manifest>) : null))
      .then((m) => {
        if (cancelled) return;
        const mobile = window.matchMedia("(max-width: 767px)").matches;
        const name = mobile && m?.mobile ? "mobile" : "desktop";
        const variant = m?.[name];
        if (!variant?.count) return setMode("still");
        setSeq({ base: `/hero/frames/${name}/`, variant, v: m?.version ?? 0 });
        setMode("frames");
      })
      .catch(() => !cancelled && setMode("still"));
    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Frame-sequence player
  useEffect(() => {
    if (mode !== "frames" || !seq) return;
    const canvas = canvasRef.current;
    const trigger = triggerRef.current;
    if (!canvas || !trigger) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const { count } = seq.variant;
    const images: (HTMLImageElement | null)[] = new Array(count).fill(null);
    let current = 0;
    let disposed = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { clientWidth: w, clientHeight: h } = canvas;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      draw(current);
    };

    /** Draw the requested frame, or the nearest one that has loaded. */
    const draw = (index: number) => {
      let img = images[index];
      for (let d = 1; !img && d < count; d++) {
        img = images[index - d] ?? images[index + d] ?? null;
      }
      if (!img) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    };

    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          images[i] = img;
          if (!disposed && Math.abs(i - current) < 3) draw(current);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = `${seq.base}${pad(i + 1)}.webp?v=${seq.v}`;
      });

    // First frame immediately, then progressively in small parallel batches
    (async () => {
      await load(0);
      for (let i = 1; i < count && !disposed; i += 6) {
        await Promise.all(
          Array.from({ length: Math.min(6, count - i) }, (_, k) => load(i + k)),
        );
      }
    })();

    const st = ScrollTrigger.create({
      trigger,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const next = Math.min(count - 1, Math.round(self.progress * (count - 1)));
        if (next !== current) {
          current = next;
          requestAnimationFrame(() => draw(current));
        }
      },
    });

    resize();
    window.addEventListener("resize", resize);
    return () => {
      disposed = true;
      st.kill();
      window.removeEventListener("resize", resize);
    };
  }, [mode, seq, triggerRef]);

  // 3. Still fallback: slow cinematic zoom + drift while scrolling
  useEffect(() => {
    if (mode !== "still") return;
    const el = stillRef.current;
    const trigger = triggerRef.current;
    if (!el || !trigger) return;
    const tween = gsap.fromTo(
      el,
      { scale: 1.08, yPercent: 0 },
      {
        scale: 1.32,
        yPercent: -6,
        ease: "none",
        scrollTrigger: { trigger, start: "top top", end: "bottom bottom", scrub: 0.8 },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [mode, triggerRef]);

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-[#05070a]">
      {mode === "frames" && (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      )}
      {mode === "still" && (
        <div ref={stillRef} className="absolute inset-0 origin-[50%_35%] will-change-transform">
          <Image
            src={fallbackSrc}
            alt={fallbackAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_30%] [filter:grayscale(0.55)_brightness(0.42)_contrast(1.15)]"
          />
          {/* teal colour grade */}
          <div className="absolute inset-0 bg-[#0e7490] mix-blend-color opacity-60" />
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_40%,rgba(34,211,238,0.22),transparent_70%)] mix-blend-screen" />
        </div>
      )}
    </div>
  );
}
