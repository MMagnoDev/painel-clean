"use client";

import React from "react";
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
  const heroPhotoUrl = (() => {
    const list = brand.mockups ?? [];
    const pick = list.find((m) => m.featured) ?? list[0];
    return pick ? sanitizeSafeImageUrl(pick.imageUrl) : null;
  })();

  return (
    <section
      id="capa"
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
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover scale-[1.01] pointer-events-none select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(12,10,10,0.56) 0%, rgba(12,10,10,0.16) 42%, rgba(12,10,10,0.82) 100%)",
            }}
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 75% 44% at 54% 52%, rgba(255, 224, 152, 0.3) 0%, transparent 70%)",
          }}
        />
      )}

      {/* Interactive Halftone Canvas */}
      <InteractiveHalftoneCanvas accentHex={brand.colors[1]?.hex ?? "#F8B952"} />

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollToSection("construcao")}
            className="cursor-pointer transition-opacity duration-150 hover:opacity-90 active:scale-[0.98]"
            aria-label={`Ir para construção de ${brand.name}`}
          >
            <BrandLockup brand={brand} variant="on-brand" size={56} />
          </button>

          <div
            className="text-[12px] tracking-[-0.01em]"
            style={{ color: "rgba(255,255,255,0.84)" }}
          >
            {client ? (
              <span>
                Preparado para{" "}
                <strong className="font-semibold text-white">{client.companyName}</strong>
                {" · "}
                {client.dateLabel}
              </span>
            ) : (
              <span>{nicheLabel} · Dezembro 2026</span>
            )}
          </div>
        </div>

        <div className="mt-auto pt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 pb-1">
            <h1
              style={{
                fontSize: "var(--text-hero)",
                fontWeight: 500,
                lineHeight: 0.96,
                letterSpacing: "-0.042em",
                color: "#FFFFFF",
              }}
            >
              Brand
              <br />
              guidelines
            </h1>
          </div>

          <div className="lg:col-span-5 lg:justify-self-end lg:text-right">
            <p
              className="text-[15px] sm:text-[16px] max-w-[340px] leading-[1.5] lg:ml-auto"
              style={{ color: "rgba(255,255,255,0.86)" }}
            >
              {brand.tagline}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
