"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { sanitizeSafeImageUrl } from "@/lib/security";
import type { PresentationClient } from "@/domain/presentation";
import { BrandLockup } from "@/components/brand/BrandMark";
import { InteractiveHalftoneCanvas } from "@/components/brand/InteractiveHalftoneCanvas";
import { scrollToSection } from "@/components/layout/LenisProvider";

export function CoverSection({
  brand,
  nicheLabel,
  client,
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

    // Restrained, immediate entrance: never hides LCP headline for >0.6s
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-stagger",
        { opacity: 0.25, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.54,
          stagger: 0.055,
          ease: "power4.out",
          clearProps: "transform,opacity",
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
      className="relative min-h-[calc(100vh-24px)] flex flex-col justify-between px-6 pt-7 pb-10 sm:px-10 sm:pt-10 sm:pb-12 lg:px-14 lg:pt-12 lg:pb-14 overflow-hidden"
      style={{
        background: heroPhotoUrl ? "#0C0B0B" : "var(--grad)",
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
            className="absolute inset-0 w-full h-full object-cover scale-[1.015] pointer-events-none select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(10,10,12,0.64) 0%, rgba(10,10,12,0.18) 38%, rgba(10,10,12,0.38) 66%, rgba(10,10,12,0.88) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 85% 70% at 50% 45%, transparent 45%, rgba(8,8,10,0.42) 100%)",
            }}
          />
        </>
      ) : (
        <>
          {/* Atmospheric studio lighting bloom + subtle lower contrast anchor */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 75% 44% at 54% 48%, rgba(255, 224, 152, 0.3) 0%, rgba(255, 210, 130, 0.06) 46%, transparent 72%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(10,11,15,0.14) 0%, transparent 35%, rgba(10,11,15,0.28) 100%)",
            }}
          />
        </>
      )}

      {/* Subtle inner glass hairline frame */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-20"
        style={{
          borderRadius: "inherit",
          boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.09)",
        }}
      />

      {/* GPU-composited pointer spotlight (rAF-throttled, zero repaints) */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="absolute top-0 left-0 w-[520px] h-[520px] rounded-full pointer-events-none transition-opacity duration-300"
        style={{
          opacity: 0,
          background:
            "radial-gradient(circle, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.05) 42%, rgba(255, 255, 255, 0) 72%)",
          transform: "translate3d(-999px, -999px, 0)",
        }}
      />

      {/* Optimized Interactive Halftone Canvas (owned by @motion-craft) */}
      <InteractiveHalftoneCanvas accentHex={brand.colors[1]?.hex ?? "#F8B952"} />

      {/* Inner Content Container with subtle CSS scroll parallax */}
      <div className="relative z-10 flex-1 flex flex-col justify-between hero-parallax">
        {/* Top row: Brand Lockup left + Frosted Edition Pill right */}
        <div className="flex flex-wrap items-center justify-between gap-4 hero-stagger">
          <button
            type="button"
            onClick={() => scrollToTarget("construcao")}
            className="cursor-pointer transition-transform duration-200 ease-[var(--ease-out)] hover:opacity-95 active:scale-[0.98]"
            aria-label={`Ir para construção de ${brand.name}`}
          >
            <BrandLockup brand={brand} variant="on-brand" size={54} />
          </button>

          <div
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] tracking-[-0.005em] tabular-nums"
            style={{
              backgroundColor: "rgba(10, 11, 14, 0.34)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              backdropFilter: "blur(14px) saturate(160%)",
              WebkitBackdropFilter: "blur(14px) saturate(160%)",
              color: "rgba(255, 255, 255, 0.88)",
            }}
          >
            {client ? (
              <span>
                Preparado para{" "}
                <strong className="font-semibold text-white">{client.companyName}</strong>
                <span className="mx-1.5 opacity-45">·</span>
                <span>{client.dateLabel}</span>
              </span>
            ) : (
              <span>
                {nicheLabel}
                <span className="mx-1.5 opacity-45">·</span>
                Dezembro 2026
              </span>
            )}
          </div>
        </div>

        {/* Bottom row: Architectural Display Headline left + Tagline & Explore Cue right */}
        <div className="mt-auto pt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 pb-1 hero-stagger">
            <h1
              style={{
                fontSize: "var(--text-hero)",
                fontWeight: 500,
                lineHeight: 0.95,
                letterSpacing: "-0.042em",
                color: "#FFFFFF",
                textShadow: heroPhotoUrl ? "0 8px 32px rgba(0, 0, 0, 0.34)" : undefined,
              }}
            >
              Brand
              <br />
              guidelines
            </h1>
          </div>

          <div className="lg:col-span-5 lg:justify-self-end lg:text-right flex flex-col lg:items-end gap-5 hero-stagger">
            <p
              className="text-[15px] sm:text-[16px] max-w-[36ch] leading-[1.52]"
              style={{
                color: "rgba(255, 255, 255, 0.88)",
                textShadow: heroPhotoUrl ? "0 2px 14px rgba(0, 0, 0, 0.38)" : undefined,
              }}
            >
              {brand.tagline}
            </p>

            <button
              type="button"
              onClick={() => scrollToTarget("construcao")}
              className="inline-flex items-center gap-2 rounded-full px-4 h-9 text-[12px] font-medium tracking-[-0.005em] text-white cursor-pointer btn-press"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.12)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
              }}
            >
              <span>Explorar diretrizes</span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 2.25V9.75M6 9.75L2.75 6.5M6 9.75L9.25 6.5"
                  stroke="currentColor"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
