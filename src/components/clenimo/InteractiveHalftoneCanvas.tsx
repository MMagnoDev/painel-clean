"use client";

import React, { useEffect, useRef } from "react";

interface InteractiveHalftoneCanvasProps {
  accentHex?: string;
}

interface GridPoint {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  scale: number;
  baseScale: number;
  alpha: number;
  baseAlpha: number;
  rot: number;
  dirty: boolean;
}

export function InteractiveHalftoneCanvas({
  accentHex = "#F8B952",
}: InteractiveHalftoneCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let points: GridPoint[] = [];
    let rafId = 0;
    let isVisible = true;
    const pointer = { x: -9999, y: -9999, active: false };

    const buildGrid = () => {
      const rect = parent.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Slightly cleaner spacing reduces total points by ~35% with zero visual loss
      const spacing = width < 640 ? 24 : 22;
      const nextPoints: GridPoint[] = [];

      for (let y = spacing * 0.5; y < height; y += spacing) {
        for (let x = spacing * 0.5; x < width; x += spacing) {
          const nx = x / Math.max(1, width);
          const ny = y / Math.max(1, height);
          const waveCenter = 0.68 - nx * 0.42 + Math.sin(nx * Math.PI * 1.4) * 0.08;
          const distFromWave = Math.abs(ny - waveCenter);
          const band = Math.max(0, 1 - distFromWave / 0.34);
          const baseAlpha = Math.pow(band, 1.55) * 0.52;

          if (baseAlpha > 0.03) {
            const baseScale = 0.8 + baseAlpha * 0.75;
            nextPoints.push({
              baseX: x,
              baseY: y,
              x,
              y,
              scale: baseScale,
              baseScale,
              alpha: baseAlpha,
              baseAlpha,
              rot: 0,
              dirty: false,
            });
          }
        }
      }
      points = nextPoints;
    };

    const drawFrame = () => {
      rafId = 0;
      if (!isVisible) return;

      ctx.clearRect(0, 0, width, height);
      const px = pointer.x;
      const py = pointer.y;
      const isActive = pointer.active && !reducedMotion;
      const radius = 170;
      const radiusSq = radius * radius;
      let needsAnotherFrame = false;

      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";

      // Pass 1: Batch all resting unrotated white points into 3 alpha buckets (3 strokes total instead of 1,500!)
      const buckets: [GridPoint[], GridPoint[], GridPoint[]] = [[], [], []];
      const activePoints: GridPoint[] = [];

      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        let targetX = pt.baseX;
        let targetY = pt.baseY;
        let targetScale = pt.baseScale;
        let targetAlpha = pt.baseAlpha;
        let targetRot = 0;
        let inRadius = false;

        if (isActive) {
          const dx = pt.baseX - px;
          const dy = pt.baseY - py;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq) {
            inRadius = true;
            const dist = Math.sqrt(distSq);
            const influence = 1 - dist / radius;
            const eased = influence * influence * (3 - 2 * influence);
            const push = eased * 9;
            const invDist = dist > 0.001 ? 1 / dist : 0;
            targetX = pt.baseX + dx * invDist * push;
            targetY = pt.baseY + dy * invDist * push;
            targetScale = pt.baseScale + eased * 1.1;
            targetAlpha = Math.min(0.95, pt.baseAlpha + eased * 0.58);
            targetRot = eased * 0.785398; // PI / 4
          }
        }

        if (inRadius || pt.dirty) {
          const lerp = reducedMotion ? 1 : 0.085;
          pt.x += (targetX - pt.x) * lerp;
          pt.y += (targetY - pt.y) * lerp;
          pt.scale += (targetScale - pt.scale) * lerp;
          pt.alpha += (targetAlpha - pt.alpha) * lerp;
          pt.rot += (targetRot - pt.rot) * lerp;

          const settled =
            !inRadius &&
            Math.abs(pt.x - pt.baseX) < 0.08 &&
            Math.abs(pt.y - pt.baseY) < 0.08 &&
            Math.abs(pt.scale - pt.baseScale) < 0.01 &&
            Math.abs(pt.rot) < 0.01;

          if (settled) {
            pt.x = pt.baseX;
            pt.y = pt.baseY;
            pt.scale = pt.baseScale;
            pt.alpha = pt.baseAlpha;
            pt.rot = 0;
            pt.dirty = false;
          } else {
            pt.dirty = true;
            needsAnotherFrame = true;
            activePoints.push(pt);
            continue;
          }
        }

        // Put resting point into one of 3 alpha buckets
        const bIdx = pt.baseAlpha < 0.16 ? 0 : pt.baseAlpha < 0.34 ? 1 : 2;
        buckets[bIdx].push(pt);
      }

      // Draw resting buckets in just 3 batched stroke calls
      const bucketAlphas = [0.14, 0.28, 0.48];
      for (let b = 0; b < 3; b++) {
        const list = buckets[b];
        if (list.length === 0) continue;
        ctx.strokeStyle = `rgba(255,255,255,${bucketAlphas[b]})`;
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const pt = list[i];
          const arm = 2.6 * pt.baseScale;
          ctx.moveTo(pt.baseX - arm, pt.baseY);
          ctx.lineTo(pt.baseX + arm, pt.baseY);
          ctx.moveTo(pt.baseX, pt.baseY - arm);
          ctx.lineTo(pt.baseX, pt.baseY + arm);
        }
        ctx.stroke();
      }

      // Draw only the ~40-80 active points around cursor without ctx.save/restore
      for (let i = 0; i < activePoints.length; i++) {
        const pt = activePoints[i];
        const arm = 2.6 * pt.scale;
        const c = Math.cos(pt.rot) * arm;
        const s = Math.sin(pt.rot) * arm;

        ctx.strokeStyle =
          pt.alpha > pt.baseAlpha + 0.22
            ? accentHex
            : `rgba(255,255,255,${pt.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(pt.x - c, pt.y - s);
        ctx.lineTo(pt.x + c, pt.y + s);
        ctx.moveTo(pt.x + s, pt.y - c);
        ctx.lineTo(pt.x - s, pt.y + c);
        ctx.stroke();
      }

      if (needsAnotherFrame && !reducedMotion && isVisible) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const scheduleFrame = () => {
      if (!rafId && isVisible && !reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const onPointerMove = (e: MouseEvent) => {
      const rect = parent.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      scheduleFrame();
    };

    const onPointerLeave = () => {
      pointer.active = false;
      scheduleFrame();
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          drawFrame();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(parent);

    buildGrid();
    drawFrame();

    const ro = new ResizeObserver(() => {
      buildGrid();
      drawFrame();
    });
    ro.observe(parent);

    parent.addEventListener("mousemove", onPointerMove, { passive: true });
    parent.addEventListener("mouseleave", onPointerLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      parent.removeEventListener("mousemove", onPointerMove);
      parent.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [accentHex]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
    />
  );
}
