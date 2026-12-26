"use client";

import React, { useEffect } from "react";
import Lenis from "lenis";

let activeLenis: Lenis | null = null;
let wakeLenisLoop: (() => void) | null = null;

export function pauseSmoothScroll() {
  activeLenis?.stop();
}

export function resumeSmoothScroll() {
  activeLenis?.start();
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

export function scrollToSection(sectionId: string) {
  const target = document.getElementById(sectionId);
  if (!target) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !activeLenis) {
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    return;
  }

  wakeLenisLoop?.();
  activeLenis.scrollTo(target, {
    offset: -12,
    duration: 0.95,
    easing: easeOutExpo,
  });
}

export function LenisProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    activeLenis = lenis;

    let rafId = 0;
    let idleFrames = 0;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const raf = (time: number) => {
      lenis.raf(time);
      const speed = Math.abs(lenis.velocity);

      if (speed < 0.02 && !lenis.isScrolling) {
        idleFrames += 1;
        if (idleFrames > 16) {
          rafId = 0;
          return;
        }
      } else {
        idleFrames = 0;
      }

      rafId = requestAnimationFrame(raf);
    };

    const startLoop = () => {
      idleFrames = 0;
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(raf);
      }
    };

    wakeLenisLoop = startLoop;

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    // Wake rAF loop on user scroll/input; automatically sleeps at 0% CPU when idle
    window.addEventListener("wheel", startLoop, { passive: true });
    window.addEventListener("touchstart", startLoop, { passive: true });
    window.addEventListener("scroll", startLoop, { passive: true });
    window.addEventListener("keydown", startLoop, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stopLoop();
      if (wakeLenisLoop === startLoop) {
        wakeLenisLoop = null;
      }
      window.removeEventListener("wheel", startLoop);
      window.removeEventListener("touchstart", startLoop);
      window.removeEventListener("scroll", startLoop);
      window.removeEventListener("keydown", startLoop);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (activeLenis === lenis) {
        activeLenis = null;
      }
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
