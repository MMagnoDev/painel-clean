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
  vx: number;
  vy: number;
  scale: number;
  vScale: number;
  baseScale: number;
  rot: number;
  vRot: number;
  energy: number;
  baseAlpha: number;
  bucket: 0 | 1 | 2;
  active: boolean;
}

function parseHexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (!Number.isFinite(num)) return [248, 185, 82];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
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

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    const [ar, ag, ab] = parseHexToRgb(accentHex);
    const activeMidAccent = `rgba(${ar},${ag},${ab},0.56)`;
    const activeCoreAccent = `rgba(${ar},${ag},${ab},0.92)`;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let points: GridPoint[] = [];
    let rafId = 0;
    let lastTime = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let cachedRect: DOMRect | null = null;

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      lastX: -9999,
      lastY: -9999,
      active: false,
    };

    // Pre-allocated buckets for zero per-frame GC pressure
    const restBucket0: GridPoint[] = [];
    const restBucket1: GridPoint[] = [];
    const restBucket2: GridPoint[] = [];
    const activeSoftWhite: GridPoint[] = [];
    const activeTintMid: GridPoint[] = [];
    const activeTintCore: GridPoint[] = [];

    const buildGrid = () => {
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Refined architectural pitch that breathes over photographic & gradient covers
      const spacing = width < 640 ? 30 : 28;
      const nextPoints: GridPoint[] = [];

      for (let y = spacing * 0.5; y < height; y += spacing) {
        for (let x = spacing * 0.5; x < width; x += spacing) {
          const nx = x / width;
          const ny = y / height;

          // Diagonal studio band with organic sine drift
          const waveCenter =
            0.64 - nx * 0.36 + Math.sin(nx * Math.PI * 1.35) * 0.075;
          const distFromWave = Math.abs(ny - waveCenter);
          const band = Math.max(0, 1 - distFromWave / 0.42);

          // Gentle typographic breathing zones (top-right meta + bottom-left H1)
          const topRightFade =
            nx > 0.62 && ny < 0.16
              ? Math.max(0.28, 1 - ((nx - 0.62) / 0.38) * ((0.16 - ny) / 0.16) * 0.72)
              : 1;
          const bottomLeftFade =
            nx < 0.52 && ny > 0.68
              ? Math.max(0.32, 1 - ((0.52 - nx) / 0.52) * ((ny - 0.68) / 0.32) * 0.68)
              : 1;

          const baseAlpha =
            Math.pow(band, 1.65) * 0.27 * topRightFade * bottomLeftFade;

          if (baseAlpha > 0.022) {
            const baseScale = 0.78 + baseAlpha * 1.15;
            const bucket: 0 | 1 | 2 =
              baseAlpha < 0.09 ? 0 : baseAlpha < 0.17 ? 1 : 2;
            nextPoints.push({
              baseX: x,
              baseY: y,
              x,
              y,
              vx: 0,
              vy: 0,
              scale: baseScale,
              vScale: 0,
              baseScale,
              rot: 0,
              vRot: 0,
              energy: 0,
              baseAlpha,
              bucket,
              active: false,
            });
          }
        }
      }
      points = nextPoints;
    };

    const drawFrame = (now: number) => {
      rafId = 0;
      if (!isVisible || !isTabVisible) return;

      const dt = lastTime
        ? Math.min(Math.max((now - lastTime) / 1000, 0.004), 0.033)
        : 0.016;
      lastTime = now;

      // Decay pointer wake smoothly
      pointer.vx *= Math.pow(0.08, dt);
      pointer.vy *= Math.pow(0.08, dt);

      ctx.clearRect(0, 0, width, height);

      const px = pointer.x;
      const py = pointer.y;
      const isPointerActive = pointer.active && !reducedMotion;
      const radius = 188;
      const radiusSq = radius * radius;
      let needsAnotherFrame = false;

      restBucket0.length = 0;
      restBucket1.length = 0;
      restBucket2.length = 0;
      activeSoftWhite.length = 0;
      activeTintMid.length = 0;
      activeTintCore.length = 0;

      // Spring constants: responsive under cursor, silky damped recovery on leave
      const stiffnessActive = 195;
      const dampingActive = 22.5; // ζ ≈ 0.80 (subtle magnetic tactility)
      const stiffnessReturn = 140;
      const dampingReturn = 21.5; // ζ ≈ 0.91 (weighty, clean settle)

      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        let targetX = pt.baseX;
        let targetY = pt.baseY;
        let targetScale = pt.baseScale;
        let targetRot = 0;
        let targetEnergy = 0;
        let inRadius = false;

        if (isPointerActive) {
          const dx = pt.baseX - px;
          const dy = pt.baseY - py;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq) {
            inRadius = true;
            const dist = Math.sqrt(distSq);
            const influence = 1 - dist / radius;
            const eased = influence * influence * (3 - 2 * influence);
            const push = eased * 11;
            const invDist = dist > 0.001 ? 1 / dist : 0;

            // Radial magnetic repulsion + subtle directional pointer wake
            targetX = pt.baseX + dx * invDist * push + pointer.vx * eased * 0.045;
            targetY = pt.baseY + dy * invDist * push + pointer.vy * eased * 0.045;
            targetScale = pt.baseScale + eased * 1.18;
            targetRot = eased * 0.785398; // 45deg precision turn
            targetEnergy = eased;
          }
        }

        if (inRadius || pt.active) {
          if (reducedMotion) {
            pt.x = pt.baseX;
            pt.y = pt.baseY;
            pt.vx = 0;
            pt.vy = 0;
            pt.scale = pt.baseScale;
            pt.vScale = 0;
            pt.rot = 0;
            pt.vRot = 0;
            pt.energy = 0;
            pt.active = false;
          } else {
            const k = inRadius ? stiffnessActive : stiffnessReturn;
            const d = inRadius ? dampingActive : dampingReturn;

            // Semi-implicit Euler spring integration (frame-rate independent)
            const ax = (targetX - pt.x) * k - pt.vx * d;
            const ay = (targetY - pt.y) * k - pt.vy * d;
            pt.vx += ax * dt;
            pt.vy += ay * dt;
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;

            const aScale = (targetScale - pt.scale) * k - pt.vScale * d;
            pt.vScale += aScale * dt;
            pt.scale += pt.vScale * dt;

            const aRot = (targetRot - pt.rot) * k - pt.vRot * d;
            pt.vRot += aRot * dt;
            pt.rot += pt.vRot * dt;

            // Smooth exponential energy blend for flicker-free color handoff
            const energyRate = 1 - Math.exp(-(inRadius ? 12 : 7) * dt);
            pt.energy += (targetEnergy - pt.energy) * energyRate;

            const settled =
              !inRadius &&
              Math.abs(pt.x - pt.baseX) < 0.08 &&
              Math.abs(pt.y - pt.baseY) < 0.08 &&
              Math.abs(pt.vx) < 0.25 &&
              Math.abs(pt.vy) < 0.25 &&
              Math.abs(pt.scale - pt.baseScale) < 0.01 &&
              Math.abs(pt.vScale) < 0.04 &&
              Math.abs(pt.rot) < 0.01 &&
              pt.energy < 0.02;

            if (settled) {
              pt.x = pt.baseX;
              pt.y = pt.baseY;
              pt.vx = 0;
              pt.vy = 0;
              pt.scale = pt.baseScale;
              pt.vScale = 0;
              pt.rot = 0;
              pt.vRot = 0;
              pt.energy = 0;
              pt.active = false;
            } else {
              pt.active = true;
              needsAnotherFrame = true;
              if (pt.energy > 0.56) {
                activeTintCore.push(pt);
              } else if (pt.energy > 0.24) {
                activeTintMid.push(pt);
              } else {
                activeSoftWhite.push(pt);
              }
              continue;
            }
          }
        }

        if (pt.bucket === 0) restBucket0.push(pt);
        else if (pt.bucket === 1) restBucket1.push(pt);
        else restBucket2.push(pt);
      }

      ctx.lineCap = "round";
      ctx.lineWidth = 1.05;

      // 3 batched strokes for resting hairline crosses
      const drawRestingBucket = (list: GridPoint[], strokeStyle: string) => {
        if (list.length === 0) return;
        ctx.strokeStyle = strokeStyle;
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const pt = list[i];
          const arm = 2.45 * pt.baseScale;
          ctx.moveTo(pt.baseX - arm, pt.baseY);
          ctx.lineTo(pt.baseX + arm, pt.baseY);
          ctx.moveTo(pt.baseX, pt.baseY - arm);
          ctx.lineTo(pt.baseX, pt.baseY + arm);
        }
        ctx.stroke();
      };

      drawRestingBucket(restBucket0, "rgba(255,255,255,0.08)");
      drawRestingBucket(restBucket1, "rgba(255,255,255,0.16)");
      drawRestingBucket(restBucket2, "rgba(255,255,255,0.25)");

      // 3 smooth tonal buckets for active spring-driven crosses (zero abrupt ring)
      const drawActiveBucket = (
        list: GridPoint[],
        strokeStyle: string,
        lineW: number
      ) => {
        if (list.length === 0) return;
        ctx.lineWidth = lineW;
        ctx.strokeStyle = strokeStyle;
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const pt = list[i];
          const arm = 2.6 * pt.scale;
          const c = Math.cos(pt.rot) * arm;
          const s = Math.sin(pt.rot) * arm;
          ctx.moveTo(pt.x - c, pt.y - s);
          ctx.lineTo(pt.x + c, pt.y + s);
          ctx.moveTo(pt.x + s, pt.y - c);
          ctx.lineTo(pt.x - s, pt.y + c);
        }
        ctx.stroke();
      };

      drawActiveBucket(activeSoftWhite, "rgba(255,255,255,0.52)", 1.15);
      drawActiveBucket(activeTintMid, activeMidAccent, 1.25);
      drawActiveBucket(activeTintCore, activeCoreAccent, 1.38);

      if (needsAnotherFrame && !reducedMotion && isVisible && isTabVisible) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        lastTime = 0;
      }
    };

    const scheduleFrame = () => {
      if (!rafId && isVisible && isTabVisible && !reducedMotion) {
        lastTime = 0;
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const invalidateRect = () => {
      cachedRect = null;
    };

    const onPointerMove = (e: PointerEvent) => {
      // Ignore touch to prevent sticky hover artifacts on mobile devices
      if (e.pointerType === "touch") return;
      if (!cachedRect) {
        cachedRect = parent.getBoundingClientRect();
      }
      const nextX = e.clientX - cachedRect.left;
      const nextY = e.clientY - cachedRect.top;

      if (pointer.active && pointer.lastX > -9000) {
        const dx = Math.max(-80, Math.min(80, nextX - pointer.lastX));
        const dy = Math.max(-80, Math.min(80, nextY - pointer.lastY));
        pointer.vx = pointer.vx * 0.45 + dx * 4.5;
        pointer.vy = pointer.vy * 0.45 + dy * 4.5;
      }

      pointer.x = nextX;
      pointer.y = nextY;
      pointer.lastX = nextX;
      pointer.lastY = nextY;
      pointer.active = true;
      scheduleFrame();
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.lastX = -9999;
      pointer.lastY = -9999;
      scheduleFrame();
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        pointer.active = false;
      }
      drawFrame(performance.now());
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (!isTabVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        lastTime = 0;
      } else if (isTabVisible && isVisible) {
        drawFrame(performance.now());
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && isTabVisible) {
          drawFrame(performance.now());
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
          lastTime = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(parent);

    buildGrid();
    drawFrame(performance.now());

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = entry.contentRect.width;
      const nextH = entry.contentRect.height;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (
        Math.abs(nextW - width) < 2 &&
        Math.abs(nextH - height) < 2 &&
        nextDpr === dpr
      ) {
        return;
      }

      cachedRect = null;
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeTimer = null;
        buildGrid();
        drawFrame(performance.now());
      }, 100);
    });
    ro.observe(parent);

    motionQuery.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("scroll", invalidateRect, { passive: true });
    parent.addEventListener("pointermove", onPointerMove, { passive: true });
    parent.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeTimer) clearTimeout(resizeTimer);
      io.disconnect();
      ro.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("scroll", invalidateRect);
      parent.removeEventListener("pointermove", onPointerMove);
      parent.removeEventListener("pointerleave", onPointerLeave);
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
