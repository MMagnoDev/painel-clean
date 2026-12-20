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
  bucket: 0 | 1 | 2;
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
    let points: GridPoint[] = [];
    let rafId = 0;
    let isVisible = true;
    let cachedRect: DOMRect | null = null;

    const pointer = { x: -9999, y: -9999, active: false };

    // Pre-allocated buckets to avoid per-frame GC allocations
    const bucket0: GridPoint[] = [];
    const bucket1: GridPoint[] = [];
    const bucket2: GridPoint[] = [];
    const activeWhite: GridPoint[] = [];
    const activeAccent: GridPoint[] = [];

    const buildGrid = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));

      // 1x backing resolution keeps GPU upload light while keeping crosses crisp
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      const spacing = width < 640 ? 26 : 24;
      const nextPoints: GridPoint[] = [];

      for (let y = spacing * 0.5; y < height; y += spacing) {
        for (let x = spacing * 0.5; x < width; x += spacing) {
          const nx = x / width;
          const ny = y / height;
          const waveCenter = 0.66 - nx * 0.4 + Math.sin(nx * Math.PI * 1.4) * 0.08;
          const distFromWave = Math.abs(ny - waveCenter);
          const band = Math.max(0, 1 - distFromWave / 0.44);
          const baseAlpha = Math.pow(band, 1.45) * 0.54;

          if (baseAlpha > 0.03) {
            const baseScale = 0.82 + baseAlpha * 0.78;
            const bucket: 0 | 1 | 2 = baseAlpha < 0.16 ? 0 : baseAlpha < 0.34 ? 1 : 2;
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
              bucket,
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
      const radius = 195;
      const radiusSq = radius * radius;
      let needsAnotherFrame = false;

      bucket0.length = 0;
      bucket1.length = 0;
      bucket2.length = 0;
      activeWhite.length = 0;
      activeAccent.length = 0;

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
            const push = eased * 12;
            const invDist = dist > 0.001 ? 1 / dist : 0;
            targetX = pt.baseX + dx * invDist * push;
            targetY = pt.baseY + dy * invDist * push;
            targetScale = pt.baseScale + eased * 1.35;
            targetAlpha = Math.min(0.98, pt.baseAlpha + eased * 0.65);
            targetRot = eased * 0.785398; // 45deg
          }
        }

        if (inRadius || pt.dirty) {
          const lerp = reducedMotion ? 1 : 0.14;
          pt.x += (targetX - pt.x) * lerp;
          pt.y += (targetY - pt.y) * lerp;
          pt.scale += (targetScale - pt.scale) * lerp;
          pt.alpha += (targetAlpha - pt.alpha) * lerp;
          pt.rot += (targetRot - pt.rot) * lerp;

          const settled =
            !inRadius &&
            Math.abs(pt.x - pt.baseX) < 0.12 &&
            Math.abs(pt.y - pt.baseY) < 0.12 &&
            Math.abs(pt.scale - pt.baseScale) < 0.015 &&
            Math.abs(pt.rot) < 0.015;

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
            if (pt.alpha > pt.baseAlpha + 0.15) {
              activeAccent.push(pt);
            } else {
              activeWhite.push(pt);
            }
            continue;
          }
        }

        if (pt.bucket === 0) bucket0.push(pt);
        else if (pt.bucket === 1) bucket1.push(pt);
        else bucket2.push(pt);
      }

      ctx.lineWidth = 1.35;
      ctx.lineCap = "round";

      // 3 batched strokes for all resting points
      const drawRestingBucket = (list: GridPoint[], strokeStyle: string) => {
        if (list.length === 0) return;
        ctx.strokeStyle = strokeStyle;
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const pt = list[i];
          const arm = 2.7 * pt.baseScale;
          ctx.moveTo(pt.baseX - arm, pt.baseY);
          ctx.lineTo(pt.baseX + arm, pt.baseY);
          ctx.moveTo(pt.baseX, pt.baseY - arm);
          ctx.lineTo(pt.baseX, pt.baseY + arm);
        }
        ctx.stroke();
      };

      drawRestingBucket(bucket0, "rgba(255,255,255,0.14)");
      drawRestingBucket(bucket1, "rgba(255,255,255,0.28)");
      drawRestingBucket(bucket2, "rgba(255,255,255,0.48)");

      // 2 batched strokes for all active rotated points
      const drawActiveBucket = (list: GridPoint[], strokeStyle: string) => {
        if (list.length === 0) return;
        ctx.strokeStyle = strokeStyle;
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const pt = list[i];
          const arm = 2.8 * pt.scale;
          const c = Math.cos(pt.rot) * arm;
          const s = Math.sin(pt.rot) * arm;
          ctx.moveTo(pt.x - c, pt.y - s);
          ctx.lineTo(pt.x + c, pt.y + s);
          ctx.moveTo(pt.x + s, pt.y - c);
          ctx.lineTo(pt.x - s, pt.y + c);
        }
        ctx.stroke();
      };

      drawActiveBucket(activeWhite, "rgba(255,255,255,0.85)");
      drawActiveBucket(activeAccent, accentHex);

      if (needsAnotherFrame && !reducedMotion && isVisible) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const scheduleFrame = () => {
      if (!rafId && isVisible && !reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const invalidateRect = () => {
      cachedRect = null;
    };

    const onPointerMove = (e: MouseEvent) => {
      if (!cachedRect) {
        cachedRect = parent.getBoundingClientRect();
      }
      pointer.x = e.clientX - cachedRect.left;
      pointer.y = e.clientY - cachedRect.top;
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

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = entry.contentRect.width;
      const nextH = entry.contentRect.height;
      if (Math.abs(nextW - width) < 2 && Math.abs(nextH - height) < 2) return;

      cachedRect = null;
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeTimer = null;
        buildGrid();
        drawFrame();
      }, 120);
    });
    ro.observe(parent);

    window.addEventListener("scroll", invalidateRect, { passive: true });
    parent.addEventListener("mousemove", onPointerMove, { passive: true });
    parent.addEventListener("mouseleave", onPointerLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeTimer) clearTimeout(resizeTimer);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", invalidateRect);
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
