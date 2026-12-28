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
    duration: 1.2,
    easing: easeOutExpo,
  });
}

export function LenisProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    activeLenis = lenis;

    // Track only currently visible headings so scroll blur never touches offscreen DOM
    const visibleHeadings = new Set<HTMLElement>();

    const clearHeadingStyle = (el: HTMLElement) => {
      el.style.filter = "";
      el.style.opacity = "";
    };

    const headingObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                const el = entry.target as HTMLElement;
                if (entry.isIntersecting) {
                  visibleHeadings.add(el);
                } else {
                  visibleHeadings.delete(el);
                  clearHeadingStyle(el);
                }
              }
            },
            { rootMargin: "40px 0px 40px 0px", threshold: 0 }
          )
        : null;

    if (headingObserver) {
      document
        .querySelectorAll<HTMLElement>(".section-heading-reveal")
        .forEach((el) => headingObserver.observe(el));
    }

    let rafId = 0;
    let idleFrames = 0;
    let lastBlur = 0;

    const applyBlur = (blurPx: number, opacity: number) => {
      if (blurPx === lastBlur) return;
      lastBlur = blurPx;
      const filterVal = blurPx > 0 ? `blur(${blurPx}px)` : "";
      const opacityVal = blurPx > 0 ? `${opacity}` : "";
      visibleHeadings.forEach((el) => {
        el.style.filter = filterVal;
        el.style.opacity = opacityVal;
      });
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const raf = (time: number) => {
      lenis.raf(time);
      const speed = Math.abs(lenis.velocity);

      if (speed > 2.2 || lastBlur > 0) {
        const normalized = Math.min(1, Math.max(0, (speed - 2.2) / 45));
        const blurPx = normalized < 0.12 ? 0 : Math.min(4, Math.round(normalized * 4));
        const opacity = blurPx === 0 ? 1 : Number((1 - blurPx * 0.06).toFixed(2));
        applyBlur(blurPx, opacity);
      }

      if (speed < 0.02 && !lenis.isScrolling) {
        idleFrames += 1;
        if (idleFrames > 18) {
          applyBlur(0, 1);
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
        applyBlur(0, 1);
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
      visibleHeadings.forEach(clearHeadingStyle);
      visibleHeadings.clear();
      headingObserver?.disconnect();
      if (activeLenis === lenis) {
        activeLenis = null;
      }
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
