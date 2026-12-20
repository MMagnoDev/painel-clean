"use client";

import React, { useEffect } from "react";
import Lenis from "lenis";

let activeLenis: Lenis | null = null;

export function scrollToSection(sectionId: string) {
  const target = document.getElementById(sectionId);
  if (!target) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !activeLenis) {
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    return;
  }

  activeLenis.scrollTo(target, {
    offset: -12,
    duration: 1.45,
  });
}

export function LenisProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });

    activeLenis = lenis;
    let rafId = 0;
    let lastBlur = -1;
    let lastOpacity = -1;
    const rootStyle = document.documentElement.style;

    const applyScrollBlur = (blurPx: number, opacity: number) => {
      if (blurPx !== lastBlur) {
        rootStyle.setProperty("--scroll-heading-blur", `${blurPx}px`);
        lastBlur = blurPx;
      }
      if (opacity !== lastOpacity) {
        rootStyle.setProperty("--scroll-heading-opacity", `${opacity}`);
        lastOpacity = opacity;
      }
    };

    const raf = (time: number) => {
      lenis.raf(time);
      const speed = Math.abs(lenis.velocity);
      const normalized = Math.min(1, Math.max(0, (speed - 1.2) / 38));
      const blurPx =
        normalized < 0.03 ? 0 : Number((normalized * 6.5).toFixed(1));
      const opacity =
        normalized < 0.03 ? 1 : Number((1 - normalized * 0.32).toFixed(2));
      applyScrollBlur(blurPx, opacity);
      rafId = requestAnimationFrame(raf);
    };

    const startLoop = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(raf);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        applyScrollBlur(0, 1);
        stopLoop();
      } else {
        startLoop();
      }
    };

    applyScrollBlur(0, 1);
    startLoop();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stopLoop();
      applyScrollBlur(0, 1);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (activeLenis === lenis) {
        activeLenis = null;
      }
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
