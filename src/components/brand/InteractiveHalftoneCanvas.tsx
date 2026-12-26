"use client";

import React, { useEffect, useRef } from "react";

interface InteractiveHalftoneCanvasProps {
  accentHex?: string;
}

interface GridPoint {
  bx: number;
  by: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  s: number;
  vs: number;
  bs: number;
  rot: number;
  vrot: number;
  energy: number;
  tier: 0 | 1;
  active: boolean;
}

function parseHexRgb(hex: string): [number, number, number] {
  const c = hex.replace("#", "").trim();
  const full = c.length === 3 ? c.split("").map((ch) => ch + ch).join("") : c;
  const n = parseInt(full, 16);
  return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [248, 185, 82];
}

export function InteractiveHalftoneCanvas({
  accentHex = "#F8B952",
}: InteractiveHalftoneCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !parent || !ctx) return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionMq.matches;
    const [ar, ag, ab] = parseHexRgb(accentHex);
    const activeAccent = `rgba(${ar},${ag},${ab},0.85)`;

    let width = 0;
    let height = 0;
    let points: GridPoint[] = [];
    let rafId = 0;
    let lastTime = 0;
    let isVisible = true;
    let cachedRect: DOMRect | null = null;
    const ptr = { x: -9999, y: -9999, active: false };

    const rest0: GridPoint[] = [];
    const rest1: GridPoint[] = [];
    const actWhite: GridPoint[] = [];
    const actAccent: GridPoint[] = [];

    const buildGrid = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = width * height > 900_000 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const step = width < 640 ? 32 : 30;
      const next: GridPoint[] = [];
      for (let y = step * 0.5; y < height; y += step) {
        for (let x = step * 0.5; x < width; x += step) {
          const nx = x / width;
          const ny = y / height;
          const wave = 0.64 - nx * 0.36 + Math.sin(nx * Math.PI * 1.35) * 0.07;
          const band = Math.max(0, 1 - Math.abs(ny - wave) / 0.4);
          const fadeTR = nx > 0.64 && ny < 0.16 ? 0.3 : 1;
          const fadeBL = nx < 0.5 && ny > 0.7 ? 0.35 : 1;
          const alpha = Math.pow(band, 1.7) * 0.24 * fadeTR * fadeBL;
          if (alpha > 0.025) {
            const bs = 0.78 + alpha * 1.1;
            next.push({
              bx: x, by: y, x, y, vx: 0, vy: 0,
              s: bs, vs: 0, bs, rot: 0, vrot: 0, energy: 0,
              tier: alpha < 0.12 ? 0 : 1,
              active: false,
            });
          }
        }
      }
      points = next;
    };

    const draw = (now: number) => {
      rafId = 0;
      if (!isVisible || document.hidden) return;

      const dt = lastTime ? Math.min(Math.max((now - lastTime) / 1000, 0.004), 0.033) : 0.016;
      lastTime = now;
      ctx.clearRect(0, 0, width, height);

      const interacting = ptr.active && !reduced;
      const radius = 176;
      const rSq = radius * radius;
      let keepRunning = false;

      rest0.length = 0;
      rest1.length = 0;
      actWhite.length = 0;
      actAccent.length = 0;

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        let tx = p.bx, ty = p.by, ts = p.bs, trot = 0, te = 0;
        let inRange = false;

        if (interacting) {
          const dx = p.bx - ptr.x;
          const dy = p.by - ptr.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < rSq) {
            inRange = true;
            const d = Math.sqrt(dSq);
            const u = 1 - d / radius;
            const e = u * u * (3 - 2 * u);
            const inv = d > 0.001 ? 1 / d : 0;
            tx = p.bx + dx * inv * e * 10;
            ty = p.by + dy * inv * e * 10;
            ts = p.bs + e * 1.05;
            trot = e * 0.785398;
            te = e;
          }
        }

        if (inRange || p.active) {
          if (reduced) {
            p.x = p.bx; p.y = p.by; p.vx = 0; p.vy = 0;
            p.s = p.bs; p.vs = 0; p.rot = 0; p.vrot = 0; p.energy = 0; p.active = false;
          } else {
            const k = inRange ? 185 : 135;
            const damp = inRange ? 22 : 21;
            p.vx += ((tx - p.x) * k - p.vx * damp) * dt;
            p.vy += ((ty - p.y) * k - p.vy * damp) * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vs += ((ts - p.s) * k - p.vs * damp) * dt;
            p.s += p.vs * dt;
            p.vrot += ((trot - p.rot) * k - p.vrot * damp) * dt;
            p.rot += p.vrot * dt;
            p.energy += (te - p.energy) * (1 - Math.exp(-(inRange ? 12 : 7) * dt));

            const settled =
              !inRange &&
              Math.abs(p.x - p.bx) < 0.08 && Math.abs(p.y - p.by) < 0.08 &&
              Math.abs(p.vx) < 0.25 && Math.abs(p.vy) < 0.25 &&
              Math.abs(p.s - p.bs) < 0.01 && Math.abs(p.rot) < 0.01 && p.energy < 0.02;

            if (settled) {
              p.x = p.bx; p.y = p.by; p.vx = 0; p.vy = 0;
              p.s = p.bs; p.vs = 0; p.rot = 0; p.vrot = 0; p.energy = 0; p.active = false;
            } else {
              p.active = true;
              keepRunning = true;
              (p.energy > 0.38 ? actAccent : actWhite).push(p);
              continue;
            }
          }
        }
        (p.tier === 0 ? rest0 : rest1).push(p);
      }

      ctx.lineCap = "round";
      ctx.lineWidth = 1.05;
      const strokeRest = (list: GridPoint[], color: string) => {
        if (!list.length) return;
        ctx.strokeStyle = color;
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          const arm = 2.4 * p.bs;
          ctx.moveTo(p.bx - arm, p.by); ctx.lineTo(p.bx + arm, p.by);
          ctx.moveTo(p.bx, p.by - arm); ctx.lineTo(p.bx, p.by + arm);
        }
        ctx.stroke();
      };
      strokeRest(rest0, "rgba(255,255,255,0.1)");
      strokeRest(rest1, "rgba(255,255,255,0.22)");

      const strokeActive = (list: GridPoint[], color: string, lw: number) => {
        if (!list.length) return;
        ctx.lineWidth = lw;
        ctx.strokeStyle = color;
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          const arm = 2.55 * p.s;
          const c = Math.cos(p.rot) * arm;
          const s = Math.sin(p.rot) * arm;
          ctx.moveTo(p.x - c, p.y - s); ctx.lineTo(p.x + c, p.y + s);
          ctx.moveTo(p.x + s, p.y - c); ctx.lineTo(p.x - s, p.y + c);
        }
        ctx.stroke();
      };
      strokeActive(actWhite, "rgba(255,255,255,0.55)", 1.15);
      strokeActive(actAccent, activeAccent, 1.3);

      // Sleep rAF completely once all springs settle (0% idle CPU/GPU)
      if (keepRunning && !reduced && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      } else {
        lastTime = 0;
      }
    };

    const wake = () => {
      if (!rafId && isVisible && !document.hidden && !reduced) {
        lastTime = 0;
        rafId = requestAnimationFrame(draw);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (!cachedRect) cachedRect = parent.getBoundingClientRect();
      ptr.x = e.clientX - cachedRect.left;
      ptr.y = e.clientY - cachedRect.top;
      ptr.active = true;
      wake();
    };
    const onLeave = () => {
      ptr.active = false;
      wake();
    };
    const invalidate = () => { cachedRect = null; };
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) ptr.active = false;
      draw(performance.now());
    };
    const onVis = () => {
      if (document.hidden && rafId) { cancelAnimationFrame(rafId); rafId = 0; lastTime = 0; }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (!isVisible && rafId) { cancelAnimationFrame(rafId); rafId = 0; lastTime = 0; }
        else if (isVisible) draw(performance.now());
      },
      { threshold: 0.01 }
    );
    io.observe(parent);

    buildGrid();
    draw(performance.now());

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (!r || (Math.abs(r.width - width) < 2 && Math.abs(r.height - height) < 2)) return;
      cachedRect = null;
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resizeTimer = null; buildGrid(); draw(performance.now()); }, 120);
    });
    ro.observe(parent);

    motionMq.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("scroll", invalidate, { passive: true });
    parent.addEventListener("pointermove", onMove, { passive: true });
    parent.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeTimer) clearTimeout(resizeTimer);
      io.disconnect();
      ro.disconnect();
      motionMq.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("scroll", invalidate);
      parent.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerleave", onLeave);
    };
  }, [accentHex]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 pointer-events-none" />;
}
