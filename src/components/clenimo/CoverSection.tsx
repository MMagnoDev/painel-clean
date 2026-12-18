"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ClenimoBrand, getPortalChapters } from "@/lib/clenimo-data";
import { BrandLockup } from "../BrandMark";
import { InteractiveHalftoneCanvas } from "./InteractiveHalftoneCanvas";

gsap.registerPlugin(ScrollTrigger);

export function CoverSection({
  brand,
  nicheLabel,
}: {
  brand: ClenimoBrand;
  nicheLabel: string;
}) {
  const heroRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = heroRef.current;
    const content = contentRef.current;
    if (!el || !content) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    // Composite-only GPU animations (opacity + transform) + ScrollTrigger exit depth
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-char",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 1.15,
          stagger: 0.048,
          ease: "power2.out",
        }
      );
      gsap.fromTo(
        ".hero-stagger",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          stagger: 0.12,
          delay: 0.22,
          ease: "power2.out",
        }
      );

      // Cinematic scroll exit: gentle parallax & scale recede (100% GPU composite)
      gsap.to(content, {
        yPercent: 10,
        scale: 0.965,
        opacity: 0.62,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, heroRef);

    return () => ctx.revert();
  }, [brand.id]);

  // Zero React re-renders on mousemove: move GPU-composited spotlight layer directly via ref
  const handlePointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const spot = spotlightRef.current;
    if (!spot) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - 220;
    const y = e.clientY - rect.top - 220;
    spot.style.opacity = "1";
    spot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const handlePointerLeave = () => {
    const spot = spotlightRef.current;
    if (!spot) return;
    spot.style.opacity = "0";
  };

  const scrollToTarget = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      ref={heroRef}
      id="capa"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="relative min-h-[calc(100vh-24px)] flex flex-col justify-between px-8 pt-8 pb-12 sm:px-10 sm:pt-10 sm:pb-14 lg:px-12 lg:pt-11 lg:pb-14 overflow-hidden"
      style={{
        background: "var(--grad)",
        color: "#FFFFFF",
      }}
    >
      {/* Static warm atmospheric bloom across center diagonal */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 75% 44% at 54% 52%, rgba(255, 224, 152, 0.34) 0%, rgba(255, 210, 130, 0.08) 45%, transparent 72%)",
        }}
      />

      {/* GPU-composited pointer spotlight (zero repaints, zero React state updates) */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="absolute top-0 left-0 w-[440px] h-[440px] rounded-full pointer-events-none transition-opacity duration-300"
        style={{
          opacity: 0,
          background:
            "radial-gradient(circle, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 70%)",
          transform: "translate3d(-999px, -999px, 0)",
        }}
      />

      {/* Optimized Interactive Halftone Canvas (pauses when idle or scrolled out of view) */}
      <InteractiveHalftoneCanvas accentHex={brand.colors[1]?.hex ?? "#F8B952"} />

      {/* Inner Parallax Content Container */}
      <div
        ref={contentRef}
        className="relative z-10 flex-1 flex flex-col justify-between will-change-transform"
      >
        {/* Top row: Brand Lockup left + Version & Date right */}
        <div className="flex flex-wrap items-center justify-between gap-4 hero-stagger">
          <button
            type="button"
            onClick={() => scrollToTarget("construcao")}
            className="cursor-pointer transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
            aria-label={`Ir para construção de ${brand.name}`}
          >
            <BrandLockup brand={brand} variant="on-brand" size={28} />
          </button>

          <div
            className="flex items-center gap-6 text-[12px] tracking-[-0.01em]"
            style={{ color: "rgba(255,255,255,0.85)" }}
          >
            <span className="hidden sm:inline opacity-75">{nicheLabel} · Exemplo</span>
            <span className="tabular-nums">Versão 1.0</span>
            <span>Dezembro 2026</span>
          </div>
        </div>

        {/* Bottom row: Architectural Medium 500 "Brand guidelines" left + Summary & 3 interactive Stats right */}
        <div className="mt-auto pt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 pb-1">
            <h1
              style={{
                fontSize: "var(--text-hero)",
                fontWeight: 500,
                lineHeight: 0.98,
                letterSpacing: "-0.045em",
                color: "#FFFFFF",
              }}
            >
              {"Brand".split("").map((ch, i) => (
                <span key={`b-${i}`} className="hero-char inline-block">
                  {ch}
                </span>
              ))}
              <br />
              {"guidelines".split("").map((ch, i) => (
                <span key={`g-${i}`} className="hero-char inline-block">
                  {ch}
                </span>
              ))}
            </h1>
          </div>

          <div className="lg:col-span-5 space-y-6 hero-stagger">
            <p
              className="text-[14px] sm:text-[15px] max-w-[360px] leading-[1.5]"
              style={{ color: "rgba(255,255,255,0.9)" }}
            >
              Logo, cores, tipografia, gráficos e produto para {brand.name} — {brand.tagline}
            </p>

            <div className="grid grid-cols-3 gap-3">
              {[
                { value: String(getPortalChapters(brand).length), label: "capítulos", target: "construcao" },
                { value: String(brand.colors.length), label: "cores", target: "cores" },
                { value: "1", label: "família", target: "tipografia" },
              ].map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => scrollToTarget(stat.target)}
                  className="text-left p-2 -m-2 rounded-xl cursor-pointer transition-[background-color,transform] duration-200 hover:bg-white/10 hover:-translate-y-0.5 active:scale-[0.97]"
                >
                  <div className="text-[22px] font-medium tabular-nums tracking-[-0.02em] leading-none">
                    {stat.value}
                  </div>
                  <div className="text-[11.5px] mt-1.5" style={{ color: "rgba(255,255,255,0.78)" }}>
                    {stat.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
