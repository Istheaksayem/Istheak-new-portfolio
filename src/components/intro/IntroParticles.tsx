"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

export interface ParticlesHandle {
  /** Push every particle outward from a point (0–1 viewport coords). */
  burst: (x?: number, y?: number, force?: number) => void;
  /** 0–1 overall intensity (alpha of dots + links). */
  setIntensity: (v: number) => void;
}

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

/**
 * Lightweight "constellation" canvas: drifting cyan dots linked to their
 * near neighbours, gently attracted to the pointer. Runs behind every
 * scene of the intro.
 */
export function IntroParticles({ ref }: { ref?: Ref<ParticlesHandle> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef({ burst: (() => {}) as ParticlesHandle["burst"], intensity: 0 });

  useImperativeHandle(ref, () => ({
    burst: (x, y, f) => api.current.burst(x, y, f),
    setIntensity: (v) => {
      api.current.intensity = v;
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let running = true;
    const mouse = { x: -9999, y: -9999 };
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const COUNT = mobile ? 45 : 90;
    const LINK = mobile ? 110 : 140;
    const parts: P[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    for (let i = 0; i < COUNT; i++) {
      parts.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.4 + 0.6,
      });
    }

    api.current.burst = (bx = 0.5, by = 0.5, force = 9) => {
      const cx = bx * w;
      const cy = by * h;
      for (const p of parts) {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        const k = force * (0.6 + Math.random() * 0.8);
        p.vx += (dx / d) * k;
        p.vy += (dy / d) * k;
      }
    };

    const tick = () => {
      if (!running) return;
      const a = api.current.intensity;
      ctx.clearRect(0, 0, w, h);

      for (const p of parts) {
        // pointer attraction
        const mx = mouse.x - p.x;
        const my = mouse.y - p.y;
        const md = Math.hypot(mx, my);
        if (md < 220 && md > 1) {
          p.vx += (mx / md) * 0.025;
          p.vy += (my / md) * 0.025;
        }
        // damping toward a slow drift
        p.vx *= 0.965;
        p.vy *= 0.965;
        p.vx += (Math.random() - 0.5) * 0.02;
        p.vy += (Math.random() - 0.5) * 0.02;
        p.x += p.vx;
        p.y += p.vy;
        // wrap
        if (p.x < -20) p.x = w + 20;
        else if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        else if (p.y > h + 20) p.y = -20;
      }

      if (a > 0.01) {
        ctx.lineWidth = 1;
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          for (let j = i + 1; j < parts.length; j++) {
            const q = parts[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < LINK * LINK) {
              const o = (1 - Math.sqrt(d2) / LINK) * 0.35 * a;
              ctx.strokeStyle = `rgba(34,211,238,${o})`;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }
        for (const p of parts) {
          ctx.fillStyle = `rgba(165,243,252,${0.85 * a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onVis = () => {
      running = !document.hidden;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />;
}
