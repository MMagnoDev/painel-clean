"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { BrandIdentity, getPortalChapters } from "@/lib/brandmedia-data";
import { sanitizeSafeImageUrl } from "@/lib/security";
import type { PresentationClient } from "@/domain/presentation";
import { BrandLockup } from "@/components/brand/BrandMark";
import { InteractiveHalftoneCanvas } from "@/components/brand/InteractiveHalftoneCanvas";
import { scrollToSection } from "@/components/layout/LenisProvider";

export function CoverSection({
  brand,
  nicheLabel,
  client,
  chaptersCount,
}: {
  brand: BrandIdentity;
  nicheLabel: string;
  client?: PresentationClient;
  chaptersCount?: number;
}) {
  const heroRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const spotRafRef = useRef<number>(0);
  const spotPosRef = useRef<{ x: number; y: number }>({ x: -999, y: -999 });

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-stagger",
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 1.15,
          stagger: 0.16,
          ease: "power3.out",
        }
      );
    }, heroRef);

    const invalidateRect = () => {
      rectRef.current = null;
    };
    window.addEventListener("resize", invalidateRect, { passive: true });
    window.addEventListener("scroll", invalidateRect, { passive: true });

    return () => {
      if (spotRafRef.current) cancelAnimationFrame(spotRafRef.current);
      ctx.revert();
      window.removeEventListener("resize", invalidateRect);
      window.removeEventListener("scroll", invalidateRect);
    };
  }, [brand.id]);

  // Coalesce pointer updates to 1 rAF per frame with zero React re-renders
  const handlePointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!rectRef.current) {
      rectRef.current = e.currentTarget.getBoundingClientRect();
    }
    const rect = rectRef.current;
    spotPosRef.current.x = e.clientX - rect.left - 260;
    spotPosRef.current.y = e.clientY - rect.top - 260;

    if (!spotRafRef.current) {
      spotRafRef.current = requestAnimationFrame(() => {
        spotRafRef.current = 0;
        const spot = spotlightRef.current;
        if (!spot) return;
        spot.style.opacity = "1";
        spot.style.transform = `translate3d(${spotPosRef.current.x}px, ${spotPosRef.current.y}px, 0)`;
      });
    }
  };

  const handlePointerLeave = () => {
    const spot = spotlightRef.current;
    if (!spot) return;
    spot.style.opacity = "0";
  };

  const scrollToTarget = (id: string) => {
    scrollToSection(id);
  };

  const heroPhotoUrl = (() => {
    const list = brand.mockups ?? [];
    const pick = list.find((m) => m.featured) ?? list[0];
    return pick ? sanitizeSafeImageUrl(pick.imageUrl) : null;
  })();

  return (
    <section
      ref={heroRef}
      id="capa"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="relative min-h-[calc(100vh-24px)] flex flex-col justify-between px-8 pt-8 pb-12 sm:px-10 sm:pt-10 sm:pb-14 lg:px-12 lg:pt-11 lg:pb-14 overflow-hidden"
      style={{
        background: heroPhotoUrl ? "#0E0C0B" : "var(--grad)",
        color: "#FFFFFF",
      }}
    >
      {/* Full-bleed atmospheric cover photograph when brand has mockups */}
      {heroPhotoUrl ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroPhotoUrl}
            alt={`${brand.name} Capa`}
            className="absolute inset-0 w-full h-full object-cover scale-[1.02] pointer-events-none select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(14,11,10,0.48) 0%, rgba(14,11,10,0.16) 42%, rgba(14,11,10,0.78) 100%)",
            }}
          />
        </>
      ) : (
        /* Static warm atmospheric bloom across center diagonal */
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 75% 44% at 54% 52%, rgba(255, 224, 152, 0.34) 0%, rgba(255, 210, 130, 0.08) 45%, transparent 72%)",
          }}
        />
      )}

      {/* GPU-composited pointer spotlight (rAF-throttled, zero repaints) */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="absolute top-0 left-0 w-[520px] h-[520px] rounded-full pointer-events-none transition-opacity duration-300"
        style={{
          opacity: 0,
          background:
            "radial-gradient(circle, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.06) 42%, rgba(255, 255, 255, 0) 72%)",
          transform: "translate3d(-999px, -999px, 0)",
        }}
      />

      {/* Optimized Interactive Halftone Canvas (pauses when idle or scrolled out of view) */}
      <InteractiveHalftoneCanvas accentHex={brand.colors[1]?.hex ?? "#F8B952"} />

      {/* Inner Content Container with pure CSS scroll parallax */}
      <div className="relative z-10 flex-1 flex flex-col justify-between hero-parallax">
        {/* Top row: Brand Lockup left + Version & Date right */}
        <div className="flex flex-wrap items-center justify-between gap-4 hero-stagger">
          <button
            type="button"
            onClick={() => scrollToTarget("construcao")}
            className="cursor-pointer transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
            aria-label={`Ir para construção de ${brand.name}`}
          >
            <BrandLockup brand={brand} variant="on-brand" size={56} />
          </button>

          <div
            className="flex items-center gap-6 text-[12px] tracking-[-0.01em]"
            style={{ color: "rgba(255,255,255,0.85)" }}
          >
            {client ? (
              <>
                <span className="hidden sm:inline opacity-90">
                  Preparado para <strong className="font-semibold text-white">{client.companyName}</strong>
                </span>
                <span className="hidden md:inline opacity-75">{client.presenterName}</span>
                <span>{client.dateLabel}</span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline opacity-75">{nicheLabel} · Exemplo</span>
                <span className="tabular-nums">Versão 1.0</span>
                <span>Dezembro 2026</span>
              </>
            )}
          </div>
        </div>

        {/* Bottom row: Architectural Medium 500 "Brand guidelines" left + Summary & 3 interactive Stats right */}
        <div className="mt-auto pt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 pb-1 hero-stagger">
            <h1
              style={{
                fontSize: "var(--text-hero)",
                fontWeight: 500,
                lineHeight: 0.98,
                letterSpacing: "-0.045em",
                color: "#FFFFFF",
              }}
            >
              Brand
              <br />
              guidelines
            </h1>
          </div>

          <div className="lg:col-span-5 space-y-6 hero-stagger">
            <p
              className="text-[14px] sm:text-[15px] max-w-[360px] leading-[1.5]"
              style={{ color: "rgba(255,255,255,0.9)" }}
            >
              Logo, cores, tipografia, gráficos e produto para {brand.name}. {brand.tagline}
            </p>

            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  value: String(chaptersCount ?? getPortalChapters(brand).length),
                  label: "capítulos",
                  target: "construcao",
                },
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
